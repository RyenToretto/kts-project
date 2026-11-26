/**
 * [主题]: 主题切换与对比度意识
 * [难度]: Easy
 * [前置]: 09_css_design_system/00_tokens
 *
 * 一、主题说明
 * 主题 = 同一套 token 名，换一套值。切换时常改 `data-theme` 或 class。
 * 还需关注对比度：前景/背景不能太近，否则无障碍失败。
 *
 * 二、写法对比
 * 1. 直观版: 两套完整样式表。
 * 2. 进阶版: 基 token + 主题覆盖；简单相对亮度检查。
 *
 * 三、真实用途
 * - 暗色模式；品牌白标。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type ThemeName = 'light' | 'dark'

export const THEMES: Record<ThemeName, { bg: string; fg: string }> = {
  light: { bg: '#ffffff', fg: '#111111' },
  dark: { bg: '#0b1220', fg: '#e5e7eb' },
}

export function applyThemeNaive(name: ThemeName): string {
  return name === 'dark' ? 'body{background:#000;color:#fff}' : 'body{background:#fff;color:#000}'
}

export function resolveThemeBetter(name: ThemeName): { bg: string; fg: string } {
  return THEMES[name]
}

/** 粗略相对亮度（0-1），非完整 WCAG，仅建立意识。 */
export function relativeLuminanceBetter(hex: string): number {
  const n = hex.replace('#', '')
  const r = parseInt(n.slice(0, 2), 16) / 255
  const g = parseInt(n.slice(2, 4), 16) / 255
  const b = parseInt(n.slice(4, 6), 16) / 255
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrastRatioBetter(a: string, b: string): number {
  const l1 = relativeLuminanceBetter(a)
  const l2 = relativeLuminanceBetter(b)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

export async function runTests(): Promise<void> {
  assert.ok(applyThemeNaive('dark').includes('#000'))
  const dark = resolveThemeBetter('dark')
  assert.ok(contrastRatioBetter(dark.fg, dark.bg) > 4)
  console.log('✅ 主题切换 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 主题切换 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
