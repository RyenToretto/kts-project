/**
 * [主题]: 过滤类 filter / take / takeUntil / debounceTime / distinctUntilChanged / throttleTime
 * [难度]: Easy-Medium
 * [前置]: 02_transformation
 *
 * 一、主题说明
 * 过滤不是丢掉「数据管道」，而是控制「哪些值值得继续往下传」：
 * - filter: 谓词
 * - take / takeUntil: 长度或外部信号结束
 * - debounceTime: 安静一段时间后再发（搜索输入）
 * - throttleTime: 固定节奏最多发一次（滚动、resize）
 * - distinctUntilChanged: 与上一次相同则跳过（减少无用渲染）
 *
 * 二、真实用途
 * - 搜索框: debounceTime(300) + distinctUntilChanged + switchMap
 * - 无限滚动: throttleTime 限制 scroll 事件频率
 * - 组件销毁: takeUntil(destroy$) 统一取消订阅
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import {
  Subject,
  debounceTime,
  distinctUntilChanged,
  filter,
  firstValueFrom,
  of,
  take,
  takeUntil,
  throttleTime,
  toArray,
} from 'rxjs'

/** 搜索输入管线：去抖 + 去重。 */
export function searchInputPipeline(source$: Subject<string>, debounceMs = 20) {
  return source$.pipe(
    debounceTime(debounceMs),
    distinctUntilChanged(),
    filter((text) => text.trim().length > 0),
  )
}

export async function runTests(): Promise<void> {
  // 1. filter / take
  assert.deepEqual(
    await firstValueFrom(of(1, 2, 3, 4, 5).pipe(filter((n) => n % 2 === 0), toArray())),
    [2, 4],
  )
  assert.deepEqual(await firstValueFrom(of(1, 2, 3, 4).pipe(take(2), toArray())), [1, 2])

  // 2. takeUntil：外部信号到来后停止
  const stop$ = new Subject<void>()
  const ticker$ = of(1, 2, 3, 4, 5)
  // 同步源在 takeUntil 前就会发完；用 Subject 模拟可中断的源
  const live$ = new Subject<number>()
  const taken: number[] = []
  live$.pipe(takeUntil(stop$)).subscribe((n) => taken.push(n))
  live$.next(1)
  live$.next(2)
  stop$.next()
  live$.next(3)
  assert.deepEqual(taken, [1, 2])

  // 3. debounceTime：快速输入只保留最后一次安静后的值
  const input$ = new Subject<string>()
  const debounced: string[] = []
  const sub = searchInputPipeline(input$, 30).subscribe((v) => debounced.push(v))
  input$.next('r')
  input$.next('rx')
  input$.next('rxjs')
  await new Promise((r) => setTimeout(r, 50))
  assert.deepEqual(debounced, ['rxjs'])

  // 4. distinctUntilChanged：相同值不重复
  input$.next('rxjs')
  await new Promise((r) => setTimeout(r, 50))
  assert.deepEqual(debounced, ['rxjs'])
  input$.next('rxjs7')
  await new Promise((r) => setTimeout(r, 50))
  assert.deepEqual(debounced, ['rxjs', 'rxjs7'])
  sub.unsubscribe()

  // 5. throttleTime：窗口内只取第一个
  const scroll$ = new Subject<number>()
  const throttled: number[] = []
  const sub2 = scroll$.pipe(throttleTime(40)).subscribe((n) => throttled.push(n))
  scroll$.next(1)
  scroll$.next(2)
  scroll$.next(3)
  await new Promise((r) => setTimeout(r, 50))
  scroll$.next(4)
  await new Promise((r) => setTimeout(r, 10))
  sub2.unsubscribe()
  assert.deepEqual(throttled, [1, 4])

  // 6. 空白输入被 filter 掉
  const blank$ = new Subject<string>()
  const kept: string[] = []
  const sub3 = searchInputPipeline(blank$, 10).subscribe((v) => kept.push(v))
  blank$.next('   ')
  await new Promise((r) => setTimeout(r, 30))
  sub3.unsubscribe()
  assert.deepEqual(kept, [])

  console.log('✅ 过滤类操作符所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 过滤 / 去抖 / 去重 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
