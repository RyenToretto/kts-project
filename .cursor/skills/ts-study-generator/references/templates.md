# `kts-project` 学习文件标准模板

## 1. 单课 `.ts` 模板

每个文件必须能 `npx tsx <path>` 直接跑，并执行演示 + `assert` 自测。

```ts
/**
 * [主题]: 一句话标题
 * [难度]: Easy / Medium / Hard
 * [前置]: 00_rxjs/... 或 01_typescript/...
 *
 * 一、主题说明
 * ...
 *
 * 二、写法对比
 * 1. 直观版: ...
 * 2. 进阶版: ...
 *
 * 三、真实用途
 * - 前端 / Store / 工程化 / 测试: ...
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export function solveNaive(...): ... {
  // 中文逐行注释
}

export function solveBetter(...): ... {
  // 中文逐行注释
}

export async function runTests(): Promise<void> {
  // 常规 + 边界
  assert.equal(...)
  console.log('✅ ... 所有测试用例通过！')
}

export async function bootstrap(): Promise<void> {
  console.log(`\n\n${'*'.repeat(12)} 标题 ${'*'.repeat(12)}\n`)
  // 演示
  await runTests()
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirectRun) {
  await bootstrap()
}
```

## 2. 阶段目录 `README.md` 模板

```markdown
# `NN_slug` | 中文名

- **目标**: ...
- **前置**: ...
- **环境**: ...

## 章节进度

| 编号 | 目录/文件 | 核心点 | 状态 |
| --- | --- | --- | --- |
| `00_` | ... | ... | ✅ / 📝 |

**本目录总课数：N（已完成 x，待生成 y）**

## 验证

\`\`\`bash
npx tsx scripts/verify_modules.ts NN_slug
\`\`\`
```

## 3. 阶段模块落地约定

- 根目录：`NN_<slug>/`，编号与根 README 阶段路线一致。
- 子目录与文件从 `00_` 递增；由易到难。
- React 相关课放在 `04_framework_mastery/`（默认主框架），用「可测试的纯函数 / 钩子逻辑」优先，避免必须开浏览器才能 verify；需要组件行为时用 Testing Library + jsdom（写入 devDependencies）。
- RxJS 课继续可只依赖 `rxjs` + `tsx`。
