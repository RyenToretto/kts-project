# `01_typescript` | TypeScript 类型系统

- **目标**: 从 ES6 基础补齐 TypeScript，达到能给 Store/Action 写可辨识联合、读懂工具类型与简单条件类型的就业向水平。
- **前置**: JS + ES6（let/const、箭头函数、解构、Promise 入门、import/export）；建议先跑通 `00_rxjs` 建立异步直觉。
- **环境**: 仓库根目录 `typescript` + `tsx`，`strict` 模式；离线可跑全部 `runTests()`。
- **IDE**: WebStorm 打开仓库根目录，单课运行：右键脚本 → Run，或终端 `npx tsx <路径>`。

## 章节进度

| 编号 | 目录/文件 | 核心点 | 状态 |
| --- | --- | --- | --- |
| `00_` | [00_basics/00_types_and_annotations.ts](./00_basics/00_types_and_annotations.ts) | 基础类型、注解与推断、数组/元组、nullish | ✅ |
| `00_` | [00_basics/01_functions_and_params.ts](./00_basics/01_functions_and_params.ts) | 函数类型、可选/默认/剩余参数、类型别名 | ✅ |
| `01_` | [01_objects/00_interface_vs_type.ts](./01_objects/00_interface_vs_type.ts) | interface / type、交叉、Record | ✅ |
| `02_` | [02_unions/00_union_and_narrowing.ts](./02_unions/00_union_and_narrowing.ts) | 联合、typeof/in/类型守卫 | ✅ |
| `02_` | [02_unions/01_discriminated_unions.ts](./02_unions/01_discriminated_unions.ts) | 可辨识联合、never 穷尽 | ✅ |
| `03_` | [03_generics/00_generic_functions.ts](./03_generics/00_generic_functions.ts) | 泛型函数、多类型参数 | ✅ |
| `03_` | [03_generics/01_generic_constraints.ts](./03_generics/01_generic_constraints.ts) | extends 约束、keyof、安全取值 | ✅ |
| `04_` | [04_utility/00_builtin_utility_types.ts](./04_utility/00_builtin_utility_types.ts) | Partial/Pick/Omit/Record/Required | ✅ |
| `05_` | [05_advanced/00_conditional_and_infer.ts](./05_advanced/00_conditional_and_infer.ts) | 条件类型、infer 解包 | ✅ |
| `05_` | [05_advanced/01_mapped_types.ts](./05_advanced/01_mapped_types.ts) | 映射类型、Flags 生成 | ✅ |
| `06_` | [06_modules/00_modules_and_declare.ts](./06_modules/00_modules_and_declare.ts) | 模块边界、手写声明思想 | ✅ |
| `07_` | [07_practice/00_typed_store_actions.ts](./07_practice/00_typed_store_actions.ts) | 用 TS 强化 Store Action（衔接 00_rxjs） | ✅ |

**本目录总课数：12（已完成 12，待生成 0）**

## 验证

```bash
npx tsx scripts/verify_modules.ts 01_typescript
```

## 学习建议

1. 按编号顺序学；卡在泛型时回到「联合 + 收窄」再进。
2. `07_practice` 学完后，尝试把 `00_rxjs/09_store` 的 Action 改成可辨识联合。
3. 额外练习：type-challenges 的 easy 题（Pick / Readonly / Tuple to Object 等）。
