/**
 * [主题]: useReducer 与事件处理（衔接可辨识联合）
 * [难度]: Medium
 * [前置]: 01_typescript/02_unions/01_discriminated_unions；useState
 *
 * 一、主题说明
 * 当状态字段变多、更新路径变复杂时，用 `useReducer(reducer, init)` 比多个 useState 更清晰。
 * reducer 签名与 `01_typescript/07_practice` 完全一致——类型课不是白学。
 *
 * 二、写法对比
 * 1. 直观版: 多个 setX 散落在事件里。
 * 2. 进阶版: 单一 dispatch(action)。
 *
 * 三、真实用途
 * - 多步骤表单、复杂控件；也是理解 Redux 的最小桥梁。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import React, { useReducer } from 'react'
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

export type FormState = { name: string; agree: boolean; submitted: boolean }
export type FormAction =
  | { type: 'setName'; name: string }
  | { type: 'toggleAgree' }
  | { type: 'submit' }
  | { type: 'reset' }

export function formReducerBetter(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case 'setName':
      return { ...state, name: action.name }
    case 'toggleAgree':
      return { ...state, agree: !state.agree }
    case 'submit':
      return { ...state, submitted: state.agree && state.name.trim().length > 0 }
    case 'reset':
      return { name: '', agree: false, submitted: false }
    default: {
      const _exhaustive: never = action
      return _exhaustive
    }
  }
}

/** 直观版：事件里直接改多个字段的「伪代码式」对象更新。 */
export function applyNameAndAgreeNaive(
  state: FormState,
  name: string,
  agree: boolean,
): FormState {
  return { ...state, name, agree }
}

export function SignupFormBetter() {
  const [state, dispatch] = useReducer(formReducerBetter, {
    name: '',
    agree: false,
    submitted: false,
  })
  return React.createElement(
    'div',
    null,
    React.createElement('p', null, `姓名: ${state.name || '(空)'}`),
    React.createElement(
      'button',
      { type: 'button', onClick: () => dispatch({ type: 'setName', name: '小红' }) },
      '填入姓名',
    ),
    React.createElement(
      'button',
      { type: 'button', onClick: () => dispatch({ type: 'toggleAgree' }) },
      state.agree ? '已同意' : '同意条款',
    ),
    React.createElement(
      'button',
      { type: 'button', onClick: () => dispatch({ type: 'submit' }) },
      '提交',
    ),
    state.submitted ? React.createElement('p', null, '提交成功') : null,
  )
}

export async function runTests(): Promise<void> {
  let s: FormState = { name: '', agree: false, submitted: false }
  s = applyNameAndAgreeNaive(s, '小明', true)
  assert.equal(s.name, '小明')
  s = formReducerBetter(s, { type: 'submit' })
  assert.equal(s.submitted, true)

  ensureDom()
  const view = render(React.createElement(SignupFormBetter))
  try {
    fireEvent.click(view.getByRole('button', { name: '填入姓名' }))
    assert.ok(view.getByText('姓名: 小红'))
    fireEvent.click(view.getByRole('button', { name: '同意条款' }))
    fireEvent.click(view.getByRole('button', { name: '提交' }))
    assert.ok(view.getByText('提交成功'))
  } finally {
    cleanup()
  }
  console.log('✅ useReducer 与事件 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} useReducer 与事件 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
