import CodeBlock from './CodeBlock.jsx'
import { resolveImageSrc, safeHref } from '../lib/helpers.js'

export default function ArticleBody({ blocks }) {
  const safeBlocks = Array.isArray(blocks) ? blocks : []
  return (
    <div className="a-prose">
      {safeBlocks.map((block, i) => {
        const text = typeof block?.text === 'string' ? block.text : ''
        switch (block?.type) {
          case 'heading':
            return <h2 key={i}>{text}</h2>
          case 'blockquote':
            return <blockquote key={i}>{text}</blockquote>
          case 'pullquote':
            return <p key={i} className="pull">{text}</p>
          case 'image':
            return (
              <figure key={i}>
                <img src={resolveImageSrc(block.url)} alt={block.caption || ''} loading="lazy" />
                {block.caption && <figcaption>{block.caption}</figcaption>}
              </figure>
            )
          case 'code':
            return <CodeBlock key={i} code={text} lang={block.lang} label={block.caption} />
          case 'link': {
            const href = safeHref(block.url)
            if (!href) return null
            return (
              <p key={i}>
                <a className="inline-link" href={href} target="_blank" rel="noopener noreferrer">{text || href}</a>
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
