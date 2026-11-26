/**
 * [主题]: 异步与假时钟（Fake Timers）
 * [难度]: Medium
 * [前置]: Promise；02_testing/00_unit_basics
 *
 * 一、主题说明
 * debounce / 轮询 / setTimeout 若真等 300ms，测试又慢又脆。
 * Vitest 的 `vi.useFakeTimers()` 思路：把时间变成可控拨盘。
 * 本课用「可注入时钟」实现同等效果，不依赖 vitest runner，离线可跑。
 *
 * 二、写法对比
 * 1. 直观版: 真等 setTimeout（慢，仅演示）。
 * 2. 进阶版: 注入 schedule/now，测试里手动 advance。
 *
 * 三、真实用途
 * - 测搜索防抖、Toast 自动关闭、重试间隔。
 * - 与 RxJS TestScheduler「虚拟时间」思想一致。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type Scheduler = {
  now: () => number
  setTimeout: (fn: () => void, ms: number) => () => void
}

/** 真实时钟（直观版演示用）。 */
export const realScheduler: Scheduler = {
  now: () => Date.now(),
  setTimeout: (fn, ms) => {
    const id = setTimeout(fn, ms)
    return () => clearTimeout(id)
  },
}

/** 假时钟：把回调按触发时间排队。 */
export function createFakeScheduler(): Scheduler & { advance: (ms: number) => void } {
  let now = 0
  const queue: Array<{ at: number; fn: () => void }> = []
  return {
    now: () => now,
    setTimeout: (fn, ms) => {
      const item = { at: now + ms, fn }
      queue.push(item)
      return () => {
        const i = queue.indexOf(item)
        if (i >= 0) queue.splice(i, 1)
      }
    },
    advance: (ms: number) => {
      now += ms
      // 触发所有到期回调（稳定排序）
      queue.sort((a, b) => a.at - b.at)
      while (queue.length > 0 && (queue[0]?.at ?? Infinity) <= now) {
        const item = queue.shift()
        item?.fn()
      }
    },
  }
}

/** 防抖：delay 内再次调用会重置计时。 */
export function createDebounced(
  fn: (value: string) => void,
  delayMs: number,
  scheduler: Scheduler,
): (value: string) => void {
  let cancel: (() => void) | undefined
  return (value: string) => {
    cancel?.()
    cancel = scheduler.setTimeout(() => fn(value), delayMs)
  }
}

export async function runTests(): Promise<void> {
  const clock = createFakeScheduler()
  const calls: string[] = []
  const debounced = createDebounced((v) => calls.push(v), 300, clock)

  debounced('a')
  clock.advance(100)
  debounced('ab')
  clock.advance(100)
  debounced('abc')
  clock.advance(299)
  assert.deepEqual(calls, [])
  clock.advance(1)
  assert.deepEqual(calls, ['abc'])
  console.log('✅ 假时钟与防抖 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 假时钟与防抖 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
