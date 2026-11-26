/**
 * [主题]: 简易 Store —— BehaviorSubject 封装状态读写与不可变更新
 * [难度]: Medium
 * [前置]: 06_subjects（BehaviorSubject）、不可变数据意识
 *
 * 一、主题说明
 * 前端「全局状态」最小形态：一个 BehaviorSubject 持有 state，对外只暴露
 * - state$: 只读流（asObservable）
 * - getSnapshot(): 同步读当前值
 * - update(recipe): 基于旧状态返回新状态（禁止直接改内部对象）
 *
 * 二、写法对比
 * 1. 直观版: 组件里直接 subject.next(mutated) —— 易共享可变引用，调试地狱。
 * 2. 进阶版: Store 类强制不可变更新 + select 投影。
 *
 * 三、真实用途
 * - React/Vue 无库方案、小工具页的全局用户/主题/购物车。
 * - 再往上就是 Redux / Zustand / Pinia / NgRx，核心仍是「单一状态 + 更新函数」。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { BehaviorSubject, Observable, distinctUntilChanged, map } from 'rxjs'

export type CartState = {
  readonly items: ReadonlyArray<{ readonly id: string; readonly qty: number }>
  readonly coupon: string | null
}

export const initialCart: CartState = { items: [], coupon: null }

export class Store<T> {
  private readonly subject: BehaviorSubject<T>

  constructor(initial: T) {
    this.subject = new BehaviorSubject(initial)
  }

  /** 只读状态流，防止外部直接 next。 */
  get state$(): Observable<T> {
    return this.subject.asObservable()
  }

  getSnapshot(): T {
    return this.subject.value
  }

  /** 用 recipe(旧状态) => 新状态；若引用相同则跳过发值。 */
  update(recipe: (prev: T) => T): void {
    const prev = this.subject.value
    const next = recipe(prev)
    if (next !== prev) this.subject.next(next)
  }

  /** 选择器：投影 + 引用相等去重，减少无用渲染。 */
  select<V>(projector: (state: T) => V): Observable<V> {
    return this.state$.pipe(map(projector), distinctUntilChanged())
  }
}

export function addItem(store: Store<CartState>, id: string, qty = 1): void {
  store.update((state) => {
    const found = state.items.find((item) => item.id === id)
    const items = found
      ? state.items.map((item) => (item.id === id ? { ...item, qty: item.qty + qty } : item))
      : [...state.items, { id, qty }]
    return { ...state, items }
  })
}

export function applyCoupon(store: Store<CartState>, coupon: string | null): void {
  store.update((state) => ({ ...state, coupon }))
}

export async function runTests(): Promise<void> {
  const store = new Store(initialCart)

  // 1. 初始快照
  assert.deepEqual(store.getSnapshot(), initialCart)

  // 2. 加购与累加
  addItem(store, 'book', 1)
  addItem(store, 'book', 2)
  addItem(store, 'pen', 1)
  assert.deepEqual(store.getSnapshot().items, [
    { id: 'book', qty: 3 },
    { id: 'pen', qty: 1 },
  ])

  // 3. select 去重：coupon 不变时，items 选择器仍会更新；coupon 选择器不应因 items 变化而刷
  const coupons: Array<string | null> = []
  const itemsLens: number[] = []
  const sub1 = store.select((s) => s.coupon).subscribe((c) => coupons.push(c))
  const sub2 = store.select((s) => s.items.length).subscribe((n) => itemsLens.push(n))
  assert.deepEqual(coupons, [null])
  assert.deepEqual(itemsLens, [2])
  applyCoupon(store, 'SAVE10')
  addItem(store, 'pen', 1)
  assert.deepEqual(coupons, [null, 'SAVE10'])
  assert.deepEqual(itemsLens, [2]) // length 仍为 2，distinct 挡住了

  // 4. 不可变：旧快照不应被原地修改
  const snap = store.getSnapshot()
  addItem(store, 'mug', 1)
  assert.equal(snap.items.length, 2)
  assert.equal(store.getSnapshot().items.length, 3)

  // 5. 相同引用的 update 不发新值
  let emissions = 0
  const sub3 = store.state$.subscribe(() => {
    emissions += 1
  })
  const before = emissions
  store.update((s) => s)
  assert.equal(emissions, before)
  sub1.unsubscribe()
  sub2.unsubscribe()
  sub3.unsubscribe()

  console.log('✅ BehaviorSubject Store 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 简易 BehaviorSubject Store ${'*'.repeat(12)}\n`)
  const store = new Store(initialCart)
  addItem(store, 'rxjs-book')
  console.log(store.getSnapshot())
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
