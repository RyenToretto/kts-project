/**
 * [主题]: tRPC 风格的过程路由（端到端类型思想）
 * [难度]: Hard
 * [前置]: 11_typed_api 前几课；07 BFF 路由
 *
 * 一、主题说明
 * tRPC：前后端共享 router 类型，调用 `client.user.byId.query({id})` 时入参/出参都有类型。
 * 本课用「同一 router 定义」在进程内调用，演示端到端类型思想（不引入 tRPC 包）。
 *
 * 二、写法对比
 * 1. 直观版: 字符串 path + any。
 * 2. 进阶版: procedure 字典，client 代理按 key 调用。
 *
 * 三、真实用途
 * - 全栈 TS 单体/BFF；若团队仍是 REST，保持类型化 client + zod 即可。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type Proc<I, O> = (input: I) => Promise<O>

export function createRouterBetter<T extends Record<string, Proc<never, unknown>>>(procs: T) {
  return procs
}

export function createClientBetter<T extends Record<string, Proc<never, unknown>>>(router: T) {
  return {
    async call<K extends keyof T>(
      key: K,
      input: Parameters<T[K]>[0],
    ): Promise<Awaited<ReturnType<T[K]>>> {
      return router[key]!(input) as Promise<Awaited<ReturnType<T[K]>>>
    },
  }
}

export async function runTests(): Promise<void> {
  const router = createRouterBetter({
    'user.byId': async (input: { id: string }) => ({ id: input.id, name: '小明' }),
    'health.check': async (_input: Record<string, never>) => ({ ok: true as const }),
  })
  const client = createClientBetter(router)
  assert.deepEqual(await client.call('user.byId', { id: 'u1' }), { id: 'u1', name: '小明' })
  assert.deepEqual(await client.call('health.check', {}), { ok: true })
  console.log('✅ tRPC 风格过程路由 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} tRPC 风格路由 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
