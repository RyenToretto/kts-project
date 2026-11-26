/**
 * [主题]: 列表渲染与 key
 * [难度]: Easy
 * [前置]: 04_framework_mastery/00_jsx_components
 *
 * 一、主题说明
 * `list.map(item => <Row key={item.id} />)` 是 React 列表标准写法。
 * key 帮助协调器识别「哪一项是同一项」；用 index 当 key 在乱序/删除时会出诡异 bug。
 *
 * 二、写法对比
 * 1. 直观版: index 作为 key。
 * 2. 进阶版: 稳定业务 id；并演示删除后的身份保持。
 *
 * 三、真实用途
 * - 待办、表格、消息列表；面试高频题。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type Row = { id: string; text: string }

export type Mounted = { key: string; text: string }

/** 直观版：用下标当 key（删除中间项后，后面项会「错位复用」）。 */
export function mountWithIndexNaive(rows: Row[]): Mounted[] {
  return rows.map((r, index) => ({ key: String(index), text: r.text }))
}

/** 进阶版：用业务 id。 */
export function mountWithIdBetter(rows: Row[]): Mounted[] {
  return rows.map((r) => ({ key: r.id, text: r.text }))
}

/**
 * 模拟「按 key 复用」：下一次渲染时，相同 key 保留 identity 标记。
 */
export function reconcileBetter(
  prev: Mounted[],
  nextRows: Row[],
  keyMode: 'index' | 'id',
): Array<Mounted & { reused: boolean }> {
  const prevMap = new Map(prev.map((p) => [p.key, p]))
  const next = keyMode === 'index' ? mountWithIndexNaive(nextRows) : mountWithIdBetter(nextRows)
  return next.map((n) => ({
    ...n,
    reused: prevMap.has(n.key) && prevMap.get(n.key)!.text === n.text,
  }))
}

export async function runTests(): Promise<void> {
  const rows: Row[] = [
    { id: 'a', text: '一' },
    { id: 'b', text: '二' },
    { id: 'c', text: '三' },
  ]
  const prevId = mountWithIdBetter(rows)
  const prevIdx = mountWithIndexNaive(rows)

  const deleted = [rows[0]!, rows[2]!]
  const afterId = reconcileBetter(prevId, deleted, 'id')
  assert.equal(afterId.find((x) => x.key === 'c')?.reused, true)

  const afterIdx = reconcileBetter(prevIdx, deleted, 'index')
  // index=1 的位置现在是「三」，但旧 key「1」曾是「二」→ 文本变了，不能算正确复用
  assert.equal(afterIdx[1]?.text, '三')
  assert.equal(afterIdx[1]?.reused, false)
  console.log('✅ 列表与 key 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 列表与 key ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
