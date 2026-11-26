/**
 * [主题]: 可辨识联合（Discriminated Unions）
 * [难度]: Medium
 * [前置]: 01_typescript/02_unions/00_union_and_narrowing
 *
 * 一、主题说明
 * 给联合的每一支加一个共同的字面量字段（常叫 type / kind / tag），
 * switch(action.type) 时 TS 能精确收窄到那一支——这是 Redux / RxJS Store Action 的标准写法。
 *
 * 二、写法对比
 * 1. 直观版: 手写 if (action.type === ...) 分支。
 * 2. 进阶版: switch + 穷尽检查（never），漏掉分支会编译报错。
 *
 * 三、真实用途
 * - Store: 00_rxjs/09_store 的 Action 就应该升级成可辨识联合（见 07_practice）。
 * - 网络: 请求状态 idle | loading | success | error。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type FetchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: string }
  | { status: 'error'; message: string }

/** 直观版：用 if 链按 status 收窄。 */
export function labelFetchNaive(state: FetchState): string {
  if (state.status === 'idle') return '尚未请求'
  if (state.status === 'loading') return '加载中…'
  if (state.status === 'success') return `成功: ${state.data}`
  // 此处只剩 error
  return `失败: ${state.message}`
}

export type CounterAction =
  | { type: 'inc'; by: number }
  | { type: 'dec'; by: number }
  | { type: 'reset' }

/** 穷尽检查：default 里把 action 赋给 never，漏 case 会类型报错。 */
function assertNever(x: never): never {
  throw new Error(`未处理的 Action: ${JSON.stringify(x)}`)
}

/** 进阶版：reducer 风格，switch 穷尽所有 Action。 */
export function counterReducerBetter(count: number, action: CounterAction): number {
  switch (action.type) {
    case 'inc':
      return count + action.by
    case 'dec':
      return count - action.by
    case 'reset':
      return 0
    default:
      return assertNever(action)
  }
}

export async function runTests(): Promise<void> {
  assert.equal(labelFetchNaive({ status: 'idle' }), '尚未请求')
  assert.equal(labelFetchNaive({ status: 'loading' }), '加载中…')
  assert.equal(labelFetchNaive({ status: 'success', data: 'ok' }), '成功: ok')
  assert.equal(labelFetchNaive({ status: 'error', message: '超时' }), '失败: 超时')

  assert.equal(counterReducerBetter(0, { type: 'inc', by: 2 }), 2)
  assert.equal(counterReducerBetter(5, { type: 'dec', by: 3 }), 2)
  assert.equal(counterReducerBetter(9, { type: 'reset' }), 0)
  console.log('✅ 可辨识联合 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 可辨识联合 ${'*'.repeat(12)}\n`)
  console.log(labelFetchNaive({ status: 'success', data: 'hello' }))
  console.log('count=', counterReducerBetter(1, { type: 'inc', by: 4 }))
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
