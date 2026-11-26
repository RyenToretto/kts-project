/**
 * [主题]: XSS 与输出转义（含 React 相关陷阱）
 * [难度]: Easy
 * [前置]: 04 React；HTML 基础
 *
 * 一、主题说明
 * XSS = 把用户输入当 HTML/JS 执行。防御第一招：按上下文转义。
 * React 默认文本会转义；`dangerouslySetInnerHTML` 是显式开口，必须消毒。
 *
 * 二、写法对比
 * 1. 直观版: 字符串拼接 HTML（危险）。
 * 2. 进阶版: escapeHtml；禁止未消毒的 raw HTML。
 *
 * 三、真实用途
 * - 评论、富文本、Markdown 渲染；面试必问。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export function renderCommentNaive(userInput: string): string {
  // 危险：直接拼进 HTML
  return `<div class="comment">${userInput}</div>`
}

export function escapeHtmlBetter(input: string): string {
  return input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export function renderCommentBetter(userInput: string): string {
  return `<div class="comment">${escapeHtmlBetter(userInput)}</div>`
}

export function allowRawHtmlBetter(html: string, trusted: boolean): string {
  if (!trusted) throw new Error('拒绝未消毒的 HTML')
  return html
}

export async function runTests(): Promise<void> {
  const attack = `<img src=x onerror="alert(1)">`
  assert.ok(renderCommentNaive(attack).includes('<img'))
  assert.ok(renderCommentBetter(attack).includes('&lt;img'))
  assert.equal(escapeHtmlBetter(`a&b<"'>`), 'a&amp;b&lt;&quot;&#39;&gt;')
  assert.throws(() => allowRawHtmlBetter('<b>x</b>', false))
  assert.equal(allowRawHtmlBetter('<b>x</b>', true), '<b>x</b>')
  console.log('✅ XSS 转义 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} XSS 转义 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
