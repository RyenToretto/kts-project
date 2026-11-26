/**
 * [主题]: 内置工具类型 Partial / Required / Pick / Omit / Record / Readonly
 * [难度]: Medium
 * [前置]: 01_typescript/03_generics
 *
 * 一、主题说明
 * TypeScript 自带一组「改形状」的工具类型，改 DTO / Props / Patch 时几乎天天用。
 * 本课用运行时函数演示这些类型在业务里如何落地（类型本身在编译期擦除）。
 *
 * 二、写法对比
 * 1. 直观版: 手工再定义一个 UpdateUser 接口。
 * 2. 进阶版: 用 Partial / Pick / Omit 从原类型派生，避免重复维护。
 *
 * 三、真实用途
 * - 表单: 编辑页用 Partial；创建页用 Omit<User, 'id'>。
 * - API: PATCH body 几乎总是 Partial。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type User = {
  id: string
  name: string
  email: string
  role: 'admin' | 'member'
}

/** 直观版：手写可选更新类型（字段一多就容易漏同步）。 */
export type UserUpdateNaive = {
  name?: string
  email?: string
  role?: 'admin' | 'member'
}

export function applyUpdateNaive(user: User, patch: UserUpdateNaive): User {
  return {
    ...user,
    ...patch,
  }
}

/** 进阶版：Partial 让所有字段可选；Omit 去掉 id（不允许改主键）。 */
export type UserPatch = Partial<Omit<User, 'id'>>

export function applyUpdateBetter(user: User, patch: UserPatch): User {
  return { ...user, ...patch }
}

/** Pick：只取出公开资料字段。 */
export type PublicProfile = Pick<User, 'id' | 'name'>

export function toPublicBetter(user: User): PublicProfile {
  return { id: user.id, name: user.name }
}

/** Record：构造字典；Readonly：浅只读，防止直接改字段。 */
export function indexByIdBetter(users: User[]): Readonly<Record<string, User>> {
  const map: Record<string, User> = {}
  for (const u of users) {
    map[u.id] = u
  }
  return map
}

/** Required：把可选变必选（例如校验通过后的表单）。 */
export type Draft = { title?: string; body?: string }
export type Published = Required<Draft>

export function publishBetter(draft: Draft): Published | null {
  if (!draft.title || !draft.body) return null
  return { title: draft.title, body: draft.body }
}

export async function runTests(): Promise<void> {
  const user: User = {
    id: 'u1',
    name: '小明',
    email: 'a@b.com',
    role: 'member',
  }
  assert.deepEqual(applyUpdateNaive(user, { name: '明明' }).name, '明明')
  assert.deepEqual(applyUpdateBetter(user, { role: 'admin' }).role, 'admin')
  assert.deepEqual(toPublicBetter(user), { id: 'u1', name: '小明' })

  const indexed = indexByIdBetter([user])
  assert.equal(indexed['u1']?.email, 'a@b.com')
  assert.equal(publishBetter({ title: 't' }), null)
  assert.deepEqual(publishBetter({ title: 't', body: 'b' }), { title: 't', body: 'b' })
  console.log('✅ 内置工具类型 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 内置工具类型 ${'*'.repeat(12)}\n`)
  console.log(toPublicBetter({ id: '1', name: 'A', email: 'a@x', role: 'admin' }))
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
