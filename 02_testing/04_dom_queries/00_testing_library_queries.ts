/**
 * [主题]: Testing Library 查询思想（jsdom 离线）
 * [难度]: Medium
 * [前置]: 02_testing/00_unit_basics；HTML 基础即可
 *
 * 一、主题说明
 * Testing Library 主张：按用户可见方式查询（role / label / text），少用 class/id。
 * 本课用 jsdom 搭最小 DOM，手工实现 getByRole / getByText 的核心逻辑。
 *
 * 二、写法对比
 * 1. 直观版: document.querySelector('#btn')。
 * 2. 进阶版: getByRole('button', { name }) — 与无障碍一致。
 *
 * 三、真实用途
 * - React 组件测试的标准查询方式（下一课接 @testing-library/react）。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { JSDOM } from 'jsdom'

export function createDocumentNaive(html: string): Document {
  return new JSDOM(html).window.document
}

/** 直观版：靠 id（实现快，但对用户不可见，重构 CSS 就碎）。 */
export function clickByIdNaive(doc: Document, id: string): string {
  const el = doc.getElementById(id)
  if (!el) throw new Error(`找不到 #${id}`)
  el.dispatchEvent(new doc.defaultView!.Event('click', { bubbles: true }))
  return el.textContent ?? ''
}

export type QueryRoot = { querySelectorAll: Document['querySelectorAll']; body: HTMLElement }

/** 进阶版：按 role + 可访问名查找（button 的 name 常来自文本内容）。 */
export function getByRoleBetter(
  root: Document,
  role: string,
  options?: { name?: string },
): HTMLElement {
  const candidates = Array.from(root.querySelectorAll('*')).filter((node) => {
    const el = node as HTMLElement
    const implicit =
      (role === 'button' && el.tagName === 'BUTTON') ||
      (role === 'textbox' && el.tagName === 'INPUT') ||
      el.getAttribute('role') === role
    if (!implicit) return false
    if (!options?.name) return true
    const accessibleName = (el.getAttribute('aria-label') ?? el.textContent ?? '').trim()
    return accessibleName === options.name
  }) as HTMLElement[]
  if (candidates.length === 0) throw new Error(`找不到 role=${role} name=${options?.name}`)
  if (candidates.length > 1) throw new Error(`role=${role} 匹配到多个`)
  return candidates[0]!
}

export async function runTests(): Promise<void> {
  const doc = createDocumentNaive(`
    <html><body>
      <button id="save">保存</button>
      <button aria-label="删除">🗑</button>
      <input role="textbox" aria-label="昵称" />
    </body></html>
  `)

  assert.equal(clickByIdNaive(doc, 'save'), '保存')

  const saveBtn = getByRoleBetter(doc, 'button', { name: '保存' })
  assert.equal(saveBtn.id, 'save')
  const delBtn = getByRoleBetter(doc, 'button', { name: '删除' })
  assert.equal(delBtn.getAttribute('aria-label'), '删除')
  const input = getByRoleBetter(doc, 'textbox', { name: '昵称' })
  assert.equal(input.tagName, 'INPUT')
  console.log('✅ Testing Library 查询思想 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} Testing Library 查询 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
