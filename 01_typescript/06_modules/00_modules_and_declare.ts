/**
 * [主题]: ES 模块边界与最小声明文件思想
 * [难度]: Medium
 * [前置]: ES6 import/export；01_typescript/05_advanced
 *
 * 一、主题说明
 * TS 的模块系统与 ES6 一致：每个文件默认是模块（有 top-level import/export）。
 * 给「无类型的 JS 值」补类型时，用 declare 描述形状，而不是改运行时。
 * 本课用「假第三方 SDK」模拟：运行时是普通对象，类型靠声明接口约束。
 *
 * 二、写法对比
 * 1. 直观版: 在业务文件里直接 any 调用外部 SDK。
 * 2. 进阶版: 先定义声明接口，再写薄封装，调用方享受补全与检查。
 *
 * 三、真实用途
 * - 工程: `@types/xxx`、自己写的 `*.d.ts`、ambient module。
 * - WebStorm: 有了声明，跳转与补全才靠谱。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

/** 模拟「没有官方类型」的第三方 SDK 运行时对象。 */
const legacySdkRuntime = {
  version: '1.2.3',
  ping: (name: string) => `pong:${name}`,
  config: { endpoint: 'https://example.invalid', timeoutMs: 3000 },
}

/** 直观版：当 any 用，拼错方法名要到运行时才炸。 */
export function pingNaive(name: string): string {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sdk = legacySdkRuntime as any
  return sdk.ping(name) as string
}

/** 进阶版：用手写声明描述 SDK 形状（等价于迷你 .d.ts）。 */
export interface LegacySdk {
  readonly version: string
  ping: (name: string) => string
  config: {
    endpoint: string
    timeoutMs: number
  }
}

/** 仅作类型检查用的空函数：把值标成 LegacySdk，缺字段会在编译期暴露。 */
function asLegacySdk(sdk: LegacySdk): LegacySdk {
  return sdk
}

export function getSdkBetter(): LegacySdk {
  return asLegacySdk(legacySdkRuntime)
}

export function pingBetter(name: string): string {
  return getSdkBetter().ping(name)
}

export function readTimeoutBetter(): number {
  return getSdkBetter().config.timeoutMs
}

/** 再导出：公共 API 桶文件常用模式。 */
export { pingBetter as ping }

export async function runTests(): Promise<void> {
  assert.equal(pingNaive('a'), 'pong:a')
  assert.equal(pingBetter('b'), 'pong:b')
  assert.equal(readTimeoutBetter(), 3000)
  assert.equal(getSdkBetter().version, '1.2.3')
  console.log('✅ 模块与声明 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 模块与声明 ${'*'.repeat(12)}\n`)
  console.log(pingBetter('learner'), 'timeout=', readTimeoutBetter())
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
