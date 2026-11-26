/**
 * [主题]: 用可辨识联合给 Store Action / State 补强类型
 * [难度]: Medium
 * [前置]: 00_rxjs/09_store；01_typescript/02_unions/01_discriminated_unions
 *
 * 一、主题说明
 * 把 `00_rxjs` 里「字符串 action + any payload」升级为严格 TS：
 * State 接口 + Action 可辨识联合 + 穷尽 reducer。这是就业向状态管理的最低标准。
 * 本课用纯函数演示，不强制引入 RxJS，便于聚焦类型；真实项目可直接塞进 scan。
 *
 * 二、写法对比
 * 1. 直观版: action 用字符串 + 宽松 payload 对象。
 * 2. 进阶版: Discriminated Union + never 穷尽检查。
 *
 * 三、真实用途
 * - React: useReducer、Redux Toolkit、zustand 的类型套路同源。
 * - RxJS Store: actions$ 的类型就是本课的 Action 联合。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type Todo = {
  id: string
  text: string
  done: boolean
}

export type TodoState = {
  items: Todo[]
  filter: 'all' | 'active' | 'done'
}

/** 直观版：payload 宽松，拼错字段要靠人眼。 */
export type LooseAction = {
  type: string
  payload?: Record<string, unknown>
}

export function reduceNaive(state: TodoState, action: LooseAction): TodoState {
  if (action.type === 'add') {
    const text = String(action.payload?.['text'] ?? '')
    const id = String(action.payload?.['id'] ?? '')
    return {
      ...state,
      items: [...state.items, { id, text, done: false }],
    }
  }
  if (action.type === 'toggle') {
    const id = String(action.payload?.['id'] ?? '')
    return {
      ...state,
      items: state.items.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    }
  }
  if (action.type === 'setFilter') {
    const filter = action.payload?.['filter']
    if (filter === 'all' || filter === 'active' || filter === 'done') {
      return { ...state, filter }
    }
  }
  return state
}

/** 进阶版：每支 Action 自带精确字段。 */
export type TodoAction =
  | { type: 'add'; id: string; text: string }
  | { type: 'toggle'; id: string }
  | { type: 'setFilter'; filter: TodoState['filter'] }
  | { type: 'clearDone' }

function assertNever(x: never): never {
  throw new Error(`未处理: ${JSON.stringify(x)}`)
}

export function reduceBetter(state: TodoState, action: TodoAction): TodoState {
  switch (action.type) {
    case 'add':
      return {
        ...state,
        items: [...state.items, { id: action.id, text: action.text, done: false }],
      }
    case 'toggle':
      return {
        ...state,
        items: state.items.map((t) =>
          t.id === action.id ? { ...t, done: !t.done } : t,
        ),
      }
    case 'setFilter':
      return { ...state, filter: action.filter }
    case 'clearDone':
      return { ...state, items: state.items.filter((t) => !t.done) }
    default:
      return assertNever(action)
  }
}

/** 选择器：从 State 派生可见列表（类型随 filter 收窄逻辑）。 */
export function selectVisibleBetter(state: TodoState): Todo[] {
  switch (state.filter) {
    case 'active':
      return state.items.filter((t) => !t.done)
    case 'done':
      return state.items.filter((t) => t.done)
    default:
      return state.items
  }
}

export const initialState: TodoState = { items: [], filter: 'all' }

export async function runTests(): Promise<void> {
  let s = initialState
  s = reduceBetter(s, { type: 'add', id: '1', text: '学 TS' })
  s = reduceBetter(s, { type: 'add', id: '2', text: '写测试' })
  s = reduceBetter(s, { type: 'toggle', id: '1' })
  assert.equal(s.items[0]?.done, true)
  assert.equal(selectVisibleBetter(s).length, 2)

  s = reduceBetter(s, { type: 'setFilter', filter: 'active' })
  assert.deepEqual(
    selectVisibleBetter(s).map((t) => t.id),
    ['2'],
  )

  s = reduceBetter(s, { type: 'clearDone' })
  assert.equal(s.items.length, 1)

  const loose = reduceNaive(initialState, {
    type: 'add',
    payload: { id: 'x', text: 'loose' },
  })
  assert.equal(loose.items[0]?.text, 'loose')
  console.log('✅ 类型化 Store Action 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 类型化 Store Action ${'*'.repeat(12)}\n`)
  const s = reduceBetter(initialState, { type: 'add', id: 'demo', text: 'hello' })
  console.log(selectVisibleBetter(s))
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
