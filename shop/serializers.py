from django.contrib.auth import get_user_model
from django.db import transaction
from rest_framework import serializers
from .models import Category, Product, Order, OrderItem,Review
from django.db.models import Avg, Count

User = get_user_model()


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name"]


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.SerializerMethodField()
    image_url = serializers.SerializerMethodField()
    avg_rating = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField()

    def get_category_name(self, obj):
        return obj.category.name if obj.category_id else ""

    def get_image_url(self, obj):
        image = obj.image or ""
        if image.startswith(("http://", "https://")):
            return image
        request = self.context.get("request")
        if request and image:
            return request.build_absolute_uri(image)
        return image

    def get_avg_rating(self, obj):
        if hasattr(obj, "average_rating"):
            return obj.average_rating
        return obj.reviews.aggregate(avg=Avg("rating"))["avg"]

    def get_review_count(self, obj):
        if hasattr(obj, "review_total"):
            return obj.review_total
        return obj.reviews.count()

    class Meta:
        model = Product
        fields = [
            "id", "category", "category_name", "name", "description",
            "price", "stock", "image", "image_url", "created",
            "avg_rating", "review_count",
        ]
        read_only_fields = ["id", "created", "category_name", "image_url", "avg_rating", "review_count"]


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ["username", "password"]

    def create(self, data):
        return User.objects.create_user(**data)


class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)

    class Meta:
        model = OrderItem
        fields = ["product", "product_name", "quantity", "price"]
        read_only_fields = ["price"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True)

    class Meta:
        model = Order
        fields = ["id", "status", "total", "created", "items"]
        read_only_fields = ["status", "total", "created"]

    def validate_items(self, items):
        if not items:
            raise serializers.ValidationError("سبد خرید خالی است.")
        return items

    @transaction.atomic
    def create(self, validated):
        order = Order.objects.create(user=self.context["request"].user)
        total = 0
        for item in validated["items"]:
            product = Product.objects.select_for_update().get(pk=item["product"].pk)
            qty = item["quantity"]
            if qty < 1 or qty > product.stock:
                raise serializers.ValidationError({"items": f"موجودی «{product.name}» کافی نیست."})
            product.stock -= qty
            product.save(update_fields=["stock"])
            OrderItem.objects.create(order=order, product=product, quantity=qty, price=product.price)
            total += product.price * qty
        order.total = total
        order.save(update_fields=["total"])
        return order
    
class ReviewSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(
        source="user.username",
        read_only=True
    )

    class Meta:
        model = Review
        fields = ["id", "user_name", "rating", "created", "comment"]
        read_only_fields = ["id", "user_name", "created"]