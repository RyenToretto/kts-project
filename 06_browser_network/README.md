# `06_browser_network` | 浏览器网络与存储

- **目标**: 掌握 Fetch/超时取消、缓存与 CORS、鉴权存储选择、离线同步冲突基础。
- **前置**: `02_testing` Mock、`05_web_performance` 缓存头。
- **环境**: 假 fetch / 内存存储，离线可测。

## 章节进度

| 编号 | 文件 | 核心点 | 状态 |
| --- | --- | --- | --- |
| `00_` | [00_fetch/00_fetch_lifecycle.ts](./00_fetch/00_fetch_lifecycle.ts) | Fetch + 超时取消 | ✅ |
| `01_` | [01_cache_cors/00_http_cache_and_cors.ts](./01_cache_cors/00_http_cache_and_cors.ts) | 缓存命中与 CORS 预检 | ✅ |
| `02_` | [02_auth_storage/00_token_storage_choices.ts](./02_auth_storage/00_token_storage_choices.ts) | Token 存放策略 | ✅ |
| `03_` | [03_offline/00_sync_conflict.ts](./03_offline/00_sync_conflict.ts) | 离线同步冲突 | ✅ |

**本目录总课数：4（已完成 4，待生成 0）**

## 验证

```bash
npx tsx scripts/verify_modules.ts 06_browser_network
```
