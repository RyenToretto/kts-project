/**
 * [主题]: 客户端路由基础（不引入 react-router 也能懂）
 * [难度]: Medium
 * [前置]: 04_framework_mastery/00_jsx_components；03 代码分割课
 *
 * 一、主题说明
 * SPA 路由 = 根据 URL path 决定渲染哪个页面组件，并用 history API 切换，避免整页刷新。
 * react-router 等库都是在此模型上加嵌套路由、loader、懒加载。
 *
 * 二、写法对比
 * 1. 直观版: if/else 按 path 返回字符串页面名。
 * 2. 进阶版: 路由表 + 参数匹配 + 导航栈。
 *
 * 三、真实用途
 * - 中型 SPA 必备；与鉴权守卫、懒加载 chunk 联动。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export function matchNaive(path: string): string {
  if (path === '/') return 'Home'
  if (path === '/about') return 'About'
  return 'NotFound'
}

export type Route = {
  path: string
  page: string
}

export type Match = { page: string; params: Record<string, string> }

/** 把 `/users/:id` 编译成正则。 */
export function matchRouteBetter(routes: Route[], path: string): Match {
  for (const r of routes) {
    const keys: string[] = []
    const pattern = r.path
      .split('/')
      .map((seg) => {
        if (seg.startsWith(':')) {
          keys.push(seg.slice(1))
          return '([^/]+)'
        }
        return seg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      })
      .join('/')
    const re = new RegExp(`^${pattern}$`)
    const m = path.match(re)
    if (!m) continue
    const params: Record<string, string> = {}
    keys.forEach((k, i) => {
      params[k] = m[i + 1] ?? ''
    })
    return { page: r.page, params }
  }
  return { page: 'NotFound', params: {} }
}

export function createMemoryHistoryBetter(initial = '/') {
  const stack = [initial]
  let index = 0
  return {
    get path() {
      return stack[index]!
    },
    push(path: string) {
      stack.splice(index + 1)
      stack.push(path)
      index = stack.length - 1
    },
    back() {
      if (index > 0) index -= 1
    },
  }
}

export async function runTests(): Promise<void> {
  assert.equal(matchNaive('/about'), 'About')
  assert.equal(matchNaive('/x'), 'NotFound')

  const routes: Route[] = [
    { path: '/', page: 'Home' },
    { path: '/users/:id', page: 'User' },
    { path: '/users/:id/posts/:postId', page: 'Post' },
  ]
  assert.deepEqual(matchRouteBetter(routes, '/users/u42'), {
    page: 'User',
    params: { id: 'u42' },
  })
  assert.equal(matchRouteBetter(routes, '/users/u1/posts/p9').params['postId'], 'p9')

  const h = createMemoryHistoryBetter('/')
  h.push('/users/1')
  h.push('/about')
  assert.equal(h.path, '/about')
  h.back()
  assert.equal(h.path, '/users/1')
  console.log('✅ 客户端路由基础 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 客户端路由基础 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
