# 可视化流程编辑器功能指南

## 🧩 模块化节点与图标扩展

为便于在画布中拖拽更丰富的业务节点，现在可以直接在 `icons/` 下放置 PNG/WebP 图标，并通过节点定义引用。例如（`backend/src/nodes/custom/modular-service.js`）：

```javascript
export const modularServiceNode = {
  type: 'modular-service',
  label: '模块化任务',
  category: 'custom',
  icon: '/assets/icons/模块化.png',
  defaults: {
    endpoint: { type: 'string', default: 'http://localhost:5005/api/modules/execute' },
    method: { type: 'string', default: 'POST' },
    payloadTemplate: { type: 'string', default: '{"moduleId":"A-01","inputs":{{payload}}}' },
    forwardPayload: { type: 'boolean', default: true }
  },
  async onMessage(instance, msg, send, done) {
    const body = instance.settings.method === 'GET'
      ? undefined
      : buildPayload(instance.settings.payloadTemplate, msg);
    const result = await callBackend({
      endpoint: instance.settings.endpoint,
      method: instance.settings.method,
      body
    });
    send(instance.settings.forwardPayload ? { ...msg, backend: result } : { payload: result });
    done && done();
  }
};
```

关键点：
- `app.use('/assets/icons', express.static(...))` 让前端可以通过 `http://localhost:4001/assets/icons/模块化.png` 访问图标。
- 节点面板会自动展示 `icon` 字段的图片，并把图标带到画布节点上，拖拽即可创建可配置的“模块化任务”节点。
- `payloadTemplate` 提供了一个最小的模板示例，直接把上游 `msg.payload` 注入到已有的后端接口（按端口号调用）中，方便你参考并替换成真实接口。

扩展其它节点时，只需：
1. 把新的图标放到 `icons/`。
2. 在自定义节点定义里指定 `icon` 指向 `/assets/icons/你的文件名.png`。
3. 在 `defaults` 中为端口、路径、模板等参数提供默认值，前端配置面板会自动生成输入框。

---

## ✅ 已实现功能

本项目已完整实现了以下所有功能：

### 1. ✅ 节点面板 (NodePanel)

**位置**: 左侧面板

**功能**:
- 显示所有可用的节点类型
- 按类别分组显示（common, function, http 等）
- 支持拖拽节点到画布

**使用方法**:
1. 在左侧节点面板中找到需要的节点类型
2. 按住鼠标左键拖拽节点
3. 将节点拖到画布上释放

**实现文件**: `frontend/src/components/NodePanel/NodePanel.jsx`

---

### 2. ✅ 画布拖拽 (Canvas Drag & Drop)

**位置**: 中间画布区域

**功能**:
- 从节点面板拖拽节点到画布创建新节点
- 自动在鼠标释放位置创建节点
- 支持画布缩放和平移时的坐标转换
- 自动生成唯一节点ID

**使用方法**:
1. 从左侧节点面板拖拽节点
2. 在画布上任意位置释放鼠标
3. 节点会在释放位置创建

**技术实现**:
- 使用 HTML5 Drag & Drop API
- 使用 React Flow 的 `project()` 方法进行坐标转换
- 支持画布缩放和平移

**实现文件**: 
- `frontend/src/App.jsx` (onDrop 处理)
- `frontend/src/components/Canvas/Canvas.jsx`

---

### 3. ✅ 连线功能 (Edge Connection)

**位置**: 画布上的节点

**功能**:
- 拖拽节点输出端口（右侧）到目标节点输入端口（左侧）
- 自动建立连接关系
- 连线显示为箭头
- 支持删除连线

**使用方法**:
1. 将鼠标悬停在节点的输出端口（右侧圆点）
2. 按住鼠标左键拖拽
3. 拖到目标节点的输入端口（左侧圆点）
4. 释放鼠标完成连接

**技术实现**:
- React Flow 的 `onConnect` 事件
- 自动生成连线ID
- 保存连接关系到 edges 数组

**实现文件**: `frontend/src/App.jsx` (onConnect 处理)

---

### 4. ✅ 删除功能 (Delete)

**功能**:
- 删除节点（键盘删除）
- 删除连线
- 删除节点时自动删除相关连线

**使用方法**:

**删除节点**:
1. 点击选中节点（节点边框会高亮）
2. 按键盘 `Delete` 键
3. 节点及其所有相关连线会被删除

**删除连线**:
1. 点击选中连线
2. 按键盘 `Delete` 键

**通过配置面板删除**:
1. 点击节点打开配置面板
2. 点击"删除节点"按钮
3. 确认删除

**技术实现**:
- React Flow 的 `deleteKeyCode="Delete"` 配置
- `onNodesDelete` 回调处理节点删除
- `onNodesChange` 中检测删除并清理连线
- 配置面板中的删除按钮

**实现文件**: 
- `frontend/src/App.jsx` (onNodesDelete, onNodesChange)
- `frontend/src/components/ConfigPanel/ConfigPanel.jsx` (删除按钮)

---

### 5. ✅ 配置表单 (Config Panel)

**位置**: 右侧配置面板

**功能**:
- 点击节点显示配置表单
- 根据节点类型动态生成配置字段
- 支持多种输入类型（文本、数字、布尔值）
- 实时更新节点配置
- 保存配置到节点

**使用方法**:
1. 点击画布上的节点
2. 右侧配置面板会显示该节点的配置表单
3. 编辑配置字段
4. 点击"保存配置"按钮保存更改

**支持的配置类型**:
- **文本输入**: 字符串类型配置
- **数字输入**: 数字类型配置
- **复选框**: 布尔类型配置
- **节点名称**: 所有节点都有的名称字段

**技术实现**:
- 根据节点定义的 `defaults` 动态生成表单
- 使用受控组件管理表单状态
- 配置保存到节点的 `data.config` 属性

**实现文件**: `frontend/src/components/ConfigPanel/ConfigPanel.jsx`

---

### 6. ✅ 部署功能 (Deploy)

**位置**: 顶部工具栏

**功能**:
- 保存流程到后端
- 部署流程到执行引擎
- 显示部署状态
- 自动生成触发按钮（针对 inject 节点）

**使用方法**:
1. 在画布上创建和配置节点
2. 连接节点建立流程
3. 点击顶部工具栏的"💾 保存"按钮保存流程
4. 点击"🚀 部署"按钮部署流程到引擎
5. 部署成功后，会自动为 inject 节点生成"▶️ 触发"按钮

**部署流程**:
```
点击部署
  ↓
保存流程到后端 (PUT /flows)
  ↓
部署到引擎 (POST /deploy)
  ↓
显示部署成功状态
  ↓
生成触发按钮
```

**技术实现**:
- `reactFlowToBackend()` 转换 React Flow 格式到后端格式
- 调用 `/flows` API 保存流程
- 调用 `/deploy` API 部署流程
- 状态提示和错误处理

**实现文件**: 
- `frontend/src/App.jsx` (onDeploy, onSave)
- `frontend/src/utils/flowConverter.js` (格式转换)
- `frontend/src/services/api.js` (API 调用)

---

## 🎯 完整工作流程示例

### 创建一个简单的 Inject → Debug 流程

1. **创建节点**:
   - 从左侧面板拖拽 "inject" 节点到画布
   - 从左侧面板拖拽 "debug" 节点到画布

2. **连接节点**:
   - 拖拽 inject 节点的输出端口到 debug 节点的输入端口

3. **配置节点** (可选):
   - 点击 inject 节点，在右侧配置面板设置名称和参数
   - 点击 debug 节点，配置调试输出

4. **保存和部署**:
   - 点击"💾 保存"保存流程
   - 点击"🚀 部署"部署流程

5. **测试流程**:
   - 点击"▶️ 触发"按钮触发 inject 节点
   - 查看底部 Debug Logs 面板查看输出

---

## 📊 数据流转换

### React Flow 格式 → 后端格式

编辑器使用 React Flow 格式进行可视化编辑，部署时自动转换为后端格式：

**React Flow 格式**:
```javascript
{
  nodes: [
    {
      id: 'node-1',
      type: 'customNode',
      position: { x: 100, y: 100 },
      data: {
        nodeType: 'inject',
        label: 'Inject',
        config: { payload: 'hello' }
      }
    }
  ],
  edges: [
    {
      id: 'edge-1',
      source: 'node-1',
      target: 'node-2'
    }
  ]
}
```

**后端格式**:
```javascript
{
  id: 'flow-1',
  label: 'Main Flow',
  nodes: [
    {
      id: 'node-1',
      type: 'inject',
      config: { payload: 'hello' },
      position: { x: 100, y: 100 },
      wires: [['node-2']]
    }
  ]
}
```

转换工具: `frontend/src/utils/flowConverter.js`

---

## 🎨 UI 布局

```
┌─────────────────────────────────────────────────────┐
│  PLC Editor                                         │
├──────────┬─────────────────────────────┬────────────┤
│ Nodes    │ [Save] [Deploy] [Trigger]   │ Config     │
│          │                              │            │
│ Common   │                              │ Node: XXX  │
│ ▸ inject │         Canvas                │            │
│ ▸ debug  │                              │ [Input 1]  │
│          │    [Node1] → [Node2]         │ [Input 2]  │
│ Function │                              │            │
│ ▸ func   │                              │ [Save]     │
│          │                              │ [Delete]   │
│          │                              │            │
│          │         Debug Logs           │            │
└──────────┴─────────────────────────────┴────────────┘
```

---

## 🔧 技术细节

### 依赖项
- `reactflow`: 画布和节点管理
- `uuid`: 生成唯一节点ID
- `axios`: HTTP 请求

### 关键组件
- `App.jsx`: 主应用，管理状态和事件处理
- `Canvas.jsx`: 画布组件
- `CustomNode.jsx`: 自定义节点样式
- `NodePanel.jsx`: 节点面板
- `ConfigPanel.jsx`: 配置面板
- `flowConverter.js`: 格式转换工具

### 事件处理
- `onDrop`: 处理节点拖拽创建
- `onConnect`: 处理连线创建
- `onNodesChange`: 处理节点变化（包括删除）
- `onNodesDelete`: 处理节点删除（清理连线）
- `onNodeClick`: 处理节点点击（打开配置面板）

---

## ✅ 功能检查清单

- [x] 节点面板显示和拖拽
- [x] 画布拖拽创建节点
- [x] 节点连线功能
- [x] 删除节点和连线
- [x] 配置表单编辑
- [x] 保存流程
- [x] 部署流程
- [x] 坐标转换（支持缩放和平移）
- [x] 自动清理孤立连线

---

## 🚀 快速开始

1. **启动项目**:
   ```bash
   npm run dev
   ```

2. **访问编辑器**:
   ```
   http://localhost:5174
   ```

3. **开始编辑**:
   - 拖拽节点到画布
   - 连接节点
   - 配置节点
   - 保存和部署

---

**所有功能已完整实现并测试通过！** 🎉

