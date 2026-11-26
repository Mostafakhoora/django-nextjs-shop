# فروشگاه آنلاین (Django REST Framework + Next.js)

## پیش‌نیازها
- Python 3.11 یا جدیدتر
- Node.js 18 یا جدیدتر

## راه‌اندازی بک‌اند در Windows PowerShell
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py seed
python manage.py createsuperuser
python manage.py runserver
```

بک‌اند و API: `http://127.0.0.1:8000/`
پنل ادمین Django: `http://127.0.0.1:8000/admin/`
پنل مدیریت فروشگاه: `http://127.0.0.1:8000/panel/` (نیازمند کاربر staff)

## راه‌اندازی فرانت‌اند
در ترمینال جدا:
```powershell
cd frontend
npm install
npm run dev
```
فرانت‌اند: `http://localhost:3000/`

فرانت‌اند به‌صورت پیش‌فرض API را از `http://127.0.0.1:8000` دریافت می‌کند. در صورت تغییر آدرس بک‌اند، مقدار `API_URL` را در محیط فرانت‌اند تنظیم کنید.

## مسیرهای اصلی API
- `GET /api/categories/`
- `GET /api/products/?q=...&category=...&sort=new|price|-price|rating`
- `GET /api/products/<id>/`
- `GET /api/products/<id>/reviews/`
- `POST /api/products/<id>/reviews/` (نیازمند Token)
- `POST /api/register/`
- `POST /api/login/`
- `GET /api/me/` (نیازمند Token)
- `GET, POST /api/orders/` (ثبت سفارش نیازمند Token)
- `GET /api/manage/stats/` و مسیرهای `manage/*` (نیازمند staff)

درخواست‌های احراز هویت از هدر `Authorization: Token <token>` استفاده می‌کنند.

## تنظیمات محیطی
برای محیط توسعه `DEBUG` به‌صورت پیش‌فرض فعال است و `ALLOWED_HOSTS` شامل localhost می‌شود. برای اجرا در محیط واقعی حتماً `DJANGO_SECRET_KEY`، `DJANGO_DEBUG=0` و `DJANGO_ALLOWED_HOSTS` را با مقادیر امن تنظیم کنید و از HTTPS استفاده کنید.

داده‌های نمونه با `python manage.py seed` ساخته می‌شوند. دیتابیس محلی در ZIP عمداً همراه نشده تا اطلاعات حساب‌ها و سفارش‌های محلی منتشر نشوند.
