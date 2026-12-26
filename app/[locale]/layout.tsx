import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import { DICTS, LOCALES, dirOf, isLocale } from '@/lib/i18n'
import Header from '@/components/Header'
import '../globals.css'

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#14110f' },
    { media: '(prefers-color-scheme: light)', color: '#f3ece0' },
  ],
}

export const metadata: Metadata = {
  metadataBase: new URL('https://sinams.com'),
  title: { default: 'Sina Dali · Web3 builder', template: '%s · Sina Dali' },
  description: 'Sina Dali (Sina Mokri Salmasi) builds in Web3 and leads collaborations at ZAXweb3. On-chain since 2019, 300+ projects collaborated with.',
  openGraph: { title: 'Sina Dali · Web3 builder', description: 'Community first. Loyalty always. Build forever.', url: 'https://sinams.com' },
  alternates: { languages: Object.fromEntries(LOCALES.map((l) => [l, `/${l}`])) },
}

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

// Runs before paint so the saved theme never flashes.
const themeScript = `try{var t=localStorage.getItem('theme');document.documentElement.dataset.theme=t==='light'?'light':'dark'}catch(e){document.documentElement.dataset.theme='dark'}`

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = DICTS[locale]
  return (
    <html lang={locale} dir={dirOf(locale)} data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600&family=VT323&family=Vazirmatn:wght@400;500;600&display=swap"
        />
      </head>
      <body>
        <a className="skip" href="#main">{t.skip}</a>
        <Header locale={locale} />
        <main id="main" tabIndex={-1}>{children}</main>
        <footer className="foot">
          <div className="wrap foot-in">
            <span>{t.copyright}</span>
            <span className="slogan" dir="ltr">Community first. Loyalty always. Build forever.</span>
          </div>
        </footer>
      </body>
    </html>
  )
}
