import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import { COPY, LOCALES, dirOf, isLocale } from '@/lib/i18n'
import Header from '@/components/Header'
import '../globals.css'

export const viewport: Viewport = { themeColor: '#07080c' }

export const metadata: Metadata = {
  metadataBase: new URL('https://sinams.com'),
  title: 'Sina Dali · Builder in Web3, AI & tech',
  description: 'Sina Dali (Sina Mokri Salmasi): self-taught builder in Web3, AI and tech since 2019, core team at ZAXweb3, 300+ projects collaborated with.',
  openGraph: { title: 'Sina Dali', description: 'Community first. Loyalty always. Build forever.', url: 'https://sinams.com' },
  alternates: { languages: Object.fromEntries(LOCALES.map((l) => [l, `/${l}`])) },
}

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return (
    <html lang={locale} dir={dirOf(locale)}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Tektur:wght@400;500;600;700;800&family=Sora:wght@300;400;500;600&family=Vazirmatn:wght@300;400;500;700;800&display=swap"
        />
        <link rel="preload" href="/env/sunset.hdr" as="fetch" crossOrigin="anonymous" />
      </head>
      <body>
        <a className="skip" href="#builder">{COPY[locale].ui.skip}</a>
        <Header locale={locale} />
        <main id="main">{children}</main>
      </body>
    </html>
  )
}
