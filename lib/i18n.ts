export const LOCALES = ['en', 'fa'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'en'

export const isLocale = (v: string): v is Locale => (LOCALES as readonly string[]).includes(v)
export const dirOf = (l: Locale) => (l === 'fa' ? 'rtl' : 'ltr')

export type Link = { label: string; href: string }

export const CHANNELS = {
  x: { handle: '@SinaDalionchain', href: 'https://x.com/SinaDalionchain' },
  telegram: { handle: '@Sinadali0X', href: 'https://t.me/Sinadali0X' },
  discord: { handle: 'SinaDali.eth' },
}

export const ALLIES = [
  { name: 'Rektguy', handle: 'Rektguy' },
  { name: 'Conso', handle: 'conso_xyz' },
  { name: 'Unvault', handle: 'unvault' },
  { name: 'OriginalBlokyz', handle: 'OriginalBlokyz' },
  { name: 'zkSnarks', handle: 'zksnarks_' },
  { name: 'Standard', handle: 'standard_rsv' },
]

export const ZAX_LINKS: Link[] = [
  { label: 'zaxweb3.com', href: 'https://zaxweb3.com' },
  { label: '@ZaxWeb3', href: 'https://x.com/ZaxWeb3' },
  { label: 'Discord', href: 'https://discord.gg/zaxweb3' },
]
const STRAY: Link[] = [
  { label: 'straykin.xyz', href: 'https://straykin.xyz' },
  { label: '@StrayKinNFT', href: 'https://x.com/StrayKinNFT' },
]
const ORBITAL: Link[] = [
  { label: 'orbitalscan.app', href: 'https://orbitalscan.app' },
  { label: 'orbitalmine.com', href: 'https://orbitalmine.com' },
]

// One world per section, in scroll order.
export const WORLDS = ['home', 'about', 'journey', 'zax', 'work', 'collection', 'services', 'contact'] as const
export type World = (typeof WORLDS)[number]

type Copy = {
  ui: {
    skip: string
    nav: Record<Exclude<World, 'home'>, string>
    menu: string
    close: string
    musicOn: string
    musicOff: string
    other: string
    otherName: string
    newTab: string
    copied: string
    copyHint: string
    loading: string
    spin: string
    top: string
    world: string
  }
  home: { kicker: string; title: string; line: string; start: string; contact: string; cue: string }
  about: { title: string; body: string; quote: string; stats: { n: string; label: string }[]; cert: string }
  journey: { title: string; steps: { when: string; title: string; text: string }[] }
  zax: { title: string; body: string; points: string[] }
  work: { title: string; body: string; items: { role: string; name: string; text: string; links: Link[] }[] }
  collection: { title: string; body: string; soon: string; empty: string; prev: string; next: string; view: string; close: string }
  services: { title: string; items: { title: string; text: string }[]; netTitle: string; more: string; edu: string }
  contact: { title: string; body: string; copyright: string }
}

export const COPY: Record<Locale, Copy> = {
  en: {
    ui: {
      skip: 'Skip to content',
      nav: { about: 'About', journey: 'Journey', zax: 'ZAXweb3', work: 'Work', collection: 'Collection', services: 'Services', contact: 'Contact' },
      menu: 'Menu',
      close: 'Close menu',
      musicOn: 'Turn music off',
      musicOff: 'Turn music on',
      other: 'فا',
      otherName: 'فارسی',
      newTab: 'opens in a new tab',
      copied: 'Copied',
      copyHint: 'copy username',
      loading: 'Opening the gallery',
      spin: 'Drag it to turn it',
      top: 'Back to the start',
      world: 'World',
    },
    home: {
      kicker: 'Builder in Web3, AI & tech',
      title: 'Sina Dali',
      line: 'Core team at ZAXweb3. Community first, loyalty always, build forever.',
      start: 'Start the journey',
      contact: 'Get in touch',
      cue: 'Scroll to fly on',
    },
    about: {
      title: 'Self-taught in Web3 since 2019',
      body: 'No map and no mentor, just NFTs, markets, communities and plenty of lessons learned the expensive way. Before Web3 I worked in sales, clothing retail, real estate, customer support and tour guiding. Different jobs, one lesson that still runs everything I build:',
      quote: 'People remember who stayed.',
      stats: [
        { n: '2019', label: 'on-chain since' },
        { n: '300+', label: 'projects collaborated with' },
        { n: '5,000+', label: 'people taught' },
        { n: '500+', label: 'artists guided into NFTs' },
      ],
      cert: 'Blockchain Basics, Coursera, authorized by University at Buffalo and SUNY, November 2024',
    },
    journey: {
      title: 'How I got here',
      steps: [
        { when: 'Before', title: 'Sales and service', text: 'Retail, real estate, support and tour guiding. A long apprenticeship in people.' },
        { when: '2019', title: 'First on-chain', text: 'Entered Web3 and taught myself through NFTs and trading.' },
        { when: '2022', title: 'Inside projects', text: 'Started working on collabs, whitelists and launches from the inside.' },
        { when: '300+', title: 'Projects collaborated with', text: 'From small art drops to established NFT collections.' },
        { when: '2024', title: 'Certified', text: 'Blockchain Basics, Coursera, University at Buffalo and SUNY.' },
        { when: 'Now', title: 'Building', text: 'Core team at ZAXweb3, plus my own projects.' },
      ],
    },
    zax: {
      title: 'Home base: ZAXweb3',
      body: "I'm on the ZAXweb3 core team. I run our partnerships end to end: who we work with, the terms, the launch, and what both communities get out of it.",
      points: [
        'Scouting, negotiating and delivering partnerships',
        'Leading creators so every campaign speaks with one voice',
        'Growing the community and onboarding new members',
        'Discord operations, member support and hosting our AMAs',
      ],
    },
    work: {
      title: 'Built, not just backed',
      body: 'Working with hundreds of projects showed me what makes one last, so I started building my own.',
      items: [
        { role: 'Co-founder, NFT collection', name: 'StrayKin', text: 'A pixel-art PFP collection built on one belief: every stray finds their kin. Art by DONcrypto.', links: STRAY },
        { role: 'Builder, Web3 ecosystem', name: 'OrbitalVerse', text: 'One ecosystem, two products: OrbitalScan, a crypto intelligence hub for signals, early calls and alpha, and OrbitalMine, a gamified on-chain mining world.', links: ORBITAL },
      ],
    },
    collection: {
      title: 'My collection',
      body: 'A few pieces from my own wallet. Every one of them came with a story.',
      soon: 'The gallery is being hung.',
      empty: 'Coming soon',
      prev: 'Previous piece',
      next: 'Next piece',
      view: 'View closer',
      close: 'Step back',
    },
    services: {
      title: 'Partnerships that outlast the hype',
      items: [
        { title: 'NFT collaborations', text: 'Partner research, outreach, negotiation and coordination. The right match, not just any match.' },
        { title: 'Web3 marketing', text: 'Campaign plans and messaging that sound like you, backed by a partner network built over years.' },
        { title: 'Community growth', text: 'Onboarding, events, support and Discord operations that keep people around after mint day.' },
        { title: 'Partnerships and launches', text: 'Clear terms, coordinated announcements, creator communication and AMA hosting.' },
      ],
      netTitle: '300+ projects collaborated with. A few you might know:',
      more: 'and hundreds more',
      edu: 'Plus education and mentoring: 5,000+ taught in group sessions, 500+ artists guided into NFTs, 100+ mentored one on one.',
    },
    contact: {
      title: "Let's build something together",
      body: 'My DMs are open on X and Telegram. For Discord, copy my username.',
      copyright: '© 2026 Sina Mokri Salmasi',
    },
  },
  fa: {
    ui: {
      skip: 'رفتن به محتوا',
      nav: { about: 'درباره من', journey: 'مسیر', zax: 'ZAXweb3', work: 'پروژه‌ها', collection: 'کالکشن', services: 'خدمات', contact: 'تماس' },
      menu: 'منو',
      close: 'بستن منو',
      musicOn: 'خاموش کردن موسیقی',
      musicOff: 'روشن کردن موسیقی',
      other: 'EN',
      otherName: 'English',
      newTab: 'در تب جدید باز می‌شود',
      copied: 'کپی شد',
      copyHint: 'کپی نام کاربری',
      loading: 'گالری در حال باز شدن',
      spin: 'بگیر و بچرخان',
      top: 'بازگشت به شروع',
      world: 'دنیا',
    },
    home: {
      kicker: 'بیلدر در وب۳، هوش مصنوعی و تکنولوژی',
      title: 'Sina Dali',
      line: 'عضو تیم اصلی ZAXweb3. اول کامیونیتی، همیشه وفاداری، ساختن برای همیشه.',
      start: 'شروع سفر',
      contact: 'در تماس باشیم',
      cue: 'اسکرول کن تا پرواز کنی',
    },
    about: {
      title: 'خودآموخته در وب۳، از ۲۰۱۹',
      body: 'بدون نقشه و بدون استاد؛ فقط NFT، بازارها، کامیونیتی‌ها و کلی درس که با هزینه‌ی خودم یاد گرفتم. قبل از وب۳ در فروش، خرده‌فروشی پوشاک، املاک، پشتیبانی مشتری و تورلیدری کار کردم. کارهای مختلف، یک درس که هنوز پشت همه‌ی چیزهایی است که می‌سازم:',
      quote: 'آدم‌ها کسی را یادشان می‌ماند که ماند.',
      stats: [
        { n: '۲۰۱۹', label: 'آنچین از سال' },
        { n: '۳۰۰+', label: 'پروژه‌ی همکاری‌شده' },
        { n: '۵٬۰۰۰+', label: 'نفر آموزش‌دیده' },
        { n: '۵۰۰+', label: 'هنرمند واردشده به NFT' },
      ],
      cert: 'Blockchain Basics از Coursera، با تأیید University at Buffalo و SUNY، نوامبر ۲۰۲۴',
    },
    journey: {
      title: 'چطور به اینجا رسیدم',
      steps: [
        { when: 'قبل', title: 'فروش و خدمات', text: 'خرده‌فروشی، املاک، پشتیبانی و تورلیدری. یک شاگردی طولانی در شناختن آدم‌ها.' },
        { when: '۲۰۱۹', title: 'اولین قدم آنچین', text: 'وارد وب۳ شدم و با NFT و ترید خودم را آموزش دادم.' },
        { when: '۲۰۲۲', title: 'از داخل پروژه‌ها', text: 'کار روی کلب‌ها، وایت‌لیست‌ها و لانچ‌ها را از داخل شروع کردم.' },
        { when: '۳۰۰+', title: 'پروژه‌ی همکاری‌شده', text: 'از دراپ‌های هنری کوچک تا کالکشن‌های NFT جاافتاده.' },
        { when: '۲۰۲۴', title: 'مدرک', text: 'Blockchain Basics از Coursera، دانشگاه بوفالو و SUNY.' },
        { when: 'حالا', title: 'در حال ساختن', text: 'تیم اصلی ZAXweb3، به‌علاوه‌ی پروژه‌های خودم.' },
      ],
    },
    zax: {
      title: 'خانه‌ی من: ZAXweb3',
      body: 'عضو تیم اصلی ZAXweb3 هستم. همکاری‌هایمان را از اول تا آخر پیش می‌برم: با چه کسی کار کنیم، شرایط، لانچ، و اینکه هر دو کامیونیتی چه چیزی به دست می‌آورند.',
      points: [
        'پیدا کردن، مذاکره و به نتیجه رساندن همکاری‌ها',
        'هدایت کریتورها تا هر کمپین با یک صدا حرف بزند',
        'رشد کامیونیتی و همراهی اعضای تازه',
        'مدیریت دیسکورد، پشتیبانی اعضا و اجرای AMAهایمان',
      ],
    },
    work: {
      title: 'ساختم، نه فقط حمایت کردم',
      body: 'کار با صدها پروژه به من نشان داد چه چیزی یک پروژه را ماندگار می‌کند؛ برای همین پروژه‌های خودم را شروع کردم.',
      items: [
        { role: 'هم‌بنیان‌گذار، کالکشن NFT', name: 'StrayKin', text: 'یک کالکشن PFP پیکسلی با یک باور: هر ولگردی هم‌خانواده‌اش را پیدا می‌کند. آرت از DONcrypto.', links: STRAY },
        { role: 'بیلدر، اکوسیستم وب۳', name: 'OrbitalVerse', text: 'یک اکوسیستم، دو محصول: OrbitalScan، مرکز اطلاعات کریپتو برای سیگنال، کال‌های زودهنگام و آلفا؛ و OrbitalMine، یک دنیای ماینینگ آنچین گیمیفای‌شده.', links: ORBITAL },
      ],
    },
    collection: {
      title: 'کالکشن من',
      body: 'چند اثر از کیف پول خودم. هر کدام داستان خودش را دارد.',
      soon: 'گالری در حال چیدن است.',
      empty: 'به‌زودی',
      prev: 'اثر قبلی',
      next: 'اثر بعدی',
      view: 'از نزدیک ببین',
      close: 'برگرد عقب',
    },
    services: {
      title: 'همکاری‌هایی که از هایپ ماندگارترند',
      items: [
        { title: 'کلب‌های NFT', text: 'تحقیق، ارتباط، مذاکره و هماهنگی با پارتنرها. پارتنر درست، نه هر پارتنری.' },
        { title: 'مارکتینگ وب۳', text: 'برنامه‌ی کمپین و پیام‌هایی با صدای خود شما، با پشتوانه‌ی شبکه‌ای که در طول سال‌ها ساخته شده.' },
        { title: 'رشد کامیونیتی', text: 'آنبوردینگ، ایونت‌ها، پشتیبانی و مدیریت دیسکورد که آدم‌ها را بعد از روز مینت هم نگه می‌دارد.' },
        { title: 'همکاری‌ها و لانچ‌ها', text: 'شرایط شفاف، اعلامیه‌های هماهنگ، ارتباط با کریتورها و اجرای AMA.' },
      ],
      netTitle: 'همکاری با ۳۰۰+ پروژه. چند اسم که شاید بشناسید:',
      more: 'و صدها پروژه‌ی دیگر',
      edu: 'به‌علاوه‌ی آموزش و منتورینگ: ۵٬۰۰۰+ نفر در جلسه‌های گروهی، ۵۰۰+ هنرمند واردشده به NFT، ۱۰۰+ منتورینگ یک‌به‌یک.',
    },
    contact: {
      title: 'بیایید با هم چیزی بسازیم',
      body: 'دایرکت‌هایم در X و تلگرام باز است. برای دیسکورد، نام کاربری‌ام را کپی کنید.',
      copyright: '© ۲۰۲۶ سینا مکاری سلماسی',
    },
  },
}
