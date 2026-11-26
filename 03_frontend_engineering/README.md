# `03_frontend_engineering` | 可交付的前端工程化

- **目标**: 理解 Vite 开发/生产差异、环境变量与别名、代码分割、Lint/Format、基础 monorepo；能从零把仓库交出去让别人一键跑。
- **前置**: `01_typescript`；不要求已会 Webpack。
- **环境**: 纯 `tsx` + 断言离线演练工程概念（不强制本阶段起真实 Vite 服务器）。
- **下一步**: `04_framework_mastery` 会在 React + Vite 心智模型上继续。

## 章节进度

| 编号 | 目录/文件 | 核心点 | 状态 |
| --- | --- | --- | --- |
| `00_` | [00_vite_basics/00_what_vite_does.ts](./00_vite_basics/00_what_vite_does.ts) | Vite dev/prod 在做什么 | ✅ |
| `01_` | [01_env_alias/00_env_and_alias.ts](./01_env_alias/00_env_and_alias.ts) | `VITE_` 环境变量与 `@` 别名 | ✅ |
| `02_` | [02_code_splitting/00_manual_chunks_and_lazy.ts](./02_code_splitting/00_manual_chunks_and_lazy.ts) | 路由懒加载与 chunk | ✅ |
| `03_` | [03_lint_format/00_lint_rules_engine.ts](./03_lint_format/00_lint_rules_engine.ts) | ESLint/Prettier 思想 | ✅ |
| `04_` | [04_monorepo/00_workspace_packages.ts](./04_monorepo/00_workspace_packages.ts) | workspace 与构建顺序 | ✅ |

**本目录总课数：5（已完成 5，待生成 0）**

## 验证

```bash
npx tsx scripts/verify_modules.ts 03_frontend_engineering
```

## 建议你本地再做的一件事

用 WebStorm / 终端跑一次官方脚手架对照本目录概念：

```bash
npm create vite@latest demo-react -- --template react-ts
```

对照 `vite.config.ts`、`.env`、`npm run build` 产物，与本阶段五课一一映射。
