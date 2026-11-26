from pathlib import Path
from uuid import uuid4

from django.conf import settings
from django.core.files.storage import FileSystemStorage
from django.db import transaction
from django.db.models import Avg, Count, Sum
from rest_framework import mixins, viewsets, generics, status
from rest_framework.decorators import action
from rest_framework.authtoken.models import Token
from rest_framework.parsers import JSONParser, FormParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated, AllowAny, IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Category, Product, Order, OrderItem, Review
from .serializers import (
    CategorySerializer, ProductSerializer, OrderSerializer,
    RegisterSerializer, ReviewSerializer,
)


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    pagination_class = None



class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ProductSerializer
    pagination_class = None
    queryset = Product.objects.all()

    def get_queryset(self):
        qs = Product.objects.select_related("category").annotate(
            average_rating=Avg("reviews__rating"),
            review_total=Count("reviews", distinct=True),
        )
        cat = self.request.query_params.get("category")
        q = self.request.query_params.get("q")
        sort = self.request.query_params.get("sort", "new")
        if cat:
            qs = qs.filter(category_id=cat)
        if q:
            qs = qs.filter(name__icontains=q)
        if sort == "price":
            qs = qs.order_by("price", "-created")
        elif sort == "-price":
            qs = qs.order_by("-price", "-created")
        elif sort == "rating":
            qs = qs.order_by("-average_rating", "-created")
        else:
            qs = qs.order_by("-created")
        return qs

    @action(detail=True, methods=["get", "post"], url_path="reviews")
    def reviews(self, request, pk=None):
        product = self.get_object()
        if request.method == "GET":
            reviews = product.reviews.select_related("user").all()
            return Response(ReviewSerializer(reviews, many=True).data)

        if not OrderItem.objects.filter(
            order__user=request.user, product=product
        ).exclude(order__status=Order.Status.CANCELED).exists():
            return Response(
                {"detail": "برای ثبت نظر باید این محصول را خریداری کرده باشید."},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = ReviewSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        review, created = Review.objects.update_or_create(
            user=request.user,
            product=product,
            defaults={
                "rating": serializer.validated_data["rating"],
                "comment": serializer.validated_data.get("comment", ""),
            },
        )
        return Response(
            ReviewSerializer(review).data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )

    def get_permissions(self):
        if getattr(self, "action", None) == "reviews" and self.request.method == "POST":
            return [IsAuthenticated()]
        return [AllowAny()]


class MeView(APIView):
    permission_classes = [IsAuthenticated]


    def get(self, request):
        user = request.user
        return Response({
            "id": user.id,
            "username": user.username,
            "is_staff": user.is_staff,
            "is_superuser": user.is_superuser,
        })


class ManageProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.select_related("category").annotate(
        average_rating=Avg("reviews__rating"),
        review_total=Count("reviews", distinct=True),
    )
    serializer_class = ProductSerializer
    permission_classes = [IsAdminUser]
    parser_classes = [JSONParser, FormParser, MultiPartParser]
    pagination_class = None

    def _apply_uploaded_photo(self, serializer):
        photo = self.request.FILES.get("photo")
        if not photo:
            serializer.save()
            return
        if not (photo.content_type or "").startswith("image/"):
            from rest_framework.exceptions import ValidationError
            raise ValidationError({"photo": "فقط فایل تصویر قابل بارگذاری است."})
        if photo.size > 5 * 1024 * 1024:
            from rest_framework.exceptions import ValidationError
            raise ValidationError({"photo": "حجم تصویر نباید بیشتر از ۵ مگابایت باشد."})
        # Store uploads under MEDIA_ROOT/product-images and expose them via /media/.
        suffix = Path(photo.name).suffix.lower()[:10]
        filename = f"{uuid4().hex}{suffix}"
        storage = FileSystemStorage(location=settings.MEDIA_ROOT / "product-images", base_url=settings.MEDIA_URL + "product-images/")
        saved_name = storage.save(filename, photo)
        serializer.save(image=storage.url(saved_name))

    def perform_create(self, serializer):
        self._apply_uploaded_photo(serializer)

    def perform_update(self, serializer):
        self._apply_uploaded_photo(serializer)


class ManageOrderViewSet(mixins.ListModelMixin, mixins.UpdateModelMixin, viewsets.GenericViewSet):
    queryset = Order.objects.select_related("user").prefetch_related("items__product")
    serializer_class = OrderSerializer
    permission_classes = [IsAdminUser]
    pagination_class = None

    def list(self, request, *args, **kwargs):
        orders = self.get_queryset()
        data = []
        for order in orders:
            data.append({
                "id": order.id,
                "user_name": order.user.username,
                "status": order.status,
                "total": order.total,
                "created": order.created,
                "items": [
                    {"product_name": item.product.name, "quantity": item.quantity, "price": item.price}
                    for item in order.items.all()
                ],
            })
        return Response(data)

    def partial_update(self, request, *args, **kwargs):
        order = self.get_object()
        new_status = request.data.get("status")
        valid = {choice[0] for choice in Order.Status.choices}
        if new_status not in valid:
            return Response({"status": "وضعیت سفارش نامعتبر است."}, status=status.HTTP_400_BAD_REQUEST)
        with transaction.atomic():
            order = Order.objects.select_for_update().get(pk=order.pk)
            if order.status == Order.Status.CANCELED and new_status != Order.Status.CANCELED:
                return Response({"status": "سفارش لغوشده قابل بازگشت به وضعیت قبلی نیست."}, status=status.HTTP_400_BAD_REQUEST)
            if new_status == Order.Status.CANCELED and order.status == Order.Status.PENDING:
                for item in order.items.select_related("product"):
                    product = Product.objects.select_for_update().get(pk=item.product_id)
                    product.stock += item.quantity
                    product.save(update_fields=["stock"])
            order.status = new_status
            order.save(update_fields=["status"])
        return Response({"id": order.id, "status": order.status})


class ManageReviewViewSet(mixins.ListModelMixin, mixins.DestroyModelMixin, viewsets.GenericViewSet):
    queryset = Review.objects.select_related("user", "product")
    serializer_class = ReviewSerializer
    permission_classes = [IsAdminUser]
    pagination_class = None

    def list(self, request, *args, **kwargs):
        data = [
            {"id": review.id, "product_name": review.product.name,
             "user_name": review.user.username, "rating": review.rating,
             "comment": review.comment, "created": review.created}
            for review in self.get_queryset()
        ]
        return Response(data)


class ManageStatsView(APIView):
    permission_classes = [IsAdminUser]


    def get(self, request):
        completed = Order.objects.exclude(status=Order.Status.CANCELED)
        reviews = Review.objects.all()
        low_stock = Product.objects.filter(stock__lt=5).values("id", "name", "stock")
        return Response({
            "sales": completed.aggregate(total=Sum("total"))["total"] or 0,
            "orders": Order.objects.count(),
            "products": Product.objects.count(),
            "reviews": reviews.count(),
            "avg_rating": reviews.aggregate(avg=Avg("rating"))["avg"] or 0,
            "low_stock": list(low_stock),
        })


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        token, _ = Token.objects.get_or_create(user=user)
        return Response({"token": token.key}, status=status.HTTP_201_CREATED)


class OrderViewSet(mixins.CreateModelMixin, mixins.ListModelMixin,
                   mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).prefetch_related("items__product")

