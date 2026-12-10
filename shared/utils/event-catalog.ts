export const EVENT_TYPE_CATALOG = [
  {
    slug: 'wedding',
    name: 'عروسی',
    description: 'روایت دو نفر، با دعوت‌نامه‌ای آرام و رسمی.',
    defaultModules: ['countdown', 'rsvp', 'story', 'map', 'guestbook'],
  },
  {
    slug: 'birthday',
    name: 'جشن تولد',
    description: 'جشن تولد، با دعوت گرم و تأیید حضور.',
    defaultModules: ['countdown', 'rsvp', 'gallery', 'guestbook'],
  },
  {
    slug: 'aghd',
    name: 'عقد',
    description: 'مراسم عقد یا نامزدی، محرمانه و شکیل.',
    defaultModules: ['countdown', 'rsvp', 'story', 'map'],
  },
  {
    slug: 'anniversary',
    name: 'سالگرد',
    description: 'سالگرد ازدواج یا مناسبت یادبود.',
    defaultModules: ['countdown', 'rsvp', 'guestbook'],
  },
  {
    slug: 'graduation',
    name: 'فارغ‌التحصیلی',
    description: 'جشن فارغ‌التحصیلی با دعوت دوستان و خانواده.',
    defaultModules: ['countdown', 'rsvp', 'gallery'],
  },
  {
    slug: 'corporate',
    name: 'سازمانی',
    description: 'رویداد شرکتی یا سازمانی با دعوت رسمی.',
    defaultModules: ['countdown', 'rsvp', 'map'],
  },
  {
    slug: 'gathering',
    name: 'دورهمی',
    description: 'شب‌نشینی یا دورهمی خصوصی دوستان و خانواده.',
    defaultModules: ['countdown', 'rsvp', 'map'],
  },
  {
    slug: 'gender-reveal',
    name: 'تعیین جنسیت',
    description: 'لحظه‌ی اعلام جنسیت، با دعوت صمیمی.',
    defaultModules: ['countdown', 'rsvp', 'guestbook'],
  },
  {
    slug: 'baby-shower',
    name: 'بیبی‌شاور',
    description: 'جشن پیش از تولد نوزاد، با یادداشت و هدیه.',
    defaultModules: ['countdown', 'rsvp', 'guestbook'],
  },
  {
    slug: 'iftar',
    name: 'افطاری',
    description: 'دعوت افطار، با زمان، نشانی و تأیید حضور.',
    defaultModules: ['countdown', 'rsvp', 'map'],
  },
  {
    slug: 'conference',
    name: 'همایش',
    description: 'همایش و گردهمایی رسمی، با زمان و محل برگزاری.',
    defaultModules: ['countdown', 'rsvp', 'map'],
  },
  {
    slug: 'seminar',
    name: 'سمینار',
    description: 'سمینار آموزشی یا تخصصی، با دعوت مخاطبان.',
    defaultModules: ['countdown', 'rsvp', 'map'],
  },
  {
    slug: 'other',
    name: 'سایر',
    description: 'سایر مناسبت‌ها که در فهرست بالا نیستند.',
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
    description: 'داستان میزبان یا زوج، مناسب عروسی و عقد.',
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
