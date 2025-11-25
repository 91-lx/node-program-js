

前后端（纯 JavaScript）

## 一键启动
1. 在仓库根目录安装依赖（前后端各自装依赖）：
   - `cd backend && npm i`
   - `cd ../frontend && npm i`
   - 回到根：`cd ..`
2. 开发模式（同时启动前后端）：
   - 在根目录执行：`npm run dev`
   - 后端默认端口：`http://localhost:4000`
   - 前端默认端口：`http://localhost:5173`
3. 验证日志轮询与画布：
   - 调用 /flows 写入一个简单 Flow（或直接编辑 data/flows.json）：
   - 例：inject -> function(uppercase) -> debug，部署后点击 inject（前端后续将提供按钮）
   - 前端页面左侧可见节点清单，中间画布显示节点与连线，右侧“Debug Logs”会每 2s 拉取一次调试输出

## 目录结构
```
lowcode-flow-mono-js/
  backend/          # Express API + 简化运行时引擎
  frontend/         # Vite + React（JS）编辑器骨架
  shared/           # 共享文档/说明（JS 版用 md）
```

## 里程碑建议
- M1: /health、/flows、/deploy API + flows.json 本地读写
- M2: 引擎装载 Flow、inject/debug/function/http-in/response 基础节点
- M3: 前端画布、节点面板、配置侧栏、部署按钮、调试面板
- M4+: 插件机制、鉴权、项目化、更多节点、可观测

## 注意
- Node 版本建议 18/20 LTS。

## 打包与命名建议
- 压缩为：`node-progrram-js-starter-v1.0.zip`
- 建议在压缩包内保留空的 `data/` 目录（后端运行时会自动创建）


