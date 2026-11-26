/**
 * [主题]: 单元测试入门 — AAA 模式与断言
 * [难度]: Easy
 * [前置]: 01_typescript 基础；尚未系统写过测试
 *
 * 一、主题说明
 * 测试 = 用代码证明「函数在给定输入下行为符合约定」。
 * 行业惯用 AAA：Arrange（准备）→ Act（执行）→ Assert（断言）。
 * Vitest / Jest 的 expect 语法糖底层仍是断言；本课先用 node:assert 打底。
 *
 * 二、写法对比
 * 1. 直观版: 一个函数里堆断言。
 * 2. 进阶版: 拆成 case 表驱动，失败信息带上输入。
 *
 * 三、真实用途
 * - 任何纯函数（价格计算、reducer、格式化）都应先有单元测试。
 * - Vitest 里 `test('...', () => { expect(...).toBe(...) })` 就是 AAA。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

/** 被测函数：购物车折扣（满 100 减 10）。 */
export function checkoutTotal(prices: number[]): number {
  const sum = prices.reduce((a, b) => a + b, 0)
  return sum >= 100 ? sum - 10 : sum
}

/** 直观版：手写几条断言。 */
export function runCasesNaive(): void {
  // Arrange
  const prices = [40, 60]
  // Act
  const total = checkoutTotal(prices)
  // Assert
  assert.equal(total, 90)
  assert.equal(checkoutTotal([10, 20]), 30)
  assert.equal(checkoutTotal([]), 0)
}

/** 进阶版：表驱动，一条失败能看出是哪组输入。 */
export function runCasesBetter(
  cases: Array<{ name: string; input: number[]; expected: number }>,
): void {
  for (const c of cases) {
    const actual = checkoutTotal(c.input)
    assert.equal(actual, c.expected, `用例失败: ${c.name}`)
  }
}

export async function runTests(): Promise<void> {
  runCasesNaive()
  runCasesBetter([
    { name: '未满减', input: [30, 40], expected: 70 },
    { name: '刚好满减', input: [50, 50], expected: 90 },
    { name: '超过满减', input: [80, 40], expected: 110 },
  ])
  console.log('✅ AAA 与断言 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} AAA 与断言 ${'*'.repeat(12)}\n`)
  console.log('demo total=', checkoutTotal([99, 1]))
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
