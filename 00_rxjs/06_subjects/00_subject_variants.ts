/**
 * [主题]: Subject 四兄弟 Subject / BehaviorSubject / ReplaySubject / AsyncSubject
 * [难度]: Medium
 * [前置]: 00_observables（热流）、06 之前的操作符基础
 *
 * 一、主题说明
 * Subject 既是 Observable 又是 Observer：可多播、可手动 next。
 * - Subject: 不缓存，晚订阅收不到历史
 * - BehaviorSubject: 必有当前值，晚订阅立刻拿到最新
 * - ReplaySubject(n): 重放最近 n 个（或时间窗内）值
 * - AsyncSubject: 只在 complete 时发出最后一个值
 *
 * 二、真实用途
 * - 组件内事件总线: Subject
 * - 全局当前用户 / Store 状态: BehaviorSubject
 * - 缓存最近几次日志: ReplaySubject
 * - 等计算完成再取结果: AsyncSubject（少见，类似 Promise）
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import {
  AsyncSubject,
  BehaviorSubject,
  ReplaySubject,
  Subject,
  firstValueFrom,
} from 'rxjs'

export async function runTests(): Promise<void> {
  // 1. Subject：晚订阅丢历史
  const s$ = new Subject<number>()
  const early: number[] = []
  s$.subscribe((n) => early.push(n))
  s$.next(1)
  const late: number[] = []
  s$.subscribe((n) => late.push(n))
  s$.next(2)
  assert.deepEqual(early, [1, 2])
  assert.deepEqual(late, [2])

  // 2. BehaviorSubject：有初始值，晚订阅立刻拿到当前值
  const b$ = new BehaviorSubject('init')
  assert.equal(b$.value, 'init')
  assert.equal(await firstValueFrom(b$), 'init')
  b$.next('ready')
  const lateB: string[] = []
  b$.subscribe((v) => lateB.push(v))
  assert.deepEqual(lateB, ['ready'])

  // 3. ReplaySubject(2)：重放最近 2 个
  const r$ = new ReplaySubject<number>(2)
  r$.next(1)
  r$.next(2)
  r$.next(3)
  const replayed: number[] = []
  r$.subscribe((n) => replayed.push(n))
  assert.deepEqual(replayed, [2, 3])

  // 4. AsyncSubject：complete 前不发，complete 后发最后值
  const a$ = new AsyncSubject<string>()
  const asyncValues: string[] = []
  a$.subscribe((v) => asyncValues.push(v))
  a$.next('first')
  a$.next('last')
  assert.deepEqual(asyncValues, [])
  a$.complete()
  assert.deepEqual(asyncValues, ['last'])

  // 5. Subject error 后订阅结束：再 next 不会送给已断开的观察者（RxJS 7 对已关闭 Subject 再 next 是静默忽略）
  const err$ = new Subject<number>()
  const values: number[] = []
  let sawError = false
  err$.subscribe({
    next: (n) => values.push(n),
    error: () => {
      sawError = true
    },
  })
  err$.next(1)
  err$.error(new Error('x'))
  err$.next(2)
  assert.deepEqual(values, [1])
  assert.equal(sawError, true)
  assert.equal(err$.isStopped, true) // error/complete 后停止；closed 表示 Subject 自身被 unsubscribe

  console.log('✅ Subject 四兄弟所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} Subject 变体 ${'*'.repeat(12)}\n`)
  const user$ = new BehaviorSubject<{ name: string } | null>(null)
  user$.next({ name: 'alice' })
  console.log('当前用户:', user$.value)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
