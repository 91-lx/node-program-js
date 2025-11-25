import { Router } from 'express';
import { readFlows, writeFlows } from '../storage/flowStore.js';
import { engine } from '../engine/flowEngine.js';
export const deployRouter = Router();

deployRouter.post('/', async (req, res) => {
  try {
    // 如果请求体中有流程数据，优先使用（避免文件读取的时序问题）
    // 否则从文件读取
    let flow;
    if (req.body && req.body.nodes) {
      // 使用请求体中的流程数据
      flow = req.body;
      // 同时保存到文件（确保数据持久化）
      await writeFlows(flow);
      console.log('使用请求体中的流程数据部署，并已保存到文件');
    } else {
      // 从文件读取
      flow = await readFlows();
      console.log('从文件读取流程数据部署');
    }
    
    if (!flow || !flow.nodes) {
      return res.status(400).json({ error: 'No flow data to deploy' });
    }
    
    // 验证节点
    const errors = [];
    for (const node of flow.nodes) {
      if (!node.id) {
        errors.push(`节点缺少 ID: ${JSON.stringify(node)}`);
      }
      if (!node.type) {
        errors.push(`节点 ${node.id} 缺少 type`);
      }
      if (!Array.isArray(node.wires)) {
        errors.push(`节点 ${node.id} 的 wires 必须是数组`);
      }
    }
    
    if (errors.length > 0) {
      return res.status(400).json({ 
        error: 'Flow validation failed', 
        errors: errors 
      });
    }
    
    engine.load(flow);
    res.json({ ok: true, nodes: flow.nodes.length });
  } catch (error) {
    console.error('部署失败:', error);
    res.status(500).json({ error: error.message, stack: error.stack });
  }
});


