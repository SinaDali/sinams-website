import Link from 'next/link'

export default function SubPage({ locale, kicker, title, intro, back, children }: { locale: string; kicker: string; title: string; intro: string; back: string; children: React.ReactNode }) {
  return (
    <div className="sub">
      <div className="sub-grid" aria-hidden="true" />
      <div className="sub-in">
        <Link className="sub-back" href={`/${locale}`}>
          <svg className="icon" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
          {back}
        </Link>
        <p className="kicker">{kicker}</p>
        <h1 className="sub-title">{title}</h1>
        <p className="body">{intro}</p>
        {children}
      </div>
    </div>
  )
}
