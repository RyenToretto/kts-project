/**
 * [主题]: 组件内状态 useState（从零）
 * [难度]: Easy
 * [前置]: 04_framework_mastery/00_jsx_components；02_testing 组件测可选
 *
 * 一、主题说明
 * props 从外传入；state 是组件自己记得的数据。`useState` 返回 `[值, 更新函数]`。
 * 更新函数触发重新渲染；不要直接改旧对象，要返回新引用（不可变更新）。
 *
 * 二、写法对比
 * 1. 直观版: 纯函数模拟「状态 + action → 新状态」（便于先理解）。
 * 2. 进阶版: 真实 useState 组件 + Testing Library 点击。
 *
 * 三、真实用途
 * - 表单输入、开关、折叠面板等局部 UI 状态。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import React, { useState } from 'react'
import { JSDOM } from 'jsdom'
import { render, fireEvent, cleanup } from '@testing-library/react'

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
  Object.defineProperty(globalThis, 'navigator', {
    value: window.navigator,
    configurable: true,
  })
}

export function toggleNaive(open: boolean): boolean {
  return !open
}

export function AccordionBetter({ title }: { title: string }) {
  const [open, setOpen] = useState(false)
  return React.createElement(
    'div',
    null,
    React.createElement(
      'button',
      { onClick: () => setOpen((v) => !v) },
      open ? `收起 ${title}` : `展开 ${title}`,
    ),
    open ? React.createElement('p', null, '面板内容') : null,
  )
}

export async function runTests(): Promise<void> {
  assert.equal(toggleNaive(false), true)
  assert.equal(toggleNaive(true), false)

  ensureDom()
  const view = render(React.createElement(AccordionBetter, { title: 'FAQ' }))
  try {
    assert.ok(view.getByRole('button', { name: '展开 FAQ' }))
    fireEvent.click(view.getByRole('button', { name: '展开 FAQ' }))
    assert.ok(view.getByText('面板内容'))
    assert.ok(view.getByRole('button', { name: '收起 FAQ' }))
  } finally {
    cleanup()
  }
  console.log('✅ useState 基础 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} useState 基础 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
