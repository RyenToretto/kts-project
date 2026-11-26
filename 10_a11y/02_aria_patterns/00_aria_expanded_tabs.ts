/**
 * [主题]: 常见 ARIA 模式（disclosure / tabs 简化）
 * [难度]: Medium
 * [前置]: 10_a11y/01_focus_keyboard
 *
 * 一、主题说明
 * 原生 HTML 不够时，用 ARIA 补角色与状态：`aria-expanded`、`aria-selected`、`role="tab"`。
 * 优先用原生控件；ARIA 是补充不是第一选择。
 *
 * 二、写法对比
 * 1. 直观版: 只改可见文本「展开/收起」。
 * 2. 进阶版: 同步 aria-expanded / aria-selected 状态机。
 *
 * 三、真实用途
 * - 手风琴、Tabs、Menu；对照 WAI-ARIA APG。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export function disclosureLabelNaive(open: boolean): string {
  return open ? '收起' : '展开'
}

export function disclosureBetter(open: boolean): { label: string; ariaExpanded: boolean } {
  return { label: disclosureLabelNaive(open), ariaExpanded: open }
}

export type TabsState = { active: number; tabs: string[] }

export function selectTabBetter(state: TabsState, index: number): TabsState {
  if (index < 0 || index >= state.tabs.length) return state
  return { ...state, active: index }
}

export function tabPropsBetter(state: TabsState, index: number) {
  return {
    role: 'tab',
    'aria-selected': state.active === index,
    tabIndex: state.active === index ? 0 : -1,
    label: state.tabs[index],
  }
}

export async function runTests(): Promise<void> {
  assert.deepEqual(disclosureBetter(true), { label: '收起', ariaExpanded: true })
  let tabs: TabsState = { active: 0, tabs: ['概况', '设置'] }
  tabs = selectTabBetter(tabs, 1)
  assert.equal(tabPropsBetter(tabs, 1)['aria-selected'], true)
  assert.equal(tabPropsBetter(tabs, 0).tabIndex, -1)
  console.log('✅ ARIA 模式 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} ARIA 模式 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
