/**
 * [主题]: Fetch 请求生命周期与超时取消
 * [难度]: Easy
 * [前置]: Promise；02_testing Mock；RxJS 取消直觉
 *
 * 一、主题说明
 * fetch = 发请求 → 拿 Response → 再 parse body。可与 AbortController 取消（对齐 RxJS unsubscribe）。
 *
 * 二、写法对比
 * 1. 直观版: 裸 fetch 封装。
 * 2. 进阶版: 超时 + 统一错误类型。
 *
 * 三、真实用途
 * - 所有前端 API 层；配合 00_rxjs 的 switchMap 取消过期请求。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type HttpResult<T> = { ok: true; data: T } | { ok: false; error: string }

export async function getJsonNaive<T>(
  fetchImpl: (url: string) => Promise<{ ok: boolean; json: () => Promise<T>; status: number }>,
  url: string,
): Promise<T> {
  const res = await fetchImpl(url)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

export async function getJsonBetter<T>(
  fetchImpl: (
    url: string,
    init?: { signal?: AbortSignal },
  ) => Promise<{ ok: boolean; json: () => Promise<T>; status: number }>,
  url: string,
  timeoutMs: number,
): Promise<HttpResult<T>> {
  const ac = new AbortController()
  const timer = setTimeout(() => ac.abort(), timeoutMs)
  try {
    const res = await fetchImpl(url, { signal: ac.signal })
    if (!res.ok) return { ok: false, error: `HTTP ${res.status}` }
    return { ok: true, data: await res.json() }
  } catch (e) {
    const msg = e instanceof Error && e.name === 'AbortError' ? 'timeout' : String(e)
    return { ok: false, error: msg }
  } finally {
    clearTimeout(timer)
  }
}

export async function runTests(): Promise<void> {
  const okFetch = async () => ({
    ok: true,
    status: 200,
    json: async () => ({ id: 1 }),
  })
  assert.deepEqual(await getJsonNaive(okFetch, '/a'), { id: 1 })

  const slow = async (_u: string, init?: { signal?: AbortSignal }) => {
    await new Promise<void>((resolve, reject) => {
      const t = setTimeout(resolve, 50)
      init?.signal?.addEventListener('abort', () => {
        clearTimeout(t)
        const err = new Error('aborted')
        err.name = 'AbortError'
        reject(err)
      })
    })
    return { ok: true, status: 200, json: async () => ({ id: 2 }) }
  }
  const r = await getJsonBetter(slow, '/slow', 10)
  assert.equal(r.ok, false)
  if (!r.ok) assert.equal(r.error, 'timeout')
  console.log('✅ Fetch 生命周期 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} Fetch 生命周期 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
