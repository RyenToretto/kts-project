/**
 * [主题]: 多播 share / shareReplay —— 把冷流变成可共享的热流
 * [难度]: Medium
 * [前置]: 00_observables、06_subjects
 *
 * 一、主题说明
 * 冷流每订阅一次就重新执行副作用（例如 HTTP）。多个订阅者会打多次请求。
 * share / shareReplay 在背后用 Subject 做多播：
 * - share: 有人订阅才连接源；没人订阅时可重置
 * - shareReplay({ bufferSize, refCount }): 还缓存最近值给晚到的订阅者
 *
 * 二、真实用途
 * - Angular: HTTP 结果 shareReplay(1) 避免模板里多次 async pipe 重复请求
 * - 配置加载: 全应用共享一份 config$，晚到的模块立刻拿到缓存
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import {
  Observable,
  firstValueFrom,
  share,
  shareReplay,
  tap,
} from 'rxjs'

/** 带副作用计数的冷流：每次订阅 sideEffectCount++。 */
export function createCostlyCold(): { stream$: Observable<string>; getCount: () => number } {
  let sideEffectCount = 0
  const stream$ = new Observable<string>((subscriber) => {
    sideEffectCount += 1
    subscriber.next(`payload-${sideEffectCount}`)
    subscriber.complete()
  })
  return { stream$, getCount: () => sideEffectCount }
}

export async function runTests(): Promise<void> {
  // 1. 冷流：两次订阅 = 两次副作用
  const cold = createCostlyCold()
  await firstValueFrom(cold.stream$)
  await firstValueFrom(cold.stream$)
  assert.equal(cold.getCount(), 2)

  // 2. shareReplay(1)：refCount:false 时缓存常驻，两次订阅只执行一次副作用
  // 注意：refCount:true 会在无人订阅时重置，firstValueFrom 结束后再订会重新打请求
  const sharedSource = createCostlyCold()
  const shared$ = sharedSource.stream$.pipe(shareReplay({ bufferSize: 1, refCount: false }))
  const first = await firstValueFrom(shared$)
  const second = await firstValueFrom(shared$)
  assert.equal(sharedSource.getCount(), 1)
  assert.equal(first, 'payload-1')
  assert.equal(second, 'payload-1')

  // 3. share：多播进行中的值（同步 complete 场景下类似单次执行）
  let runs = 0
  const tick$ = new Observable<number>((subscriber) => {
    runs += 1
    subscriber.next(runs)
    subscriber.complete()
  }).pipe(
    tap(() => undefined),
    share(),
  )
  const a = await firstValueFrom(tick$)
  const b = await firstValueFrom(tick$) // refCount 归零后再次连接，会再跑一次
  assert.equal(a, 1)
  assert.equal(b, 2)
  assert.equal(runs, 2)

  console.log('✅ share / shareReplay 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 多播 shareReplay ${'*'.repeat(12)}\n`)
  const src = createCostlyCold()
  const cached$ = src.stream$.pipe(shareReplay(1))
  console.log(await firstValueFrom(cached$), 'count=', src.getCount())
  console.log(await firstValueFrom(cached$), 'count=', src.getCount())
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
