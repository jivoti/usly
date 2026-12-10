# Usly

پلتفرم دعوت‌نامه‌ی آنلاین رویدادها. فرانت، API و دامنه در یک پروژهٔ Nuxt 4.

## چرا PostgreSQL؟

رویداد، مهمان، نقش، مجوز و طرح اشتراک ذاتاً رابطه‌ای‌اند. PostgreSQL تراکنش، unique، و `jsonb` برای تنظیمات اختصاصی هر نوع رویداد را با هم دارد. Mongo برای این مدل زود به دردسر می‌خورد.

## اجرا

```bash
cp .env.example .env
npm run db:up    # Postgres on host port 5433 via docker-compose.usly.yml
npm run db:push
npm run db:seed
npm run dev      # default http://localhost:4827
```

Local DB defaults (see `.env.example`): `localhost:5433`, database/user `usly`. Do not use or stop any Postgres on `5432`. `docker-compose.yml` (5432) is left untouched for other environments (`npm run db:up:5432`).

- سایت: http://localhost:4827
- پنل میزبان: `/panel`
- پنل مدیریت: `/admin`
- دعوت عمومی: `/i/:token`

Seed accounts come from `.env` (`SEED_ADMIN_*`, `SEED_HOST_*`). Never commit `.env`.

## معماری

- `app/` رابط کاربری: صفحهٔ معرفی، پنل میزبان، پنل مدیریت، دعوت‌نامه
- `server/api` فقط آداپتور HTTP است
- `server/features/*/application` موارد استفاده
- `server/features/*/infrastructure` پایگاه داده
- `server/core` خطاهای دامنه
- `shared/` قراردادهای مشترک فرانت و سرور (مجوز، طرح، کاتالوگ رویداد)
