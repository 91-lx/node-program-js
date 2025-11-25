//初始化 Express 应用并配置必要的中间件（如 JSON 解析）。
//将不同业务的路由模块挂载到对应的路径，实现接口的分发。
//启动服务器并监听端口，使后端服务可被访问

import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { healthRouter } from './routes/health.js';
import { flowsRouter } from './routes/flows.js';
import { deployRouter } from './routes/deploy.js';
import { nodesRouter } from './routes/nodes.js';
import { logsRouter } from './routes/logs.js';
import { triggerRouter } from './routes/trigger.js';


const app = express();
app.use(cors()); // 启用 CORS，允许前端跨域访问
app.use(express.json({ limit: '2mb' }));

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const iconsDir = path.resolve(__dirname, '../../icons');

// 将 icons 目录暴露成静态资源，前端可以直接引用
app.use('/assets/icons', express.static(iconsDir));

app.use('/health', healthRouter);
app.use('/flows', flowsRouter);
app.use('/deploy', deployRouter);
app.use('/nodes', nodesRouter);
app.use('/logs', logsRouter);
app.use('/trigger', triggerRouter);

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Backend listening on ${port}`));


