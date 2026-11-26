/**
 * [主题]: children 与组合优于继承
 * [难度]: Easy
 * [前置]: 04_framework_mastery/00_jsx_components/00_create_element_and_props
 *
 * 一、主题说明
 * React 推荐「组合」：父组件通过 children 把任意 UI 塞进布局槽，而不是用类继承。
 * `props.children` 可以是字符串、元素、数组。
 *
 * 二、写法对比
 * 1. 直观版: Card 接收 title/body 两个字符串 props。
 * 2. 进阶版: Card 接收 children，调用方自由组合。
 *
 * 三、真实用途
 * - Modal / Layout / Tabs 的内容槽；设计系统组件库的标准模式。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import React from 'react'

export function CardNaive(props: { title: string; body: string }) {
  return React.createElement(
    'section',
    null,
    React.createElement('h2', null, props.title),
    React.createElement('p', null, props.body),
  )
}

export function CardBetter(props: { title: string; children?: React.ReactNode }) {
  return React.createElement(
    'section',
    { 'data-card': props.title },
    React.createElement('h2', null, props.title),
    React.createElement('div', { className: 'body' }, props.children),
  )
}

export function flattenTextBetter(node: React.ReactNode): string {
  if (node == null || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(flattenTextBetter).join('')
  if (React.isValidElement(node)) {
    const kids = (node.props as { children?: React.ReactNode }).children
    return flattenTextBetter(kids)
  }
  return ''
}

export async function runTests(): Promise<void> {
  const naive = CardNaive({ title: '提示', body: '内容A' })
  assert.equal(flattenTextBetter(naive), '提示内容A')

  const better = CardBetter({
    title: '提示',
    children: React.createElement(
      React.Fragment,
      null,
      React.createElement('strong', null, '加粗'),
      '与正文',
    ),
  })
  assert.equal(flattenTextBetter(better), '提示加粗与正文')
  console.log('✅ children 与组合 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} children 与组合 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
