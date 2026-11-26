/**
 * [主题]: 离线写入与同步冲突
 * [难度]: Medium
 * [前置]: 06_browser_network/02_auth_storage
 *
 * 一、主题说明
 * 离线时先写入本地队列，上线后同步；两端都改同一资源会产生冲突。
 * 常见策略：Last-Write-Wins、版本向量、提示用户合并。
 *
 * 二、写法对比
 * 1. 直观版: 后写覆盖。
 * 2. 进阶版: 带 version 的乐观并发，冲突返回双方副本。
 *
 * 三、真实用途
 * - 笔记/表单草稿；PWA 同步前必须想清楚冲突。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type Doc = { id: string; body: string; version: number }

export function mergeLwwNaive(local: Doc, remote: Doc, localNewer: boolean): Doc {
  return localNewer ? local : remote
}

export type SyncResult =
  | { status: 'ok'; doc: Doc }
  | { status: 'conflict'; local: Doc; remote: Doc }

export function syncBetter(local: Doc, remote: Doc): SyncResult {
  if (local.version === remote.version) {
    if (local.body === remote.body) return { status: 'ok', doc: local }
    return { status: 'conflict', local, remote }
  }
  if (local.version > remote.version) return { status: 'ok', doc: local }
  return { status: 'ok', doc: remote }
}

export async function runTests(): Promise<void> {
  const a: Doc = { id: '1', body: 'A', version: 2 }
  const b: Doc = { id: '1', body: 'B', version: 1 }
  assert.equal(mergeLwwNaive(a, b, true).body, 'A')
  assert.equal(syncBetter(a, b).status, 'ok')
  const c: Doc = { id: '1', body: 'C', version: 2 }
  const conflict = syncBetter(a, c)
  assert.equal(conflict.status, 'conflict')
  console.log('✅ 离线同步冲突 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 离线同步冲突 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
