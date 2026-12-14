<div align="center">

# AirSOTA AI-Native Website Starter

**围绕「原子内容库 × Headless 交互工具 × 结构化域记忆」三位一体架构打造的开源双语建站模版——为独立站长与 AI Coding Agent 而生。**

[![CI](https://github.com/airsota/ai-native-website-starter/actions/workflows/ci.yml/badge.svg)](https://github.com/airsota/ai-native-website-starter/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-amber.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Async-009688?logo=fastapi)](https://fastapi.tiangolo.com/)

[English](README.md) · **中文说明**

</div>

---

## 核心特性

1. **Content × Headless Tool × Domain Memory 三位一体**：
   - **双语原子库（L0–L2）**：一份 JSON 同时编译为 SSR SEO 详情页、零幻觉对话 Widget 与 `<300KB` 按需加载搜索索引。
   - **Headless 确定性工具（L3）**：计算公式写在后端 `schema.py` + `engine.py` + `spec.py`，自动导出为 LLM Tool Calling 定义，网页表单与对话工作台共享同一引擎。
   - **结构化域记忆**：按 `site.config.json` 配置记忆域，记录来源证据链（`source_type`/`source_ref`）、空域引导信号与一键回写。
2. **页内自文档化指南（`/guide` + 10 处内置 Tutorial & 一键 AI Prompt）**：
   - 首页、原子页、工具页、工作台以及 **Admin 全部 6 个 Tab** 顶部均自带配置步骤、源码路径与一键复制 AI Prompt（上线前把 `site.config.json` 中 `starter_guide_enabled` 改为 `false` 即可全局隐藏）。
3. **完整 6-Tab Admin Portal + 合规页面**：
   - 内置增长与 GSC/GA4/AdSense 快照、用户治理与 360° 脱敏轨迹、原子内容审阅与孤岛扫描、AI 漏斗与记忆覆盖率、IndexNow 推送与 AdSense 门控、Feature Flags 与审计日志。
   - 自带双语 `/privacy`、`/terms` 与 `/llms.txt`。
4. **13 项自动化质量、双语 SEO 与字体底线门禁**：
   - 强制 500 行文件上限、禁止 `>50KB` JSON 打入前端包、中文摘要本地化校验、货币 `\$` 转义防 KaTeX 冲突、全站（含 Admin）**`>= 13px` 字号底线**。

## 3 分钟无门槛本地启动

```bash
# 1. 编译内容与检索索引
python3 scripts/compile_taxonomy.py --strict

# 2. 启动后端（开启本地环回 Dev Admin 预览登录）
cd backend
APP_ENV=dev ENABLE_DEV_ADMIN_LOGIN=true python3 -m uvicorn app.main:app --host 127.0.0.1 --port 8099

# 3. 启动前端
cd web && npm install && npm run build && BACKEND_ORIGIN=http://127.0.0.1:8099 npm run start -- -H 127.0.0.1 -p 3099
```

## 许可证

MIT © 2026 AirSOTA
