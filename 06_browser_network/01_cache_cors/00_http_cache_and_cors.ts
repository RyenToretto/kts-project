/**
 * [主题]: HTTP 缓存语义与 CORS 预检
 * [难度]: Medium
 * [前置]: 06_browser_network/00_fetch；05 缓存头课
 *
 * 一、主题说明
 * 浏览器缓存：Fresh → 直接用；Stale → 可条件请求（ETag/Last-Modified）。
 * CORS：跨源时简单请求直接发；非简单请求先 OPTIONS 预检。
 *
 * 二、写法对比
 * 1. 直观版: 忽略缓存，每次全量下载。
 * 2. 进阶版: 本地缓存表 + 304；判断是否需要预检。
 *
 * 三、真实用途
 * - 调不通跨域时先看预检；静态资源 304 节省带宽。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type CacheEntry = { body: string; etag: string; freshUntil: number }

export function readCacheNaive(_url: string): null {
  return null
}

export function readCacheBetter(
  store: Map<string, CacheEntry>,
  url: string,
  now: number,
): { hit: 'fresh' | 'stale' | 'miss'; entry?: CacheEntry } {
  const entry = store.get(url)
  if (!entry) return { hit: 'miss' }
  if (entry.freshUntil > now) return { hit: 'fresh', entry }
  return { hit: 'stale', entry }
}

export type CorsRequest = {
  method: string
  headers: string[]
  contentType?: string
}

/** 非简单方法或自定义头 → 需要预检。 */
export function needsPreflightBetter(req: CorsRequest): boolean {
  const simpleMethod = ['GET', 'HEAD', 'POST'].includes(req.method.toUpperCase())
  if (!simpleMethod) return true
  const forbiddenHeader = req.headers.some(
    (h) => !['accept', 'accept-language', 'content-language', 'content-type'].includes(h.toLowerCase()),
  )
  if (forbiddenHeader) return true
  if (req.contentType && !['application/x-www-form-urlencoded', 'multipart/form-data', 'text/plain'].includes(req.contentType)) {
    return true
  }
  return false
}

export async function runTests(): Promise<void> {
  assert.equal(readCacheNaive('/a'), null)
  const store = new Map<string, CacheEntry>([
    ['/a', { body: 'x', etag: 'W/"1"', freshUntil: 1000 }],
  ])
  assert.equal(readCacheBetter(store, '/a', 500).hit, 'fresh')
  assert.equal(readCacheBetter(store, '/a', 1500).hit, 'stale')
  assert.equal(needsPreflightBetter({ method: 'GET', headers: ['Accept'] }), false)
  assert.equal(
    needsPreflightBetter({ method: 'POST', headers: ['Content-Type'], contentType: 'application/json' }),
    true,
  )
  assert.equal(needsPreflightBetter({ method: 'PUT', headers: [] }), true)
  console.log('✅ HTTP 缓存与 CORS 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 缓存与 CORS ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
