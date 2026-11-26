/**
 * [主题]: JSX 本质与组件 / props（从零开始）
 * [难度]: Easy
 * [前置]: ES6 函数与对象；尚未要求会过 React
 *
 * 一、主题说明
 * JSX（如 `<Button label="保存" />`）只是语法糖，编译后变成
 * `React.createElement(Button, { label: "保存" })`。
 * 组件 = 接收 props、返回「描述 UI 的元素树」的函数。本课全程用 createElement，
 * 方便在 tsx 下直接跑，并看清 JSX 背后发生了什么。
 *
 * 二、写法对比
 * 1. 直观版: 手写嵌套对象描述 UI。
 * 2. 进阶版: 函数组件 + props 类型 + createElement 组合。
 *
 * 三、真实用途
 * - 所有 React 页面的地基；读懂报错栈里的 element type。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import React from 'react'

/** 直观版：不用 React，自己用对象描述节点。 */
export type NaiveNode = {
  type: string
  props: Record<string, unknown>
  children: Array<NaiveNode | string>
}

export function hNaive(
  type: string,
  props: Record<string, unknown> = {},
  ...children: Array<NaiveNode | string>
): NaiveNode {
  return { type, props, children }
}

export function renderToStringNaive(node: NaiveNode | string): string {
  if (typeof node === 'string') return node
  const body = node.children.map(renderToStringNaive).join('')
  const attrs = Object.entries(node.props)
    .map(([k, v]) => ` ${k}="${String(v)}"`)
    .join('')
  return `<${node.type}${attrs}>${body}</${node.type}>`
}

/** 进阶版：真正的函数组件。 */
export type ButtonProps = { label: string; disabled?: boolean }

export function ButtonBetter(props: ButtonProps) {
  return React.createElement(
    'button',
    { type: 'button', disabled: props.disabled ?? false },
    props.label,
  )
}

export function ToolbarBetter(props: { title: string }) {
  return React.createElement(
    'div',
    { className: 'toolbar' },
    React.createElement('h1', null, props.title),
    React.createElement(ButtonBetter, { label: '保存' }),
  )
}

export async function runTests(): Promise<void> {
  const naive = hNaive('button', { type: 'button' }, '保存')
  assert.equal(renderToStringNaive(naive), '<button type="button">保存</button>')

  const el = ButtonBetter({ label: '提交', disabled: true })
  assert.equal(el.type, 'button')
  assert.equal(el.props.disabled, true)
  assert.equal(el.props.children, '提交')

  const toolbar = ToolbarBetter({ title: '编辑器' })
  assert.equal(toolbar.type, 'div')
  assert.equal(React.Children.count(toolbar.props.children), 2)
  console.log('✅ createElement 与 props 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} createElement 与 props ${'*'.repeat(12)}\n`)
  console.log(renderToStringNaive(hNaive('p', {}, 'hello JSX')))
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
