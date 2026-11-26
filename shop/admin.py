from django.contrib import admin
from .models import Category, Product, Order, OrderItem, Review

class ItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "price", "stock")
    list_filter = ("category",)
    search_fields = ("name",)

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "status", "total", "created")
    list_filter = ("status",)
    inlines = [ItemInline]

admin.site.register(Category)

admin.site.register(Review)
