/**
 * [主题]: 关键渲染路径与资源优先级
 * [难度]: Medium
 * [前置]: 05_web_performance/00_vitals；03 代码分割
 *
 * 一、主题说明
 * 首屏 LCP 依赖「关键 CSS/字体/主图」尽早到达。
 * preload / preconnect / defer / async 影响发现与下载顺序。
 *
 * 二、写法对比
 * 1. 直观版: 所有脚本当 blocking。
 * 2. 进阶版: 按 hint 计算可并行下载集合与阻塞集合。
 *
 * 三、真实用途
 * - 给 LCP 图加 fetchpriority=high；非关键脚本 defer。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type Resource = {
  url: string
  kind: 'script' | 'style' | 'image' | 'font'
  hint?: 'preload' | 'preconnect' | 'defer' | 'blocking'
}

export function blockingScriptsNaive(resources: Resource[]): string[] {
  return resources.filter((r) => r.kind === 'script').map((r) => r.url)
}

export function planPriorityBetter(resources: Resource[]): {
  preload: string[]
  blocking: string[]
  deferred: string[]
} {
  const preload = resources.filter((r) => r.hint === 'preload').map((r) => r.url)
  const blocking = resources
    .filter((r) => r.kind === 'style' || (r.kind === 'script' && r.hint !== 'defer'))
    .map((r) => r.url)
  const deferred = resources
    .filter((r) => r.kind === 'script' && r.hint === 'defer')
    .map((r) => r.url)
  return { preload, blocking, deferred }
}

export async function runTests(): Promise<void> {
  const resources: Resource[] = [
    { url: '/app.css', kind: 'style', hint: 'blocking' },
    { url: '/hero.jpg', kind: 'image', hint: 'preload' },
    { url: '/app.js', kind: 'script', hint: 'defer' },
    { url: '/analytics.js', kind: 'script', hint: 'defer' },
    { url: '/boot.js', kind: 'script', hint: 'blocking' },
  ]
  assert.equal(blockingScriptsNaive(resources).length, 3)
  const plan = planPriorityBetter(resources)
  assert.deepEqual(plan.preload, ['/hero.jpg'])
  assert.ok(plan.blocking.includes('/app.css'))
  assert.ok(plan.blocking.includes('/boot.js'))
  assert.equal(plan.deferred.length, 2)
  console.log('✅ 资源优先级 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 资源优先级 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
