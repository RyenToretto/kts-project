/**
 * [主题]: Observable 冷流 / 热流、订阅与 teardown
 * [难度]: Easy
 * [前置]: Promise、事件监听、闭包
 *
 * 一、主题说明
 * Observable = 「可订阅的推送序列」。每次 subscribe 都可能启动一段新的工作（冷流），
 * 也可能只是加入已在推送的共享源（热流）。unsubscribe 必须能停止副作用（teardown）。
 *
 * 二、写法对比
 * 1. 直观版 createColdCounter: 手写 Observable，每次订阅独立计时，取消时 clearInterval。
 * 2. 进阶理解: Promise 是「急切 + 单值 + 不可取消」；Observable 是「惰性 + 多值 + 可取消」。
 *
 * 三、真实用途
 * - 前端: 搜索框请求、WebSocket、动画帧循环都必须可取消，否则内存泄漏 / 竞态。
 * - Store: 状态流本质是热的 BehaviorSubject；副作用流常是冷的 HTTP。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { Observable, Subscription } from 'rxjs'

/** 冷流计数器：每个订阅者各自一份 interval，取消时必须清理定时器。 */
export function createColdCounter(periodMs = 10): Observable<number> {
  return new Observable<number>((subscriber) => {
    let value = 0
    const timerId = setInterval(() => {
      subscriber.next(value)
      value += 1
    }, periodMs)
    // teardown：unsubscribe / complete / error 时都会调用
    return () => clearInterval(timerId)
  })
}

/** 把冷流「手工变热」：先启动一份共享订阅，后到的人只接收后续值。 */
export function createSharedHotCounter(periodMs = 10): {
  stream$: Observable<number>
  stop: () => void
} {
  const source$ = createColdCounter(periodMs)
  const listeners = new Set<(n: number) => void>()
  let current = -1
  const shared = source$.subscribe((n) => {
    current = n
    for (const listener of listeners) listener(n)
  })
  const stream$ = new Observable<number>((subscriber) => {
    const listener = (n: number) => subscriber.next(n)
    listeners.add(listener)
    return () => listeners.delete(listener)
  })
  return {
    stream$,
    stop: () => shared.unsubscribe(),
  }
}

export function collectUntil(
  source$: Observable<number>,
  count: number,
  timeoutMs = 2000,
): Promise<number[]> {
  return new Promise((resolve, reject) => {
    const values: number[] = []
    const timer = setTimeout(() => {
      sub.unsubscribe()
      reject(new Error(`超时，只收到 ${values.length} 个值`))
    }, timeoutMs)
    const sub: Subscription = source$.subscribe({
      next: (value) => {
        values.push(value)
        if (values.length >= count) {
          clearTimeout(timer)
          sub.unsubscribe()
          resolve(values)
        }
      },
      error: (err) => {
        clearTimeout(timer)
        reject(err)
      },
    })
  })
}

export async function runTests(): Promise<void> {
  // 1. 冷流：两个订阅各自从 0 开始
  const cold$ = createColdCounter(5)
  const [a, b] = await Promise.all([collectUntil(cold$, 3), collectUntil(cold$, 3)])
  assert.deepEqual(a, [0, 1, 2])
  assert.deepEqual(b, [0, 1, 2])

  // 2. teardown：取消后不再推送
  const leaked: number[] = []
  const sub = createColdCounter(5).subscribe((n) => leaked.push(n))
  await new Promise((r) => setTimeout(r, 18))
  sub.unsubscribe()
  const sizeAfterCancel = leaked.length
  await new Promise((r) => setTimeout(r, 20))
  assert.equal(leaked.length, sizeAfterCancel, '取消后不应再推送')

  // 3. 热流共享：后订阅者拿不到历史值，但两边收到的「当前段」一致
  const hot = createSharedHotCounter(5)
  const first: number[] = []
  const sub1 = hot.stream$.subscribe((n) => first.push(n))
  await new Promise((r) => setTimeout(r, 18))
  const second: number[] = []
  const sub2 = hot.stream$.subscribe((n) => second.push(n))
  await new Promise((r) => setTimeout(r, 18))
  sub1.unsubscribe()
  sub2.unsubscribe()
  hot.stop()
  assert.ok(first.length >= 2)
  assert.ok(second.length >= 1)
  assert.ok(second[0]! >= first[0]!, '后订阅者起点不应早于先订阅者已收到的值')

  console.log('✅ 冷/热 Observable 与 teardown 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} Observable 冷流 / 热流 ${'*'.repeat(12)}\n`)
  const values = await collectUntil(createColdCounter(8), 3)
  console.log('冷流前三个值:', values)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
