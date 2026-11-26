from django.core.management.base import BaseCommand
from shop.models import Category, Product

DATA = {
    "لوازم جانبی": [("کابل شارژ تایپ‌سی", 180000, 40), ("پاوربانک ۲۰۰۰۰", 1450000, 15), ("هدفون بی‌سیم", 2300000, 12)],
    "لوازم خانه": [("لیوان سرامیکی", 220000, 60), ("چراغ مطالعه", 890000, 20), ("قهوه‌ساز مسافرتی", 1750000, 8)],
    "کتاب و لوازم‌التحریر": [("دفتر یادداشت", 95000, 100), ("ست خودکار", 160000, 70)],
}

class Command(BaseCommand):
    help = "افزودن داده‌های نمونه"

    def handle(self, *args, **opts):
        for cat, items in DATA.items():
            c, _ = Category.objects.get_or_create(name=cat)
            for name, price, stock in items:
                Product.objects.get_or_create(name=name, defaults=dict(
                    category=c, price=price, stock=stock, description=f"{name} با کیفیت عالی."))
        self.stdout.write(self.style.SUCCESS("داده‌های نمونه اضافه شد."))
