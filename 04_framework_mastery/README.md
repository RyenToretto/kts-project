# `04_framework_mastery` | React 深耕（主框架）

- **目标**: 从 JSX/组件/props 起步，掌握 state、Hooks、列表 key、客户端路由、与 RxJS Store 的边界、列表窗口化，达到能独立做中型 SPA 的框架能力。
- **前置**: `01_typescript`、`02_testing`（组件测）、`03_frontend_engineering`（Vite 心智）；`00_rxjs/09_store` 用于边界课。
- **环境**: `react` + `@testing-library/react` + `jsdom`；课文件用 `createElement`，等价于 JSX。
- **IDE**: WebStorm 可开启 JSX 语法高亮；本仓库脚本为 `.ts` 以便统一 `verify`。

## 章节进度

| 编号 | 目录/文件 | 核心点 | 状态 |
| --- | --- | --- | --- |
| `00_` | [00_jsx_components/00_create_element_and_props.ts](./00_jsx_components/00_create_element_and_props.ts) | JSX=createElement、props | ✅ |
| `00_` | [00_jsx_components/01_children_and_composition.ts](./00_jsx_components/01_children_and_composition.ts) | children 与组合 | ✅ |
| `01_` | [01_state/00_use_state_basics.ts](./01_state/00_use_state_basics.ts) | useState | ✅ |
| `01_` | [01_state/01_use_reducer_and_events.ts](./01_state/01_use_reducer_and_events.ts) | useReducer + 事件 | ✅ |
| `02_` | [02_hooks/00_use_effect_lifecycle.ts](./02_hooks/00_use_effect_lifecycle.ts) | useEffect / cleanup | ✅ |
| `02_` | [02_hooks/01_use_memo_ref_custom_hook.ts](./02_hooks/01_use_memo_ref_custom_hook.ts) | memo / ref / 自定义 Hook | ✅ |
| `03_` | [03_lists/00_keys_and_list_rendering.ts](./03_lists/00_keys_and_list_rendering.ts) | 列表与 key | ✅ |
| `04_` | [04_routing/00_client_router_basics.ts](./04_routing/00_client_router_basics.ts) | 客户端路由 | ✅ |
| `05_` | [05_rxjs_boundary/00_when_rxjs_when_use_state.ts](./05_rxjs_boundary/00_when_rxjs_when_use_state.ts) | React state vs RxJS Store | ✅ |
| `06_` | [06_performance/00_list_windowing_idea.ts](./06_performance/00_list_windowing_idea.ts) | 虚拟列表窗口化 | ✅ |

**本目录总课数：10（已完成 10，待生成 0）**

## 验证

```bash
npx tsx scripts/verify_modules.ts 04_framework_mastery
```

## 学习建议

1. 先把 `00_`/`01_` 跑通，再对照官方文档 [react.dev](https://react.dev/) 的同名概念。
2. `05_` 学完后，尝试把 `00_rxjs/09_store` 接到一个布局壳的登录态上。
3. 正式项目再用 JSX + Vite；本目录刻意用 createElement 看清本质。
