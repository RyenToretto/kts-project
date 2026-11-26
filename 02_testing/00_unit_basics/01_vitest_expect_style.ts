/**
 * [主题]: Vitest 风格的 expect 匹配器（可在 tsx 离线跑）
 * [难度]: Easy
 * [前置]: 02_testing/00_unit_basics/00_aaa_and_assert
 *
 * 一、主题说明
 * Vitest 的 `expect(x).toBe / toEqual / toThrow` 读起来像自然语言。
 * 本课实现一个迷你 expect，帮助你在没跑 `vitest` CLI 时也能理解匹配器语义；
 * 真实项目里请直接用 vitest 的 expect。
 *
 * 二、写法对比
 * 1. 直观版: assert.equal / deepEqual / throws。
 * 2. 进阶版: 链式 expect API（模拟 Vitest）。
 *
 * 三、真实用途
 * - 打开 Vitest 文档时，这些匹配器名一一对应。
 * - WebStorm: 可配置 Vitest 运行器；本仓库仍用 verify 脚本统一验收。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n))
}

export function parsePositiveInt(raw: string): number {
  const n = Number(raw)
  if (!Number.isInteger(n) || n <= 0) {
    throw new Error(`非法正整数: ${raw}`)
  }
  return n
}

/** 迷你 expect：覆盖最常用匹配器。 */
export function expectBetter<T>(actual: T) {
  return {
    toBe(expected: T) {
      assert.equal(actual, expected)
    },
    toEqual(expected: T) {
      assert.deepEqual(actual, expected)
    },
    toBeTruthy() {
      assert.ok(actual)
    },
    toThrow(fn?: () => void) {
      // 当 actual 是函数时检测是否抛错
      if (typeof actual === 'function') {
        assert.throws(actual as () => void)
        return
      }
      if (fn) assert.throws(fn)
    },
  }
}

export async function runTests(): Promise<void> {
  // 直观：assert
  assert.equal(clamp(5, 0, 10), 5)
  assert.equal(clamp(-1, 0, 10), 0)

  // 进阶：expect 风格
  expectBetter(clamp(99, 0, 10)).toBe(10)
  expectBetter({ a: 1 }).toEqual({ a: 1 })
  expectBetter(true).toBeTruthy()
  expectBetter(() => parsePositiveInt('-3')).toThrow()
  assert.equal(parsePositiveInt('7'), 7)
  console.log('✅ Vitest 风格 expect 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} Vitest 风格 expect ${'*'.repeat(12)}\n`)
  console.log('clamp=', clamp(3, 0, 5))
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
