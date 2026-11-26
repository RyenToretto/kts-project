/**
 * [主题]: 用可访问性查询做测试（衔接 Testing Library）
 * [难度]: Easy
 * [前置]: 02_testing/04_dom_queries；10_a11y 前几课
 *
 * 一、主题说明
 * 优先 `getByRole` / `getByLabelText`：测的是用户与辅助技术看到的界面。
 * 若测试写不出来，往往是页面语义本身有问题。
 *
 * 二、写法对比
 * 1. 直观版: getElementById。
 * 2. 进阶版: 按 role+name 查找（复用 02 课思想，收束到 a11y 清单）。
 *
 * 三、真实用途
 * - 组件测与 a11y 验收合一。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { JSDOM } from 'jsdom'

export function findByIdNaive(html: string, id: string): string | null {
  const doc = new JSDOM(html).window.document
  return doc.getElementById(id)?.textContent ?? null
}

export function findByRoleNameBetter(
  html: string,
  role: string,
  name: string,
): string | null {
  const doc = new JSDOM(html).window.document
  const nodes = Array.from(doc.querySelectorAll('button, [role], input, a'))
  for (const node of nodes) {
    const el = node as HTMLElement
    const resolvedRole =
      el.getAttribute('role') ??
      (el.tagName === 'BUTTON' ? 'button' : el.tagName === 'A' ? 'link' : null)
    if (resolvedRole !== role) continue
    const accessible = (el.getAttribute('aria-label') ?? el.textContent ?? '').trim()
    if (accessible === name) return accessible
  }
  return null
}

export async function runTests(): Promise<void> {
  const html = `<button id="x" aria-label="关闭">X</button>`
  assert.equal(findByIdNaive(html, 'x'), 'X')
  assert.equal(findByRoleNameBetter(html, 'button', '关闭'), '关闭')
  assert.equal(findByRoleNameBetter(html, 'button', '打开'), null)
  console.log('✅ a11y 测试查询 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} a11y 测试查询 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
