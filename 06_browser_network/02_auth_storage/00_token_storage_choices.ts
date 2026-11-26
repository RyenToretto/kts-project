/**
 * [主题]: 鉴权凭据存放（Cookie vs localStorage）
 * [难度]: Medium
 * [前置]: 06_browser_network/00_fetch
 *
 * 一、主题说明
 * Token 放哪决定 XSS/CSRF 风险面：
 * - localStorage：JS 可读，XSS 可偷；不随请求自动带，CSRF 面小。
 * - HttpOnly Cookie：JS 读不到，抗 XSS 偷票；但要防 CSRF。
 *
 * 二、写法对比
 * 1. 直观版: 一律 localStorage。
 * 2. 进阶版: 按威胁模型推荐策略，并模拟 Authorization 头装配。
 *
 * 三、真实用途
 * - 登录态设计；面试高频安全题。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type StorageChoice = 'localStorage' | 'sessionStorage' | 'httpOnly-cookie'

export function chooseNaive(): StorageChoice {
  return 'localStorage'
}

export function chooseBetter(options: {
  mustSurviveTabClose: boolean
  xssThreatHigh: boolean
}): StorageChoice {
  if (options.xssThreatHigh) return 'httpOnly-cookie'
  if (!options.mustSurviveTabClose) return 'sessionStorage'
  return 'localStorage'
}

export function buildAuthHeaderBetter(token: string | null): Record<string, string> {
  if (!token) return {}
  return { Authorization: `Bearer ${token}` }
}

/** 极简内存「存储」模拟。 */
export function createMemoryStorageBetter() {
  const map = new Map<string, string>()
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v)
    },
    removeItem: (k: string) => {
      map.delete(k)
    },
  }
}

export async function runTests(): Promise<void> {
  assert.equal(chooseNaive(), 'localStorage')
  assert.equal(chooseBetter({ mustSurviveTabClose: true, xssThreatHigh: true }), 'httpOnly-cookie')
  assert.equal(chooseBetter({ mustSurviveTabClose: false, xssThreatHigh: false }), 'sessionStorage')
  assert.deepEqual(buildAuthHeaderBetter('abc'), { Authorization: 'Bearer abc' })
  const s = createMemoryStorageBetter()
  s.setItem('token', 't1')
  assert.equal(s.getItem('token'), 't1')
  console.log('✅ 鉴权存储选择 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 鉴权存储 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
