/**
 * [主题]: 长任务切片（避免阻塞主线程）
 * [难度]: Medium
 * [前置]: 05_web_performance/00_vitals；async/await
 *
 * 一、主题说明
 * 主线程连续忙碌 >50ms 即「长任务」，会拖垮 INP。
 * 优化思路：把大循环切成小块，块间 `await` 让出事件循环（真实浏览器还可用 scheduler.yield）。
 *
 * 二、写法对比
 * 1. 直观版: 一次同步算完。
 * 2. 进阶版: 按 chunkSize 切片，记录「让出」次数。
 *
 * 三、真实用途
 * - 大列表预处理、客户端 JSON 转换、加密/压缩前的准备。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export function sumSyncNaive(nums: number[]): number {
  return nums.reduce((a, b) => a + b, 0)
}

export async function sumChunkedBetter(
  nums: number[],
  chunkSize: number,
): Promise<{ total: number; yields: number }> {
  let total = 0
  let yields = 0
  for (let i = 0; i < nums.length; i += chunkSize) {
    const slice = nums.slice(i, i + chunkSize)
    total += slice.reduce((a, b) => a + b, 0)
    if (i + chunkSize < nums.length) {
      yields += 1
      await Promise.resolve() // 让出微任务队列，模拟 yield
    }
  }
  return { total, yields }
}

export async function runTests(): Promise<void> {
  const nums = Array.from({ length: 100 }, (_, i) => i + 1)
  assert.equal(sumSyncNaive(nums), 5050)
  const r = await sumChunkedBetter(nums, 30)
  assert.equal(r.total, 5050)
  assert.equal(r.yields, 3)
  console.log('✅ 长任务切片 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 长任务切片 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
