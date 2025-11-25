//日志路由，用于获取和清空调试缓冲区


import { Router } from 'express';
import { debugNode } from '../nodes/builtin/debug.js';

export const logsRouter = Router();

// GET /logs -> 返回并清空调试缓冲
logsRouter.get('/', (req, res) => {
  try {
    const items = debugNode.pull();
    res.json({ items });
  } catch (e) {
    res.status(500).json({ error: e && e.message ? e.message : String(e) });
  }
});


