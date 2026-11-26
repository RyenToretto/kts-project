/**
 * [主题]: 焦点管理与键盘操作
 * [难度]: Medium
 * [前置]: 10_a11y/00_semantics
 *
 * 一、主题说明
 * 模态框打开时，Tab 应困在对话框内（focus trap）；关闭后焦点回到触发按钮。
 * Esc 关闭是常见约定。
 *
 * 二、写法对比
 * 1. 直观版: 不管焦点。
 * 2. 进阶版: 循环 Tab 序列 + Esc 处理。
 *
 * 三、真实用途
 * - Dialog / Drawer / 下拉菜单。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export function nextFocusNaive(ids: string[], current: string): string {
  const i = ids.indexOf(current)
  return ids[i + 1] ?? ids[0]!
}

export function nextFocusBetter(
  ids: string[],
  current: string,
  direction: 1 | -1,
): string {
  if (ids.length === 0) return current
  const i = Math.max(0, ids.indexOf(current))
  const next = (i + direction + ids.length) % ids.length
  return ids[next]!
}

export function handleKeyBetter(
  key: string,
  state: { open: boolean },
): { open: boolean; action?: 'close' } {
  if (key === 'Escape' && state.open) return { open: false, action: 'close' }
  return state
}

export async function runTests(): Promise<void> {
  const ids = ['cancel', 'ok', 'more']
  assert.equal(nextFocusNaive(ids, 'ok'), 'more')
  assert.equal(nextFocusBetter(ids, 'more', 1), 'cancel')
  assert.equal(nextFocusBetter(ids, 'cancel', -1), 'more')
  assert.deepEqual(handleKeyBetter('Escape', { open: true }), {
    open: false,
    action: 'close',
  })
  console.log('✅ 焦点与键盘 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 焦点与键盘 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
