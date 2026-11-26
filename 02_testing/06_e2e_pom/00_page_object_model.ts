/**
 * [主题]: Playwright E2E 的 Page Object Model（无浏览器离线演练）
 * [难度]: Medium
 * [前置]: 02_testing/04_dom_queries
 *
 * 一、主题说明
 * E2E（端到端）用真实浏览器点页面；Playwright 是当前主流。
 * 本课不下载浏览器（保持离线 verify），而是演练 **Page Object Model**：
 * 把选择器与操作收进「页面类」，测试只读业务语句。真实项目把 `page.click` 换成 Playwright API 即可。
 *
 * 二、写法对比
 * 1. 直观版: 测试里到处写选择器字符串。
 * 2. 进阶版: LoginPage 封装 fill/submit/getError。
 *
 * 三、真实用途
 * - 登录流、下单流等跨页流程；CI 里跑少量关键路径即可。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

/** 迷你「页面驱动」：用内存 DOM 状态模拟浏览器。 */
export type MiniPage = {
  values: Record<string, string>
  texts: Record<string, string>
  clicks: string[]
  fill: (selector: string, value: string) => void
  click: (selector: string) => void
  textContent: (selector: string) => string
}

export function createMiniPage(seed?: Partial<MiniPage['texts']>): MiniPage {
  const values: Record<string, string> = {}
  const texts: Record<string, string> = { ...(seed ?? {}) }
  const clicks: string[] = []
  return {
    values,
    texts,
    clicks,
    fill: (selector, value) => {
      values[selector] = value
    },
    click: (selector) => {
      clicks.push(selector)
      // 模拟登录校验
      if (selector === '[data-testid=login-submit]') {
        const user = values['[name=username]'] ?? ''
        const pass = values['[name=password]'] ?? ''
        texts['[data-testid=error]'] =
          user === 'admin' && pass === 'secret' ? '' : '账号或密码错误'
        texts['[data-testid=welcome]'] =
          user === 'admin' && pass === 'secret' ? '欢迎 admin' : ''
      }
    },
    textContent: (selector) => texts[selector] ?? '',
  }
}

/** 直观版：选择器散落在测试步骤里。 */
export function loginNaive(page: MiniPage, user: string, pass: string): string {
  page.fill('[name=username]', user)
  page.fill('[name=password]', pass)
  page.click('[data-testid=login-submit]')
  return page.textContent('[data-testid=welcome]') || page.textContent('[data-testid=error]')
}

/** 进阶版：Page Object，测试只说业务话。 */
export class LoginPageBetter {
  constructor(private readonly page: MiniPage) {}

  async login(username: string, password: string): Promise<void> {
    this.page.fill('[name=username]', username)
    this.page.fill('[name=password]', password)
    this.page.click('[data-testid=login-submit]')
  }

  welcomeText(): string {
    return this.page.textContent('[data-testid=welcome]')
  }

  errorText(): string {
    return this.page.textContent('[data-testid=error]')
  }
}

export async function runTests(): Promise<void> {
  const page1 = createMiniPage()
  assert.equal(loginNaive(page1, 'admin', 'secret'), '欢迎 admin')

  const page2 = createMiniPage()
  const loginPage = new LoginPageBetter(page2)
  await loginPage.login('admin', 'wrong')
  assert.equal(loginPage.errorText(), '账号或密码错误')
  assert.equal(loginPage.welcomeText(), '')

  await loginPage.login('admin', 'secret')
  assert.equal(loginPage.welcomeText(), '欢迎 admin')
  console.log('✅ Page Object Model 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} Page Object Model ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
