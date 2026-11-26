/**
 * [主题]: 组合类 combineLatest / withLatestFrom / forkJoin / zip / merge / concat
 * [难度]: Medium
 * [前置]: 02_transformation、03_filtering
 *
 * 一、主题说明
 * - combineLatest: 每个源都至少有一个值后，任一源更新就组合最新值（表单联动）
 * - withLatestFrom: 主线触发时，带上辅线的最新值（点击时带上当前筛选条件）
 * - forkJoin: 等所有源 complete，取各自最后一个值（类似 Promise.all）
 * - zip: 按下标一一配对
 * - merge: 并发合并；concat: 前一条 complete 后再订后一条
 *
 * 二、真实用途
 * - 筛选栏: combineLatest(keyword$, category$, page$)
 * - 按钮点击: clicks$.pipe(withLatestFrom(formValue$))
 * - 页面初始化: forkJoin({ user, permissions, config })
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import {
  Subject,
  combineLatest,
  concat,
  firstValueFrom,
  forkJoin,
  merge,
  of,
  take,
  toArray,
  withLatestFrom,
  zip,
} from 'rxjs'

export async function runTests(): Promise<void> {
  // 1. combineLatest：任一更新都发出最新组合
  const a$ = new Subject<string>()
  const b$ = new Subject<number>()
  const combos: Array<[string, number]> = []
  const sub = combineLatest([a$, b$]).subscribe((pair) => combos.push(pair as [string, number]))
  a$.next('x')
  assert.deepEqual(combos, []) // b 还没有值，不发
  b$.next(1)
  assert.deepEqual(combos, [['x', 1]])
  a$.next('y')
  assert.deepEqual(combos, [
    ['x', 1],
    ['y', 1],
  ])
  sub.unsubscribe()

  // 2. withLatestFrom：主线触发才发
  const click$ = new Subject<'click'>()
  const filter$ = new Subject<string>()
  const tagged: Array<[string, string]> = []
  const sub2 = click$
    .pipe(withLatestFrom(filter$))
    .subscribe((pair) => tagged.push(pair as [string, string]))
  filter$.next('all')
  click$.next('click')
  filter$.next('mine')
  click$.next('click')
  sub2.unsubscribe()
  assert.deepEqual(tagged, [
    ['click', 'all'],
    ['click', 'mine'],
  ])

  // 3. forkJoin ≈ Promise.all
  const joined = await firstValueFrom(
    forkJoin({
      user: of({ id: 1 }),
      roles: of(['admin', 'editor']),
    }),
  )
  assert.deepEqual(joined, { user: { id: 1 }, roles: ['admin', 'editor'] })

  // 4. zip 按下标配对
  assert.deepEqual(
    await firstValueFrom(zip(of('a', 'b'), of(1, 2, 3)).pipe(toArray())),
    [
      ['a', 1],
      ['b', 2],
    ],
  )

  // 5. merge 并发 / concat 串行
  assert.deepEqual(
    await firstValueFrom(merge(of(1), of(2)).pipe(toArray())),
    [1, 2],
  )
  assert.deepEqual(
    await firstValueFrom(concat(of('first'), of('second')).pipe(toArray())),
    ['first', 'second'],
  )

  // 6. combineLatest 也可用对象形式（RxJS 7）
  const obj = await firstValueFrom(
    combineLatest({ k: of('rxjs'), n: of(7) }).pipe(take(1)),
  )
  assert.deepEqual(obj, { k: 'rxjs', n: 7 })

  console.log('✅ 组合类操作符所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 组合类操作符 ${'*'.repeat(12)}\n`)
  console.log('forkJoin 示例:', await firstValueFrom(forkJoin({ a: of(1), b: of(2) })))
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
