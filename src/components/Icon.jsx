// Icon set from the v4 mockup (24×24, stroke = currentColor). Brand marks are filled.
const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }
const F = { fill: 'currentColor' }

const ICONS = {
  ne: [S, <path d="M7 17 17 7M8 7h9v9" />],
  e: [S, <path d="M5 12h14M13 6l6 6-6 6" />],
  w: [S, <path d="M19 12H5M11 6l-6 6 6 6" />],
  up: [S, <path d="M12 19V5M6 11l6-6 6 6" />],
  dl: [S, <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />],
  copy: [S, <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>],
  doc: [S, <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></>],
  check: [S, <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>],
  moon: [S, <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />],
  sun: [S, <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>],
  menu: [S, <path d="M4 8h16M4 16h10" />],
  x: [S, <path d="M6 6l12 12M18 6 6 18" />],
  in: [F, <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4v11H3zM9.5 9.75h3.8v1.5h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1v5.45h-4v-4.83c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55v4.91h-4z" />],
  gh: [F, <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2z" />],
  mail: [S, <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>],
  pen: [S, <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />],
  plus: [S, <path d="M12 5v14M5 12h14" />],
  trash: [S, <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />],
  upload: [S, <path d="M12 16V4M7 9l5-5 5 5M5 20h14" />],
  img: [S, <><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="9" cy="10" r="2" /><path d="m21 16-5-5-9 9" /></>],
  hand: [S, <path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11.5v-7a1.5 1.5 0 0 1 3 0V12M14 6.5a1.5 1.5 0 0 1 3 0V13M17 9.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.5a6 6 0 0 1-4.6-2.2L4.7 15a1.6 1.6 0 0 1 2.4-2.1L8 14" />],
}

export default function Icon({ name, className = 'ico' }) {
  const [attrs, body] = ICONS[name]
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...attrs}>
      {body}
    </svg>
  )
}

// Splits text into words for the CSS word animation (.split/.rise in index.css). Text stays in the HTML.
export function Words({ text, className = '' }) {
  return (
    <span className={`split ${className}`}>
      {String(text || '').split(' ').map((w, i, all) => (
        <span className="w" style={{ '--i': i }} key={i}>{w}{i < all.length - 1 ? ' ' : ''}</span>
      ))}
    </span>
  )
}
