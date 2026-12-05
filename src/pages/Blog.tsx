import { useCallback, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { MarkdownContent } from '../components/MarkdownContent'
import { ArticleOutline } from '../components/ArticleOutline'
import { useContent } from '../hooks/useContent'
import { contentService } from '../services/content-service'
import { ContentState, NotFound } from '../components/ContentState'
import './Blog.css'

const loadPosts = (signal: AbortSignal) => contentService.getPosts(signal)
const dateLabel = (date: string) => date.replace(/^(\d{4})-(\d{2})-(\d{2})$/, (_, year, month, day) => `${year}年${Number(month)}月${Number(day)}日`)

export function BlogList({ isDemo = false }: { isDemo?: boolean }) {
  const { data, loading, error, retry } = useContent(loadPosts)
  const [query, setQuery] = useState('')
  const [tag, setTag] = useState('All')
  const tags = useMemo(() => ['All', ...new Set(data?.flatMap(post => post.tags) ?? [])], [data])
  const posts = useMemo(() => {
    const search = query.toLowerCase()
    return data?.filter(post => (tag === 'All' || post.tags.includes(tag)) && `${post.title} ${post.description} ${post.tags.join(' ')}`.toLowerCase().includes(search)) ?? []
  }, [data, query, tag])
  if (loading || error || !data) return <ContentState loading={loading} error={error} retry={retry} />
  return <main className="reading-page reading-index">
    <nav className="reading-breadcrumb" aria-label="当前位置"><Link to="/">主页</Link><span aria-hidden="true">»</span><span>文章</span></nav>
    <header className="reading-index-heading"><h1>文章</h1><p>记录思考，分享学习与生活。</p></header>
    <div className="reading-filters">
      <div className="reading-topics" role="group" aria-label="按标签筛选">{tags.map(item => <button type="button" key={item} aria-pressed={tag === item} onClick={() => setTag(item)}>{item === 'All' ? '全部' : item}</button>)}</div>
      <label className="reading-search"><Search size={17} aria-hidden="true" /><input aria-label="搜索文章" placeholder="搜索文章…" value={query} onChange={event => setQuery(event.target.value)} /></label>
    </div>
    <div className="reading-posts" aria-live="polite">{posts.map(post => <Link to={`/blog/${post.slug}`} key={post.slug} className="reading-post-entry"><h2>{post.title}</h2>{post.description && <p>{post.description}</p>}<div className="reading-meta"><time dateTime={post.publishedAt}>{dateLabel(post.publishedAt)}</time><span aria-hidden="true">·</span><span>{post.readingMinutes} 分钟</span>{post.tags.length > 0 && <><span aria-hidden="true">·</span><span>{post.tags.join(' / ')}</span></>}</div></Link>)}</div>
    {posts.length === 0 && <div className="reading-empty"><p>{data.length ? '没有找到对应的文章。' : '还没有公开文章。'}</p>{data.length > 0 && <button onClick={() => { setQuery(''); setTag('All') }}>清除筛选</button>}</div>}
    {isDemo && <p className="reading-demo">示例文章</p>}
  </main>
}

export function BlogPost() {
  const { slug = '' } = useParams()
  const loadPost = useCallback((signal: AbortSignal) => contentService.getPost(slug, signal), [slug])
  const { data, loading, error, retry } = useContent(loadPost)
  if (loading || error) return <ContentState loading={loading} error={error} retry={retry} />
  if (!data) return <NotFound message="这篇文章还没有来到这里。" />
  return <main className="reading-page reading-article">
    <nav className="reading-breadcrumb" aria-label="当前位置"><Link to="/">主页</Link><span aria-hidden="true">»</span><Link to="/blog">文章</Link></nav>
    <article>
      <header className="reading-article-heading"><h1 id="reading-title">{data.title}</h1>{data.description && <p className="reading-description">{data.description}</p>}<div className="reading-meta"><time dateTime={data.publishedAt}>{dateLabel(data.publishedAt)}</time><span aria-hidden="true">·</span><span>{data.readingMinutes} 分钟</span></div></header>
      <ArticleOutline body={data.body} />
      <div className="markdown-body reading-prose">{data.body.trim() ? <MarkdownContent>{data.body}</MarkdownContent> : <p className="reading-pending">正文待补充。</p>}</div>
      {data.tags.length > 0 && <div className="reading-article-tags" aria-label="文章标签">{data.tags.map(tag => <Link to="/blog" key={tag}>{tag}</Link>)}</div>}
      <nav className="reading-article-end" aria-label="文章导航"><Link to="/blog">← 返回文章列表</Link><a href="#reading-title" onClick={event => { event.preventDefault(); document.getElementById('reading-title')?.scrollIntoView({ block: 'start' }) }}>回到顶部 ↑</a></nav>
    </article>
  </main>
}
