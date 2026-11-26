/**
 * [主题]: Redux-like Store —— Action + Reducer + scan 累积状态
 * [难度]: Medium-Hard
 * [前置]: 00_behavior_store、scan / map、可辨识联合类型
 *
 * 一、主题说明
 * Redux 核心三件套用 RxJS 表达：
 * - actions$: Subject<Action>
 * - state$ = actions$.pipe(scan(reducer, initial), shareReplay(1))
 * - dispatch(action) => actions$.next(action)
 * 好处：所有更新可追溯、易做时间旅行 / 日志中间件。
 *
 * 二、真实用途
 * - NgRx Store、redux-observable、用 RxJS 自研的中小型状态层。
 * - 复杂表单向导、多人协作编辑的本地状态机。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import {
  Observable,
  Subject,
  map,
  scan,
  shareReplay,
  startWith,
} from 'rxjs'

export type Todo = { readonly id: string; readonly text: string; readonly done: boolean }

export type TodoState = {
  readonly todos: readonly Todo[]
  readonly filter: 'all' | 'active' | 'done'
}

export type TodoAction =
  | { type: 'add'; text: string; id: string }
  | { type: 'toggle'; id: string }
  | { type: 'remove'; id: string }
  | { type: 'setFilter'; filter: TodoState['filter'] }

export const initialTodoState: TodoState = { todos: [], filter: 'all' }

export function todoReducer(state: TodoState, action: TodoAction): TodoState {
  switch (action.type) {
    case 'add':
      return {
        ...state,
        todos: [...state.todos, { id: action.id, text: action.text, done: false }],
      }
    case 'toggle':
      return {
        ...state,
        todos: state.todos.map((todo) =>
          todo.id === action.id ? { ...todo, done: !todo.done } : todo,
        ),
      }
    case 'remove':
      return { ...state, todos: state.todos.filter((todo) => todo.id !== action.id) }
    case 'setFilter':
      return { ...state, filter: action.filter }
    default: {
      const _exhaustive: never = action
      return _exhaustive
    }
  }
}

export class ReduxLikeStore<S, A> {
  private readonly actions$ = new Subject<A>()
  readonly state$: Observable<S>
  private latest: S

  constructor(reducer: (state: S, action: A) => S, initial: S) {
    this.latest = initial
    this.state$ = this.actions$.pipe(
      scan(reducer, initial),
      startWith(initial),
      shareReplay({ bufferSize: 1, refCount: false }),
    )
    // 保持同步快照，便于测试与非响应式读取
    this.state$.subscribe((state) => {
      this.latest = state
    })
  }

  dispatch(action: A): void {
    this.actions$.next(action)
  }

  getSnapshot(): S {
    return this.latest
  }

  select<V>(projector: (state: S) => V): Observable<V> {
    return this.state$.pipe(map(projector))
  }
}

/** 可见列表：把 filter 应用到 todos（选择器逻辑）。 */
export function selectVisible(state: TodoState): readonly Todo[] {
  if (state.filter === 'active') return state.todos.filter((t) => !t.done)
  if (state.filter === 'done') return state.todos.filter((t) => t.done)
  return state.todos
}

export async function runTests(): Promise<void> {
  const store = new ReduxLikeStore(todoReducer, initialTodoState)

  // 1. 初始
  assert.deepEqual(store.getSnapshot(), initialTodoState)

  // 2. 增删改
  store.dispatch({ type: 'add', id: '1', text: '学 scan' })
  store.dispatch({ type: 'add', id: '2', text: '写 Effects' })
  store.dispatch({ type: 'toggle', id: '1' })
  assert.equal(store.getSnapshot().todos[0]?.done, true)
  store.dispatch({ type: 'remove', id: '2' })
  assert.equal(store.getSnapshot().todos.length, 1)

  // 3. filter 选择器
  store.dispatch({ type: 'setFilter', filter: 'done' })
  assert.deepEqual(selectVisible(store.getSnapshot()).map((t) => t.id), ['1'])
  store.dispatch({ type: 'setFilter', filter: 'active' })
  assert.deepEqual(selectVisible(store.getSnapshot()), [])

  // 4. 日志中间件思想：记录 action 序列
  const log: string[] = []
  const logged = new ReduxLikeStore((state: TodoState, action: TodoAction) => {
    log.push(action.type)
    return todoReducer(state, action)
  }, initialTodoState)
  logged.dispatch({ type: 'add', id: 'a', text: 'x' })
  logged.dispatch({ type: 'toggle', id: 'a' })
  assert.deepEqual(log, ['add', 'toggle'])

  console.log('✅ Redux-like scan Store 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} Redux-like Store (scan) ${'*'.repeat(12)}\n`)
  const store = new ReduxLikeStore(todoReducer, initialTodoState)
  store.dispatch({ type: 'add', id: '1', text: 'RxJS Store' })
  console.log(store.getSnapshot())
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
