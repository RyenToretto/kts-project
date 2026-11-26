# kts-project

TypeScript / 前端进阶个人学习仓库。你已有前端基础，本仓库从 **RxJS** 开始，按 `00_`、`01_`… 递增编号往精通推进。

## 目录

| 路径 | 阶段 | 内容 |
| --- | --- | --- |
| [`00_rxjs/`](./00_rxjs/README.md) | 阶段 1 | RxJS 从 Observable 到 Store / 高级场景，**总课数 15** |

## 环境

```bash
cd kts-project
npm install
npm run verify          # 验证 00_rxjs 全部脚本
npx tsx 00_rxjs/00_observables/00_cold_hot_observable.ts   # 单课运行
```

- Node.js >= 20
- 依赖：`rxjs`；运行：`tsx`（无需先 `tsc`）
- 每个脚本含中文注释、`runTests()` 断言、`bootstrap()` 演示入口

## 学习建议（前端同学）

1. 先吃透 **冷/热 Observable** 与 **取消订阅（teardown）**，这是后面所有坑的根。
2. `map` 系四剑客（`mergeMap` / `switchMap` / `concatMap` / `exhaustMap`）必须能默画对比表。
3. `09_store` 把 BehaviorSubject / Redux-like scan / 选择器 / Effects 串成可落地的状态管理骨架，可直接迁移到 Angular / Vue / React 项目。
4. 每课先跑 `runTests()`，再改参数看断言是否仍过，最后合上脚本自己重写一遍。
