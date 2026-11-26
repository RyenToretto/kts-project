/**
 * [主题]: Cascade Layers（层叠层）优先级
 * [难度]: Medium
 * [前置]: 09_css_design_system/00_tokens；CSS 选择器基础
 *
 * 一、主题说明
 * `@layer reset, base, components, utilities;` 让「工具类永远压过组件」成为可控规则，
 * 不再只靠 !important 打架。
 *
 * 二、写法对比
 * 1. 直观版: 后写的样式覆盖先写的（源序）。
 * 2. 进阶版: 按 layer 顺序比较，同层再比特异度（本课用简化计分）。
 *
 * 三、真实用途
 * - 引入第三方 CSS 时隔离；设计系统分层。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type Layer = 'reset' | 'base' | 'components' | 'utilities'

export const LAYER_ORDER: Layer[] = ['reset', 'base', 'components', 'utilities']

export type Rule = { layer: Layer; specificity: number; prop: string; value: string }

export function winnerNaive(rules: Rule[]): Rule {
  return rules[rules.length - 1]!
}

export function winnerBetter(rules: Rule[]): Rule {
  return rules.reduce((best, cur) => {
    const bi = LAYER_ORDER.indexOf(best.layer)
    const ci = LAYER_ORDER.indexOf(cur.layer)
    if (ci !== bi) return ci > bi ? cur : best
    return cur.specificity >= best.specificity ? cur : best
  })
}

export async function runTests(): Promise<void> {
  const rules: Rule[] = [
    { layer: 'components', specificity: 10, prop: 'color', value: 'blue' },
    { layer: 'utilities', specificity: 1, prop: 'color', value: 'red' },
    { layer: 'base', specificity: 100, prop: 'color', value: 'black' },
  ]
  assert.equal(winnerNaive(rules).value, 'black')
  assert.equal(winnerBetter(rules).value, 'red')
  console.log('✅ Cascade Layers 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} Cascade Layers ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
