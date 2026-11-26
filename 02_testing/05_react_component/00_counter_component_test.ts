/**
 * [主题]: 用 Testing Library 测最小 React 组件
 * [难度]: Medium
 * [前置]: 还不要求会 Hooks 细节；知道「组件 = 函数返回 UI」即可。下一阶段 04 会系统讲。
 *
 * 一、主题说明
 * React 组件测试：render → 按 role 查找 → fireEvent/user 点击 → 断言文本。
 * 本课用 @testing-library/react + jsdom，全程离线，不打开浏览器。
 *
 * 二、写法对比
 * 1. 直观版: 纯函数 counterReducer（无 React），先保证逻辑对。
 * 2. 进阶版: 真实 <Counter /> 组件 + Testing Library。
 *
 * 三、真实用途
 * - 就业项目里按钮、表单、列表的回归测试标配。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import React, { useState } from 'react'
import { JSDOM } from 'jsdom'
import { render, fireEvent, cleanup, within } from '@testing-library/react'

/** 为 Testing Library 准备 jsdom 全局（tsx 单文件运行时需要）。 */
function ensureDom(): void {
  if (typeof globalThis.document !== 'undefined') return
  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: 'http://localhost',
  })
  const { window } = dom
  Object.defineProperty(globalThis, 'window', { value: window, configurable: true })
  Object.defineProperty(globalThis, 'document', { value: window.document, configurable: true })
  Object.defineProperty(globalThis, 'HTMLElement', {
    value: window.HTMLElement,
    configurable: true,
  })
  Object.defineProperty(globalThis, 'Node', { value: window.Node, configurable: true })
  Object.defineProperty(globalThis, 'MutationObserver', {
    value: window.MutationObserver,
    configurable: true,
  })
  // React 18+ 在 jsdom 下可能用到
  Object.defineProperty(globalThis, 'navigator', {
    value: window.navigator,
    configurable: true,
  })
}

/** 直观版：无 UI 的 reducer，单测最快。 */
export function counterReducerNaive(count: number, action: 'inc' | 'dec'): number {
  if (action === 'inc') return count + 1
  return count - 1
}

/** 进阶版：最小受控组件。 */
export function CounterBetter({ initial = 0 }: { initial?: number }) {
  const [count, setCount] = useState(initial)
  return React.createElement(
    'div',
    null,
    React.createElement('p', null, `计数: ${count}`),
    React.createElement('button', { onClick: () => setCount((c) => c + 1) }, '加一'),
    React.createElement('button', { onClick: () => setCount((c) => c - 1) }, '减一'),
  )
}

export async function runTests(): Promise<void> {
  assert.equal(counterReducerNaive(0, 'inc'), 1)
  assert.equal(counterReducerNaive(2, 'dec'), 1)

  ensureDom()
  const view = render(React.createElement(CounterBetter, { initial: 1 }))
  try {
    assert.ok(view.getByText('计数: 1'))
    fireEvent.click(view.getByRole('button', { name: '加一' }))
    assert.ok(view.getByText('计数: 2'))
    fireEvent.click(view.getByRole('button', { name: '减一' }))
    assert.ok(within(view.container).getByText('计数: 1'))
  } finally {
    cleanup()
  }
  console.log('✅ React 组件测试 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} React 组件测试 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
