/**
 * [主题]: useEffect 生命周期与清理
 * [难度]: Medium
 * [前置]: useState；Promise
 *
 * 一、主题说明
 * 渲染完成后要做「副作用」（拉数据、订阅读、设定时器）用 `useEffect`。
 * 依赖数组决定何时重跑；返回的函数是 cleanup（类似 RxJS unsubscribe）。
 *
 * 二、写法对比
 * 1. 直观版: 手动模拟 mount/update/unmount 钩子队列。
 * 2. 进阶版: 可测试的 effect 逻辑（fetch+abort）抽成纯异步函数。
 *
 * 三、真实用途
 * - 进页拉详情、防抖订阅、与外部 Store 同步。
 * - 忘了 cleanup = 内存泄漏 / 竞态（和 RxJS teardown 同一类问题）。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type Effect = {
  run: () => (() => void) | void
}

/** 直观版：极简钩子运行器，帮助建立「挂载 / 清理」心智。 */
export function createEffectRunnerNaive() {
  let cleanups: Array<() => void> = []
  return {
    mount(effects: Effect[]) {
      cleanups = effects.map((e) => e.run() ?? (() => undefined))
    },
    unmount() {
      for (const c of cleanups) c()
      cleanups = []
    },
  }
}

/** 进阶版：带取消的数据加载（AbortSignal）。 */
export async function loadUserBetter(
  id: string,
  fetchImpl: (url: string, init?: { signal?: AbortSignal }) => Promise<{ name: string }>,
  signal: AbortSignal,
): Promise<string> {
  const data = await fetchImpl(`/users/${id}`, { signal })
  if (signal.aborted) throw new Error('aborted')
  return data.name
}

export async function runTests(): Promise<void> {
  let ticks = 0
  const runner = createEffectRunnerNaive()
  runner.mount([
    {
      run: () => {
        const id = setInterval(() => {
          ticks += 1
        }, 10)
        return () => clearInterval(id)
      },
    },
  ])
  await new Promise((r) => setTimeout(r, 35))
  runner.unmount()
  const after = ticks
  await new Promise((r) => setTimeout(r, 30))
  assert.equal(ticks, after)
  assert.ok(after >= 2)

  const ac = new AbortController()
  const pending = loadUserBetter(
    'u1',
    async () => {
      await new Promise((r) => setTimeout(r, 20))
      return { name: '小明' }
    },
    ac.signal,
  )
  ac.abort()
  await assert.rejects(pending)
  console.log('✅ useEffect 生命周期思想 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} useEffect 生命周期 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
