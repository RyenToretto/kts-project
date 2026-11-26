/**
 * [主题]: Mock 函数与假 API（MSW 思想的迷你版）
 * [难度]: Medium
 * [前置]: 02_testing/00_unit_basics；Promise
 *
 * 一、主题说明
 * 单测不应打真实网络。Vitest 有 `vi.fn()`；MSW 在网络层拦截。
 * 本课先实现可记录调用的 mockFn，再做一个按 path 返回数据的假 fetch。
 *
 * 二、写法对比
 * 1. 直观版: 手写 stub 对象。
 * 2. 进阶版: mockFn + 路由表（接近 MSW handlers）。
 *
 * 三、真实用途
 * - 测「点击登录后调用了哪次 API、参数是什么」。
 * - 进阶再到 MSW：同一套 handlers 可给浏览器联调复用。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type MockFn<T extends (...args: never[]) => unknown> = T & {
  calls: Array<Parameters<T>>
  mockReturnValue: (value: ReturnType<T>) => void
}

/** 进阶版：可记录调用与设定返回值的 mock。 */
export function mockFnBetter<T extends (...args: never[]) => unknown>(
  impl?: T,
): MockFn<T> {
  let returnValue: ReturnType<T> | undefined
  let hasReturn = false
  const calls: Array<Parameters<T>> = []
  const fn = ((...args: Parameters<T>) => {
    calls.push(args)
    if (hasReturn) return returnValue as ReturnType<T>
    if (impl) return impl(...args) as ReturnType<T>
    return undefined as ReturnType<T>
  }) as MockFn<T>
  fn.calls = calls
  fn.mockReturnValue = (value) => {
    returnValue = value
    hasReturn = true
  }
  return fn
}

export type ApiHandler = {
  method: 'GET' | 'POST'
  path: string
  response: unknown
}

/** 假 fetch：按 method+path 匹配 handlers。 */
export function createFakeFetch(handlers: ApiHandler[]) {
  return async (url: string, init?: { method?: string }): Promise<{ json: () => Promise<unknown> }> => {
    const method = (init?.method ?? 'GET').toUpperCase() as 'GET' | 'POST'
    const path = url.replace(/^https?:\/\/[^/]+/, '')
    const hit = handlers.find((h) => h.method === method && h.path === path)
    if (!hit) throw new Error(`未 mock 的请求: ${method} ${path}`)
    return { json: async () => hit.response }
  }
}

export async function loadUserName(
  fetchImpl: (url: string, init?: { method?: string }) => Promise<{ json: () => Promise<unknown> }>,
  id: string,
): Promise<string> {
  const res = await fetchImpl(`/api/users/${id}`)
  const data = (await res.json()) as { name: string }
  return data.name
}

export async function runTests(): Promise<void> {
  const spy = mockFnBetter<(n: number) => number>((n) => n + 1)
  assert.equal(spy(1), 2)
  spy.mockReturnValue(100)
  assert.equal(spy(9), 100)
  assert.deepEqual(spy.calls, [[1], [9]])

  const fetchImpl = createFakeFetch([
    { method: 'GET', path: '/api/users/u1', response: { name: '小明' } },
  ])
  assert.equal(await loadUserName(fetchImpl, 'u1'), '小明')
  await assert.rejects(() => loadUserName(fetchImpl, 'missing'))
  console.log('✅ Mock 与假 API 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} Mock 与假 API ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
