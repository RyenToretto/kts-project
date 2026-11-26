# `02_testing` | 可证明的质量（测试）

- **目标**: 掌握单元测试 AAA、假时钟、Mock/假 API、Testing Library 查询、最小 React 组件测、E2E Page Object；并能与 `00_rxjs` 弹珠测试衔接。
- **前置**: `01_typescript`；`00_rxjs/10_testing` 建议已读。
- **环境**: `tsx` + `node:assert` 离线验收；另装 `vitest` / `jsdom` / `@testing-library/*` / `react` 供组件课使用。
- **说明**: 不强制本阶段就学会全部 React Hooks；组件课用最小 `useState`，系统讲解在 `04_framework_mastery`。

## 章节进度

| 编号 | 目录/文件 | 核心点 | 状态 |
| --- | --- | --- | --- |
| `00_` | [00_unit_basics/00_aaa_and_assert.ts](./00_unit_basics/00_aaa_and_assert.ts) | AAA、表驱动断言 | ✅ |
| `00_` | [00_unit_basics/01_vitest_expect_style.ts](./00_unit_basics/01_vitest_expect_style.ts) | Vitest 风格 expect 匹配器 | ✅ |
| `01_` | [01_async_timers/00_fake_timers.ts](./01_async_timers/00_fake_timers.ts) | 假时钟与防抖 | ✅ |
| `02_` | [02_rxjs_bridge/00_marble_with_assert.ts](./02_rxjs_bridge/00_marble_with_assert.ts) | TestScheduler 嵌进单元测试 | ✅ |
| `03_` | [03_mocking/00_mock_fn_and_api.ts](./03_mocking/00_mock_fn_and_api.ts) | mockFn + 假 fetch（MSW 思想） | ✅ |
| `04_` | [04_dom_queries/00_testing_library_queries.ts](./04_dom_queries/00_testing_library_queries.ts) | getByRole 思想 / jsdom | ✅ |
| `05_` | [05_react_component/00_counter_component_test.ts](./05_react_component/00_counter_component_test.ts) | Testing Library 测 Counter | ✅ |
| `06_` | [06_e2e_pom/00_page_object_model.ts](./06_e2e_pom/00_page_object_model.ts) | Playwright POM（离线演练） | ✅ |

**本目录总课数：8（已完成 8，待生成 0）**

## 验证

```bash
npx tsx scripts/verify_modules.ts 02_testing
```

## 与 Vitest CLI 的关系

本仓库统一用 `runTests()` + `verify_modules` 验收，保证离线、无浏览器。你在 WebStorm 里也可以另建 `vitest` 配置跑同构用例；匹配器语义见 `01_vitest_expect_style.ts`。
