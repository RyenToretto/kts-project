/**
 * [主题]: 创建类操作符 of / from / interval / timer / defer / iif
 * [难度]: Easy
 * [前置]: 00_observables（订阅与冷流）
 *
 * 一、主题说明
 * 「怎么得到一条流」：同步多值用 of；数组/Promise/iterable 用 from；时间驱动用 interval/timer；
 * 「订阅时才决定造哪条流」用 defer；按条件二选一用 iif。
 *
 * 二、写法对比
 * 1. 直观版: new Observable 里手写 next/complete —— 啰嗦且易忘 teardown。
 * 2. 进阶版: 用官方创建操作符，语义清晰、可组合。
 *
 * 三、真实用途
 * - 前端: 把 fetch Promise 转成流、把点击事件转成流、把路由参数转成流。
 * - Store Effect: 常用 defer(() => from(api())) 保证每次触发都是新请求。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import {
  Observable,
  defer,
  firstValueFrom,
  from,
  iif,
  of,
  take,
  timer,
  toArray,
} from 'rxjs'

/** 直观版：手写「发出数组每一项然后 complete」。 */
export function fromArrayNaive<T>(items: readonly T[]): Observable<T> {
  return new Observable<T>((subscriber) => {
    for (const item of items) {
      if (subscriber.closed) return
      subscriber.next(item)
    }
    subscriber.complete()
  })
}

/** 进阶：用 from；对 Promise 也会自动展开。 */
export function fromArray<T>(items: readonly T[]): Observable<T> {
  return from(items)
}

/** 订阅时才执行工厂：适合「每次订阅都重新读配置 / 重新请求」。 */
export function lazyConfig(read: () => string): Observable<string> {
  return defer(() => of(read()))
}

/** 按条件选流：登录了走用户流，否则走访客流。 */
export function sessionStream(isLoggedIn: boolean): Observable<string> {
  return iif(
    () => isLoggedIn,
    of('user:alice'),
    of('guest'),
  )
}

export async function runTests(): Promise<void> {
  // 1. of / from 同步多值
  assert.deepEqual(await firstValueFrom(of(1, 2, 3).pipe(toArray())), [1, 2, 3])
  assert.deepEqual(await firstValueFrom(from([1, 2, 3]).pipe(toArray())), [1, 2, 3])
  assert.deepEqual(await firstValueFrom(fromArrayNaive(['a', 'b']).pipe(toArray())), ['a', 'b'])
  assert.deepEqual(await firstValueFrom(fromArray(['a', 'b']).pipe(toArray())), ['a', 'b'])

  // 2. from(Promise)
  const promiseValue = await firstValueFrom(from(Promise.resolve(42)))
  assert.equal(promiseValue, 42)

  // 3. defer：两次订阅读到不同值（工厂每次重新执行）
  let tick = 0
  const lazy$ = lazyConfig(() => `v${++tick}`)
  assert.equal(await firstValueFrom(lazy$), 'v1')
  assert.equal(await firstValueFrom(lazy$), 'v2')

  // 4. iif 条件分支
  assert.equal(await firstValueFrom(sessionStream(true)), 'user:alice')
  assert.equal(await firstValueFrom(sessionStream(false)), 'guest')

  // 5. timer + take：延时后发出，可取消（用 take 限制长度）
  const timed = await firstValueFrom(timer(5, 5).pipe(take(3), toArray()))
  assert.deepEqual(timed, [0, 1, 2])

  console.log('✅ 创建类操作符所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 创建类操作符 ${'*'.repeat(12)}\n`)
  console.log('session logged in:', await firstValueFrom(sessionStream(true)))
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
