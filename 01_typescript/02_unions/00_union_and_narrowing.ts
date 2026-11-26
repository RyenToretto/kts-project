/**
 * [主题]: 联合类型与类型收窄（narrowing）
 * [难度]: Easy
 * [前置]: 01_typescript/01_objects
 *
 * 一、主题说明
 * `A | B` 表示「要么是 A，要么是 B」。使用前必须先收窄，否则 TS 不允许访问只属于一侧的成员。
 * 常见收窄手段：typeof、=== 字面量判断、in、Array.isArray、自定义类型守卫。
 *
 * 二、写法对比
 * 1. 直观版: if + typeof / === 手工分支。
 * 2. 进阶版: 自定义 `isXxx` 类型守卫，把收窄逻辑复用出去。
 *
 * 三、真实用途
 * - 前端: API 可能返回成功体或错误体；事件 target 可能是多种元素。
 * - RxJS: next 值常是联合类型，管道里要先收窄再 map。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type Id = string | number

/** 直观版：用 typeof 收窄 string / number。 */
export function normalizeIdNaive(id: Id): string {
  if (typeof id === 'number') {
    // 此处 id 被收窄为 number
    return `n:${id}`
  }
  // 此处 id 被收窄为 string
  return `s:${id}`
}

export type Input = string | string[] | null

export function firstLabelNaive(input: Input): string {
  if (input === null) return '(空)'
  if (Array.isArray(input)) return input[0] ?? '(空数组)'
  return input
}

/** 类型守卫：返回值写成 `value is Foo`，if 分支内自动收窄。 */
export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0
}

export function titleFromUnknownBetter(value: unknown): string {
  if (isNonEmptyString(value)) {
    return value.toUpperCase()
  }
  return 'UNTITLED'
}

/** in 操作符：判断对象是否具备某键。 */
export type Cat = { meow: () => string }
export type Dog = { bark: () => string }

export function speakNaive(animal: Cat | Dog): string {
  if ('meow' in animal) return animal.meow()
  return animal.bark()
}

export async function runTests(): Promise<void> {
  assert.equal(normalizeIdNaive(42), 'n:42')
  assert.equal(normalizeIdNaive('abc'), 's:abc')
  assert.equal(firstLabelNaive(null), '(空)')
  assert.equal(firstLabelNaive(['首页', '关于']), '首页')
  assert.equal(firstLabelNaive('设置'), '设置')
  assert.equal(titleFromUnknownBetter('hello'), 'HELLO')
  assert.equal(titleFromUnknownBetter(123), 'UNTITLED')
  assert.equal(speakNaive({ meow: () => '喵' }), '喵')
  assert.equal(speakNaive({ bark: () => '汪' }), '汪')
  console.log('✅ 联合类型与收窄 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 联合类型与收窄 ${'*'.repeat(12)}\n`)
  console.log(normalizeIdNaive(7), firstLabelNaive(['a']))
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
