/**
 * [主题]: map 与高阶映射四剑客 mergeMap / switchMap / concatMap / exhaustMap
 * [难度]: Medium
 * [前置]: 01_creation；理解「流里流出另一条流」就是高阶 Observable
 *
 * 一、主题说明
 * map 只做值变换，不订阅内部流。
 * 若 map 的结果是 Observable，必须用 *Map 族去「摊平」：
 * - mergeMap: 并发，全部保留（适合互不覆盖的独立请求）
 * - switchMap: 新来的取消旧的（适合搜索联想、路由切换）
 * - concatMap: 排队串行（适合必须按序的写操作）
 * - exhaustMap: 忙时忽略新来的（适合防抖提交、登录按钮）
 *
 * 二、真实用途
 * - 搜索框: switchMap + HTTP，只保留最后一次输入对应的请求。
 * - 下单按钮: exhaustMap，提交中忽略重复点击。
 * - 聊天发送: concatMap，保证消息顺序。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import {
  Observable,
  concatMap,
  delay,
  exhaustMap,
  firstValueFrom,
  map,
  mergeMap,
  of,
  switchMap,
  toArray,
} from 'rxjs'

/** 模拟耗时请求：值越大越慢，便于观察取消与排队。 */
export function fakeRequest(id: number, ms: number): Observable<string> {
  return of(`res-${id}`).pipe(delay(ms))
}

/** 直观版：map 返回内部流但不摊平 —— 得到的是 Observable<Observable<string>>。 */
export function mapToInnerOnly(ids: number[]): Observable<Observable<string>> {
  return of(...ids).pipe(map((id) => fakeRequest(id, 5)))
}

/** switchMap：只保留最新 id 的结果。 */
export function searchLatest(ids: number[], ms = 20): Observable<string> {
  return of(...ids).pipe(switchMap((id) => fakeRequest(id, ms)))
}

/** concatMap：按输入顺序排队。 */
export function saveInOrder(ids: number[], ms = 10): Observable<string> {
  return of(...ids).pipe(concatMap((id) => fakeRequest(id, ms)))
}

/** mergeMap：全部并发。 */
export function loadAll(ids: number[], ms = 10): Observable<string> {
  return of(...ids).pipe(mergeMap((id) => fakeRequest(id, ms)))
}

/** exhaustMap：第一个未完成前忽略后续。 */
export function submitOnce(ids: number[], ms = 30): Observable<string> {
  return of(...ids).pipe(exhaustMap((id) => fakeRequest(id, ms)))
}

export async function runTests(): Promise<void> {
  // 1. map：纯变换
  assert.deepEqual(
    await firstValueFrom(of(1, 2, 3).pipe(map((n) => n * 2), toArray())),
    [2, 4, 6],
  )

  // 2. map 不摊平：拿到的是内层 Observable
  const inners = await firstValueFrom(mapToInnerOnly([1]).pipe(toArray()))
  assert.equal(inners.length, 1)
  assert.equal(await firstValueFrom(inners[0]!), 'res-1')

  // 3. switchMap：快速连发时只保留最后一个
  const switched = await firstValueFrom(searchLatest([1, 2, 3], 25).pipe(toArray()))
  assert.deepEqual(switched, ['res-3'])

  // 4. concatMap：顺序保留
  const ordered = await firstValueFrom(saveInOrder([1, 2, 3], 5).pipe(toArray()))
  assert.deepEqual(ordered, ['res-1', 'res-2', 'res-3'])

  // 5. mergeMap：全部到达（顺序不保证，所以排序后再比）
  const merged = await firstValueFrom(loadAll([1, 2, 3], 5).pipe(toArray()))
  assert.deepEqual([...merged].sort(), ['res-1', 'res-2', 'res-3'])

  // 6. exhaustMap：忙时忽略，通常只留下第一个
  const exhausted = await firstValueFrom(submitOnce([1, 2, 3], 40).pipe(toArray()))
  assert.deepEqual(exhausted, ['res-1'])

  console.log('✅ map 与高阶映射四剑客所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} map / *Map 四剑客 ${'*'.repeat(12)}\n`)
  console.log('switchMap 搜索:', await firstValueFrom(searchLatest([1, 2, 9], 15).pipe(toArray())))
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
