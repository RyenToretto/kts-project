# `00_rxjs` | RxJS 从入门到精通

- **目标**: 以 Observable 为核心，掌握创建 / 变换 / 过滤 / 组合 / 错误处理 / Subject / 多播 / 调度 / Store / 测试 / 高级场景。
- **前置**: 已有前端基础（Promise、事件、组件状态）；本目录不讲 HTML/CSS。
- **环境**: `rxjs@7` + `tsx`，离线可跑全部 `runTests()`。

## 章节进度

| 编号 | 目录 | 核心点 | 状态 |
| --- | --- | --- | --- |
| `00_` | [00_observables](./00_observables/) | 冷/热流、订阅与 teardown | ✅ |
| `01_` | [01_creation](./01_creation/) | of / from / fromEvent / interval / defer | ✅ |
| `02_` | [02_transformation](./02_transformation/) | map 与四剑客 mergeMap/switchMap/concatMap/exhaustMap | ✅ |
| `03_` | [03_filtering](./03_filtering/) | filter / take / debounce / distinctUntilChanged | ✅ |
| `04_` | [04_combination](./04_combination/) | combineLatest / forkJoin / withLatestFrom / zip | ✅ |
| `05_` | [05_error_handling](./05_error_handling/) | catchError / retry / 错误隔离 | ✅ |
| `06_` | [06_subjects](./06_subjects/) | Subject / Behavior / Replay / Async | ✅ |
| `07_` | [07_multicasting](./07_multicasting/) | share / shareReplay / 热流分享 | ✅ |
| `08_` | [08_schedulers](./08_schedulers/) | queue / async / asap / observeOn | ✅ |
| `09_` | [09_store](./09_store/) | 简易 Store、Redux-like scan、选择器、Effects | ✅ |
| `10_` | [10_testing](./10_testing/) | TestScheduler 与弹珠图 | ✅ |
| `11_` | [11_advanced](./11_advanced/) | 自定义操作符、拖拽流、搜索联想 | ✅ |

**本目录总课数：15（已完成 15，待生成 0）**

## 验证

```bash
npm run verify
# 或
npx tsx scripts/verify_modules.ts 00_rxjs
```
