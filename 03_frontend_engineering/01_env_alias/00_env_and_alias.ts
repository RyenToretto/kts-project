/**
 * [主题]: 环境变量与路径别名
 * [难度]: Easy
 * [前置]: 03_frontend_engineering/00_vite_basics
 *
 * 一、主题说明
 * Vite 只把以 `VITE_` 开头的变量暴露给前端（防止把私钥打进包）。
 * 路径别名（如 `@` → `src`）减少 `../../../` 地狱。
 *
 * 二、写法对比
 * 1. 直观版: 手写 processEnv 过滤。
 * 2. 进阶版: 解析 alias 把 import 路径改写为真实路径。
 *
 * 三、真实用途
 * - `.env.development` / `.env.production`；WebStorm 里也可配环境文件。
 * - `vite.config.ts` 的 `resolve.alias` 与 `tsconfig paths` 需对齐。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

/** 直观版：只暴露 VITE_ 前缀。 */
export function exposeEnvNaive(env: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(env)) {
    if (k.startsWith('VITE_')) out[k] = v
  }
  return out
}

export type AliasMap = Record<string, string>

/** 进阶版：把 `@/x` 解析成 `src/x`。 */
export function resolveAliasBetter(specifier: string, alias: AliasMap): string {
  for (const [key, target] of Object.entries(alias)) {
    if (specifier === key) return target
    if (specifier.startsWith(`${key}/`)) {
      return `${target}${specifier.slice(key.length)}`
    }
  }
  return specifier
}

export function readPublicConfigBetter(
  env: Record<string, string>,
): { apiBase: string; appTitle: string } {
  const pub = exposeEnvNaive(env)
  return {
    apiBase: pub['VITE_API_BASE'] ?? '/api',
    appTitle: pub['VITE_APP_TITLE'] ?? 'App',
  }
}

export async function runTests(): Promise<void> {
  const exposed = exposeEnvNaive({
    VITE_API_BASE: 'https://api.example.com',
    DATABASE_URL: 'secret',
    VITE_APP_TITLE: 'Demo',
  })
  assert.deepEqual(exposed, {
    VITE_API_BASE: 'https://api.example.com',
    VITE_APP_TITLE: 'Demo',
  })
  assert.equal(resolveAliasBetter('@/components/Button', { '@': 'src' }), 'src/components/Button')
  assert.equal(resolveAliasBetter('./local', { '@': 'src' }), './local')
  assert.deepEqual(
    readPublicConfigBetter({ VITE_API_BASE: '/v1', SECRET: 'x' }),
    { apiBase: '/v1', appTitle: 'App' },
  )
  console.log('✅ 环境变量与别名 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 环境变量与别名 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
