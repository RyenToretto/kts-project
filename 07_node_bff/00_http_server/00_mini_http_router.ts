/**
 * [主题]: Node BFF 迷你 HTTP 路由（不引入框架）
 * [难度]: Easy
 * [前置]: 06_browser_network；Node 基础即可
 *
 * 一、主题说明
 * BFF（Backend for Frontend）= 前端专属的薄后端：聚合下游 API、藏密钥、统一鉴权。
 * 本课用纯函数路由表模拟 Node http 服务器的「method+path → handler」。
 *
 * 二、写法对比
 * 1. 直观版: if/else 字符串匹配。
 * 2. 进阶版: 路由表 + 参数 + 状态码。
 *
 * 三、真实用途
 * - 本地联调、Serverless 函数、Hono/Express 的底层模型。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type Req = { method: string; path: string; headers?: Record<string, string> }
export type Res = { status: number; body: unknown }

export function handleNaive(req: Req): Res {
  if (req.method === 'GET' && req.path === '/health') return { status: 200, body: { ok: true } }
  return { status: 404, body: { error: 'not found' } }
}

export type Handler = (req: Req, params: Record<string, string>) => Res

export type Route = { method: string; path: string; handler: Handler }

export function matchBetter(routes: Route[], req: Req): Res {
  for (const r of routes) {
    if (r.method !== req.method) continue
    const keys: string[] = []
    const re = new RegExp(
      `^${r.path
        .split('/')
        .map((seg) => {
          if (seg.startsWith(':')) {
            keys.push(seg.slice(1))
            return '([^/]+)'
          }
          return seg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        })
        .join('/')}$`,
    )
    const m = req.path.match(re)
    if (!m) continue
    const params: Record<string, string> = {}
    keys.forEach((k, i) => {
      params[k] = m[i + 1] ?? ''
    })
    return r.handler(req, params)
  }
  return { status: 404, body: { error: 'not found' } }
}

export async function runTests(): Promise<void> {
  assert.equal(handleNaive({ method: 'GET', path: '/health' }).status, 200)
  const routes: Route[] = [
    {
      method: 'GET',
      path: '/users/:id',
      handler: (_req, params) => ({ status: 200, body: { id: params['id'] } }),
    },
  ]
  assert.deepEqual(matchBetter(routes, { method: 'GET', path: '/users/u9' }).body, { id: 'u9' })
  assert.equal(matchBetter(routes, { method: 'POST', path: '/users/u9' }).status, 404)
  console.log('✅ 迷你 HTTP 路由 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 迷你 HTTP 路由 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
