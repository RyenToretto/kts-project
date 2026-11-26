/**
 * [主题]: 函数类型、可选参数、默认值与剩余参数
 * [难度]: Easy
 * [前置]: 01_typescript/00_basics/00_types_and_annotations
 *
 * 一、主题说明
 * 函数是 TS 类型系统的「边界」：入参与返回值写清楚后，调用方与实现方各自受益。
 * 可选参数 `?`、默认值、剩余参数 `...rest` 与 ES6 写法几乎一致，只是多了类型。
 *
 * 二、写法对比
 * 1. 直观版: 用独立函数声明，参数上直接写类型。
 * 2. 进阶版: 抽出函数类型别名，便于当回调 / 配置传递。
 *
 * 三、真实用途
 * - 前端: 事件回调、fetch 封装、中间件都要约定「收到什么、返回什么」。
 * - 测试: mock 函数时类型别名能保证签名一致。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

/** 直观版：可选参数必须排在必选之后；缺省时用 undefined。 */
export function formatPriceNaive(amount: number, currency?: string): string {
  // currency 类型实际是 string | undefined
  const unit = currency === undefined ? 'CNY' : currency
  return `${unit} ${amount.toFixed(2)}`
}

/** 默认参数：调用方可省略，类型上仍是 string（不会是 undefined）。 */
export function formatPriceWithDefault(amount: number, currency = 'CNY'): string {
  return `${currency} ${amount.toFixed(2)}`
}

/** 剩余参数：把多个同类型实参收成数组。 */
export function sumAllNaive(...nums: number[]): number {
  return nums.reduce((acc, n) => acc + n, 0)
}

/** 函数类型别名：描述「长什么样的函数」，不关心函数名叫什么。 */
export type Formatter = (amount: number, currency?: string) => string

export function applyFormatterBetter(fn: Formatter, amount: number): string {
  // 只关心签名匹配，具体实现可以是 naive 或 default 版
  return fn(amount)
}

/** void：有副作用、调用方不关心返回值；与返回 undefined 略有不同，初学按「无返回值」理解即可。 */
export function logOnceNaive(message: string): void {
  console.log(`[log] ${message}`)
}

export async function runTests(): Promise<void> {
  assert.equal(formatPriceNaive(12.5), 'CNY 12.50')
  assert.equal(formatPriceNaive(12.5, 'USD'), 'USD 12.50')
  assert.equal(formatPriceWithDefault(9), 'CNY 9.00')
  assert.equal(sumAllNaive(1, 2, 3, 4), 10)
  assert.equal(sumAllNaive(), 0)
  assert.equal(applyFormatterBetter(formatPriceNaive, 3), 'CNY 3.00')
  assert.equal(typeof logOnceNaive, 'function')
  console.log('✅ 函数类型与参数 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 函数类型与参数 ${'*'.repeat(12)}\n`)
  console.log(formatPriceWithDefault(99.9, 'EUR'))
  console.log('sum =', sumAllNaive(10, 20))
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
