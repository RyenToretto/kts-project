/**
 * [主题]: 响应缓存与实体规范化
 * [难度]: Medium
 * [前置]: 11_typed_api/00_rest_client；01 Record/工具类型
 *
 * 一、主题说明
 * 列表接口常返回嵌套重复对象。规范化：按 id 存实体表，列表只存 id 数组。
 * React Query / Redux 都用类似思想减少重复与更新成本。
 *
 * 二、写法对比
 * 1. 直观版: 原样缓存数组。
 * 2. 进阶版: entities + ids。
 *
 * 三、真实用途
 * - 详情页与列表共享同一用户实体；推送更新一处即可。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type Post = { id: string; title: string; author: { id: string; name: string } }

export function cacheListNaive(posts: Post[]): Post[] {
  return posts
}

export type Normalized = {
  posts: Record<string, { id: string; title: string; authorId: string }>
  users: Record<string, { id: string; name: string }>
  postIds: string[]
}

export function normalizeBetter(posts: Post[]): Normalized {
  const out: Normalized = { posts: {}, users: {}, postIds: [] }
  for (const p of posts) {
    out.postIds.push(p.id)
    out.posts[p.id] = { id: p.id, title: p.title, authorId: p.author.id }
    out.users[p.author.id] = p.author
  }
  return out
}

export function selectPostBetter(n: Normalized, id: string) {
  const post = n.posts[id]
  if (!post) return null
  const author = n.users[post.authorId]
  if (!author) return null
  return { id: post.id, title: post.title, author }
}

export async function runTests(): Promise<void> {
  const posts: Post[] = [
    { id: 'p1', title: 'A', author: { id: 'u1', name: '小明' } },
    { id: 'p2', title: 'B', author: { id: 'u1', name: '小明' } },
  ]
  assert.equal(cacheListNaive(posts).length, 2)
  const n = normalizeBetter(posts)
  assert.equal(Object.keys(n.users).length, 1)
  assert.equal(selectPostBetter(n, 'p2')?.author.name, '小明')
  console.log('✅ 实体规范化 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 实体规范化 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
