/**
 * [主题]: 缓存头与性能预算
 * [难度]: Medium
 * [前置]: 05_web_performance/02_critical_path
 *
 * 一、主题说明
 * 静态资源用「内容哈希文件名 + 长缓存」；HTML 短缓存或不缓存。
 * 性能预算：限制主包 KB，CI 可挡回归。
 *
 * 二、写法对比
 * 1. 直观版: 全部 no-cache。
 * 2. 进阶版: 按资源类型生成 Cache-Control，并检查预算。
 *
 * 三、真实用途
 * - CDN / Nginx 配置；Vite 产物带 hash 后可 immutable。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export function cacheControlNaive(_url: string): string {
  return 'no-cache'
}

export function cacheControlBetter(url: string): string {
  if (url.endsWith('.html')) return 'no-cache'
  // Vite 常见：index-a1b2c3d4.js
  if (/[.-][a-f0-9]{8}\.(js|css)$/.test(url)) return 'public,max-age=31536000,immutable'
  if (url.endsWith('.js') || url.endsWith('.css')) return 'public,max-age=3600'
  return 'public,max-age=600'
}

export type Budget = { name: string; maxKb: number }

export function checkBudgetBetter(
  sizesKb: Record<string, number>,
  budgets: Budget[],
): Array<{ name: string; ok: boolean; actual: number; maxKb: number }> {
  return budgets.map((b) => {
    const actual = sizesKb[b.name] ?? 0
    return { name: b.name, ok: actual <= b.maxKb, actual, maxKb: b.maxKb }
  })
}

export async function runTests(): Promise<void> {
  assert.equal(cacheControlNaive('/a.js'), 'no-cache')
  assert.equal(cacheControlBetter('/index.html'), 'no-cache')
  assert.equal(
    cacheControlBetter('/assets/index-a1b2c3d4.js'),
    'public,max-age=31536000,immutable',
  )
  const report = checkBudgetBetter(
    { 'assets/index.js': 180, 'assets/vendor.js': 400 },
    [
      { name: 'assets/index.js', maxKb: 200 },
      { name: 'assets/vendor.js', maxKb: 300 },
    ],
  )
  assert.equal(report[0]?.ok, true)
  assert.equal(report[1]?.ok, false)
  console.log('✅ 缓存头与预算 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 缓存头与预算 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
