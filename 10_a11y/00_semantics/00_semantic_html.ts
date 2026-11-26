/**
 * [主题]: 语义 HTML（可访问性的地基）
 * [难度]: Easy
 * [前置]: HTML 标签基础；02 Testing Library role 查询
 *
 * 一、主题说明
 * 正确的标签自带角色：button、nav、main、h1… 屏幕阅读器与键盘用户都受益。
 * 用 div+点击冒充按钮会丢语义。
 *
 * 二、写法对比
 * 1. 直观版: 全是 div。
 * 2. 进阶版: 映射到语义标签并导出 role。
 *
 * 三、真实用途
 * - 正规产品与出海项目硬要求；也让测试更好查。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type NodeSpec = { tag: string; role?: string; text?: string }

export function pageNaive(): NodeSpec[] {
  return [
    { tag: 'div', text: '站点' },
    { tag: 'div', text: '首页' },
    { tag: 'div', text: '内容' },
  ]
}

export function pageBetter(): NodeSpec[] {
  return [
    { tag: 'header', role: 'banner', text: '站点' },
    { tag: 'nav', role: 'navigation', text: '首页' },
    { tag: 'main', role: 'main', text: '内容' },
    { tag: 'button', role: 'button', text: '保存' },
  ]
}

export function implicitRoleBetter(tag: string): string | undefined {
  const map: Record<string, string> = {
    button: 'button',
    a: 'link',
    nav: 'navigation',
    main: 'main',
    header: 'banner',
    img: 'img',
  }
  return map[tag]
}

export async function runTests(): Promise<void> {
  assert.equal(pageNaive().every((n) => n.tag === 'div'), true)
  assert.ok(pageBetter().some((n) => n.tag === 'main'))
  assert.equal(implicitRoleBetter('button'), 'button')
  console.log('✅ 语义 HTML 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 语义 HTML ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
