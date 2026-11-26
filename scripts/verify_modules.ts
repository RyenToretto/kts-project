/**
 * 递归查找目录下所有 .ts 学习脚本，按路径加载并执行 runTests()（没有则 bootstrap()）。
 * 用法:
 *   npx tsx scripts/verify_modules.ts 00_rxjs
 *   npx tsx scripts/verify_modules.ts 00_rxjs/09_store
 */
import { readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

type LessonModule = {
  runTests?: () => void | Promise<void>
  bootstrap?: () => void | Promise<void>
}

function collectTsFiles(dir: string): string[] {
  const entries = readdirSync(dir).sort()
  const files: string[] = []
  for (const name of entries) {
    if (name.startsWith('.') || name === 'node_modules' || name === 'dist') continue
    const full = join(dir, name)
    const info = statSync(full)
    if (info.isDirectory()) {
      files.push(...collectTsFiles(full))
    } else if (name.endsWith('.ts') && !name.endsWith('.d.ts') && /^\d{2}_/.test(name)) {
      files.push(full)
    }
  }
  return files
}

async function verifyFile(file: string): Promise<boolean> {
  const href = pathToFileURL(file).href
  const mod = (await import(href)) as LessonModule
  if (typeof mod.runTests === 'function') {
    await mod.runTests()
    return true
  }
  if (typeof mod.bootstrap === 'function') {
    await mod.bootstrap()
    return true
  }
  console.error(`❌ ${file}: 缺少 runTests() 或 bootstrap()`)
  return false
}

async function main(): Promise<void> {
  const targets = process.argv.slice(2)
  if (targets.length === 0) {
    console.error('用法: tsx scripts/verify_modules.ts <目录...>')
    process.exit(1)
  }

  let total = 0
  let passed = 0
  for (const target of targets) {
    const abs = resolve(process.cwd(), target)
    console.log(`\n===== 验证目录: ${target} =====`)
    const files = collectTsFiles(abs)
    if (files.length === 0) {
      console.error(`❌ 未找到编号学习脚本: ${target}`)
      process.exitCode = 1
      continue
    }
    for (const file of files) {
      total += 1
      try {
        const ok = await verifyFile(file)
        if (ok) {
          passed += 1
        } else {
          process.exitCode = 1
        }
      } catch (err) {
        process.exitCode = 1
        console.error(`❌ ${file}`)
        console.error(err)
      }
    }
    console.log(`\n验证汇总: 共 ${files.length} 个脚本，本目录已跑完。`)
  }
  console.log(`\n全部汇总: 通过 ${passed} / ${total}`)
}

await main()
