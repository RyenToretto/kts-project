/**
 * [主题]: interface 与 type 描述对象
 * [难度]: Easy
 * [前置]: 01_typescript/00_basics
 *
 * 一、主题说明
 * 对象形状用 interface 或 type 都可以描述。日常写业务对象两者都能用；
 * interface 可声明合并，type 更适合联合 / 交叉 / 映射等组合。
 *
 * 二、写法对比
 * 1. 直观版: interface 描述 User，字段只读 / 可选。
 * 2. 进阶版: type 交叉合并、索引签名、Record 风格字典。
 *
 * 三、真实用途
 * - 前端: 组件 props、API DTO、表单值对象。
 * - Store: State 接口是后续 Action 联合类型的「状态底座」。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

/** 直观版：interface 列出对象必须有哪些键。 */
export interface User {
  readonly id: string
  name: string
  email?: string
}

export function displayUserNaive(user: User): string {
  // email 可选，使用前要兜底
  const mail = user.email ?? '(未填写邮箱)'
  return `${user.name}<${mail}>#${user.id}`
}

/** 进阶版：type + 交叉类型扩展字段，不必再开一个 interface extends。 */
export type Timestamps = {
  createdAt: number
  updatedAt: number
}

export type UserProfile = User & Timestamps & { tags: string[] }

export function displayProfileBetter(profile: UserProfile): string {
  return `${displayUserNaive(profile)} tags=${profile.tags.join(',')}`
}

/** 字典：键是字符串，值是同一种类型。 */
export type ScoreBoard = Record<string, number>

export function topScoreBetter(board: ScoreBoard): number {
  const values = Object.values(board)
  if (values.length === 0) return 0
  return Math.max(...values)
}

export async function runTests(): Promise<void> {
  const user: User = { id: 'u1', name: '小王' }
  assert.equal(displayUserNaive(user), '小王<(未填写邮箱)>#u1')

  const profile: UserProfile = {
    id: 'u2',
    name: '小李',
    email: 'li@example.com',
    createdAt: 1,
    updatedAt: 2,
    tags: ['ts', 'rxjs'],
  }
  assert.equal(
    displayProfileBetter(profile),
    '小李<li@example.com>#u2 tags=ts,rxjs',
  )
  assert.equal(topScoreBetter({ a: 3, b: 9, c: 5 }), 9)
  assert.equal(topScoreBetter({}), 0)
  console.log('✅ interface 与 type 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} interface 与 type ${'*'.repeat(12)}\n`)
  console.log(displayUserNaive({ id: 'demo', name: '演示', email: 'd@x.com' }))
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
