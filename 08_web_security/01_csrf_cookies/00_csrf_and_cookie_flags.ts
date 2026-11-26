/**
 * [主题]: CSRF 与 Cookie 安全属性
 * [难度]: Medium
 * [前置]: 06_browser_network 鉴权存储；08 XSS
 *
 * 一、主题说明
 * Cookie 若自动携带，恶意站点可能诱使浏览器对你的站发「带 Cookie 的请求」→ CSRF。
 * 防御：SameSite、CSRF Token、关键操作不用纯 Cookie 会话盲信。
 *
 * 二、写法对比
 * 1. 直观版: Set-Cookie 无属性。
 * 2. 进阶版: HttpOnly/Secure/SameSite + 校验 CSRF token。
 *
 * 三、真实用途
 * - 登录 Cookie、表单 POST、银行级操作二次确认。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export function setCookieNaive(name: string, value: string): string {
  return `${name}=${value}`
}

export function setCookieBetter(
  name: string,
  value: string,
  options: { httpOnly?: boolean; secure?: boolean; sameSite?: 'Strict' | 'Lax' | 'None' },
): string {
  const parts = [`${name}=${value}`]
  if (options.httpOnly) parts.push('HttpOnly')
  if (options.secure) parts.push('Secure')
  if (options.sameSite) parts.push(`SameSite=${options.sameSite}`)
  return parts.join('; ')
}

export function verifyCsrfBetter(sessionToken: string, formToken: string): boolean {
  return sessionToken.length > 0 && sessionToken === formToken
}

export async function runTests(): Promise<void> {
  assert.equal(setCookieNaive('sid', '1'), 'sid=1')
  assert.equal(
    setCookieBetter('sid', '1', { httpOnly: true, secure: true, sameSite: 'Lax' }),
    'sid=1; HttpOnly; Secure; SameSite=Lax',
  )
  assert.equal(verifyCsrfBetter('abc', 'abc'), true)
  assert.equal(verifyCsrfBetter('abc', 'xyz'), false)
  console.log('✅ CSRF 与 Cookie 属性 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} CSRF 与 Cookie ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
