/**
 * [主题]: 条件类型与 infer
 * [难度]: Hard
 * [前置]: 01_typescript/04_utility
 *
 * 一、主题说明
 * 条件类型：`T extends U ? X : Y`，像类型世界的三元表达式。
 * `infer R` 可在 extends 分支里「取出」某一段类型（例如 Promise 解包、函数返回值）。
 *
 * 二、写法对比
 * 1. 直观版: 运行时手动解包 Promise / 取数组元素（类型靠标注）。
 * 2. 进阶版: 用条件类型 + infer 定义 Unwrap / Elem，供其他类型复用。
 *
 * 三、真实用途
 * - 类型体操与库声明：ReturnType、Awaited 的思想同源。
 * - 就业要求：能读懂别人的工具类型，type-challenges easy 不慌。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

/** 直观版：运行时 await；类型需调用方自己写。 */
export async function unwrapPromiseNaive<T>(p: Promise<T>): Promise<T> {
  return await p
}

/** 进阶版：类型层面解包 Promise；已是裸类型则原样返回。 */
export type Unwrap<T> = T extends Promise<infer R> ? R : T

/** 取数组元素类型；非数组则 never。 */
export type Elem<T> = T extends (infer E)[] ? E : never

/** 若 T 是函数则取其返回值，否则 never（类似 ReturnType 简化版）。 */
export type MyReturn<T> = T extends (...args: never[]) => infer R ? R : never

export function demoUnwrapValue(): Unwrap<Promise<string>> {
  // 返回类型被计算为 string
  return 'ok'
}

export function demoElemValue(list: string[]): Elem<string[]> {
  return list[0] ?? ''
}

type Adder = (a: number, b: number) => number
export function demoReturn(): MyReturn<Adder> {
  return 3
}

export async function runTests(): Promise<void> {
  assert.equal(await unwrapPromiseNaive(Promise.resolve(42)), 42)
  assert.equal(demoUnwrapValue(), 'ok')
  assert.equal(demoElemValue(['x', 'y']), 'x')
  assert.equal(demoReturn(), 3)

  // 类型关系的运行时哑断言：确保上述函数可被调用且值正确即可
  const sample: Unwrap<Promise<number>> = 1
  assert.equal(sample, 1)
  console.log('✅ 条件类型与 infer 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 条件类型与 infer ${'*'.repeat(12)}\n`)
  console.log('unwrap demo =', demoUnwrapValue())
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
