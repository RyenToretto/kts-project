/**
 * [主题]: Web Vitals（LCP / INP / CLS）如何解读
 * [难度]: Easy
 * [前置]: 04_framework_mastery；能打开 Chrome Performance 面板更佳
 *
 * 一、主题说明
 * 核心 Web 指标衡量「用户感受到的快慢」：
 * - LCP：最大内容绘制（首屏主图/标题多久出来）
 * - INP：交互到下一帧绘制的延迟（点击是否卡）
 * - CLS：布局偏移（读着读着内容跳一下）
 * 本课用阈值函数把原始测量值打成 good / needs-improvement / poor。
 *
 * 二、写法对比
 * 1. 直观版: 手写 if 阈值。
 * 2. 进阶版: 阈值表驱动，便于跟官方文档同步。
 *
 * 三、真实用途
 * - 性能预算、埋点看板、面试「你怎么优化」的量化语言。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type Rating = 'good' | 'needs-improvement' | 'poor'

export function rateLcpNaive(ms: number): Rating {
  if (ms <= 2500) return 'good'
  if (ms <= 4000) return 'needs-improvement'
  return 'poor'
}

export type Threshold = { good: number; poor: number }

export const VITAL_THRESHOLDS: Record<'LCP' | 'INP' | 'CLS', Threshold> = {
  LCP: { good: 2500, poor: 4000 },
  INP: { good: 200, poor: 500 },
  CLS: { good: 0.1, poor: 0.25 },
}

export function rateVitalBetter(name: keyof typeof VITAL_THRESHOLDS, value: number): Rating {
  const t = VITAL_THRESHOLDS[name]
  if (value <= t.good) return 'good'
  if (value <= t.poor) return 'needs-improvement'
  return 'poor'
}

export async function runTests(): Promise<void> {
  assert.equal(rateLcpNaive(2000), 'good')
  assert.equal(rateVitalBetter('LCP', 3000), 'needs-improvement')
  assert.equal(rateVitalBetter('INP', 180), 'good')
  assert.equal(rateVitalBetter('CLS', 0.3), 'poor')
  console.log('✅ Web Vitals 评分 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} Web Vitals ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
