/**
 * [主题]: 基础类型注解与类型推断
 * [难度]: Easy
 * [前置]: ES6 的 let/const、箭头函数、解构；尚未系统学过 TypeScript
 *
 * 一、主题说明
 * TypeScript = JavaScript + 静态类型。类型注解告诉编译器「这个值允许是什么形状」；
 * 很多时候编译器能自己推断，不必每个变量都手写类型。
 *
 * 二、写法对比
 * 1. 直观版: 给每个变量显式写类型注解（初学时最清晰）。
 * 2. 进阶版: 依赖推断，只在函数边界 / 复杂对象处写类型。
 *
 * 三、真实用途
 * - 前端: props、API 响应、表单字段一旦标了类型，改错字段名会立刻红线。
 * - Store: state / action 的字段类型是后续可辨识联合的基础。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

/** 直观版：每个局部变量都显式标注，方便对照 JS → TS。 */
export function describeUserNaive(name: string, age: number, active: boolean): string {
  // string / number / boolean 与 JS 字面量一一对应
  const label: string = active ? '在线' : '离线'
  const summary: string = `${name}（${age}岁）· ${label}`
  return summary
}

/** 进阶版：入参与返回值写类型，函数体交给推断。 */
export function describeUserBetter(name: string, age: number, active: boolean): string {
  // label 被推断为 string，不必重复写
  const label = active ? '在线' : '离线'
  return `${name}（${age}岁）· ${label}`
}

/** 数组与元组：数组元素同质；元组长度与位置有固定含义。 */
export function pairScoreNaive(scores: number[]): [string, number] {
  // number[] = 任意长度的数字数组
  const total: number = scores.reduce((sum, n) => sum + n, 0)
  // [string, number] = 长度为 2 的元组
  const result: [string, number] = ['总分', total]
  return result
}

export function pairScoreBetter(scores: number[]): [string, number] {
  const total = scores.reduce((sum, n) => sum + n, 0)
  return ['总分', total]
}

/** null / undefined 必须显式处理（strict 下默认不能乱赋值）。 */
export function greetOrFallback(name: string | null | undefined): string {
  // ?? 只在 null/undefined 时用右侧；空字符串仍会保留
  return `你好，${name ?? '访客'}`
}

export async function runTests(): Promise<void> {
  assert.equal(describeUserNaive('小明', 20, true), '小明（20岁）· 在线')
  assert.equal(describeUserBetter('小红', 18, false), '小红（18岁）· 离线')
  assert.deepEqual(pairScoreNaive([1, 2, 3]), ['总分', 6])
  assert.deepEqual(pairScoreBetter([]), ['总分', 0])
  assert.equal(greetOrFallback(null), '你好，访客')
  assert.equal(greetOrFallback('阿强'), '你好，阿强')
  console.log('✅ 基础类型注解与推断 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 基础类型注解与推断 ${'*'.repeat(12)}\n`)
  console.log(describeUserBetter('学习者', 25, true))
  console.log(pairScoreBetter([10, 20, 30]))
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
