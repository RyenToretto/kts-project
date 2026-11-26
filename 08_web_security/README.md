# `08_web_security` | 前端安全基础

- **目标**: 具备 XSS/CSRF/CSP/依赖供应链的实战意识，能做作品集项目的安全自检。
- **前置**: `04` React、`06` 网络与鉴权存储。
- **环境**: 纯逻辑演示，不利用真实漏洞打靶。

## 章节进度

| 编号 | 文件 | 核心点 | 状态 |
| --- | --- | --- | --- |
| `00_` | [00_xss/00_escape_and_sanitize.ts](./00_xss/00_escape_and_sanitize.ts) | XSS 转义 | ✅ |
| `01_` | [01_csrf_cookies/00_csrf_and_cookie_flags.ts](./01_csrf_cookies/00_csrf_and_cookie_flags.ts) | CSRF / Cookie 属性 | ✅ |
| `02_` | [02_csp/00_content_security_policy.ts](./02_csp/00_content_security_policy.ts) | CSP | ✅ |
| `03_` | [03_deps_audit/00_lockfile_and_audit.ts](./03_deps_audit/00_lockfile_and_audit.ts) | 锁文件与审计 | ✅ |

**本目录总课数：4（已完成 4，待生成 0）**

## 验证

```bash
npx tsx scripts/verify_modules.ts 08_web_security
```
