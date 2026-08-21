export const EVENT_TYPE_CATALOG = [
  {
    slug: 'wedding',
    name: 'عروسی',
    description: 'روایت دو نفر، با دعوت‌نامه‌ای آرام و رسمی.',
    defaultModules: ['countdown', 'rsvp', 'story', 'map', 'guestbook'],
  },
  {
    slug: 'birthday',
    name: 'تولد',
    description: 'جشنی گرم، با RSVP و گالری خاطرات.',
    defaultModules: ['countdown', 'rsvp', 'gallery', 'guestbook'],
  },
  {
    slug: 'party',
    name: 'مهمانی',
    description: 'دورهمی، شب‌نشینی یا جشن خصوصی.',
    defaultModules: ['countdown', 'rsvp', 'map'],
  },
  {
    slug: 'engagement',
    name: 'نامزدی',
    description: 'شروع یک فصل تازه، با دعوت محرمانه و شکیل.',
    defaultModules: ['countdown', 'rsvp', 'story', 'map'],
  },
  {
    slug: 'custom',
    name: 'سفارشی',
    description: 'رویدادی خارج از قالب‌های آماده.',
    defaultModules: ['countdown', 'rsvp'],
  },
] as const

export const MODULE_CATALOG = [
  {
    slug: 'countdown',
    name: 'شمارش معکوس',
    description: 'نمایش زمان باقی‌مانده تا رویداد.',
    isPremium: false,
  },
  {
    slug: 'rsvp',
    name: 'تأیید حضور',
    description: 'پاسخ مهمان‌ها و مدیریت تعداد نفرات.',
    isPremium: false,
  },
  {
    slug: 'guestbook',
    name: 'دفتر یادداشت',
    description: 'پیام و آرزوی مهمان‌ها روی دعوت‌نامه.',
    isPremium: false,
  },
  {
    slug: 'map',
    name: 'نشانی و نقشه',
    description: 'محل برگزاری و راهنمای رسیدن.',
    isPremium: false,
  },
  {
    slug: 'story',
    name: 'روایت',
    description: 'داستان میزبان یا زوج، مناسب عروسی و نامزدی.',
    isPremium: false,
  },
  {
    slug: 'gallery',
    name: 'گالری',
    description: 'تصاویر منتخب رویداد.',
    isPremium: true,
  },
  {
    slug: 'gift',
    name: 'هدیه',
    description: 'فهرست هدایا یا اطلاعات یادبود.',
    isPremium: true,
  },
] as const

export type EventTypeSlug = (typeof EVENT_TYPE_CATALOG)[number]['slug']
export type ModuleSlug = (typeof MODULE_CATALOG)[number]['slug']
