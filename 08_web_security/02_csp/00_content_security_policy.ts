/**
 * [主题]: Content-Security-Policy（CSP）
 * [难度]: Medium
 * [前置]: 08_web_security/00_xss
 *
 * 一、主题说明
 * CSP 用白名单限制脚本/样式/图片来源，即使有注入点也难执行。
 * 例如 `script-src 'self'` 禁止外站脚本与大部分 inline。
 *
 * 二、写法对比
 * 1. 直观版: 无 CSP。
 * 2. 进阶版: 解析策略并判断某资源是否允许。
 *
 * 三、真实用途
 * - 生产响应头 / meta；配合上报 `report-uri`。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type Csp = Record<string, string[]>

export function parseCspBetter(header: string): Csp {
  const out: Csp = {}
  for (const part of header.split(';')) {
    const trimmed = part.trim()
    if (!trimmed) continue
    const [dir, ...sources] = trimmed.split(/\s+/)
    if (!dir) continue
    out[dir] = sources
  }
  return out
}

export function allowsScriptBetter(csp: Csp, scriptOrigin: string, inline: boolean): boolean {
  const src = csp['script-src'] ?? csp['default-src'] ?? []
  if (inline) return src.includes("'unsafe-inline'")
  if (src.includes("'none'")) return false
  if (src.includes("'self'") && scriptOrigin === 'self') return true
  return src.includes(scriptOrigin)
}

export async function runTests(): Promise<void> {
  const csp = parseCspBetter("default-src 'self'; script-src 'self' https://cdn.example.com")
  assert.deepEqual(csp['script-src'], ["'self'", 'https://cdn.example.com'])
  assert.equal(allowsScriptBetter(csp, 'self', false), true)
  assert.equal(allowsScriptBetter(csp, 'https://evil.com', false), false)
  assert.equal(allowsScriptBetter(csp, 'self', true), false)
  console.log('✅ CSP 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} CSP ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
