/**
 * [主题]: ESLint / Prettier 在工程里扮演的角色
 * [难度]: Easy
 * [前置]: 03_frontend_engineering/00_vite_basics
 *
 * 一、主题说明
 * ESLint：按规则找「可能的 bug / 坏味道」；Prettier：统一格式（不管逻辑）。
 * 本课实现一个迷你 lint：扫描源码字符串，报告违规；再做一个 format（压空白）。
 *
 * 二、写法对比
 * 1. 直观版: 人工 code review 检查 console.log。
 * 2. 进阶版: 规则表驱动的 linter + formatter。
 *
 * 三、真实用途
 * - pre-commit / CI 必须绿才能合码；WebStorm 可开启 ESLint 自动修复。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export type LintIssue = { ruleId: string; message: string; line: number }

export type LintRule = {
  id: string
  check: (line: string, lineNo: number) => LintIssue | null
}

const noConsole: LintRule = {
  id: 'no-console',
  check: (line, lineNo) =>
    line.includes('console.log')
      ? { ruleId: 'no-console', message: '避免提交 console.log', line: lineNo }
      : null,
}

const noVar: LintRule = {
  id: 'no-var',
  check: (line, lineNo) =>
    /^\s*var\s+/.test(line)
      ? { ruleId: 'no-var', message: '使用 let/const 替代 var', line: lineNo }
      : null,
}

/** 直观版：只查 console。 */
export function lintNaive(source: string): LintIssue[] {
  return source
    .split('\n')
    .map((line, i) => noConsole.check(line, i + 1))
    .filter((x): x is LintIssue => x !== null)
}

/** 进阶版：多规则引擎。 */
export function lintBetter(source: string, rules: LintRule[] = [noConsole, noVar]): LintIssue[] {
  const issues: LintIssue[] = []
  const lines = source.split('\n')
  lines.forEach((line, i) => {
    for (const rule of rules) {
      const hit = rule.check(line, i + 1)
      if (hit) issues.push(hit)
    }
  })
  return issues
}

/** Prettier 思想简化：去行尾空白，Tab 转空格（演示用）。 */
export function formatBetter(source: string): string {
  const lines = source.split('\n').map((l) =>
    l.replace(/\s+$/g, '').replace(/^\t+/g, (m) => '  '.repeat(m.length)),
  )
  // 去掉末尾多余空行，但保留行首缩进
  while (lines.length > 0 && lines[lines.length - 1] === '') lines.pop()
  return `${lines.join('\n')}\n`
}

export async function runTests(): Promise<void> {
  const src = 'var x = 1\nconsole.log(x)\nconst y = 2\n'
  assert.equal(lintNaive(src).length, 1)
  const issues = lintBetter(src)
  assert.equal(issues.length, 2)
  assert.ok(issues.some((i) => i.ruleId === 'no-var'))
  assert.equal(formatBetter('  foo  \n'), '  foo\n')
  console.log('✅ Lint / Format 思想 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} Lint / Format ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
