# `11_typed_api` | 类型化 API

- **目标**: 会写类型化 REST 客户端、运行时校验边界、实体规范化，并理解 tRPC 端到端类型思想。
- **前置**: `01_typescript`、`06_browser_network`、`07_node_bff`。
- **环境**: 无强制 GraphQL/tRPC 依赖；迷你实现，离线可测。

## 章节进度

| 编号 | 文件 | 核心点 | 状态 |
| --- | --- | --- | --- |
| `00_` | [00_rest_client/00_typed_rest_client.ts](./00_rest_client/00_typed_rest_client.ts) | 类型化 REST client | ✅ |
| `01_` | [01_zod_boundary/00_runtime_validation.ts](./01_zod_boundary/00_runtime_validation.ts) | 运行时校验（Zod 思想） | ✅ |
| `02_` | [02_cache_normalize/00_normalize_entities.ts](./02_cache_normalize/00_normalize_entities.ts) | 实体规范化 | ✅ |
| `03_` | [03_trpc_style/00_procedure_router.ts](./03_trpc_style/00_procedure_router.ts) | tRPC 风格过程路由 | ✅ |

**本目录总课数：4（已完成 4，待生成 0）**

## 验证

```bash
npx tsx scripts/verify_modules.ts 11_typed_api
```
