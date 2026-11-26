/**
 * [主题]: 映射类型（Mapped Types）
 * [难度]: Hard
 * [前置]: 01_typescript/05_advanced/00_conditional_and_infer
 *
 * 一、主题说明
 * 映射类型：遍历某个类型的键，生成新对象类型。`Partial` / `Readonly` / `Pick` 都是映射类型的语法糖。
 * 常见模式：`{ [K in keyof T]: ... }`，还可加减修饰符 `+/-?`、`+/-readonly`。
 *
 * 二、写法对比
 * 1. 直观版: 手工列出 Flags 的每个布尔字段。
 * 2. 进阶版: 用映射从键联合生成 Flags；再用映射做 Nullable / Mutable。
 *
 * 三、真实用途
 * - 表单: 每个字段对应一个 error 字符串。
 * - 权限: 从功能名联合生成开关表。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type Feature = 'darkMode' | 'beta' | 'analytics'

/** 直观版：手写每个开关（功能一多易漏）。 */
export type FeatureFlagsNaive = {
  darkMode: boolean
  beta: boolean
  analytics: boolean
}

export function allOffNaive(): FeatureFlagsNaive {
  return { darkMode: false, beta: false, analytics: false }
}

/** 进阶版：由 Feature 联合映射而来，增删 Feature 自动同步。 */
export type FeatureFlags = { [K in Feature]: boolean }

export function allOffBetter(): FeatureFlags {
  return { darkMode: false, beta: false, analytics: false }
}

export function enableBetter(flags: FeatureFlags, key: Feature): FeatureFlags {
  return { ...flags, [key]: true }
}

/** 把所有字段变为 T | null。 */
export type Nullable<T> = { [K in keyof T]: T[K] | null }

export function nullifyBetter<T extends Record<string, unknown>>(obj: T): Nullable<T> {
  const out = {} as Nullable<T>
  for (const key of Object.keys(obj) as (keyof T)[]) {
    out[key] = null
  }
  return out
}

/** 去掉只读（演示 -readonly 修饰符）。 */
export type Mutable<T> = { -readonly [K in keyof T]: T[K] }

export function thawBetter<T extends object>(obj: T): Mutable<T> {
  return { ...obj }
}

export async function runTests(): Promise<void> {
  assert.deepEqual(allOffNaive(), allOffBetter())
  const flags = enableBetter(allOffBetter(), 'beta')
  assert.equal(flags.beta, true)
  assert.equal(flags.darkMode, false)

  const nulled = nullifyBetter({ a: 1, b: 'x' })
  assert.deepEqual(nulled, { a: null, b: null })

  const mutable = thawBetter({ x: 1 as const })
  mutable.x = 2
  assert.equal(mutable.x, 2)
  console.log('✅ 映射类型 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 映射类型 ${'*'.repeat(12)}\n`)
  console.log(enableBetter(allOffBetter(), 'darkMode'))
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
