/**
 * [主题]: 基础 monorepo / workspace 思想
 * [难度]: Medium
 * [前置]: 03_frontend_engineering/00_vite_basics；npm 包名概念
 *
 * 一、主题说明
 * monorepo：一个 git 仓库里多个 package（如 `apps/web` + `packages/ui`）。
 * npm/pnpm workspace 让本地包可以 `workspace:` 互相引用，不必先发 npm。
 *
 * 二、写法对比
 * 1. 直观版: 单包，所有代码塞一个 package.json。
 * 2. 进阶版: 解析 workspace 通配、解析包依赖图、找出构建顺序。
 *
 * 三、真实用途
 * - 中大型前端：设计系统包、工具函数包、多个应用共享。
 * - 就业加分：能说清为何拆包、如何避免循环依赖。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type Pkg = {
  name: string
  dir: string
  deps: string[]
}

/** 直观版：只有一个根包。 */
export function singlePackageNaive(name: string): Pkg[] {
  return [{ name, dir: '.', deps: [] }]
}

/** 通配：packages/* 匹配子目录名。 */
export function matchWorkspaceBetter(pattern: string, dirs: string[]): string[] {
  if (!pattern.endsWith('/*')) return dirs.filter((d) => d === pattern)
  const prefix = pattern.slice(0, -1) // keep trailing path-ish: "packages/"
  return dirs.filter((d) => d.startsWith(prefix) && !d.slice(prefix.length).includes('/'))
}

/** 拓扑排序：被依赖的包先构建；若有环则抛错。 */
export function buildOrderBetter(packages: Pkg[]): string[] {
  const byName = new Map(packages.map((p) => [p.name, p]))
  const visited = new Set<string>()
  const stack = new Set<string>()
  const order: string[] = []

  function dfs(name: string) {
    if (visited.has(name)) return
    if (stack.has(name)) throw new Error(`循环依赖: ${name}`)
    stack.add(name)
    const pkg = byName.get(name)
    if (!pkg) throw new Error(`未知包: ${name}`)
    for (const d of pkg.deps) dfs(d)
    stack.delete(name)
    visited.add(name)
    order.push(name)
  }

  for (const p of packages) dfs(p.name)
  return order
}

export async function runTests(): Promise<void> {
  assert.deepEqual(singlePackageNaive('app').map((p) => p.name), ['app'])
  assert.deepEqual(
    matchWorkspaceBetter('packages/*', ['packages/ui', 'packages/utils', 'apps/web']),
    ['packages/ui', 'packages/utils'],
  )

  const pkgs: Pkg[] = [
    { name: '@kts/web', dir: 'apps/web', deps: ['@kts/ui', '@kts/utils'] },
    { name: '@kts/ui', dir: 'packages/ui', deps: ['@kts/utils'] },
    { name: '@kts/utils', dir: 'packages/utils', deps: [] },
  ]
  assert.deepEqual(buildOrderBetter(pkgs), ['@kts/utils', '@kts/ui', '@kts/web'])

  assert.throws(() =>
    buildOrderBetter([
      { name: 'a', dir: 'a', deps: ['b'] },
      { name: 'b', dir: 'b', deps: ['a'] },
    ]),
  )
  console.log('✅ Workspace / monorepo 思想 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} Workspace monorepo ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
