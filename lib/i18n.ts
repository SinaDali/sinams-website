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

const ZAX: Link[] = [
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

export const CHAPTER_IDS = ['start', 'builder', 'since', 'zax', 'work', 'network', 'learn', 'contact'] as const
export type ChapterId = (typeof CHAPTER_IDS)[number]

type Copy = {
  ui: {
    skip: string
    link: string
    nav: Record<ChapterId, string>
    musicOn: string
    musicOff: string
    contact: string
    other: string
    otherName: string
    newTab: string
    copy: string
    copied: string
    loading: string
    top: string
    back: string
  }
  start: { kicker: string; title: string; slogan: string; cue: string; boxes: { n: string; t: string; d: string; cta: string }[] }
  newsPage: { title: string; intro: string; empty: string; follow: string }
  learnPage: { title: string; intro: string; topicsTitle: string; topics: string[]; empty: string }
  builder: { title: string; body: string }
  since: { title: string; body: string; steps: { y: string; t: string }[] }
  zax: { title: string; body: string; links: Link[] }
  work: { title: string; items: { name: string; role: string; text: string; links: Link[] }[] }
  network: { count: string; title: string; body: string; more: string }
  learn: { title: string; stats: { n: string; label: string }[]; soon: string }
  contact: { title: string; body: string; telegram: string; discord: string; rights: string }
}

const en: Copy = {
  ui: {
    skip: 'Skip to content',
    link: 'Block',
    nav: { start: 'Start', builder: 'Builder', since: '2019', zax: 'ZAXweb3', work: 'Work', network: '300+', learn: 'Learn', contact: 'Contact' },
    musicOn: 'Music on, turn off',
    musicOff: 'Music off, turn on',
    contact: 'Contact',
    other: 'فا',
    otherName: 'فارسی',
    newTab: 'opens in a new tab',
    copy: 'copy username',
    copied: 'Copied',
    loading: 'Mining the genesis block',
    top: 'Back to the start',
    back: 'Back home',
  },
  start: {
    kicker: 'Builder · Web3, AI & tech',
    title: 'Sina Dali',
    slogan: 'Community first. Loyalty always. Build forever.',
    cue: 'Scroll to follow the blockchain',
    boxes: [
      { n: '01', t: 'About me', d: 'Who I am, what I build and how to reach me', cta: 'Start the journey' },
      { n: '02', t: 'News & announcements', d: 'Web3 news, updates and the important stuff', cta: 'Read the news' },
      { n: '03', t: 'Lessons', d: 'Web3 lessons, from first wallet to first mint', cta: 'Start learning' },
    ],
  },
  newsPage: {
    title: 'News & announcements',
    intro: 'Web3 news, project updates and the important stuff, in my words.',
    empty: 'The first posts are on the way. Follow me on X to catch them early.',
    follow: 'Follow on X',
  },
  learnPage: {
    title: 'Lessons',
    intro: 'Free Web3 lessons, from your first wallet to your first mint, so you arrive informed and stay safe.',
    topicsTitle: 'What the lessons cover',
    topics: ['Web3 foundations', 'Wallets and security', 'Early projects and whitelists', 'NFT secondary markets', 'Trading and memecoins', 'Airdrop research', 'Spotting scams', 'Artist and career guidance'],
    empty: 'The first lessons open here soon.',
  },
  builder: {
    title: 'I build things people stay for.',
    body: 'I’m Sina Mokri Salmasi, known on-chain as Sina Dali. A self-taught builder working across Web3, AI and tech, and a core team member at ZAXweb3.',
  },
  since: {
    title: 'No map. No mentor. Since 2019.',
    body: 'Years in sales, retail, real estate, support and tour guiding taught me people. Web3 taught me the rest, one lesson at a time.',
    steps: [
      { y: '2019', t: 'First steps on-chain' },
      { y: '2021', t: 'All in on learning Web3' },
      { y: '2022', t: 'Building inside real projects' },
      { y: '2024', t: 'Blockchain Basics, Coursera · University at Buffalo & SUNY' },
      { y: 'Now', t: 'Building every day' },
    ],
  },
  zax: {
    title: 'Home base.',
    body: 'ZAXweb3 is my forever home. I’m on the core team: growing the community, hosting AMAs in our Discord and building with the people who stayed.',
    links: ZAX,
  },
  work: {
    title: 'Built, not just backed.',
    items: [
      { name: 'StrayKin', role: 'Co-founder', text: 'A pixel-art PFP collection built on one belief: every stray finds their kin. Art by DONcrypto.', links: STRAY },
      { name: 'OrbitalVerse', role: 'Builder', text: 'One ecosystem, two products: OrbitalScan for signals and alpha, and OrbitalMine for gamified on-chain mining.', links: ORBITAL },
    ],
  },
  network: {
    count: '300+',
    title: 'projects. One network.',
    body: 'Collabs, partnerships and launches that outlast the hype. A few names you might know:',
    more: 'and hundreds more',
  },
  learn: {
    title: 'Knowledge is the only drop that never rugs.',
    stats: [
      { n: '5,000+', label: 'taught in group sessions' },
      { n: '500+', label: 'artists guided into NFTs' },
      { n: '100+', label: 'mentored one on one' },
    ],
    soon: 'Classrooms and live sessions open here soon.',
  },
  contact: {
    title: 'Let’s build something.',
    body: 'My DMs are open on X and Telegram. For Discord, copy my username.',
    telegram: 'Telegram',
    discord: 'Discord',
    rights: '© 2026 Sina Mokri Salmasi',
  },
}

const fa: Copy = {
  ui: {
    skip: 'رفتن به محتوا',
    link: 'بلاک',
    nav: { start: 'شروع', builder: 'بیلدر', since: '۲۰۱۹', zax: 'ZAXweb3', work: 'کارها', network: '+۳۰۰', learn: 'آموزش', contact: 'تماس' },
    musicOn: 'موزیک روشن است، خاموش کن',
    musicOff: 'موزیک خاموش است، روشن کن',
    contact: 'تماس',
    other: 'EN',
    otherName: 'English',
    newTab: 'در زبانه‌ی جدید باز می‌شود',
    copy: 'کپی نام کاربری',
    copied: 'کپی شد',
    loading: 'در حال ماین کردن بلاک اول',
    top: 'بازگشت به شروع',
    back: 'بازگشت به خانه',
  },
  start: {
    kicker: 'بیلدر · وب۳، هوش مصنوعی و تکنولوژی',
    title: 'Sina Dali',
    slogan: 'اول کامیونیتی. همیشه وفاداری. ساختن، برای همیشه.',
    cue: 'اسکرول کن و بلاکچین را دنبال کن',
    boxes: [
      { n: '۰۱', t: 'درباره من', d: 'من کی هستم، چه می‌سازم و چطور با من در ارتباط باشید', cta: 'شروع سفر' },
      { n: '۰۲', t: 'اخبار و اعلامیه‌ها', d: 'خبرهای وب۳، به‌روزرسانی‌ها و اعلامیه‌های مهم', cta: 'خواندن اخبار' },
      { n: '۰۳', t: 'آموزش‌ها', d: 'آموزش وب۳، از اولین کیف پول تا اولین مینت', cta: 'شروع یادگیری' },
    ],
  },
  newsPage: {
    title: 'اخبار و اعلامیه‌ها',
    intro: 'خبرهای وب۳، به‌روزرسانی پروژه‌ها و چیزهای مهم، از نگاه من.',
    empty: 'اولین مطالب در راه است. برای اینکه زودتر ببینید، من را در X دنبال کنید.',
    follow: 'دنبال کردن در X',
  },
  learnPage: {
    title: 'آموزش‌ها',
    intro: 'آموزش رایگان وب۳، از اولین کیف پول تا اولین مینت؛ تا آگاهانه وارد شوید و امن بمانید.',
    topicsTitle: 'آموزش‌ها درباره‌ی چه هستند',
    topics: ['مبانی وب۳', 'کیف پول و امنیت', 'پروژه‌های اولیه و وایت‌لیست‌ها', 'بازار ثانویه‌ی NFT', 'ترید و میم‌کوین‌ها', 'تحقیق برای ایردراپ‌ها', 'شناخت کلاهبرداری‌ها', 'راهنمایی هنرمندان و مسیر شغلی'],
    empty: 'اولین آموزش‌ها به‌زودی همین‌جا باز می‌شوند.',
  },
  builder: {
    title: 'چیزهایی می‌سازم که آدم‌ها کنارشان می‌مانند.',
    body: 'من سینا مُکاری سلماسی هستم، در دنیای آنچین با نام Sina Dali. بیلدری خودآموخته در وب۳، هوش مصنوعی و تکنولوژی، و عضو تیم اصلی ZAXweb3.',
  },
  since: {
    title: 'بدون نقشه. بدون استاد. از ۲۰۱۹.',
    body: 'سال‌ها فروش، پوشاک، املاک، پشتیبانی و تورگردانی به من آدم‌ها را یاد داد. بقیه‌اش را وب۳ یادم داد، درس به درس.',
    steps: [
      { y: '۲۰۱۹', t: 'اولین قدم‌ها در آنچین' },
      { y: '۲۰۲۱', t: 'یادگیری جدی و تمام‌وقت وب۳' },
      { y: '۲۰۲۲', t: 'ساختن، از داخل پروژه‌های واقعی' },
      { y: '۲۰۲۴', t: 'دوره‌ی Blockchain Basics از کورسرا · University at Buffalo و SUNY' },
      { y: 'حالا', t: 'هر روز در حال ساختن' },
    ],
  },
  zax: {
    title: 'خانه‌ی همیشگی.',
    body: 'ZAXweb3 خانه‌ی همیشگی من است. عضو تیم اصلی هستم: کامیونیتی را بزرگ‌تر می‌کنیم، در دیسکورد AMA برگزار می‌کنم و کنار آدم‌هایی می‌سازم که ماندند.',
    links: ZAX,
  },
  work: {
    title: 'ساختن، نه فقط حمایت.',
    items: [
      { name: 'StrayKin', role: 'هم‌بنیان‌گذار', text: 'یک کالکشن PFP پیکسل‌آرت با یک باور: هر سرگردانی بالاخره خانواده‌اش را پیدا می‌کند. آرت از DONcrypto.', links: STRAY },
      { name: 'OrbitalVerse', role: 'بیلدر', text: 'یک اکوسیستم، دو محصول: OrbitalScan برای سیگنال و آلفا، و OrbitalMine برای ماینینگ آنچین به شکل بازی.', links: ORBITAL },
    ],
  },
  network: {
    count: '+۳۰۰',
    title: 'پروژه. یک شبکه.',
    body: 'همکاری‌ها، پارتنرشیپ‌ها و لانچ‌هایی که از هایپ ماندگارترند. چند اسمی که شاید بشناسید:',
    more: 'و صدها پروژه‌ی دیگر',
  },
  learn: {
    title: 'دانش تنها دراپی است که هیچ‌وقت راگ نمی‌شود.',
    stats: [
      { n: '+۵٬۰۰۰', label: 'آموزش در جلسات گروهی' },
      { n: '+۵۰۰', label: 'هنرمند که وارد دنیای NFT شدند' },
      { n: '+۱۰۰', label: 'منتورینگ یک‌به‌یک' },
    ],
    soon: 'کلاس‌ها و جلسه‌های لایو به‌زودی همین‌جا باز می‌شوند.',
  },
  contact: {
    title: 'بیا با هم بسازیم.',
    body: 'دایرکت من در X و تلگرام باز است. برای دیسکورد، نام کاربری‌ام را کپی کن.',
    telegram: 'تلگرام',
    discord: 'دیسکورد',
    rights: '© ۲۰۲۶ سینا مُکاری سلماسی',
  },
}

export const COPY: Record<Locale, Copy> = { en, fa }
