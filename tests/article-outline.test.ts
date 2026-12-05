import assert from 'node:assert/strict'
import { test } from 'node:test'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import { articleOutline, remarkArticleAnchors } from '../src/lib/article-outline'

test('article outline handles Chinese, inline formatting, duplicate and setext headings', () => {
  const markdown = '# 开始\n\n## **阅读**与 `code`\n\n## 阅读与 code\n\n小节\n---\n\n#### 细节'
  assert.deepEqual(articleOutline(markdown), [
    { id: 'article-section-1', title: '开始', depth: 1 },
    { id: 'article-section-2', title: '阅读与 code', depth: 2 },
    { id: 'article-section-3', title: '阅读与 code', depth: 2 },
    { id: 'article-section-4', title: '小节', depth: 2 },
  ])
  const processor = unified().use(remarkParse).use(remarkArticleAnchors)
  const tree = processor.parse(markdown)
  processor.runSync(tree)
  const actual = tree.children.filter(node => node.type === 'heading').map(node => node.data?.hProperties?.id)
  assert.deepEqual(actual, ['article-section-1', 'article-section-2', 'article-section-3', 'article-section-4', 'article-section-5'])
})

test('article outline excludes code examples and quoted headings', () => {
  assert.deepEqual(articleOutline('```md\n# 假标题\n```\n\n    ## 缩进代码\n\n> ## 引用标题\n\n## 正文标题'), [
    { id: 'article-section-1', title: '正文标题', depth: 2 },
  ])
  assert.deepEqual(articleOutline(''), [])
})
