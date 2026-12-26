export const LOCALES = ['en', 'fa', 'tr', 'ar'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'en'
export const RTL: Locale[] = ['fa', 'ar']

export const isLocale = (v: string): v is Locale => (LOCALES as readonly string[]).includes(v)
export const dirOf = (l: Locale) => (RTL.includes(l) ? 'rtl' : 'ltr')

export const LANG_NAMES: Record<Locale, string> = {
  en: 'English',
  fa: 'فارسی',
  tr: 'Türkçe',
  ar: 'العربية',
}

export const SECTIONS = ['about', 'projects', 'builders', 'learn', 'news', 'contact'] as const
export type Section = (typeof SECTIONS)[number]

type Dict = {
  nav: Record<'home' | Section, string>
  desc: Record<Section, string>
  heroSub: string
  ctaWork: string
  ctaContact: string
  findTitle: string
  soon: string
  skip: string
  menu: string
  close: string
  language: string
  toLight: string
  toDark: string
  soundOn: string
  soundOff: string
  copyright: string
  back: string
}

const en: Dict = {
  nav: { home: 'Home', about: 'About', projects: 'Projects', builders: 'Builders', learn: 'Learn', news: 'News', contact: 'Contact' },
  desc: {
    about: 'Who I am and how I got here',
    projects: 'StrayKin, OrbitalVerse and ZAXweb3',
    builders: '300+ projects I have worked with',
    learn: 'Web3 lessons, from first wallet to first mint',
    news: 'What is happening in Web3, in my words',
    contact: 'X, Telegram and Discord',
  },
  heroSub: 'Web3 builder since 2019. Collab Manager Lead and Creator Lead at ZAXweb3.',
  ctaWork: 'See my work',
  ctaContact: 'Get in touch',
  findTitle: 'What are you looking for?',
  soon: 'This page is being built. It arrives in the next update.',
  skip: 'Skip to content',
  menu: 'Menu',
  close: 'Close',
  language: 'Language',
  toLight: 'Switch to light mode',
  toDark: 'Switch to dark mode',
  soundOn: 'Music on, turn off',
  soundOff: 'Music off, turn on',
  copyright: '© 2026 Sina Mokri Salmasi',
  back: 'Back to home',
}

const fa: Dict = {
  nav: { home: 'خانه', about: 'درباره من', projects: 'پروژه‌ها', builders: 'بیلدرها', learn: 'آموزش', news: 'اخبار', contact: 'تماس' },
  desc: {
    about: 'من کی هستم و چطور به اینجا رسیدم',
    projects: 'StrayKin، OrbitalVerse و ZAXweb3',
    builders: 'بیش از ۳۰۰ پروژه‌ای که با آن‌ها همکاری کرده‌ام',
    learn: 'آموزش وب۳، از اولین کیف پول تا اولین مینت',
    news: 'اتفاقات دنیای وب۳، از نگاه من',
    contact: 'X، تلگرام و دیسکورد',
  },
  heroSub: 'بیلدر وب۳ از سال ۲۰۱۹. مسئول همکاری‌ها و مسئول کریتورها در ZAXweb3.',
  ctaWork: 'کارهای من',
  ctaContact: 'در تماس باشیم',
  findTitle: 'دنبال چه هستید؟',
  soon: 'این صفحه در حال ساخت است و در به‌روزرسانی بعدی اضافه می‌شود.',
  skip: 'رفتن به محتوا',
  menu: 'منو',
  close: 'بستن',
  language: 'زبان',
  toLight: 'رفتن به حالت روشن',
  toDark: 'رفتن به حالت تاریک',
  soundOn: 'موزیک روشن است، خاموش کن',
  soundOff: 'موزیک خاموش است، روشن کن',
  copyright: '© ۲۰۲۶ سینا مُکاری سلماسی',
  back: 'بازگشت به خانه',
}

const tr: Dict = {
  nav: { home: 'Ana sayfa', about: 'Hakkımda', projects: 'Projeler', builders: "Builder'lar", learn: 'Eğitim', news: 'Haberler', contact: 'İletişim' },
  desc: {
    about: 'Kimim ve buraya nasıl geldim',
    projects: 'StrayKin, OrbitalVerse ve ZAXweb3',
    builders: 'Birlikte çalıştığım 300+ proje',
    learn: "İlk cüzdandan ilk mint'e Web3 dersleri",
    news: "Web3'te olanlar, benim gözümden",
    contact: 'X, Telegram ve Discord',
  },
  heroSub: "2019'dan beri Web3 builder'ı. ZAXweb3'te Collab Manager Lead ve Creator Lead.",
  ctaWork: 'İşlerimi gör',
  ctaContact: 'İletişime geç',
  findTitle: 'Ne arıyorsunuz?',
  soon: 'Bu sayfa hazırlanıyor. Bir sonraki güncellemede gelecek.',
  skip: 'İçeriğe geç',
  menu: 'Menü',
  close: 'Kapat',
  language: 'Dil',
  toLight: 'Açık moda geç',
  toDark: 'Koyu moda geç',
  soundOn: 'Müzik açık, kapat',
  soundOff: 'Müzik kapalı, aç',
  copyright: '© 2026 Sina Mokri Salmasi',
  back: 'Ana sayfaya dön',
}

const ar: Dict = {
  nav: { home: 'الرئيسية', about: 'عنّي', projects: 'المشاريع', builders: 'البُناة', learn: 'التعلّم', news: 'الأخبار', contact: 'تواصل' },
  desc: {
    about: 'من أنا وكيف وصلت إلى هنا',
    projects: 'StrayKin وOrbitalVerse وZAXweb3',
    builders: 'أكثر من 300 مشروع تعاونت معها',
    learn: 'دروس Web3، من أول محفظة إلى أول سكّ',
    news: 'ما يحدث في عالم Web3، من وجهة نظري',
    contact: 'X وتيليجرام وديسكورد',
  },
  heroSub: 'باني في Web3 منذ 2019. مسؤول الشراكات ومسؤول صنّاع المحتوى في ZAXweb3.',
  ctaWork: 'شاهد أعمالي',
  ctaContact: 'تواصل معي',
  findTitle: 'عمّ تبحث؟',
  soon: 'هذه الصفحة قيد الإنشاء وستصل في التحديث القادم.',
  skip: 'انتقل إلى المحتوى',
  menu: 'القائمة',
  close: 'إغلاق',
  language: 'اللغة',
  toLight: 'التبديل إلى الوضع الفاتح',
  toDark: 'التبديل إلى الوضع الداكن',
  soundOn: 'الموسيقى مفعّلة، أوقفها',
  soundOff: 'الموسيقى متوقفة، شغّلها',
  copyright: '© 2026 Sina Mokri Salmasi',
  back: 'العودة إلى الرئيسية',
}

export const DICTS: Record<Locale, Dict> = { en, fa, tr, ar }
export type { Dict }
