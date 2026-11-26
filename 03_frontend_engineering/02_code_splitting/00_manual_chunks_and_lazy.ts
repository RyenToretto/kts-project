/**
 * [主题]: 代码分割与路由懒加载思想
 * [难度]: Medium
 * [前置]: 03_frontend_engineering/00_vite_basics；动态 import 概念
 *
 * 一、主题说明
 * 首屏不必加载「设置页 / 管理后台」。`import()` 动态导入会生成独立 chunk；
 * React 里常见 `React.lazy(() => import('./Page'))`（04 阶段再用）。
 *
 * 二、写法对比
 * 1. 直观版: 静态依赖表，全部打进主包。
 * 2. 进阶版: 标记 lazy 路由，主包只留入口 + 公共依赖。
 *
 * 三、真实用途
 * - 中型 SPA 控包体积；配合 Network 面板看是否多分出 chunk。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type Route = {
  path: string
  module: string
  lazy?: boolean
}

export function mainBundleNaive(routes: Route[]): string[] {
  return routes.map((r) => r.module)
}

export type SplitPlan = {
  main: string[]
  asyncChunks: Record<string, string>
}

/** 进阶版：lazy 路由进异步 chunk，其余进 main。 */
export function splitRoutesBetter(entry: string, routes: Route[]): SplitPlan {
  const main = [entry]
  const asyncChunks: Record<string, string> = {}
  for (const r of routes) {
    if (r.lazy) {
      asyncChunks[r.path] = `assets/${r.module.replace(/\//g, '_')}.js`
    } else {
      main.push(r.module)
    }
  }
  return { main, asyncChunks }
}

/** 模拟用户访问某路由时需要下载的额外文件。 */
export function assetsForNavigationBetter(plan: SplitPlan, path: string): string[] {
  const extra = plan.asyncChunks[path]
  return extra ? [extra] : []
}

export async function runTests(): Promise<void> {
  const routes: Route[] = [
    { path: '/', module: 'pages/Home.ts' },
    { path: '/settings', module: 'pages/Settings.ts', lazy: true },
    { path: '/admin', module: 'pages/Admin.ts', lazy: true },
  ]
  assert.equal(mainBundleNaive(routes).length, 3)

  const plan = splitRoutesBetter('main.ts', routes)
  assert.deepEqual(plan.main, ['main.ts', 'pages/Home.ts'])
  assert.equal(Object.keys(plan.asyncChunks).length, 2)
  assert.deepEqual(assetsForNavigationBetter(plan, '/settings'), [
    'assets/pages_Settings.ts.js',
  ])
  assert.deepEqual(assetsForNavigationBetter(plan, '/'), [])
  console.log('✅ 代码分割思想 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 代码分割思想 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
