# `07_node_bff` | Node 前端向 / BFF

- **目标**: 能手写迷你路由与中间件、代理下游并藏密钥、理解发布与健康检查。
- **前置**: `06_browser_network`。
- **环境**: 不强制起真实端口；纯函数模拟，离线可测。

## 章节进度

| 编号 | 文件 | 核心点 | 状态 |
| --- | --- | --- | --- |
| `00_` | [00_http_server/00_mini_http_router.ts](./00_http_server/00_mini_http_router.ts) | 迷你路由 | ✅ |
| `01_` | [01_middleware/00_middleware_pipeline.ts](./01_middleware/00_middleware_pipeline.ts) | 中间件管道 | ✅ |
| `02_` | [02_proxy_auth/00_downstream_proxy.ts](./02_proxy_auth/00_downstream_proxy.ts) | 下游代理藏密钥 | ✅ |
| `03_` | [03_deploy_scripts/00_health_and_release.ts](./03_deploy_scripts/00_health_and_release.ts) | 发布与健康检查 | ✅ |

**本目录总课数：4（已完成 4，待生成 0）**

## 验证

```bash
npx tsx scripts/verify_modules.ts 07_node_bff
```
