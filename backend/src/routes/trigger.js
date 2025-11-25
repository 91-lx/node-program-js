// 触发路由，用于手动触发 inject 节点

import { Router } from 'express';
import { engine } from '../engine/flowEngine.js';

export const triggerRouter = Router();

// POST /trigger/:nodeId -> 手动触发指定节点
triggerRouter.post('/:nodeId', async (req, res) => {
  try {
    const { nodeId } = req.params;
    
    // 调试信息：列出所有已加载的节点
    const allNodeIds = Array.from(engine.nodeInstances.keys());
    console.log(`[Trigger] 请求触发节点: ${nodeId}`);
    console.log(`[Trigger] 当前已加载的节点ID:`, allNodeIds);
    
    const entry = engine.nodeInstances.get(nodeId);
    
    if (!entry) {
      console.error(`[Trigger] 节点 ${nodeId} 未找到`);
      console.error(`[Trigger] 可用节点: ${allNodeIds.join(', ')}`);
      return res.status(404).json({ 
        error: `Node ${nodeId} not found`,
        availableNodes: allNodeIds,
        totalNodes: allNodeIds.length
      });
    }

    const { def, instance } = entry;
    
    // 检查节点类型
    if (!def) {
      console.error(`[Trigger] 节点 ${nodeId} 没有定义`);
      return res.status(400).json({ error: `Node ${nodeId} has no definition` });
    }
    
    // 检查节点是否有 click 方法（inject 节点专用）
    if (instance && typeof instance.click === 'function') {
      const send = (msg) => {
        const downstream = engine.adj.get(nodeId) || [];
        console.log(`[Trigger] 节点 ${nodeId} 触发，下游节点:`, downstream);
        downstream.forEach(d => engine.send(d, msg));
      };
      instance.click(send);
      console.log(`[Trigger] 节点 ${nodeId} 触发成功`);
      res.json({ ok: true, triggered: nodeId });
    } else {
      console.error(`[Trigger] 节点 ${nodeId} 无法触发 (类型: ${def.type || 'unknown'})`);
      return res.status(400).json({ 
        error: `Node ${nodeId} cannot be triggered (not an inject node)`,
        nodeType: def.type
      });
    }
  } catch (e) {
    console.error(`[Trigger] 触发节点 ${req.params.nodeId} 时发生错误:`, e);
    res.status(500).json({ error: e.message, stack: e.stack });
  }
});

