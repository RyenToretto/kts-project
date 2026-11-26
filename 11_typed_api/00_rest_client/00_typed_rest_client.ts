/**
 * [主题]: 类型化 REST 客户端
 * [难度]: Medium
 * [前置]: 01_typescript；06_browser_network Fetch
 *
 * 一、主题说明
 * 给每个 API 路径声明「入参 / 出参类型」，客户端封装后调用方就有补全与检查。
 * 运行时仍可能骗你——下一课用校验补上边界。
 *
 * 二、写法对比
 * 1. 直观版: fetch + as Any。
 * 2. 进阶版: 路由表泛型 client.get/post。
 *
 * 三、真实用途
 * - 前端 API 层；OpenAPI 生成客户端的手写版心智。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type User = { id: string; name: string }

export async function getUserNaive(
  fetchImpl: (url: string) => Promise<{ json: () => Promise<unknown> }>,
  id: string,
): Promise<User> {
  const res = await fetchImpl(`/users/${id}`)
  return (await res.json()) as User
}

export type ApiMap = {
  'GET /users/:id': { params: { id: string }; result: User }
  'GET /health': { params: Record<string, never>; result: { ok: true } }
}

export function createClientBetter(
  fetchImpl: (url: string) => Promise<{ json: () => Promise<unknown> }>,
) {
  return {
    async get<K extends keyof ApiMap>(
      key: K,
      params: ApiMap[K]['params'],
    ): Promise<ApiMap[K]['result']> {
      if (key === 'GET /users/:id') {
        const id = (params as { id: string }).id
        const res = await fetchImpl(`/users/${id}`)
        return (await res.json()) as ApiMap[K]['result']
      }
      const res = await fetchImpl('/health')
      return (await res.json()) as ApiMap[K]['result']
    },
  }
}

export async function runTests(): Promise<void> {
  const fetchImpl = async (url: string) => ({
    json: async () =>
      url === '/health' ? { ok: true as const } : { id: 'u1', name: '小明' },
  })
  assert.equal((await getUserNaive(fetchImpl, 'u1')).name, '小明')
  const client = createClientBetter(fetchImpl)
  assert.deepEqual(await client.get('GET /health', {}), { ok: true })
  assert.equal((await client.get('GET /users/:id', { id: 'u1' })).id, 'u1')
  console.log('✅ 类型化 REST 客户端 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 类型化 REST 客户端 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
