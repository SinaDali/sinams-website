'use client'

import { useState } from 'react'

export default function CopyButton({ value, label, hint, copied }: { value: string; label: string; hint: string; copied: string }) {
  const [done, setDone] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
    } catch {}
    setDone(true)
    setTimeout(() => setDone(false), 1800)
  }
  return (
    <button className="channel" type="button" onClick={copy}>
      <b>{label}</b>
      <span dir="ltr">{value}</span>
      <span className="sr">, {hint}</span>
      <span className="copied" aria-live="polite">{done ? copied : ''}</span>
      <svg className="icon" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
        <path d={done ? 'm5 12 5 5L20 7' : 'M9 9h11v11H9zM15 9V4H4v11h5'} />
      </svg>
    </button>
  )
}
