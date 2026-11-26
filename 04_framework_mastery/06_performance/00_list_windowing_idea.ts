/**
 * [主题]: 列表性能与窗口化（虚拟列表）思想
 * [难度]: Medium
 * [前置]: 04_framework_mastery/03_lists
 *
 * 一、主题说明
 * 上万行若全部挂 DOM，滚动会卡。窗口化：只渲染可视区域附近的行，
 * 用绝对定位把它们「放」到正确的 scroll 偏移上。
 *
 * 二、写法对比
 * 1. 直观版: slice 全量渲染。
 * 2. 进阶版: 根据 scrollTop / 行高计算 start/end 窗口。
 *
 * 三、真实用途
 * - 日志、大表格、IM 消息；react-window / tanstack-virtual 的核心思想。
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export function renderAllNaive<T>(items: T[]): T[] {
  return items
}

export type Window = { start: number; end: number; offsetY: number; totalHeight: number }

/** 进阶版：计算可见窗口（含 overscan）。 */
export function computeWindowBetter(options: {
  length: number
  rowHeight: number
  viewportHeight: number
  scrollTop: number
  overscan?: number
}): Window {
  const { length, rowHeight, viewportHeight, scrollTop } = options
  const overscan = options.overscan ?? 2
  const start = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan)
  const visible = Math.ceil(viewportHeight / rowHeight) + overscan * 2
  const end = Math.min(length, start + visible)
  return {
    start,
    end,
    offsetY: start * rowHeight,
    totalHeight: length * rowHeight,
  }
}

export function sliceWindowBetter<T>(items: T[], win: Window): T[] {
  return items.slice(win.start, win.end)
}

export async function runTests(): Promise<void> {
  const items = Array.from({ length: 1000 }, (_, i) => i)
  assert.equal(renderAllNaive(items).length, 1000)

  const win = computeWindowBetter({
    length: 1000,
    rowHeight: 20,
    viewportHeight: 200,
    scrollTop: 400,
    overscan: 2,
  })
  // scrollTop 400 → 第 20 行附近，overscan 后 start=18
  assert.equal(win.start, 18)
  assert.ok(win.end - win.start < 30)
  assert.equal(win.offsetY, 18 * 20)
  assert.equal(win.totalHeight, 20000)
  assert.deepEqual(sliceWindowBetter(items, win)[0], 18)
  console.log('✅ 列表窗口化思想 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 列表窗口化思想 ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
