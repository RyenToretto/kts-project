/**
 * [主题]: 代理下游 API 并注入服务端密钥
 * [难度]: Medium
 * [前置]: 07_node_bff/01_middleware；06 鉴权存储
 *
 * 一、主题说明
 * 浏览器不能拿着第三方 secret。BFF 用服务端环境变量调用下游，再把安全结果回给前端。
 *
 * 二、写法对比
 * 1. 直观版: 前端直连下游（错误示范，仅对比）。
 * 2. 进阶版: BFF 注入 API Key，屏蔽下游错误细节。
 *
 * 三、真实用途
 * - 支付/地图/AI 代理；聚合多个微服务字段。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export async function callDownstreamNaive(
  fetchImpl: (url: string, init?: { headers?: Record<string, string> }) => Promise<{ ok: boolean; json: () => Promise<unknown> }>,
  apiKeyInBrowser: string,
): Promise<unknown> {
  // 错误示范：密钥出现在浏览器侧
  const res = await fetchImpl('https://vendor.example/v1/data', {
    headers: { 'X-Api-Key': apiKeyInBrowser },
  })
  return res.json()
}

export function createBffProxyBetter(options: {
  apiKey: string
  fetchImpl: (
    url: string,
    init?: { headers?: Record<string, string> },
  ) => Promise<{ ok: boolean; status: number; json: () => Promise<unknown> }>
}) {
  return async function proxy(): Promise<{ status: number; body: unknown }> {
    try {
      const res = await options.fetchImpl('https://vendor.example/v1/data', {
        headers: { 'X-Api-Key': options.apiKey },
      })
      if (!res.ok) return { status: 502, body: { error: 'upstream_error' } }
      return { status: 200, body: await res.json() }
    } catch {
      return { status: 502, body: { error: 'upstream_unreachable' } }
    }
  }
}

export async function runTests(): Promise<void> {
  const seen: string[] = []
  const fetchImpl = async (_url: string, init?: { headers?: Record<string, string> }) => {
    seen.push(init?.headers?.['X-Api-Key'] ?? '')
    return { ok: true, status: 200, json: async () => ({ items: [1] }) }
  }
  await callDownstreamNaive(fetchImpl, 'BROWSER_SECRET')
  assert.ok(seen.includes('BROWSER_SECRET'))

  const proxy = createBffProxyBetter({ apiKey: 'SERVER_SECRET', fetchImpl })
  const r = await proxy()
  assert.equal(r.status, 200)
  assert.ok(seen.includes('SERVER_SECRET'))
  console.log('✅ 下游代理 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 下游代理 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
