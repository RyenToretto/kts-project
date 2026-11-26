---
name: ts-study-generator
description: >-
  Generate structured TypeScript learning modules for kts-project (00_rxjs,
  01_typescript, 02_testing, ...). Produces 00_ numbered dirs/files, dual
  approaches with Chinese comments, runTests()+bootstrap(), and npm verify.
  Use when initializing or expanding any NN_xxx stage under kts-project,
  generating RxJS/TS/Vite/React lessons, or auditing study scripts.
---

# TypeScript Study Generator (`kts-project`)

为 `kts-project` 生成可直接运行的 TypeScript 学习脚本，对齐仓库规范：中文注释、直观版 + 进阶版、`runTests()` + `bootstrap()`、`npm run verify` 可过。

## 何时启用

用户提到以下任一情形时读取并遵循本 skill：

- 「按 kts 学习规范初始化 / 生成 `01_typescript` / `02_testing` …」
- 「给 `00_rxjs` 补一课」「全自动生成下一阶段」
- 在 `kts-project` 内新增编号学习目录或审计脚本是否合格

## Workflow

1. **读路线图，定目录名**
   - 打开根目录 [README.md](../../../README.md) 与 [references/roadmap.md](references/roadmap.md)。
   - 阶段目录：`<repo-root>/NN_<slug>/`，`00_rxjs` 已存在；其后 `01_typescript`、`02_testing`…
   - 主框架默认 **React**（见 roadmap）；除非用户明确指定 Vue / Angular。

2. **读模板再写代码**
   - 必读 [references/templates.md](references/templates.md)。
   - 必读 [.cursor/rules/kts-learning-standards.mdc](../../rules/kts-learning-standards.mdc)。

3. **生成内容约束**
   - 每个 `.ts` 课：顶部主题块、中文逐行注释、直观版 + 进阶版（有对比价值时）、导出 `runTests` / `bootstrap`、支持 `tsx` 直接运行。
   - 优先标准库 + 已在 `package.json` 声明的依赖；新依赖先写入 `package.json` 再 `npm install`。
   - 测试必须**离线可跑**（用 Subject / 假 API / TestScheduler，不依赖真实网络与浏览器 UI；DOM 课可用最小 jsdom 或纯事件 Subject 模拟）。
   - 更新该阶段 `README.md` 进度表与根 `README.md`「已生成」目录表。

4. **分批提交（用户要求全自动时）**
   - 每完成一个 `NN_xxx` 阶段：`npm run verify`（或 `npx tsx scripts/verify_modules.ts NN_xxx`）通过后再 `git add` 该目录并 commit。
   - 不要把无关文件塞进同一次 commit。

5. **验证**

```bash
npm run verify
# 或
npx tsx scripts/verify_modules.ts 01_typescript
npx tsx scripts/verify_modules.ts 00_rxjs/09_store
```

## 用户一句话触发示例

```text
按 ts-study-generator / kts 学习规范初始化 01_typescript
```

```text
全自动把 README 阶段路线里还没生成的目录都做完，分批次提交并 push
```

```text
给 00_rxjs 补一课：WebSocket 重连流
```

## Additional Resources

- 课脚本与 README 模板：[references/templates.md](references/templates.md)
- 阶段路线与主框架选择：[references/roadmap.md](references/roadmap.md)
- 校验脚本：仓库根目录 `scripts/verify_modules.ts`
