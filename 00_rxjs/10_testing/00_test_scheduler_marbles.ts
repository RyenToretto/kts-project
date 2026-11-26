/**
 * [主题]: TestScheduler 与弹珠图 (Marble Diagram) 测试
 * [难度]: Hard
 * [前置]: 02_transformation、03_filtering、虚拟时间概念
 *
 * 一、主题说明
 * 真实 setTimeout 让测试又慢又脆。TestScheduler 用「虚拟时间 + 弹珠字符串」：
 * - '-a-b|' 表示帧上的值与完成
 * - expectObservable(actual).toBe(expected)
 * 这样 debounce / switchMap 的时序可以精确断言且瞬间跑完。
 *
 * 二、真实用途
 * - 任何含时间操作符的管道（搜索去抖、轮询、超时）都应优先弹珠测试。
 * - Angular 官方文档与 RxJS 仓库大量使用此风格。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { TestScheduler } from 'rxjs/testing'
import { debounceTime, map, switchMap } from 'rxjs'

function createScheduler() {
  return new TestScheduler((actual, expected) => {
    assert.deepEqual(actual, expected)
  })
}

export function runTests(): void {
  // 1. 基本 map
  createScheduler().run(({ cold, expectObservable }) => {
    const source = cold('a-b-c|', { a: 1, b: 2, c: 3 })
    const expected = 'a-b-c|'
    expectObservable(source.pipe(map((n) => n * 10))).toBe(expected, { a: 10, b: 20, c: 30 })
  })

  // 2. debounceTime：源 complete 时会冲刷最后缓冲值
  // a@0 b@2 c@6 complete@7 → 最终在第 7 帧发出 c 并 complete
  createScheduler().run(({ cold, expectObservable }) => {
    const source = cold('a-b---c|', { a: 'r', b: 'rx', c: 'rxjs' })
    const expected = '-------(c|)'
    expectObservable(source.pipe(debounceTime(30))).toBe(expected, { c: 'rxjs' })
  })

  // 3. switchMap：内流较慢时，b 会取消 a 尚未发出的内流
  // a@0 订 ----x|（本应 x@4），b@3 取消；b 的内流 x@7 complete@8
  createScheduler().run(({ cold, expectObservable }) => {
    const source = cold('a--b|', { a: '1', b: '2' })
    const expected = '-------x|'
    expectObservable(
      source.pipe(switchMap((id) => cold('----x|', { x: `res-${id}` }))),
    ).toBe(expected, { x: 'res-2' })
  })

  // 4. 热流 hot：多订阅共享同一时间轴
  createScheduler().run(({ hot, expectObservable }) => {
    const shared = hot('--a--b--c|', { a: 1, b: 2, c: 3 })
    expectObservable(shared).toBe('--a--b--c|', { a: 1, b: 2, c: 3 })
    expectObservable(shared, '-----^-----!').toBe('-----b--c|', { b: 2, c: 3 })
  })

  console.log('✅ TestScheduler 弹珠测试所有用例通过！')
}

export function bootstrap(): void {
  console.log(`\n\n${'*'.repeat(12)} TestScheduler / Marbles ${'*'.repeat(12)}\n`)
  runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  bootstrap()
}
