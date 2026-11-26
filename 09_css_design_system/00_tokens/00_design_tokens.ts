/**
 * [主题]: 设计 Token（CSS 变量思想）
 * [难度]: Easy
 * [前置]: CSS 变量有印象即可；不要求会切图框架
 *
 * 一、主题说明
 * Token = 把颜色/间距/圆角等「设计决策」命名成变量，组件只消费 Token。
 * 本课用 JS 对象模拟 token 字典与主题解析（对应 :root { --color-bg: ... }）。
 *
 * 二、写法对比
 * 1. 直观版: 组件里写死 #fff。
 * 2. 进阶版: token → CSS 变量声明字符串。
 *
 * 三、真实用途
 * - 设计系统、多品牌换肤、暗色模式。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type Tokens = {
  color: { bg: string; fg: string; brand: string }
  space: { sm: string; md: string; lg: string }
}

export function buttonStyleNaive(): Record<string, string> {
  return { background: '#3b82f6', color: '#fff', padding: '8px 12px' }
}

export function tokensToCssVarsBetter(tokens: Tokens, prefix = ''): string {
  const lines: string[] = []
  const walk = (obj: Record<string, unknown>, path: string[]) => {
    for (const [k, v] of Object.entries(obj)) {
      if (typeof v === 'string') {
        const name = `--${[prefix, ...path, k].filter(Boolean).join('-')}`
        lines.push(`${name}: ${v};`)
      } else if (v && typeof v === 'object') {
        walk(v as Record<string, unknown>, [...path, k])
      }
    }
  }
  walk(tokens as unknown as Record<string, unknown>, [])
  return `:root {\n  ${lines.join('\n  ')}\n}`
}

export function useTokenBetter(tokens: Tokens, path: string): string {
  const parts = path.split('.')
  let cur: unknown = tokens
  for (const p of parts) {
    if (!cur || typeof cur !== 'object') return ''
    cur = (cur as Record<string, unknown>)[p]
  }
  return typeof cur === 'string' ? cur : ''
}

export async function runTests(): Promise<void> {
  assert.equal(buttonStyleNaive().background, '#3b82f6')
  const tokens: Tokens = {
    color: { bg: '#0f172a', fg: '#e2e8f0', brand: '#38bdf8' },
    space: { sm: '4px', md: '8px', lg: '16px' },
  }
  const css = tokensToCssVarsBetter(tokens)
  assert.ok(css.includes('--color-brand: #38bdf8;'))
  assert.equal(useTokenBetter(tokens, 'space.md'), '8px')
  console.log('✅ 设计 Token 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 设计 Token ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
