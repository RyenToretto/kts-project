/**
 * [主题]: useMemo / useRef / 自定义 Hook
 * [难度]: Medium
 * [前置]: 04_framework_mastery/02_hooks/00_use_effect_lifecycle
 *
 * 一、主题说明
 * - useMemo：缓存「算起来贵」的派生值（先保证正确，再谈优化）。
 * - useRef：保存可变盒子，改 `.current` 不触发渲染（DOM 句柄 / 最新回调）。
 * - 自定义 Hook：把以 `use` 开头的逻辑复用出去。
 *
 * 二、写法对比
 * 1. 直观版: 每次渲染都 filter 大列表。
 * 2. 进阶版: memoize 过滤结果；抽出 useLatestRef 思想。
 *
 * 三、真实用途
 * - 搜索过滤、图表数据派生；定时器里读最新 props。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type Item = { id: string; tag: string; score: number }

/** 直观版：无缓存过滤。 */
export function filterItemsNaive(items: Item[], tag: string): Item[] {
  return items.filter((i) => i.tag === tag)
}

/** 进阶版：简易 memo（依赖没变则复用上次结果引用）。 */
export function createMemoBetter<T>(compute: () => T): (deps: unknown[]) => T {
  let lastDeps: unknown[] | null = null
  let lastValue: T
  return (deps) => {
    const same =
      lastDeps !== null &&
      lastDeps.length === deps.length &&
      lastDeps.every((d, i) => Object.is(d, deps[i]))
    if (same) return lastValue
    lastDeps = deps
    lastValue = compute()
    return lastValue
  }
}

/** 自定义 Hook 思想：始终保存最新值的 ref。 */
export function createLatestRefBetter<T>(initial: T) {
  const box = { current: initial }
  return {
    set: (v: T) => {
      box.current = v
    },
    get: () => box.current,
  }
}

export async function runTests(): Promise<void> {
  const items: Item[] = [
    { id: '1', tag: 'a', score: 1 },
    { id: '2', tag: 'b', score: 2 },
    { id: '3', tag: 'a', score: 3 },
  ]
  assert.equal(filterItemsNaive(items, 'a').length, 2)

  let calls = 0
  const memo = createMemoBetter(() => {
    calls += 1
    return filterItemsNaive(items, 'a')
  })
  const a1 = memo([items, 'a'])
  const a2 = memo([items, 'a'])
  assert.equal(calls, 1)
  assert.equal(a1, a2)
  memo([items, 'b'])
  assert.equal(calls, 2)

  const latest = createLatestRefBetter(1)
  latest.set(9)
  assert.equal(latest.get(), 9)
  console.log('✅ useMemo / useRef / 自定义 Hook 思想 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} useMemo / ref / 自定义 Hook ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
