# Usly

پلتفرم دعوت‌نامه‌ی آنلاین رویدادها. فرانت، API و دامنه در یک پروژهٔ Nuxt 4.

## چرا PostgreSQL؟

رویداد، مهمان، نقش، مجوز و طرح اشتراک ذاتاً رابطه‌ای‌اند. PostgreSQL تراکنش، unique، و `jsonb` برای تنظیمات اختصاصی هر نوع رویداد را با هم دارد. Mongo برای این مدل زود به دردسر می‌خورد.

## اجرا

```bash
cp .env.example .env
npm run db:up
npm run db:push
npm run db:seed
npm run dev
```

- سایت: http://localhost:3000
- پنل میزبان: `/panel`
- پنل مدیریت: `/admin`
- دعوت عمومی: `/i/:token`

حساب اولیهٔ ادمین از `.env` می‌آید (`SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`).

## معماری

- `app/` رابط کاربری: صفحهٔ معرفی، پنل میزبان، پنل مدیریت، دعوت‌نامه
- `server/api` فقط آداپتور HTTP است
- `server/features/*/application` موارد استفاده
- `server/features/*/infrastructure` پایگاه داده
- `server/core` خطاهای دامنه
- `shared/` قراردادهای مشترک فرانت و سرور (مجوز، طرح، کاتالوگ رویداد)
