/**
 * [主题]: 依赖供应链与锁文件意识
 * [难度]: Easy
 * [前置]: npm 基础；03 工程化
 *
 * 一、主题说明
 * `package-lock.json` 锁定依赖树，避免「我这边能跑你那边挂」与悄然升级恶意包。
 * audit：根据已知 CVE 扫描；未必立刻升级，但要有处理流程。
 *
 * 二、写法对比
 * 1. 直观版: 只看 package.json 版本范围。
 * 2. 进阶版: 对比 lock 中的解析版本，标记高危包。
 *
 * 三、真实用途
 * - CI 跑 npm audit；评审依赖变更。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type LockEntry = { name: string; version: string }

export function resolveDeclaredNaive(range: string): string {
  // 错误心智：以为 ^1.2.3 永远是 1.2.3
  return range.replace(/^\^/, '')
}

export function findVulnsBetter(
  lock: LockEntry[],
  advisories: Array<{ name: string; below: string; severity: 'low' | 'high' }>,
): Array<{ name: string; version: string; severity: string }> {
  const hits: Array<{ name: string; version: string; severity: string }> = []
  for (const adv of advisories) {
    const pkg = lock.find((l) => l.name === adv.name)
    if (!pkg) continue
    if (pkg.version < adv.below) {
      hits.push({ name: pkg.name, version: pkg.version, severity: adv.severity })
    }
  }
  return hits
}

export async function runTests(): Promise<void> {
  assert.equal(resolveDeclaredNaive('^1.2.3'), '1.2.3')
  const hits = findVulnsBetter(
    [
      { name: 'left-pad', version: '1.0.0' },
      { name: 'safe', version: '2.0.0' },
    ],
    [
      { name: 'left-pad', below: '1.0.2', severity: 'high' },
      { name: 'safe', below: '1.0.0', severity: 'low' },
    ],
  )
  assert.equal(hits.length, 1)
  assert.equal(hits[0]?.name, 'left-pad')
  console.log('✅ 锁文件与审计意识 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 依赖审计意识 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
