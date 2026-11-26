# kts-project 阶段路线与主框架选择

## 主框架：已锁定 React

本仓库主框架 **只生成 React**（不再提供 Vue/Angular 平行目录），除非用户在当次对话里明确改口。

学习者起点：**会 JS + ES6 基础**，尚未精通 TypeScript / 工程化 / 测试 / React。
生成内容必须从该起点由浅入深，不能默认读者已是资深前端。

| 选项 | 结论 |
| --- | --- |
| **React** | **已选定** — 岗位面广，与 Vite / Vitest / 后续全栈最顺 |
| Vue / Angular | 不生成，避免分心 |

`04_framework_mastery` 范围：JSX → 组件与 props/state → Hooks → 路由 → 与 `00_rxjs` Store 的边界 → 列表性能与常见坑。

## 阶段编号（学习顺序）

| 编号 | 目录 | 状态意图 |
| --- | --- | --- |
| `00_` | `00_rxjs` | 已生成 |
| `01_` | `01_typescript` | 下一步优先 |
| `02_` | `02_testing` | Vitest + Testing Library + Playwright 入门 |
| `03_` | `03_frontend_engineering` | Vite / Lint / 基础 monorepo |
| `04_` | `04_framework_mastery` | 默认 React 深耕 |
| `05_` | `05_web_performance` | Web Vitals / 长任务 / 虚拟列表思想 |
| `06_` | `06_browser_network` | Fetch / 缓存 / CORS / 鉴权存储 |
| `07_` | `07_node_bff` | Node BFF 基础 |
| `08_` | `08_web_security` | XSS / CSRF / CSP |
| `09_` | `09_css_design_system` | 现代 CSS / Token |
| `10_` | `10_a11y` | 无障碍 |
| `11_` | `11_typed_api` | 类型化 API（按需） |

推荐度详表见仓库根 `README.md` 第一节（推荐度 ≠ 生成顺序）。

## 全自动生成时的批次

1. 一次只做一个 `NN_xxx`（或用户点名的连续 1～2 个）。
2. 写课 → 更新该阶段 README → `verify` → 单独 commit。
3. 用户要求 push 再 push；默认不 force。
