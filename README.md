

﻿# Node Program JS（一体化 PLC 流程编辑器）

一个包含后端运行时与前端可视化画布的单体仓库，帮助快速搭建和调试 PLC/IoT 流程。后端基于 Express 构建轻量引擎，前端使用 React + Vite 绘制节点、连线与调试面板。

## 功能亮点
- 可插拔节点系统（内置 inject、http-in、function、debug 等）
- flows.json 持久化，支持 REST API 读写与部署
- 画布式编辑体验：节点面板、配置侧栏、日志轮询
- 统一 `npm run dev` 一键启动前后端

## 技术栈
| 层级    | 技术 | 说明 |
|---------|------|------|
| 前端    | React 18、Vite、Axios | 绘制节点、配置面板、调用后端 API |
| 后端    | Node.js 18+/Express | 提供 flow CRUD、部署、触发与日志接口 |
| 共享    | 原生 JS/JSON         | 类型说明与未来的共用逻辑 |

## 快速开始
1. 安装依赖（根目录运行）  
   ```bash
   npm run install:all   # 等价于分别进入 backend / frontend 执行 npm install
   ```
2. 启动开发模式  
   ```bash
   npm run dev           # 并行启动 backend:4000 与 frontend:5173
   ```
3. 打开 `http://localhost:5173`，在画布中拖拽节点，点击部署并查看右侧调试日志。  
   你也可以直接编辑 `backend/data/flows.json` 或调用 `/flows` API 写入自定义流程。

## 常用脚本
| 命令 | 作用 |
|------|------|
| `npm run install:all` | 根目录脚本，顺序安装 backend、frontend 依赖 |
| `npm run dev`         | 并行跑 `backend:nodemon` 与 `frontend:vite` |
| `npm run backend`     | 仅启动后端（Express + 自研 Flow Engine） |
| `npm run frontend`    | 仅启动前端调试界面 |
| `npm run lint`        | 运行（若未来接入）ESLint/其他质量检查 |

> 以上脚本定义于根目录 `package.json`，若被调整请同步更新此文档。

## 目录结构
```
node-program-js/
├── backend/                  # API、flow 引擎、节点实现
│   ├── src/app.js            # Express 入口，聚合各路由
│   ├── src/routes/*.js       # flows、deploy、logs 等 REST 接口
│   ├── src/engine/           # flowEngine，负责装载/运行节点
│   ├── src/nodes/            # builtin + custom 节点定义
│   └── data/flows.json       # 默认 flow 存储
├── frontend/                 # React + Vite 画布
│   ├── src/components/       # Canvas、NodePanel、ConfigPanel 等
│   ├── src/services/api.js   # 调用后端 REST
│   └── vite.config.js
├── shared/                   # 预留共享逻辑（目前为说明/类型定义）
└── README.md                 # 本说明
```

## API 概览（部分）
- `GET /health` 健康检查
- `GET /flows` / `POST /flows` 查询或覆盖流程
- `POST /deploy` 将当前 flow 载入引擎
- `POST /trigger/:nodeId` 手动触发某个 inject/自定义节点
- `GET /logs` 以轮询方式获取 debug 输出

## 开发提示
- 推荐 Node.js 18+（含 npm 9+）。Windows 环境建议开启 `core.autocrlf=true` 避免换行混乱。
- `backend/data/flows.json` 属于运行时数据，可根据环境使用 `.env` 改写存储路径。
- 调试时可以在前端 `src/utils/flowConverter.js` 中加转换逻辑，将画布数据映射到后端期望的结构。

## 部署建议
1. 生产环境将 backend 与 frontend 分别打包：  
   - 后端：`cd backend && npm ci && npm run build`（如无构建可直接部署源代码）  
   - 前端：`cd frontend && npm ci && npm run build`，产物在 `frontend/dist`。
2. 可将静态文件挂到任意 Web Server，后端部署在 Node Runtime (PM2、Docker 等)。  
3. 记得在部署前将 `.env`、日志、`data/flows.json` 等非代码文件加入 `.gitignore`。

## 贡献
欢迎通过 Issue/PR 讨论：  
- 新节点类型（如 MQTT、Modbus、AI 推理）  
- 画布交互/主题改进  
- Flow 引擎的持久化、分布式、鉴权能力

---
如需进一步背景或使用指导，请阅读代码内注释；本 README 将随功能演进持续更新。
