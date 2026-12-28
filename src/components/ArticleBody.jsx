import CodeBlock from './CodeBlock.jsx'
import { resolveImageSrc } from '../lib/helpers.js'

// Links come from the admin editor; allow only web/mail links so a javascript: URL never renders.
const safeHref = (url) => (/^(https?:|mailto:)/i.test(String(url || '').trim()) ? url.trim() : '')

export default function ArticleBody({ blocks }) {
  const safeBlocks = Array.isArray(blocks) ? blocks : []
  return (
    <div className="prose prose-lg max-w-none dark:prose-invert prose-headings:font-sans prose-headings:font-bold prose-headings:tracking-[-0.025em] prose-headings:text-ink prose-p:leading-[1.82] prose-p:text-ink-secondary prose-strong:text-ink prose-a:text-brand prose-blockquote:border-brand prose-blockquote:not-italic prose-blockquote:text-ink prose-img:rounded-[18px]">
      {safeBlocks.map((block, i) => {
        const text = typeof block?.text === 'string' ? block.text : ''
        switch (block.type) {
          case 'heading':
            return (
              <h2 key={i} className="mt-11 mb-4 text-[1.55rem] leading-[1.22]">
                {text}
              </h2>
            )
          case 'blockquote':
            return (
              <blockquote
                key={i}
                className="not-prose my-9 border-l-[3px] border-ink pl-6"
              >
                <p className="m-0 text-[1.15rem] leading-[1.68] text-ink">{text}</p>
              </blockquote>
            )

          case 'pullquote':
            return (
              <div
                key={i}
                className="not-prose my-12 text-center"
              >
                <p className="mx-auto max-w-[580px] text-[clamp(1.32rem,2.6vw,1.65rem)] leading-[1.38] tracking-[-0.02em] text-ink">
                  {text}
                </p>
                <div className="mx-auto mt-5 h-[3px] w-10 rounded-full bg-brand" />
              </div>
            )

          case 'image':
            return (
              <figure key={i} className="my-10">
                <div className="overflow-hidden rounded-[18px] border border-line bg-panel">
                  <img
                    src={resolveImageSrc(block.url)}
                    alt={block.caption || ''}
                    className="m-0 w-full object-cover"
                  />
                </div>
                {block.caption && (
                  <figcaption className="mt-2.5 text-center text-[0.8rem] text-ink-muted">
                    {block.caption}
                  </figcaption>
                )}
              </figure>
            )
          case 'code':
            return <CodeBlock key={i} code={text} lang={block.lang} label={block.caption} />

          case 'link': {
            const href = safeHref(block.url)
            if (!href) return null
            return (
              <p key={i}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="break-words text-brand underline underline-offset-4 hover:decoration-2"
                >
                  {text || href}
                </a>
              </p>
            )
          }

          case 'paragraph':
          default:
            return <p key={i}>{text}</p>
        }
      })}
    </div>
  )
}
