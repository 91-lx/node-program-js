# 快速测试指南

## 🚀 方法一：使用可视化编辑器（推荐）

### 1. 启动服务

```bash
cd node-program-js
npm run dev
```

等待看到：
- `Backend listening on 4001`
- `Local: http://localhost:5174/`

### 2. 打开编辑器

在浏览器访问：**http://localhost:5174**

### 3. 创建流程（3步）

1. **拖拽节点**：从左侧面板拖拽 `inject` 和 `debug` 节点到画布
2. **连接节点**：从 inject 的输出端口拖到 debug 的输入端口
3. **部署**：点击顶部 "🚀 部署" 按钮

### 4. 测试

点击 "▶️ 触发" 按钮，在底部 Debug Logs 面板查看输出。

---

## 🧪 方法二：使用测试脚本（自动化）

### 1. 启动服务

```bash
cd node-program-js
npm run dev
```

### 2. 运行测试脚本

在**新的终端窗口**执行：

```bash
cd node-program-js
npm run test:deploy
```

脚本会自动：
- ✅ 检查后端健康状态
- ✅ 获取节点列表
- ✅ 创建测试流程
- ✅ 部署流程
- ✅ 触发节点
- ✅ 获取执行日志

---

## 📋 方法三：使用 curl 命令（手动）

### 1. 启动服务

```bash
npm run dev
```

### 2. 创建流程

```bash
curl -X PUT http://localhost:4001/flows \
  -H "Content-Type: application/json" \
  -d "{\"id\":\"test-flow\",\"label\":\"Test\",\"nodes\":[{\"id\":\"inject-1\",\"type\":\"inject\",\"config\":{},\"position\":{\"x\":100,\"y\":100},\"wires\":[[\"debug-1\"]]},{\"id\":\"debug-1\",\"type\":\"debug\",\"config\":{},\"position\":{\"x\":300,\"y\":100},\"wires\":[]}]}"
```

### 3. 部署流程

```bash
curl -X POST http://localhost:4001/deploy
```

### 4. 触发节点

```bash
curl -X POST http://localhost:4001/trigger/inject-1
```

### 5. 查看日志

```bash
curl http://localhost:4001/logs
```

---

## ✅ 成功标志

- 可视化编辑器：能看到节点和连线，能触发并看到日志
- 测试脚本：所有步骤显示 ✅ 成功
- curl 命令：返回 JSON 数据，无错误

---

## 📚 详细文档

- **完整测试指南**: `DEPLOY_TEST_EXAMPLE.md`
- **功能使用指南**: `FEATURE_GUIDE.md`
- **故障排查**: `TROUBLESHOOTING.md`

---

**推荐使用方法一（可视化编辑器），最简单直观！** 🎨














