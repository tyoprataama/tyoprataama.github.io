import { useState } from 'react'
import { Highlight, Prism } from 'prism-react-renderer'
import { Check, Copy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useLanguage } from '../context/LanguageContext.jsx'

// shortcut: minimal bash grammar (comments, strings, variables, common commands); switch to
// prismjs/components/prism-bash if shell snippets need more than this.
Prism.languages.bash ??= {
  comment: { pattern: /(^|\s)#.*/, lookbehind: true },
  string: /(["'])(?:\\.|(?!\1)[^\\\r\n])*\1/,
  variable: /\$\{?\w+\}?/,
  function: {
    pattern: /(^|[;&|]\s*)(?:npm|npx|yarn|pnpm|node|git|cd|ls|cat|echo|mkdir|rm|cp|mv|curl|sudo)\b/m,
    lookbehind: true,
  },
  operator: /&&|\|\||[|;>]/,
}

// Order shown in the admin language picker.
export const CODE_LANGUAGES = [
  'plaintext', 'bash', 'javascript', 'jsx', 'typescript', 'tsx', 'json',
  'markup', 'css', 'sql', 'python', 'yaml', 'markdown',
]

// Colours live in index.css (.code-block) so they follow the light/dark class without a re-render.
const noInlineColors = { plain: {}, styles: [] }

async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value)
    return
  } catch {
    // In-app browsers (LinkedIn, Instagram) often block the Clipboard API; fall back below.
  }
  const focused = document.activeElement
  const area = document.createElement('textarea')
  area.value = value
  area.setAttribute('readonly', '')
  area.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
  document.body.appendChild(area)
  area.select()
  const ok = document.execCommand('copy')
  area.remove()
  focused?.focus()
  if (!ok) throw new Error('copy failed')
}

function CopyButton({ value }) {
  const { language } = useLanguage()
  const [copied, setCopied] = useState(false)
  const isEn = language === 'en'
  const label = copied ? (isEn ? 'Copied' : 'Tersalin') : isEn ? 'Copy code' : 'Salin kode'
  const copy = async () => {
    try {
      await copyText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      alert(isEn ? 'Copy failed. Select the code and copy it manually.' : 'Gagal menyalin. Pilih kodenya lalu salin manual.')
    }
  }
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="size-8 shrink-0 text-[var(--code-muted)] hover:bg-[var(--code-hover)] hover:text-[var(--code-fg)]"
      onClick={copy}
      aria-label={label}
      title={label}
    >
      {copied ? <Check className="text-[var(--code-type)]" /> : <Copy />}
      <span className="sr-only" aria-live="polite">{copied ? label : ''}</span>
    </Button>
  )
}

export default function CodeBlock({ code, lang, label, className }) {
  const language = CODE_LANGUAGES.includes(lang) ? lang : 'plaintext'
  return (
    <figure
      className={cn('code-block not-prose my-9 overflow-hidden rounded-[14px] border', className)}
    >
      <figcaption className="flex items-center justify-between gap-3 border-b py-1 pl-4 pr-1.5 font-mono text-[0.75rem]">
        <span className="truncate">{label || language}</span>
        <CopyButton value={code} />
      </figcaption>
      <Highlight code={code} language={language} theme={noInlineColors}>
        {({ tokens, getLineProps, getTokenProps }) => (
          // Long snippets scroll inside the block both ways instead of stretching the article.
          <pre tabIndex={0} className="m-0 max-h-[28rem] overflow-auto p-4 font-mono text-[0.86rem] leading-[1.7]">
            <code>
              {tokens.map((line, i) => (
                <div key={i} {...getLineProps({ line })}>
                  {line.map((token, k) => (
                    <span key={k} {...getTokenProps({ token })} />
                  ))}
                </div>
              ))}
            </code>
          </pre>
        )}
      </Highlight>
    </figure>
  )
}
