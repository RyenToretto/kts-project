/**
 * [主题]: 调度器 queue / asap / async 与 observeOn / subscribeOn
 * [难度]: Medium-Hard
 * [前置]: 事件循环、微任务 / 宏任务基本概念
 *
 * 一、主题说明
 * 调度器决定「next 在哪一类任务里执行」：
 * - queueScheduler: 当前调用栈同步（或递归队列）
 * - asapScheduler: 微任务（类似 Promise.then）
 * - asyncScheduler: 宏任务（setInterval / setTimeout）
 * observeOn 改的是「通知下游的时机」；subscribeOn 改的是「何时开始订阅源」。
 *
 * 二、真实用途
 * - 避免 ExpressionChanged（Angular）: 有时需要 asyncScheduler 推到下一宏任务
 * - 大批量同步 next 卡住 UI: observeOn(asyncScheduler) 让出主线程
 * - 测试: TestScheduler 虚拟时间（见 10_testing）
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import {
  asapScheduler,
  asyncScheduler,
  observeOn,
  of,
  queueScheduler,
  scheduled,
  subscribeOn,
} from 'rxjs'

export async function runTests(): Promise<void> {
  // 1. 默认同步：of 在当前栈立刻发完
  const syncOrder: string[] = []
  syncOrder.push('before')
  of('value').subscribe((v) => syncOrder.push(v))
  syncOrder.push('after')
  assert.deepEqual(syncOrder, ['before', 'value', 'after'])

  // 2. observeOn(asyncScheduler)：推到宏任务，after 先于 value
  const asyncOrder: string[] = []
  await new Promise<void>((resolve) => {
    asyncOrder.push('before')
    of('value')
      .pipe(observeOn(asyncScheduler))
      .subscribe({
        next: (v) => asyncOrder.push(v),
        complete: () => {
          asyncOrder.push('complete')
          resolve()
        },
      })
    asyncOrder.push('after')
  })
  assert.deepEqual(asyncOrder, ['before', 'after', 'value', 'complete'])

  // 3. asapScheduler：微任务，仍晚于同步 after，但早于 setTimeout
  const asapOrder: string[] = []
  await new Promise<void>((resolve) => {
    asapOrder.push('before')
    scheduled(['value'], asapScheduler).subscribe({
      next: (v) => asapOrder.push(v),
      complete: () => {
        asapOrder.push('complete')
        resolve()
      },
    })
    asapOrder.push('after')
  })
  assert.deepEqual(asapOrder, ['before', 'after', 'value', 'complete'])

  // 4. queueScheduler：scheduled 仍可同步排空队列
  const queueOrder: string[] = []
  queueOrder.push('before')
  scheduled(['a', 'b'], queueScheduler).subscribe((v) => queueOrder.push(v))
  queueOrder.push('after')
  assert.deepEqual(queueOrder, ['before', 'a', 'b', 'after'])

  // 5. subscribeOn(asyncScheduler)：连「开始订阅」都推迟
  const subOrder: string[] = []
  await new Promise<void>((resolve) => {
    subOrder.push('before')
    of('x')
      .pipe(subscribeOn(asyncScheduler))
      .subscribe({
        next: (v) => subOrder.push(v),
        complete: resolve,
      })
    subOrder.push('after')
  })
  assert.deepEqual(subOrder, ['before', 'after', 'x'])

  console.log('✅ 调度器所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} Schedulers ${'*'.repeat(12)}\n`)
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
