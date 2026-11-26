/**
 * [主题]: 中间件管道（日志 / 鉴权 / 业务）
 * [难度]: Medium
 * [前置]: 07_node_bff/00_http_server
 *
 * 一、主题说明
 * 中间件 = `(ctx, next) => ...`，可在前后插入横切逻辑。
 * Express / Koa / Hono 都是这个模型。
 *
 * 二、写法对比
 * 1. 直观版: 业务里手写鉴权 if。
 * 2. 进阶版: compose 中间件链。
 *
 * 三、真实用途
 * - 统一日志、鉴权、CORS、错误包装。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type Ctx = {
  req: { path: string; token?: string }
  res: { status: number; body: unknown }
  state: Record<string, unknown>
}

export type Middleware = (ctx: Ctx, next: () => Promise<void>) => Promise<void>

export async function runNaive(ctx: Ctx): Promise<void> {
  if (!ctx.req.token) {
    ctx.res = { status: 401, body: { error: 'unauthorized' } }
    return
  }
  ctx.res = { status: 200, body: { path: ctx.req.path } }
}

export function composeBetter(middlewares: Middleware[]): Middleware {
  return async (ctx, next) => {
    let index = -1
    const dispatch = async (i: number): Promise<void> => {
      if (i <= index) throw new Error('next() called multiple times')
      index = i
      const fn = middlewares[i] ?? next
      await fn(ctx, () => dispatch(i + 1))
    }
    await dispatch(0)
  }
}

export async function runTests(): Promise<void> {
  const ctx1: Ctx = { req: { path: '/x' }, res: { status: 200, body: null }, state: {} }
  await runNaive(ctx1)
  assert.equal(ctx1.res.status, 401)

  const logs: string[] = []
  const auth: Middleware = async (ctx, next) => {
    if (!ctx.req.token) {
      ctx.res = { status: 401, body: { error: 'unauthorized' } }
      return
    }
    ctx.state['user'] = 'u1'
    await next()
  }
  const logger: Middleware = async (ctx, next) => {
    logs.push(`in:${ctx.req.path}`)
    await next()
    logs.push(`out:${ctx.res.status}`)
  }
  const biz: Middleware = async (ctx, next) => {
    ctx.res = { status: 200, body: { user: ctx.state['user'] } }
    await next()
  }
  const app = composeBetter([logger, auth, biz])
  const ctx2: Ctx = {
    req: { path: '/me', token: 't' },
    res: { status: 200, body: null },
    state: {},
  }
  await app(ctx2, async () => undefined)
  assert.deepEqual(ctx2.res.body, { user: 'u1' })
  assert.deepEqual(logs, ['in:/me', 'out:200'])
  console.log('✅ 中间件管道 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 中间件管道 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
