/**
 * [主题]: 运行时校验边界（Zod 思想迷你版）
 * [难度]: Medium
 * [前置]: 11_typed_api/00_rest_client；01 联合与收窄
 *
 * 一、主题说明
 * TypeScript 类型在编译后消失；API JSON 必须运行时校验，才能安全收窄。
 * Zod / Valibot 的核心：schema.parse(data) → 成功得类型，失败抛错。
 *
 * 二、写法对比
 * 1. 直观版: 手写 if 检查字段。
 * 2. 进阶版: 迷你 schema 组合器。
 *
 * 三、真实用途
 * - 表单、API 边界、环境变量解析。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type ParseResult<T> = { ok: true; data: T } | { ok: false; error: string }

export function parseUserNaive(input: unknown): ParseResult<{ id: string; age: number }> {
  if (!input || typeof input !== 'object') return { ok: false, error: 'not object' }
  const obj = input as Record<string, unknown>
  if (typeof obj['id'] !== 'string' || typeof obj['age'] !== 'number') {
    return { ok: false, error: 'bad fields' }
  }
  return { ok: true, data: { id: obj['id'], age: obj['age'] } }
}

export type Schema<T> = { parse: (input: unknown) => T }

export const stringBetter: Schema<string> = {
  parse: (input) => {
    if (typeof input !== 'string') throw new Error('expected string')
    return input
  },
}

export const numberBetter: Schema<number> = {
  parse: (input) => {
    if (typeof input !== 'number' || Number.isNaN(input)) throw new Error('expected number')
    return input
  },
}

export function objectBetter<T extends Record<string, Schema<unknown>>>(
  shape: T,
): Schema<{ [K in keyof T]: T[K] extends Schema<infer R> ? R : never }> {
  return {
    parse: (input) => {
      if (!input || typeof input !== 'object') throw new Error('expected object')
      const obj = input as Record<string, unknown>
      const out: Record<string, unknown> = {}
      for (const [k, schema] of Object.entries(shape)) {
        out[k] = schema.parse(obj[k])
      }
      return out as { [K in keyof T]: T[K] extends Schema<infer R> ? R : never }
    },
  }
}

export async function runTests(): Promise<void> {
  assert.equal(parseUserNaive({ id: 'a', age: 1 }).ok, true)
  assert.equal(parseUserNaive({ id: 1 }).ok, false)

  const userSchema = objectBetter({ id: stringBetter, age: numberBetter })
  assert.deepEqual(userSchema.parse({ id: 'u', age: 18 }), { id: 'u', age: 18 })
  assert.throws(() => userSchema.parse({ id: 'u', age: 'x' }))
  console.log('✅ 运行时校验边界 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 运行时校验 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
