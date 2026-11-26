/**
 * [主题]: Container Queries 思想
 * [难度]: Medium
 * [前置]: 09_css_design_system/01_cascade_layers；媒体查询有印象
 *
 * 一、主题说明
 * 媒体查询看「视口」；容器查询看「父容器宽度」——卡片在侧栏变窄时可自动改布局，
 * 而不依赖整页断点。
 *
 * 二、写法对比
 * 1. 直观版: 按 viewport 断点。
 * 2. 进阶版: 按 containerWidth 选择变体。
 *
 * 三、真实用途
 * - 响应式组件库；仪表盘多栏卡片。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type CardVariant = 'stack' | 'row' | 'dense'

export function variantByViewportNaive(viewportWidth: number): CardVariant {
  if (viewportWidth < 600) return 'stack'
  if (viewportWidth < 1000) return 'row'
  return 'dense'
}

export function variantByContainerBetter(containerWidth: number): CardVariant {
  if (containerWidth < 280) return 'stack'
  if (containerWidth < 480) return 'row'
  return 'dense'
}

export async function runTests(): Promise<void> {
  assert.equal(variantByViewportNaive(500), 'stack')
  // 大屏但侧栏很窄 → 容器查询仍 stack
  assert.equal(variantByContainerBetter(240), 'stack')
  assert.equal(variantByContainerBetter(360), 'row')
  assert.equal(variantByContainerBetter(520), 'dense')
  console.log('✅ Container Queries 思想 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} Container Queries ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
