# فرانت Next.js

```bash
cp .env.local.example .env.local     # ویندوز: copy
npm install
npm run dev                          # http://localhost:3000
```
قبلش بک‌اند Django باید روی `127.0.0.1:8000` در حال اجرا باشد (`python manage.py runserver`).
درخواست‌های `/api/*` از طریق `app/api/[...path]/route.js` به Django می‌رود (بدون CORS) و `/media/*` با rewrite در `next.config.js`.
در پروداکشن مقدار `API_URL` را روی آدرس واقعی بک‌اند بگذارید.
