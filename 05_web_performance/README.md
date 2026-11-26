# `05_web_performance` | Web 性能

- **目标**: 会读 LCP/INP/CLS，理解长任务切片、关键路径资源优先级、缓存与性能预算。
- **前置**: `03_frontend_engineering`、`04_framework_mastery`（含窗口化课）。
- **环境**: 纯逻辑离线演练；请在 Chrome Performance / Lighthouse 对照实战。

## 章节进度

| 编号 | 文件 | 核心点 | 状态 |
| --- | --- | --- | --- |
| `00_` | [00_vitals/00_web_vitals_scores.ts](./00_vitals/00_web_vitals_scores.ts) | Web Vitals 评级 | ✅ |
| `01_` | [01_long_tasks/00_chunk_long_tasks.ts](./01_long_tasks/00_chunk_long_tasks.ts) | 长任务切片 | ✅ |
| `02_` | [02_critical_path/00_resource_priority.ts](./02_critical_path/00_resource_priority.ts) | 资源优先级 | ✅ |
| `03_` | [03_caching/00_cache_headers_budget.ts](./03_caching/00_cache_headers_budget.ts) | 缓存头与预算 | ✅ |

**本目录总课数：4（已完成 4，待生成 0）**

## 验证

```bash
npx tsx scripts/verify_modules.ts 05_web_performance
```
