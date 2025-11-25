//流程路由，用于获取和保存流程定义


import { Router } from 'express';
import { readFlows, writeFlows } from '../storage/flowStore.js';
export const flowsRouter = Router();

flowsRouter.get('/', async (req, res) => {
  const data = await readFlows();
  res.json(data);
});

flowsRouter.put('/', async (req, res) => {
  try {
    // 验证请求体
    if (!req.body || !req.body.nodes) {
      return res.status(400).json({ error: 'Invalid flow format: missing nodes array' });
    }
    
    // 验证节点格式
    for (const node of req.body.nodes) {
      if (!node.id || !node.type) {
        return res.status(400).json({ 
          error: `Invalid node format: missing id or type`, 
          node: node 
        });
      }
      if (!Array.isArray(node.wires)) {
        return res.status(400).json({ 
          error: `Invalid node format: wires must be an array`, 
          nodeId: node.id 
        });
      }
    }
    
    await writeFlows(req.body);
    res.status(204).end();
  } catch (error) {
    console.error('保存流程失败:', error);
    res.status(500).json({ error: error.message });
  }
});


