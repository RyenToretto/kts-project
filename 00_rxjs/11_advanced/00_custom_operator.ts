/**
 * [主题]: 自定义操作符 —— pipe 友好的高阶函数
 * [难度]: Hard
 * [前置]: 全部分基础操作符；理解 UnaryFunction / MonoTypeOperatorFunction
 *
 * 一、主题说明
 * 自定义操作符 = `(source) => source.pipe(...)` 的封装，可带参数工厂。
 * 务必处理错误与卸载；能用官方操作符组合就不要手写 new Observable。
 *
 * 二、真实用途
 * - 统一日志、统一鉴权 header、业务级「有权限才放行」。
 * - 团队内沉淀 searchAutocomplete() 这类领域操作符，避免复制粘贴。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import {
  Observable,
  debounceTime,
  distinctUntilChanged,
  filter,
  firstValueFrom,
  map,
  of,
  tap,
  type MonoTypeOperatorFunction,
  type OperatorFunction,
} from 'rxjs'

/** 调试用：打印每个值，不改变流。 */
export function debugLog<T>(label: string): MonoTypeOperatorFunction<T> {
  return (source) =>
    source.pipe(
      tap({
        next: (value) => {
          // 测试里不刷屏，只在显式传入时用；这里保持纯副作用接口
          void label
          void value
        },
      }),
    )
}

/** 过滤空串并映射 trim。 */
export function nonEmptyTrim(): OperatorFunction<string, string> {
  return (source) =>
    source.pipe(
      map((text) => text.trim()),
      filter((text) => text.length > 0),
    )
}

/**
 * 搜索联想领域操作符：trim → 非空 → 去抖 → 去重。
 * 真正的 HTTP 交给外层 switchMap，保持操作符纯净、易测。
 */
export function searchText(debounceMs = 30): OperatorFunction<string, string> {
  return (source) =>
    source.pipe(nonEmptyTrim(), debounceTime(debounceMs), distinctUntilChanged(), debugLog('search'))
}

/** 手写版 filter：演示 Operator 契约（可读但生产请用官方 filter）。 */
export function filterNaive<T>(predicate: (value: T) => boolean): MonoTypeOperatorFunction<T> {
  return (source) =>
    new Observable<T>((subscriber) => {
      const sub = source.subscribe({
        next: (value) => {
          if (predicate(value)) subscriber.next(value)
        },
        error: (err) => subscriber.error(err),
        complete: () => subscriber.complete(),
      })
      return () => sub.unsubscribe()
    })
}

export async function runTests(): Promise<void> {
  // 1. nonEmptyTrim
  assert.deepEqual(
    await firstValueFrom(of('  ', ' rx ', 'js').pipe(nonEmptyTrim(), map((v) => v)).pipe(
      // 收集
      (source) =>
        new Observable<string[]>((sub) => {
          const values: string[] = []
          source.subscribe({
            next: (v) => values.push(v),
            complete: () => {
              sub.next(values)
              sub.complete()
            },
          })
        }),
    )),
    ['rx', 'js'],
  )

  // 2. filterNaive
  const odds: number[] = []
  of(1, 2, 3, 4)
    .pipe(filterNaive((n) => n % 2 === 1))
    .subscribe((n) => odds.push(n))
  assert.deepEqual(odds, [1, 3])

  // 3. searchText 去抖去重
  const { Subject } = await import('rxjs')
  const input$ = new Subject<string>()
  const out: string[] = []
  const sub = input$.pipe(searchText(20)).subscribe((v) => out.push(v))
  input$.next('  a')
  input$.next(' a ')
  input$.next('ab')
  await new Promise((r) => setTimeout(r, 40))
  assert.deepEqual(out, ['ab'])
  input$.next('ab')
  await new Promise((r) => setTimeout(r, 40))
  assert.deepEqual(out, ['ab'])
  sub.unsubscribe()

  console.log('✅ 自定义操作符所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 自定义操作符 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
