/**
 * [主题]: 选择器组合 + Effects（监听 Action 触发副作用再 dispatch）
 * [难度]: Hard
 * [前置]: 01_redux_like_scan、switchMap / catchError、04_combination
 *
 * 一、主题说明
 * NgRx / redux-observable 的精髓：
 * 1. Selector: 从 state 派生视图数据，可记忆化（这里用 distinctUntilChanged）
 * 2. Effect: actions$ 进来，副作用（HTTP）出去，再 dispatch 新 action；UI 不直接调 API
 *
 * 二、真实用途
 * - 登录成功后拉用户资料、路由守卫拉权限、轮询任务状态。
 * - 把「组件里一串 async」收拢到可测试的 Effect 函数。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import {
  Observable,
  Subject,
  catchError,
  delay,
  distinctUntilChanged,
  filter,
  map,
  of,
  shareReplay,
  switchMap,
  throwError,
  withLatestFrom,
} from 'rxjs'
import {
  ReduxLikeStore,
  type TodoAction,
  type TodoState,
  initialTodoState,
  todoReducer,
} from './01_redux_like_scan.ts'

export type AppAction =
  | TodoAction
  | { type: 'loadTodos' }
  | { type: 'loadTodosSuccess'; todos: TodoState['todos'] }
  | { type: 'loadTodosFailure'; message: string }

export type AppState = TodoState & {
  readonly loading: boolean
  readonly error: string | null
}

export const initialAppState: AppState = {
  ...initialTodoState,
  loading: false,
  error: null,
}

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'loadTodos':
      return { ...state, loading: true, error: null }
    case 'loadTodosSuccess':
      return { ...state, loading: false, todos: action.todos, error: null }
    case 'loadTodosFailure':
      return { ...state, loading: false, error: action.message }
    default:
      return { ...state, ...todoReducer(state, action as TodoAction) }
  }
}

/** 记忆化选择器：activeCount */
export function selectActiveCount(state$: Observable<AppState>): Observable<number> {
  return state$.pipe(
    map((s) => s.todos.filter((t) => !t.done).length),
    distinctUntilChanged(),
  )
}

/** 假 API */
export function fetchTodosApi(shouldFail = false): Observable<AppState['todos']> {
  if (shouldFail) {
    return of(null).pipe(
      delay(5),
      switchMap(() => throwError(() => new Error('network'))),
    )
  }
  return of([{ id: '1', text: 'from-api', done: false }] as const).pipe(delay(5))
}

/**
 * Effect: 听到 loadTodos → 调 API → 成功/失败 action。
 * 返回的是「要被合并进全局 actions$」的流。
 */
export function loadTodosEffect(
  actions$: Observable<AppAction>,
  api: typeof fetchTodosApi = fetchTodosApi,
): Observable<AppAction> {
  return actions$.pipe(
    filter((a): a is { type: 'loadTodos' } => a.type === 'loadTodos'),
    switchMap(() =>
      api().pipe(
        map((todos) => ({ type: 'loadTodosSuccess', todos }) as AppAction),
        catchError((err: Error) =>
          of({ type: 'loadTodosFailure', message: err.message } as AppAction),
        ),
      ),
    ),
  )
}

/** 组装：用户 actions + effects 输出，一并进 store。 */
export function createAppStore(api: typeof fetchTodosApi = fetchTodosApi) {
  const userActions$ = new Subject<AppAction>()
  const store = new ReduxLikeStore(appReducer, initialAppState)

  // 把 store.dispatch 包一层，先进入 userActions$（供 effect 监听），再进 reducer
  const dispatch = (action: AppAction): void => {
    userActions$.next(action)
    store.dispatch(action)
  }

  const effectActions$ = loadTodosEffect(userActions$, api)
  effectActions$.subscribe((action) => store.dispatch(action))

  return {
    dispatch,
    store,
    /** 演示：某按钮只在「有未完成 todo」时可用 —— 选择器 + withLatestFrom */
    canCompleteAll$: userActions$.pipe(
      filter((a) => a.type === 'add' || a.type === 'toggle' || a.type === 'loadTodosSuccess'),
      withLatestFrom(store.state$),
      map(([, state]) => state.todos.some((t) => !t.done)),
      distinctUntilChanged(),
      shareReplay({ bufferSize: 1, refCount: true }),
    ),
  }
}

export async function runTests(): Promise<void> {
  // 1. 成功加载
  const ok = createAppStore(() => fetchTodosApi(false))
  ok.dispatch({ type: 'loadTodos' })
  assert.equal(ok.store.getSnapshot().loading, true)
  await new Promise((r) => setTimeout(r, 20))
  assert.equal(ok.store.getSnapshot().loading, false)
  assert.equal(ok.store.getSnapshot().todos[0]?.text, 'from-api')
  assert.equal(ok.store.getSnapshot().error, null)

  // 2. 失败加载
  const bad = createAppStore(() => fetchTodosApi(true))
  bad.dispatch({ type: 'loadTodos' })
  await new Promise((r) => setTimeout(r, 20))
  assert.equal(bad.store.getSnapshot().loading, false)
  assert.equal(bad.store.getSnapshot().error, 'network')

  // 3. 选择器 activeCount 去重
  const counts: number[] = []
  const app = createAppStore()
  const sub = selectActiveCount(app.store.state$).subscribe((n) => counts.push(n))
  app.dispatch({ type: 'add', id: 'a', text: '1' })
  app.dispatch({ type: 'add', id: 'b', text: '2' })
  app.dispatch({ type: 'setFilter', filter: 'all' }) // 不改变 activeCount
  app.dispatch({ type: 'toggle', id: 'a' })
  sub.unsubscribe()
  assert.deepEqual(counts, [0, 1, 2, 1])

  // 4. effect 单元测试：不挂 store，直接喂 actions$
  const actionsIn$ = new Subject<AppAction>()
  const collected: AppAction[] = []
  const subE = loadTodosEffect(actionsIn$, () =>
    of([{ id: 'x', text: 't', done: false }] as const),
  ).subscribe((a) => collected.push(a))
  actionsIn$.next({ type: 'loadTodos' })
  await new Promise((r) => setTimeout(r, 10))
  subE.unsubscribe()
  assert.equal(collected[0]?.type, 'loadTodosSuccess')

  console.log('✅ Selectors / Effects 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} Selectors + Effects ${'*'.repeat(12)}\n`)
  const app = createAppStore()
  app.dispatch({ type: 'loadTodos' })
  await new Promise((r) => setTimeout(r, 20))
  console.log(app.store.getSnapshot())
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
