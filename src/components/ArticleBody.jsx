import { resolveImageSrc } from '../lib/helpers.js'

export default function ArticleBody({ blocks }) {
  const safeBlocks = Array.isArray(blocks) ? blocks : []
  return (
    <div className="prose prose-lg max-w-none dark:prose-invert prose-headings:font-sans prose-headings:font-normal prose-headings:tracking-[-0.025em] prose-headings:text-ink prose-p:leading-[1.82] prose-p:text-ink-secondary prose-strong:text-ink prose-a:text-accent prose-blockquote:border-accent prose-blockquote:not-italic prose-blockquote:text-ink prose-img:rounded-[18px]">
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
                className="not-prose relative my-9 overflow-hidden rounded-[20px] border border-line bg-surface py-6 pl-14 pr-7"
              >
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-0 bottom-0 w-1 bg-accent"
                />
                <span
                  aria-hidden="true"
                  className="absolute left-4 top-2 select-none text-[3.4rem] leading-none text-accent opacity-25"
                >
                  &ldquo;
                </span>
                <p className="m-0 text-[1.15rem] leading-[1.68] text-ink">{text}</p>
              </blockquote>
            )

          case 'pullquote':
            return (
              <div
                key={i}
                className="not-prose my-12 rounded-[22px] border border-line bg-panel px-7 py-9 text-center"
              >
                <p className="mx-auto max-w-[580px] text-[clamp(1.32rem,2.6vw,1.65rem)] leading-[1.38] tracking-[-0.02em] text-ink">
                  {text}
                </p>
                <div className="mx-auto mt-5 h-[3px] w-10 rounded-full bg-accent" />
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
          case 'paragraph':
          default:
            return <p key={i}>{text}</p>
        }
      })}
    </div>
  )
}
