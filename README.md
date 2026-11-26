# kts-project

TypeScript / 前端进阶个人学习仓库。前提：**ES6 已学完**、已有前端基础；本仓库从 **`00_rxjs`** 起按学习阶段递增编号（`01_`、`02_`…）往精通与可交付推进。

## 目录（已生成）

| 路径 | 阶段 | 内容 |
| --- | --- | --- |
| [`00_rxjs/`](./00_rxjs/README.md) | 阶段 1 | RxJS 从 Observable 到 Store / 高级场景，**总课数 15** |
| [`01_typescript/`](./01_typescript/README.md) | 阶段 2 | TypeScript 从基础注解到泛型/工具类型/可辨识联合 Store，**总课数 12** |
| [`02_testing/`](./02_testing/README.md) | 阶段 3 | 单元/假时钟/Mock/Testing Library/React 组件测/POM，**总课数 8** |
| [`03_frontend_engineering/`](./03_frontend_engineering/README.md) | 阶段 4 | Vite/环境变量/分包/Lint/monorepo 思想，**总课数 5** |
| [`04_framework_mastery/`](./04_framework_mastery/README.md) | 阶段 5 | React：JSX→Hooks→路由→RxJS 边界→窗口化，**总课数 10** |
| [`05_web_performance/`](./05_web_performance/README.md) | 阶段 6 | Web Vitals / 长任务 / 关键路径 / 缓存预算，**总课数 4** |
| [`06_browser_network/`](./06_browser_network/README.md) | 阶段 7 | Fetch / 缓存·CORS / 鉴权存储 / 离线冲突，**总课数 4** |
| [`07_node_bff/`](./07_node_bff/README.md) | 阶段 8 | BFF 路由 / 中间件 / 下游代理 / 发布探针，**总课数 4** |
| [`08_web_security/`](./08_web_security/README.md) | 阶段 9 | XSS / CSRF·Cookie / CSP / 依赖审计，**总课数 4** |
| [`09_css_design_system/`](./09_css_design_system/README.md) | 阶段 10 | Token / Layers / 容器查询 / 主题，**总课数 4** |
| [`10_a11y/`](./10_a11y/README.md) | 阶段 11 | 语义 HTML / 焦点键盘 / ARIA / a11y 测试，**总课数 4** |
| [`11_typed_api/`](./11_typed_api/README.md) | 阶段 12 | 类型化 REST / 运行时校验 / 规范化 / tRPC 思想，**总课数 4** |

## 环境

```bash
cd kts-project
npm install
npm run verify          # 验证已生成阶段全部脚本
npx tsx 00_rxjs/00_observables/00_cold_hot_observable.ts   # 单课运行
npx tsx scripts/verify_modules.ts 01_typescript            # 只验某一阶段
```

- Node.js >= 20
- 依赖：`rxjs`；运行：`tsx`（无需先 `tsc`）；TypeScript `strict`
- 每个脚本含中文注释、`runTests()` 断言、`bootstrap()` 演示入口
- IDE 推荐 WebStorm / Cursor 打开**仓库根目录**

## 一、ES6 之后还该学什么（推荐度从高到低）

下表按**推荐度**从高到低排列；**目录编号按学习顺序**分配。推荐度 ≠ 学习顺序，学习顺序以第二节「阶段路线」为准。

判定标准（同时满足才进表）：

- **必须 / 强相关**：挡面试、挡生产事故、或挡你把 RxJS 用到真实项目里
- **可以学**：有成熟资料与可练项目，不是概念空转
- **有必要**：相对「再刷一遍语法糖 / 追新框架皮毛」，投入产出更高

| 排名 | 推荐度 | 主题 / 代表资料 | 目录（学习编号） | 核心内容 | 为什么有必要（相对你现在） |
| --- | --- | --- | --- | --- | --- |
| 1 | ⭐⭐⭐⭐⭐+ | [microsoft/TypeScript-Website](https://github.com/microsoft/TypeScript-Website) 手册 + [type-challenges](https://github.com/type-challenges/type-challenges) | `01_typescript` | 类型收窄、泛型、条件类型、`infer`、工具类型、模块与声明文件 | ES6 之后**最该立刻补的硬技能**。没有 TS，RxJS 的 `Observable<T>`、Store、Effects 都写不扎实；长沙/远程岗位 JD 基本标配。 |
| 2 | ⭐⭐⭐⭐⭐ | 本仓库 [`00_rxjs`](./00_rxjs/README.md)（已生成） | `00_rxjs` | 冷热流、四剑客、组合/错误、Subject、shareReplay、Store/Effects、弹珠测试 | 异步与状态的「代数」。会 Promise 不够；复杂交互、取消、竞态、Angular/响应式栈都靠它。**继续把 Store 三课吃透即可，不必平行再开一门「状态管理概念课」。** |
| 3 | ⭐⭐⭐⭐⭐ | [vitest-dev/vitest](https://github.com/vitest-dev/vitest) + [Testing Library](https://github.com/testing-library) + [microsoft/playwright](https://github.com/microsoft/playwright) | `02_testing` | 单元 / 组件 / E2E；假时钟、MSW、可访问性查询；与 RxJS 弹珠测试衔接 | **没有测试的前端进阶是空中楼阁**。你会写流，但不会证明 debounce/switchMap/Store 在改需求后仍正确，就很难独立交付。 |
| 4 | ⭐⭐⭐⭐⭐ | [vitejs/vite](https://github.com/vitejs/vite) + [eslint](https://github.com/eslint/eslint) + 包管理 / monorepo 基础 | `03_frontend_engineering` | Vite 构建与环境变量、路径别名、代码分割、ESLint/Prettier、`pnpm workspace` 入门 | 从「能跑页面」到「能交仓库」。接私活/入职第一周几乎都在工程配置上翻车，而不是业务组件。 |
| 5 | ⭐⭐⭐⭐☆ | 主框架深耕（**默认 React**）：[react.dev](https://react.dev/)；若你已是 Vue/Angular 班底再改选 | `04_framework_mastery` | Hooks/渲染与并发、路由数据加载、与外部 Store·RxJS 边界、列表性能 | 岗位与私活面最广，和 Vite/测试/AI 全栈前端最顺。RxJS 已在 `00_rxjs` 学透，不必为了 RxJS 改投 Angular，除非目标公司就是 Angular 栈。 |
| 6 | ⭐⭐⭐⭐☆ | Web 性能：[web-vitals](https://github.com/GoogleChrome/web-vitals) + Chrome Performance 面板实践 | `05_web_performance` | LCP/INP/CLS、长任务、关键渲染路径、列表虚拟化、缓存与资源优先级 | 业务会写之后，**性能是中高级前端分水岭**，也是面试高频。比追新 UI 库更值得。 |
| 7 | ⭐⭐⭐⭐☆ | 浏览器网络与存储深挖（Fetch / Cache / CORS / HttpOnly / IndexedDB） | `06_browser_network` | 请求生命周期、缓存策略、鉴权 Cookie/Token、离线与同步冲突 | RxJS 里的 HTTP 流、重试、取消，背后全是浏览器网络语义；不懂就会「流写对了、线上还是乱」。 |
| 8 | ⭐⭐⭐⭐ | Node.js 前端向 / BFF：[nodejs/node](https://github.com/nodejs/node) 文档核心 + 轻量 [nestjs/nest](https://github.com/nestjs/nest) 或 Hono | `07_node_bff` | 模块系统、流与 Buffer、中间件、鉴权、调用下游 API、部署脚本 | 不是让你转后端，而是**能自己写 BFF、懂联调与部署**，副业和全栈岗位都加分。可与 `kpy_project` 的 FastAPI 路线互补。 |
| 9 | ⭐⭐⭐⭐ | 前端安全（XSS / CSRF / CSP / 依赖供应链） | `08_web_security` | 转义与消毒、Cookie 属性、CSP、`dangerouslySetInnerHTML` 陷阱、锁文件与审计 | **必须有意识，篇幅不必很长**。一道 XSS 就能让作品集项目归零；面试也常作为中级题。 |
| 10 | ⭐⭐⭐☆ | 现代 CSS / 设计系统：Cascade Layers、Container Queries、CSS 变量主题 | `09_css_design_system` | 布局与层叠新时代、主题 Token、无障碍对比度、与组件库协作 | 有必要，但排在 TS/测试/工程/性能之后。已经会切图的前端，用「设计系统思维」升级即可，不必重学一遍 CSS 教程。 |
| 11 | ⭐⭐⭐☆ | 无障碍 a11y：[w3c/aria-practices](https://github.com/w3c/aria-practices) | `10_a11y` | 语义 HTML、焦点管理、键盘操作、ARIA 模式、Testing Library 的 role 查询 | 正规产品与出海/政府项目硬要求；投入不大、辨识度高。可并进测试章节练。 |
| 12 | ⭐⭐⭐ | GraphQL 客户端或 tRPC 二选一（按你后端生态） | `11_typed_api` | 类型安全的 API 边界、缓存与规范化、与 TS 联动 | **可以学，非人人必须**。若团队仍是 REST，先把 `06_browser_network` + TS 类型化 API 层做好即可。 |
| 13 | ⭐⭐⭐ | PWA / Service Worker | 暂不生成（按需） | 离线缓存、推送、安装体验 | 特定产品形态才刚需；别在主线完成前深挖。 |
| 14 | ⭐⭐☆ | 微前端 Module Federation / qiankun | 暂不生成（按需） | 应用拆分、样式与路由隔离、公共依赖 | 大厂存量架构常见，**小团队/副业很少需要**；会了主框架与工程化后再说。 |
| 15 | ⭐⭐ | 追新 UI 库皮毛、每周换状态库 | 不建议单独建目录 | — | 机会成本高。状态问题优先用 `00_rxjs/09_store` 的模型迁移到你栈内官方方案。 |

### 和「状态管理库」的关系（避免重复开工）

- 先完成 `00_rxjs` 的 BehaviorSubject Store / scan / Effects，再对照学 **Zustand / Pinia / NgRx / redux-observable**，会快一个数量级。
- **不必**再单开一门「从零讲 Flux 历史」；缺的是 TS + 测试 + 工程落地。

## 二、阶段路线（学习顺序）

假设每天约 1.5～2 小时；推荐度高的项若排在后面，是因为**依赖前序基础**。

| 阶段 | 建议周期 | 目录 | 做什么 | 验收标准 |
| --- | --- | --- | --- | --- |
| 1. 异步与响应式 | 进行中 | `00_rxjs` | 跑通 15 课；默画四剑客；手写一个带 Effect 的小 Store | 能解释冷/热流；搜索联想与拖拽课能合上书重写 |
| 2. 类型系统 | 约 2～4 周 | `01_typescript` | 收窄、泛型、工具类型；用 TS 重写 `09_store` | 能为 Store/Action 写出可辨识联合类型；type-challenges easy 不吃力 |
| 3. 可证明的质量 | 约 2～3 周 | `02_testing` | Vitest + 组件测试 + 一条 Playwright；RxJS 继续用弹珠测 | 给 Store/Effect 补测试；CI 里能跑绿 |
| 4. 可交付工程 | 约 2～3 周 | `03_frontend_engineering` | Vite 模板、环境变量、分包、Lint、基础 monorepo | 从零脚手架到 `build` 产物可预览；README 能让别人一键跑起来 |
| 5. 框架深度 | 约 1～2 月 | `04_framework_mastery` | **默认 React** 深耕官方文档 + 1 个完整作品（已定 Vue/Angular 则不换） | 能讲清渲染/更新时机；作品含路由、鉴权、列表性能；能说明何时用 RxJS、何时用组件内状态 |
| 6. 性能 · 网络 · 安全 | 穿插进行 | `05_`～`08_` | 结合作品做一次 Performance 分析、缓存方案、安全检查清单 | 能量化 LCP/INP；说清 Token 存放与 CSP；无低级 XSS |
| 7. 加分项 | 按需 | `07_node_bff`、`09_`～`11_` | BFF、设计系统、a11y、类型化 API | 有需要再生成目录，避免平行铺太多 |

## 三、RxJS 学习建议（当前主线）

1. 先吃透 **冷/热 Observable** 与 **取消订阅（teardown）**，这是后面所有坑的根。
2. `map` 系四剑客（`mergeMap` / `switchMap` / `concatMap` / `exhaustMap`）必须能默画对比表。
3. `09_store` 把 BehaviorSubject / Redux-like scan / 选择器 / Effects 串成可落地的状态管理骨架，可直接迁移到 Angular / Vue / React 项目。
4. 每课先跑 `runTests()`，再改参数看断言是否仍过，最后合上脚本自己重写一遍。

## 四、用 Cursor 全自动生成（rules + skill 已就绪）

本仓库已配置：

| 类型 | 路径 | 作用 |
| --- | --- | --- |
| Rule（自动生效） | [.cursor/rules/kts-learning-standards.mdc](./.cursor/rules/kts-learning-standards.mdc) | 编号、脚本结构、React 默认、verify |
| Skill（提到时启用） | [.cursor/skills/ts-study-generator/SKILL.md](./.cursor/skills/ts-study-generator/SKILL.md) | 按阶段生成课、读模板/路线图、分批提交 |

**用法：** 用 Cursor 打开 **`kts-project` 根目录**（不要只开子文件夹），在对话里说：

```text
按 ts-study-generator / kts 学习规范初始化 01_typescript
```

```text
按 kts 学习规范初始化 02_testing，先做 Vitest + RxJS 弹珠衔接
```

```text
全自动把阶段路线里还没生成的目录都做完，分批次提交并 push
```

约定：`00_` 递增、中文注释、`runTests()` + `bootstrap()`、离线可跑；每完成一个 `NN_xxx` 先 `npm run verify` 再单独 commit。

### 推荐粘贴的「全自动」Prompt（复制整段）

用 Cursor 打开本仓库根目录后，把下面整段发给 Agent：

```text
请严格按 ts-study-generator skill 与 .cursor/rules/kts-learning-standards.mdc 执行。

我的起点：只会 JavaScript 与 ES6 基础（var/let/const、箭头函数、解构、Promise 入门、模块 import/export），还不是精通前端。
主框架已选定：只做 React，不要生成 Vue/Angular。

目标：按 README「阶段路线」顺序，把尚未生成的目录全部自动生成完，使我按顺序学完后能达到可就业的前端水平（TypeScript 扎实、会测、会工程化、React 能独立做中型 SPA、懂性能/网络/安全基础）。

生成顺序（跳过已存在且已完成的）：
00_rxjs（已有则只审计缺课，不重复）→
01_typescript →
02_testing →
03_frontend_engineering →
04_framework_mastery（React，从 JSX/组件基础讲起）→
05_web_performance →
06_browser_network →
07_node_bff →
08_web_security →
09_css_design_system →
10_a11y →
11_typed_api

硬性要求：
1. 一次只做一个 NN_xxx；写完更新该阶段 README 与根 README「已生成」表。
2. 每课：中文注释、直观版+进阶版、runTests()+bootstrap()、tsx 可跑、离线可测。
3. 每阶段 npm run verify（或 tsx scripts/verify_modules.ts <目录>）全绿后，单独 git commit；全部完成后 git push。
4. 内容必须由浅入深，衔接 ES6→TS→RxJS Store→React，禁止默认我已会 Hooks/Webpack/Vite。
5. 不要一次塞进无关重构；不要 force push。

现在从下一个未完成的阶段开始全自动执行，直到全部完成。
```
