/**
 * [主题]: 错误处理 catchError / retry / throwError / 错误隔离
 * [难度]: Medium
 * [前置]: 02_transformation（switchMap）、Promise rejection 概念
 *
 * 一、主题说明
 * 流一旦 error 就会终止。生产中常见策略：
 * - catchError: 吞掉错误并返回备用流（降级）
 * - retry(n): 立刻重试 n 次
 * - 在 switchMap 内部 catch: 「隔离」单次请求错误，不杀死外层输入流
 *
 * 二、真实用途
 * - HTTP: 网络抖动 retry(2)；404 用 catchError 返回空列表
 * - 搜索框: 内层 catchError，避免一次失败导致后续输入全部失效
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import {
  Observable,
  Subject,
  catchError,
  firstValueFrom,
  of,
  retry,
  switchMap,
  throwError,
  toArray,
} from 'rxjs'

/** 失败 n 次后成功的假请求。 */
export function flakyRequest(failTimes: number, okValue = 'ok'): Observable<string> {
  let attempts = 0
  return new Observable<string>((subscriber) => {
    attempts += 1
    if (attempts <= failTimes) {
      subscriber.error(new Error(`fail#${attempts}`))
      return
    }
    subscriber.next(okValue)
    subscriber.complete()
  })
}

/** 外层错误：catch 在整条链末端，错误后链结束。 */
export function loadWithFallback(): Observable<string> {
  return throwError(() => new Error('boom')).pipe(
    catchError(() => of('fallback')),
  )
}

/** 内层隔离：搜索输入流不会因单次请求失败而挂掉。 */
export function resilientSearch(queries$: Subject<string>): Observable<string> {
  return queries$.pipe(
    switchMap((query) => {
      const request$ =
        query === 'bad' ? throwError(() => new Error('404')) : of(`result:${query}`)
      return request$.pipe(catchError(() => of('result:empty')))
    }),
  )
}

export async function runTests(): Promise<void> {
  // 1. catchError 降级
  assert.equal(await firstValueFrom(loadWithFallback()), 'fallback')

  // 2. retry：前两次失败，第三次成功
  assert.equal(await firstValueFrom(flakyRequest(2).pipe(retry(2))), 'ok')

  // 3. retry 次数不够仍会失败
  await assert.rejects(async () => firstValueFrom(flakyRequest(3).pipe(retry(2))))

  // 4. 内层 catch：bad 之后还能继续搜
  const q$ = new Subject<string>()
  const results: string[] = []
  const sub = resilientSearch(q$).subscribe((v) => results.push(v))
  q$.next('rxjs')
  q$.next('bad')
  q$.next('store')
  sub.unsubscribe()
  assert.deepEqual(results, ['result:rxjs', 'result:empty', 'result:store'])

  // 5. 若错误不在内层 catch，外层会被杀死（对照）
  const q2$ = new Subject<string>()
  const broken: string[] = []
  let sawError = false
  const sub2 = q2$
    .pipe(switchMap((query) => (query === 'bad' ? throwError(() => new Error('x')) : of(query))))
    .subscribe({
      next: (v) => broken.push(v),
      error: () => {
        sawError = true
      },
    })
  q2$.next('ok')
  q2$.next('bad')
  q2$.next('after') // 不会到达
  sub2.unsubscribe()
  assert.deepEqual(broken, ['ok'])
  assert.equal(sawError, true)

  // 6. toArray 在成功路径
  assert.deepEqual(await firstValueFrom(of(1, 2).pipe(toArray())), [1, 2])

  console.log('✅ 错误处理所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} catchError / retry ${'*'.repeat(12)}\n`)
  console.log('fallback:', await firstValueFrom(loadWithFallback()))
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
