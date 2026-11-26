/**
 * [主题]: 泛型约束与 keyof
 * [难度]: Medium
 * [前置]: 01_typescript/03_generics/00_generic_functions
 *
 * 一、主题说明
 * 有时 T 不能是任意类型，必须「至少具备某些字段」——用 `T extends Shape` 约束。
 * `keyof T` 得到 T 所有键的联合；配合索引访问 `T[K]` 可写出类型安全的取值函数。
 *
 * 二、写法对比
 * 1. 直观版: 写死字段名的取值函数。
 * 2. 进阶版: `getProp<T, K extends keyof T>`，键名拼错会编译失败。
 *
 * 三、真实用途
 * - Store 选择器: 从 State 安全取出某一字段。
 * - 表格组件: 按列 key 读行数据且保持值类型。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type WithId = { id: string }

/** 直观版：只接受带 id 的对象，返回 id。 */
export function readIdNaive(entity: WithId): string {
  return entity.id
}

/** 约束：T 必须可被赋值给 WithId（至少有 id: string）。 */
export function readIdBetter<T extends WithId>(entity: T): string {
  return entity.id
}

export type Product = {
  id: string
  title: string
  price: number
}

/** 进阶版：K 必须是 T 的键；返回值类型是 T[K]。 */
export function getPropBetter<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key]
}

/** 合并：后面的同名字段覆盖前面（浅合并），类型用交叉近似。 */
export function mergeBetter<T extends object, U extends object>(a: T, b: U): T & U {
  return { ...a, ...b }
}

export async function runTests(): Promise<void> {
  const product: Product = { id: 'p1', title: '书', price: 42 }
  assert.equal(readIdNaive(product), 'p1')
  assert.equal(readIdBetter(product), 'p1')
  assert.equal(getPropBetter(product, 'title'), '书')
  assert.equal(getPropBetter(product, 'price'), 42)

  const merged = mergeBetter({ a: 1 }, { b: 'x' })
  assert.deepEqual(merged, { a: 1, b: 'x' })
  console.log('✅ 泛型约束与 keyof 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 泛型约束与 keyof ${'*'.repeat(12)}\n`)
  console.log(getPropBetter({ name: 'TS', level: 1 }, 'name'))
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
