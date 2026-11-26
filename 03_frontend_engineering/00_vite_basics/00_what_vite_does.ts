/**
 * [主题]: Vite 是什么、相对「裸 HTML + 手写打包」解决了什么
 * [难度]: Easy
 * [前置]: 会用 npm scripts；尚未要求会过 Webpack
 *
 * 一、主题说明
 * 现代前端要用「开发服务器（秒开 + 热更新）」和「生产构建（压缩分包）」。
 * Vite：开发期用原生 ESM 按需编译；生产期用 Rollup 打包。
 * 本课用纯函数模拟「入口图 → 开发/生产两种产物描述」，不启动真实 Vite。
 *
 * 二、写法对比
 * 1. 直观版: 想象成「一个 HTML 引用一个大 bundle.js」。
 * 2. 进阶版: 区分 dev（未打包模块列表）与 prod（rollup 后的 chunk 列表）。
 *
 * 三、真实用途
 * - 入职第一周：`npm create vite@latest`、读懂 `vite.config.ts`、`npm run build`。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type ModuleGraph = {
  entry: string
  imports: Record<string, string[]>
}

/** 直观版：所有模块打成一个假想 bundle。 */
export function bundleAllNaive(graph: ModuleGraph): string[] {
  const seen = new Set<string>()
  const order: string[] = []
  function walk(file: string) {
    if (seen.has(file)) return
    seen.add(file)
    for (const dep of graph.imports[file] ?? []) walk(dep)
    order.push(file)
  }
  walk(graph.entry)
  return order
}

export type VitePlan = {
  mode: 'development' | 'production'
  /** 开发：浏览器按需请求的模块；生产：输出 chunk 名 */
  served: string[]
}

/** 进阶版：dev 直接 serve 模块；prod 合并为少量 chunk。 */
export function planViteBetter(graph: ModuleGraph, mode: VitePlan['mode']): VitePlan {
  const all = bundleAllNaive(graph)
  if (mode === 'development') {
    return { mode, served: all }
  }
  // 生产简化：入口 chunk + 把 node_modules 风格依赖收成 vendor
  const app = all.filter((f) => !f.includes('node_modules'))
  const vendor = all.filter((f) => f.includes('node_modules'))
  const served = ['assets/index.js']
  if (vendor.length > 0) served.push('assets/vendor.js')
  // app 列表仅用于证明被覆盖
  assert.ok(app.includes(graph.entry))
  return { mode, served }
}

export async function runTests(): Promise<void> {
  const graph: ModuleGraph = {
    entry: 'src/main.ts',
    imports: {
      'src/main.ts': ['src/App.ts', 'node_modules/react/index.js'],
      'src/App.ts': ['src/Button.ts'],
      'src/Button.ts': [],
      'node_modules/react/index.js': [],
    },
  }
  // 后序 DFS：先依赖后自身；同层按 imports 数组顺序
  assert.deepEqual(bundleAllNaive(graph), [
    'src/Button.ts',
    'src/App.ts',
    'node_modules/react/index.js',
    'src/main.ts',
  ])
  assert.deepEqual(planViteBetter(graph, 'development').served.length, 4)
  assert.deepEqual(planViteBetter(graph, 'production').served, [
    'assets/index.js',
    'assets/vendor.js',
  ])
  console.log('✅ Vite 做什么 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} Vite 做什么 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
