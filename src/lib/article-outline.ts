import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import type { Root, Nodes } from 'mdast'

export interface ArticleHeading { id: string; title: string; depth: number }

function textOf(node: Nodes): string {
  if ('value' in node && (node.type === 'text' || node.type === 'inlineCode')) return node.value
  if (node.type === 'image' || node.type === 'imageReference') return node.alt || ''
  if ('children' in node) return node.children.map(child => textOf(child)).join('')
  return ''
}

// 目录与实际正文使用同一棵 Markdown 语法树规则，排除代码块里的伪标题。
function outline(tree: Root, anchors: boolean): ArticleHeading[] {
  const headings: ArticleHeading[] = []
  for (const node of tree.children) {
    if (node.type !== 'heading') continue
    const title = textOf(node).trim()
    if (!title) continue
    const id = `article-section-${headings.length + 1}`
    headings.push({ id, title, depth: node.depth })
    if (anchors) node.data = { ...node.data, hProperties: { ...node.data?.hProperties, id } }
  }
  return headings
}

const parser = unified().use(remarkParse).use(remarkGfm)
export function articleOutline(markdown: string) {
  return outline(parser.parse(markdown), false).filter(heading => heading.depth <= 3)
}

export function remarkArticleAnchors() {
  return (tree: Root) => { outline(tree, true) }
}

export function scrollToArticleHeading(id: string) {
  const heading = document.getElementById(id)
  if (!heading) return
  heading.scrollIntoView({ block: 'start' })
  heading.tabIndex = -1
  heading.focus({ preventScroll: true })
}
