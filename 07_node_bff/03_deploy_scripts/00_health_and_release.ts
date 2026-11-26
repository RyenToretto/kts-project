/**
 * [主题]: 健康检查与发布脚本思想
 * [难度]: Easy
 * [前置]: 07_node_bff/00_http_server
 *
 * 一、主题说明
 * 部署不只是「把文件拷上去」：要有 health 探针、版本号、失败回滚点。
 * 本课用纯函数模拟发布流水线步骤校验。
 *
 * 二、写法对比
 * 1. 直观版: 只 scp 文件。
 * 2. 进阶版: build → migrate? → switch → health probe。
 *
 * 三、真实用途
 * - Docker/K8s readiness；自己写 deploy.sh 的检查清单。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export function deployNaive(): string[] {
  return ['upload']
}

export type Step = 'build' | 'upload' | 'switch' | 'health'

export function planReleaseBetter(options: { withHealth: boolean }): Step[] {
  const steps: Step[] = ['build', 'upload', 'switch']
  if (options.withHealth) steps.push('health')
  return steps
}

export async function probeHealthBetter(
  ping: () => Promise<{ ok: boolean }>,
  retries: number,
): Promise<boolean> {
  for (let i = 0; i < retries; i += 1) {
    const r = await ping()
    if (r.ok) return true
  }
  return false
}

export async function runTests(): Promise<void> {
  assert.deepEqual(deployNaive(), ['upload'])
  assert.deepEqual(planReleaseBetter({ withHealth: true }), [
    'build',
    'upload',
    'switch',
    'health',
  ])
  let n = 0
  const ok = await probeHealthBetter(async () => {
    n += 1
    return { ok: n >= 2 }
  }, 3)
  assert.equal(ok, true)
  assert.equal(n, 2)
  console.log('✅ 健康检查与发布 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 健康检查与发布 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
