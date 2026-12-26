import type { Locale } from './i18n'

export type Link = { label: string; href: string }

type Content = {
  about: {
    kicker: string
    title: string
    body: string[]
    stats: { n: string; label: string }[]
    cert: string
    journeyTitle: string
    journey: { y: string; t: string; d: string; now?: boolean }[]
  }
  projects: {
    title: string
    intro: string
    items: { name: string; role: string; text: string; links: Link[]; mark: string }[]
  }
  builders: {
    title: string
    intro: string
    count: string
    countLabel: string
    known: string
    more: string
    servicesTitle: string
    services: { t: string; d: string }[]
    ctaTitle: string
    cta: string
  }
  learn: {
    title: string
    intro: string
    nums: { n: string; label: string }[]
    topicsTitle: string
    topics: string[]
    lessonsTitle: string
    empty: string
  }
  news: { title: string; intro: string; empty: string; follow: string }
  contact: { title: string; intro: string; copy: string; copied: string; newTab: string }
}

const XLINK = (h: string) => ({ label: `@${h}`, href: `https://x.com/${h}` })

export const ALLIES = [
  { name: 'Rektguy', handle: 'Rektguy' },
  { name: 'Conso', handle: 'conso_xyz' },
  { name: 'Unvault', handle: 'unvault' },
  { name: 'OriginalBlokyz', handle: 'OriginalBlokyz' },
  { name: 'zkSnarks', handle: 'zksnarks_' },
  { name: 'Standard', handle: 'standard_rsv' },
]

export const CHANNELS = {
  x: { label: 'X', handle: '@SinaDalionchain', href: 'https://x.com/SinaDalionchain' },
  telegram: { label: 'Telegram', handle: '@Sinadali0X', href: 'https://t.me/Sinadali0X' },
  discord: { label: 'Discord', handle: 'SinaDali.eth' },
}

const zaxLinks: Link[] = [
  { label: 'zaxweb3.com', href: 'https://zaxweb3.com' },
  XLINK('ZaxWeb3'),
  { label: 'Discord', href: 'https://discord.gg/zaxweb3' },
]
const strayLinks: Link[] = [{ label: 'straykin.xyz', href: 'https://straykin.xyz' }, XLINK('StrayKinNFT')]
const orbitalLinks: Link[] = [
  { label: 'orbitalscan.app', href: 'https://orbitalscan.app' },
  { label: 'orbitalmine.com', href: 'https://orbitalmine.com' },
]

const en: Content = {
  about: {
    kicker: 'About',
    title: 'Self-taught in Web3 since 2019',
    body: [
      'No map and no mentor. Just NFTs, markets, communities and plenty of lessons learned the expensive way.',
      'Before Web3 I worked in sales, clothing retail, real estate, customer support and tour guiding. Different jobs, one lesson that still runs everything I build: people remember who stayed.',
    ],
    stats: [
      { n: '2019', label: 'On-chain since' },
      { n: '300+', label: 'Projects collaborated with' },
      { n: '5,000+', label: 'People taught' },
    ],
    cert: 'Blockchain Basics, Coursera, authorized by University at Buffalo and SUNY, November 2024',
    journeyTitle: 'How I got here',
    journey: [
      { y: 'Before', t: 'Sales and service', d: 'Retail, real estate, support and tour guiding. A long apprenticeship in people.' },
      { y: '2019', t: 'First on-chain', d: 'Entered Web3 and taught myself through NFTs and trading.' },
      { y: '2022', t: 'Inside projects', d: 'Started working on collabs, whitelists and launches from the inside.' },
      { y: '300+', t: 'Projects collaborated with', d: 'From small art drops to established NFT collections.' },
      { y: '2024', t: 'Certified', d: 'Blockchain Basics, Coursera, University at Buffalo and SUNY.' },
      { y: 'Now', t: 'Building', d: 'Core team at ZAXweb3, plus my own projects.', now: true },
    ],
  },
  projects: {
    title: 'Built, not just backed',
    intro: 'Working with hundreds of projects showed me what makes one last, so I started building my own.',
    items: [
      {
        name: 'ZAXweb3',
        role: 'Collab Manager Lead and Creator Lead',
        text: 'My home base. I run our partnerships end to end: who we work with, the terms, the launch, and what both communities get out of it. I also lead our creators and host our AMAs.',
        links: zaxLinks,
        mark: 'ZAX',
      },
      {
        name: 'StrayKin',
        role: 'Co-founder · NFT collection',
        text: 'A pixel-art PFP collection built on one belief: every stray finds their kin. Art by DONcrypto.',
        links: strayLinks,
        mark: 'SK',
      },
      {
        name: 'OrbitalVerse',
        role: 'Builder · Web3 ecosystem',
        text: 'One ecosystem, two products: OrbitalScan, a crypto intelligence hub for signals, early calls and alpha, and OrbitalMine, a gamified on-chain mining world.',
        links: orbitalLinks,
        mark: 'OV',
      },
    ],
  },
  builders: {
    title: 'Partnerships that outlast the hype',
    intro: 'Most of my work happens between communities: finding the right partner, agreeing on fair terms and making the launch land for both sides.',
    count: '300+',
    countLabel: 'projects collaborated with',
    known: 'A few you might know',
    more: 'and hundreds more',
    servicesTitle: 'How I can help',
    services: [
      { t: 'NFT collaborations', d: 'Partner research, outreach, negotiation and coordination. The right match, not just any match.' },
      { t: 'Web3 marketing', d: 'Campaign plans and messaging that sound like you, backed by a partner network built over years.' },
      { t: 'Community growth', d: 'Onboarding, events, support and Discord operations that keep people around after mint day.' },
      { t: 'Partnerships and launches', d: 'Clear terms, coordinated announcements, creator communication and AMA hosting.' },
    ],
    ctaTitle: 'Want to work together?',
    cta: 'Let’s talk',
  },
  learn: {
    title: 'Knowledge is the only drop that never rugs',
    intro: 'Years of bringing people into Web3, from their first wallet to their first mint, so they arrive informed and stay safe.',
    nums: [
      { n: '5,000+', label: 'Taught in group sessions' },
      { n: '500+', label: 'Artists guided into NFTs' },
      { n: '100+', label: 'Mentored one on one' },
    ],
    topicsTitle: 'What I teach',
    topics: [
      'Web3 foundations',
      'Early projects and whitelists',
      'NFT secondary markets',
      'Trading and memecoins',
      'Airdrop research',
      'Security and scam awareness',
      'Platforms and communities',
      'Artist and career guidance',
    ],
    lessonsTitle: 'Lessons',
    empty: 'The first lessons are on the way.',
  },
  news: {
    title: 'News',
    intro: 'What is happening in Web3, and what I think about it.',
    empty: 'The first posts are on the way. Follow me on X to catch them early.',
    follow: 'Follow on X',
  },
  contact: {
    title: 'Let’s build something together',
    intro: 'My DMs are open on X and Telegram. For Discord, copy my username.',
    copy: 'copy username',
    copied: 'Copied',
    newTab: 'opens in a new tab',
  },
}

const fa: Content = {
  about: {
    kicker: 'درباره من',
    title: 'خودآموخته در وب۳ از سال ۲۰۱۹',
    body: [
      'بدون نقشه و بدون استاد. فقط NFTها، بازارها، کامیونیتی‌ها و کلی درس که با هزینه‌ی زیاد یاد گرفتم.',
      'قبل از وب۳ در فروش، پوشاک، املاک، پشتیبانی مشتری و تورگردانی کار کردم. شغل‌های مختلف، اما یک درس که هنوز پشت هر چیزی است که می‌سازم: آدم‌ها کسی را به یاد می‌آورند که ماند.',
    ],
    stats: [
      { n: '۲۰۱۹', label: 'فعال در آنچین از سال' },
      { n: '+۳۰۰', label: 'پروژه‌ی همکاری‌شده' },
      { n: '+۵٬۰۰۰', label: 'نفر آموزش‌دیده' },
    ],
    cert: 'دوره‌ی Blockchain Basics از کورسرا، با تأیید University at Buffalo و SUNY، نوامبر ۲۰۲۴',
    journeyTitle: 'چطور به اینجا رسیدم',
    journey: [
      { y: 'قبل', t: 'فروش و خدمات', d: 'خرده‌فروشی، املاک، پشتیبانی و تورگردانی. یک دوره‌ی طولانی برای شناختن آدم‌ها.' },
      { y: '۲۰۱۹', t: 'اولین قدم در آنچین', d: 'ورود به وب۳ و یادگیری خودآموز با NFT و ترید.' },
      { y: '۲۰۲۲', t: 'داخل پروژه‌ها', d: 'شروع کار روی همکاری‌ها، وایت‌لیست‌ها و لانچ‌ها از داخل تیم‌ها.' },
      { y: '+۳۰۰', t: 'پروژه‌ی همکاری‌شده', d: 'از دراپ‌های هنری کوچک تا کالکشن‌های شناخته‌شده‌ی NFT.' },
      { y: '۲۰۲۴', t: 'مدرک', d: 'دوره‌ی Blockchain Basics از کورسرا، University at Buffalo و SUNY.' },
      { y: 'حالا', t: 'در حال ساختن', d: 'عضو تیم اصلی ZAXweb3، در کنار پروژه‌های خودم.', now: true },
    ],
  },
  projects: {
    title: 'ساختن، نه فقط حمایت',
    intro: 'کار با صدها پروژه نشانم داد چه چیزی یک پروژه را ماندگار می‌کند؛ برای همین شروع کردم پروژه‌های خودم را بسازم.',
    items: [
      {
        name: 'ZAXweb3',
        role: 'مسئول همکاری‌ها و مسئول کریتورها',
        text: 'خانه‌ی اصلی من. همکاری‌هایمان را از اول تا آخر پیش می‌برم: با چه کسی کار کنیم، شرایط همکاری، لانچ و اینکه هر دو کامیونیتی چه چیزی به دست می‌آورند. کریتورهای تیم را هم هدایت می‌کنم و میزبان AMAهایمان هستم.',
        links: zaxLinks,
        mark: 'ZAX',
      },
      {
        name: 'StrayKin',
        role: 'هم‌بنیان‌گذار · کالکشن NFT',
        text: 'یک کالکشن PFP پیکسل‌آرت با یک باور: هر سرگردانی بالاخره خانواده‌اش را پیدا می‌کند. آرت از DONcrypto.',
        links: strayLinks,
        mark: 'SK',
      },
      {
        name: 'OrbitalVerse',
        role: 'بیلدر · اکوسیستم وب۳',
        text: 'یک اکوسیستم، دو محصول: OrbitalScan، مرکز اطلاعات کریپتو برای سیگنال، کال‌های زودهنگام و آلفا؛ و OrbitalMine، دنیای ماینینگ آنچین به شکل بازی.',
        links: orbitalLinks,
        mark: 'OV',
      },
    ],
  },
  builders: {
    title: 'همکاری‌هایی که از هایپ ماندگارترند',
    intro: 'بیشتر کار من بین کامیونیتی‌ها اتفاق می‌افتد: پیدا کردن شریک درست، توافق روی شرایط منصفانه و اینکه لانچ برای هر دو طرف نتیجه بدهد.',
    count: '+۳۰۰',
    countLabel: 'پروژه‌ی همکاری‌شده',
    known: 'چند نمونه که شاید بشناسید',
    more: 'و صدها پروژه‌ی دیگر',
    servicesTitle: 'چطور می‌توانم کمک کنم',
    services: [
      { t: 'همکاری‌های NFT', d: 'پیدا کردن شریک، برقراری ارتباط، مذاکره و هماهنگی. شریک درست، نه هر شریکی.' },
      { t: 'بازاریابی وب۳', d: 'برنامه‌ی کمپین و پیام‌هایی با صدای خود پروژه، با پشتوانه‌ی شبکه‌ای که در طول سال‌ها ساخته شده.' },
      { t: 'رشد کامیونیتی', d: 'ورود اعضای جدید، ایونت‌ها، پشتیبانی و مدیریت دیسکورد؛ تا آدم‌ها بعد از روز مینت هم بمانند.' },
      { t: 'همکاری و لانچ', d: 'شرایط شفاف، اعلان‌های هماهنگ، ارتباط با کریتورها و میزبانی AMA.' },
    ],
    ctaTitle: 'می‌خواهید با هم کار کنیم؟',
    cta: 'صحبت کنیم',
  },
  learn: {
    title: 'دانش تنها دراپی است که هیچ‌وقت راگ نمی‌شود',
    intro: 'سال‌هاست آدم‌ها را وارد وب۳ می‌کنم، از اولین کیف پول تا اولین مینت؛ تا آگاهانه وارد شوند و امن بمانند.',
    nums: [
      { n: '+۵٬۰۰۰', label: 'آموزش در جلسات گروهی' },
      { n: '+۵۰۰', label: 'هنرمند که وارد دنیای NFT شدند' },
      { n: '+۱۰۰', label: 'منتورینگ یک‌به‌یک' },
    ],
    topicsTitle: 'چه چیزهایی آموزش می‌دهم',
    topics: [
      'مبانی وب۳',
      'پروژه‌های اولیه و وایت‌لیست‌ها',
      'بازار ثانویه‌ی NFT',
      'ترید و میم‌کوین‌ها',
      'تحقیق برای ایردراپ‌ها',
      'امنیت و شناخت کلاهبرداری‌ها',
      'پلتفرم‌ها و کامیونیتی‌ها',
      'راهنمایی هنرمندان و مسیر شغلی',
    ],
    lessonsTitle: 'آموزش‌ها',
    empty: 'اولین آموزش‌ها در راه است.',
  },
  news: {
    title: 'اخبار',
    intro: 'اتفاقات دنیای وب۳ و نظر من درباره‌شان.',
    empty: 'اولین مطالب در راه است. برای اینکه زودتر ببینید، من را در X دنبال کنید.',
    follow: 'دنبال کردن در X',
  },
  contact: {
    title: 'بیایید با هم چیزی بسازیم',
    intro: 'دایرکت من در X و تلگرام باز است. برای دیسکورد، نام کاربری‌ام را کپی کنید.',
    copy: 'کپی نام کاربری',
    copied: 'کپی شد',
    newTab: 'در زبانه‌ی جدید باز می‌شود',
  },
}

export const CONTENT: Record<Locale, Content> = { en, fa }
