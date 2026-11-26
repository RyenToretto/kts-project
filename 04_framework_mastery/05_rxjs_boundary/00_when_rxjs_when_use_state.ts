/**
 * [主题]: 何时用 React state，何时用 RxJS Store
 * [难度]: Medium
 * [前置]: 00_rxjs/09_store；04 useState/useReducer
 *
 * 一、主题说明
 * 经验法则：
 * - 仅一个组件关心的 UI 状态 → useState / useReducer
 * - 跨路由/跨树、要共享、有复杂异步取消/竞态 → 外部 Store（可用 RxJS）
 * 本课用决策函数 + 迷你桥接，演示「React 读快照 / RxJS 推流」。
 *
 * 二、写法对比
 * 1. 直观版: 一切塞进顶层 props 层层传递。
 * 2. 进阶版: 外部 store.subscribe + getSnapshot（useSyncExternalStore 思想）。
 *
 * 三、真实用途
 * - 登录会话、购物车、通知中心；搜索联想流继续用 RxJS。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { BehaviorSubject } from 'rxjs'

export type StateKind = 'local-ui' | 'shared-domain' | 'async-race'

export function chooseStateToolNaive(kind: StateKind): 'useState' | 'rxjs-store' {
  if (kind === 'local-ui') return 'useState'
  return 'rxjs-store'
}

export type AuthState = { user: string | null }

/** 进阶版：BehaviorSubject Store + getSnapshot/subscribe，可接 React。 */
export function createAuthStoreBetter(initial: AuthState = { user: null }) {
  const subject = new BehaviorSubject(initial)
  return {
    getSnapshot: () => subject.getValue(),
    subscribe: (onChange: () => void) => {
      const sub = subject.subscribe(() => onChange())
      return () => sub.unsubscribe()
    },
    login: (user: string) => subject.next({ user }),
    logout: () => subject.next({ user: null }),
  }
}

/** 模拟 React 绑定：订阅后收集快照序列（BehaviorSubject 会先同步推当前值）。 */
export function bindStoreNaive<T>(
  store: {
    getSnapshot: () => T
    subscribe: (onChange: () => void) => () => void
  },
  run: () => void,
): T[] {
  const snaps: T[] = []
  const unsub = store.subscribe(() => snaps.push(store.getSnapshot()))
  run()
  unsub()
  return snaps
}

export async function runTests(): Promise<void> {
  assert.equal(chooseStateToolNaive('local-ui'), 'useState')
  assert.equal(chooseStateToolNaive('async-race'), 'rxjs-store')

  const store = createAuthStoreBetter()
  const snaps = bindStoreNaive(store, () => {
    store.login('alice')
    store.logout()
  })
  assert.deepEqual(snaps.map((s) => s.user), [null, 'alice', null])
  console.log('✅ React state / RxJS 边界 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} React / RxJS 边界 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
