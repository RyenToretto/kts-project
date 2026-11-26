/**
 * [主题]: 泛型函数入门
 * [难度]: Medium
 * [前置]: 01_typescript/02_unions
 *
 * 一、主题说明
 * 泛型 = 「类型参数」。函数逻辑相同，但元素类型由调用方决定，避免写成 any。
 * 写法类似函数参数：`<T>(value: T) => T`，T 在一次调用里保持一致。
 *
 * 二、写法对比
 * 1. 直观版: 为 string / number 各写一份 identity / first。
 * 2. 进阶版: 一个泛型函数覆盖所有类型，并可加默认类型参数。
 *
 * 三、真实用途
 * - RxJS: `Observable<T>`、`map<T, R>` 全是泛型。
 * - 前端: `useState<T>`、列表组件 `List<T>`、API `request<T>()`。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

/** 直观版：无泛型时只能复制粘贴。 */
export function firstStringNaive(items: string[]): string | undefined {
  return items[0]
}

export function firstNumberNaive(items: number[]): number | undefined {
  return items[0]
}

/** 进阶版：T 由实参推断；调用 firstBetter([1,2]) 时 T=number。 */
export function firstBetter<T>(items: T[]): T | undefined {
  return items[0]
}

/** 多个类型参数：入参与出参类型可以不同。 */
export function mapBetter<T, R>(items: T[], mapper: (item: T) => R): R[] {
  const result: R[] = []
  for (const item of items) {
    result.push(mapper(item))
  }
  return result
}

/** 默认类型参数：不传时 T 默认为 string。 */
export function boxBetter<T = string>(value: T): { value: T } {
  return { value }
}

export async function runTests(): Promise<void> {
  assert.equal(firstStringNaive(['a', 'b']), 'a')
  assert.equal(firstNumberNaive([10, 20]), 10)
  assert.equal(firstBetter(['x']), 'x')
  assert.equal(firstBetter<number>([]), undefined)
  assert.deepEqual(
    mapBetter([1, 2, 3], (n) => String(n * 2)),
    ['2', '4', '6'],
  )
  assert.deepEqual(boxBetter('hi'), { value: 'hi' })
  assert.deepEqual(boxBetter<number>(3), { value: 3 })
  console.log('✅ 泛型函数入门 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 泛型函数入门 ${'*'.repeat(12)}\n`)
  console.log(firstBetter([true, false]))
  console.log(mapBetter(['a', 'bb'], (s) => s.length))
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
