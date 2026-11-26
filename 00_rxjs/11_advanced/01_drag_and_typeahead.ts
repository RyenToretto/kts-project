/**
 * [主题]: 实战场景 —— 拖拽手势流 & 搜索联想 (typeahead)
 * [难度]: Hard
 * [前置]: switchMap / takeUntil / debounce / 自定义操作符 / Store 基础
 *
 * 一、主题说明
 * 把 DOM 事件想成流：
 * - 拖拽: pointerdown → 在 move 上 takeUntil(up) → 得到 delta
 * - 联想: input → debounce → distinct → switchMap(api) → 结果列表
 * 本课用 Subject 模拟事件，不依赖真实 DOM，方便 CI。
 *
 * 二、真实用途
 * - 看板拖拽、绘图板、滑块；搜索框、命令面板、选人组件。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import {
  BehaviorSubject,
  Observable,
  Subject,
  map,
  switchMap,
  takeUntil,
  withLatestFrom,
} from 'rxjs'
import { searchText } from './00_custom_operator.ts'

export type Point = { readonly x: number; readonly y: number }

/** 拖拽：down 后跟踪 move，直到 up；输出相对 down 的位移。 */
export function createDragStream(
  down$: Observable<Point>,
  move$: Observable<Point>,
  up$: Observable<void>,
): Observable<Point> {
  return down$.pipe(
    switchMap((origin) =>
      move$.pipe(
        takeUntil(up$),
        map((point) => ({ x: point.x - origin.x, y: point.y - origin.y })),
      ),
    ),
  )
}

export type SuggestApi = (keyword: string) => Observable<string[]>

/** 搜索联想：文本管线 + switchMap API；可带上最新的「分类」过滤器。 */
export function createTypeahead(
  input$: Observable<string>,
  category$: Observable<string>,
  api: SuggestApi,
  debounceMs = 20,
): Observable<{ category: string; items: string[] }> {
  // withLatestFrom 要求辅线在订阅后至少有一个值；分类适合用 BehaviorSubject
  return input$.pipe(
    searchText(debounceMs),
    withLatestFrom(category$),
    switchMap(([keyword, category]) =>
      api(keyword).pipe(
        map((items) => ({
          category,
          items: items.filter((item) => item.includes(keyword)),
        })),
      ),
    ),
  )
}

export async function runTests(): Promise<void> {
  // 1. 拖拽位移
  const down$ = new Subject<Point>()
  const move$ = new Subject<Point>()
  const up$ = new Subject<void>()
  const deltas: Point[] = []
  const sub = createDragStream(down$, move$, up$).subscribe((d) => deltas.push(d))
  down$.next({ x: 10, y: 10 })
  move$.next({ x: 15, y: 18 })
  move$.next({ x: 20, y: 10 })
  up$.next()
  move$.next({ x: 99, y: 99 }) // up 之后忽略
  sub.unsubscribe()
  assert.deepEqual(deltas, [
    { x: 5, y: 8 },
    { x: 10, y: 0 },
  ])

  // 2. 第二次拖拽重新计算原点
  const deltas2: Point[] = []
  const sub2 = createDragStream(down$, move$, up$).subscribe((d) => deltas2.push(d))
  down$.next({ x: 0, y: 0 })
  move$.next({ x: 3, y: 4 })
  up$.next()
  sub2.unsubscribe()
  assert.deepEqual(deltas2, [{ x: 3, y: 4 }])

  // 3. typeahead：快速输入只请求最后一次；分类用 BehaviorSubject 保证 withLatestFrom 有当前值
  const input$ = new Subject<string>()
  const category$ = new BehaviorSubject('all')
  const calls: string[] = []
  const api: SuggestApi = (keyword) => {
    calls.push(keyword)
    return new Observable((subscriber) => {
      subscriber.next([`${keyword}-1`, `${keyword}-2`, 'noise'])
      subscriber.complete()
    })
  }
  const results: Array<{ category: string; items: string[] }> = []
  const sub3 = createTypeahead(input$, category$, api, 15).subscribe((r) => results.push(r))
  input$.next('r')
  input$.next('rx')
  input$.next('rxjs')
  await new Promise((r) => setTimeout(r, 40))
  assert.deepEqual(calls, ['rxjs'])
  assert.equal(results.length, 1)
  assert.equal(results[0]?.category, 'all')
  assert.deepEqual(results[0]?.items, ['rxjs-1', 'rxjs-2'])

  // 4. 换分类后再输入
  category$.next('lib')
  input$.next('store')
  await new Promise((r) => setTimeout(r, 40))
  assert.equal(results.at(-1)?.category, 'lib')
  sub3.unsubscribe()

  // 5. 空输入不触发 api（searchText 已过滤）
  const callsBefore = calls.length
  const sub4 = createTypeahead(input$, category$, api, 15).subscribe()
  input$.next('   ')
  await new Promise((r) => setTimeout(r, 40))
  assert.equal(calls.length, callsBefore)
  sub4.unsubscribe()

  // 6. 结果均非空
  assert.ok(results.every((r) => r.items.length > 0))

  console.log('✅ 拖拽与搜索联想所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 拖拽 / Typeahead 实战 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
