/**
 * [主题]: RxJS 弹珠测试与单元测试衔接
 * [难度]: Medium
 * [前置]: 00_rxjs/10_testing；02_testing/01_async_timers
 *
 * 一、主题说明
 * `00_rxjs` 已学 TestScheduler；本课把它嵌进「普通单元测试」流程：
 * 准备弹珠 → 跑 expectObservable → 用 assert 验收。
 * 就业场景：Store Effect 里的 switchMap/debounce 必须能这样测。
 *
 * 二、写法对比
 * 1. 直观版: 订阅真实 interval（需假时钟或真等）。
 * 2. 进阶版: TestScheduler 弹珠（虚拟时间，毫秒级跑完）。
 *
 * 三、真实用途
 * - CI 里给 debounce + switchMap 的搜索流加回归测试。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { TestScheduler } from 'rxjs/testing'
import { debounceTime, map } from 'rxjs'

function createScheduler() {
  return new TestScheduler((actual, expected) => {
    assert.deepEqual(actual, expected)
  })
}

/** 直观版：同步 map，不用虚拟时间也能测。 */
export function doubleValuesNaive(values: number[]): number[] {
  return values.map((n) => n * 2)
}

/** 进阶版：debounceTime 后取长度 — 必须用弹珠（与 00_rxjs/10_testing 同套路）。 */
export function runDebouncedLengthBetter(): void {
  const scheduler = createScheduler()
  scheduler.run(({ cold, expectObservable }) => {
    // a@0 b@2 c@6 |@7；debounce 30 在 complete 时冲刷最后的 c
    const source = cold('a-b---c|', { a: 'x', b: 'xy', c: 'xyz' })
    const result = source.pipe(
      debounceTime(30),
      map((s) => s.length),
    )
    expectObservable(result).toBe('-------(n|)', { n: 3 })
  })
}

export async function runTests(): Promise<void> {
  assert.deepEqual(doubleValuesNaive([1, 2, 3]), [2, 4, 6])
  runDebouncedLengthBetter()
  console.log('✅ RxJS 弹珠与单元测试衔接 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} RxJS 弹珠衔接 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
