from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework.routers import DefaultRouter
from rest_framework.authtoken.views import obtain_auth_token
from . import views

router = DefaultRouter()
router.register("categories", views.CategoryViewSet, basename="category")
router.register("products", views.ProductViewSet, basename="product")
router.register("orders", views.OrderViewSet, basename="order")
router.register("manage/products", views.ManageProductViewSet, basename="manage-product")
router.register("manage/orders", views.ManageOrderViewSet, basename="manage-order")
router.register("manage/reviews", views.ManageReviewViewSet, basename="manage-review")

urlpatterns = [
    path("register/", views.RegisterView.as_view(), name="register"),
    path("login/", obtain_auth_token, name="login"),
    path("me/", views.MeView.as_view(), name="me"),
    path("manage/stats/", views.ManageStatsView.as_view(), name="manage-stats"),
    path("", include(router.urls)),
]
