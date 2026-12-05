import { useMemo } from 'react'
import { articleOutline, scrollToArticleHeading } from '../lib/article-outline'

export function ArticleOutline({ body }: { body: string }) {
  const headings = useMemo(() => articleOutline(body), [body])
  if (headings.length < 2) return null
  const rootDepth = Math.min(...headings.map(heading => heading.depth))
  return <details className="reading-outline"><summary>目录</summary><nav aria-label="文章目录"><ol>{headings.map(heading => <li key={heading.id} style={{ paddingInlineStart: `${Math.max(0, heading.depth - rootDepth) * 16}px` }}><a href={`#${heading.id}`} onClick={event => { event.preventDefault(); scrollToArticleHeading(heading.id) }}>{heading.title}</a></li>)}</ol></nav></details>
}
