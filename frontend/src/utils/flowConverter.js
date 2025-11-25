// 流程格式转换工具

/**
 * 将后端流程格式转换为 React Flow 格式
 */
export function backendToReactFlow(backendFlow, definitions = []) {
  if (!backendFlow || !backendFlow.nodes) {
    return { nodes: [], edges: [] };
  }

  const defMap = new Map(definitions.map((def) => [def.type, def]));

  const nodes = backendFlow.nodes.map(node => {
    let rendererType = 'customNode';
    if (node.type === 'thermometer') rendererType = 'thermometer';
    else if (node.type === 'electric-bulb') rendererType = 'electricBulb';
    else if (node.type === 'telecommunication') rendererType = 'telecommunication';
    else if (node.type === 'fan') rendererType = 'fan';
    return {
      id: node.id,
      type: rendererType,
      position: node.position || { x: 0, y: 0 },
      data: {
        nodeType: node.type,
        label: node.config?.name || defMap.get(node.type)?.label || node.type,
        icon: defMap.get(node.type)?.icon || null,
        config: node.config || {},
        temperature: node.config?.temperature ?? null,
        remote: node.config?.remote ?? null,
        speed: node.config?.speed ?? null,
        state: node.config?.state ?? node.config?.initialState ?? null
      }
    };
  });

  const edges = [];
  backendFlow.nodes.forEach(node => {
    if (node.wires && Array.isArray(node.wires)) {
      node.wires.flat().forEach((targetId, index) => {
        edges.push({
          id: `${node.id}-${targetId}-${index}`,
          source: node.id,
          target: targetId,
          type: 'default'
        });
      });
    }
  });

  return { nodes, edges };
}

/**
 * 将 React Flow 格式转换为后端流程格式
 */
export function reactFlowToBackend(nodes, edges, flowId = 'flow-1', flowLabel = 'Main Flow') {
  // 验证节点数据
  const nodeIds = new Set();
  const duplicateIds = [];
  
  // 检查节点ID重复
  nodes.forEach(node => {
    if (node.id) {
      if (nodeIds.has(node.id)) {
        duplicateIds.push(node.id);
      } else {
        nodeIds.add(node.id);
      }
    }
  });
  
  if (duplicateIds.length > 0) {
    throw new Error(`发现重复的节点ID: ${duplicateIds.join(', ')}。请删除重复节点后重新添加`);
  }
  
  const backendNodes = nodes.map(node => {
    // 验证必要字段
    if (!node.id) {
      throw new Error(`节点缺少 ID: ${JSON.stringify(node)}`);
    }
    if (!node.data || !node.data.nodeType) {
      throw new Error(`节点 ${node.id} 缺少 nodeType: ${JSON.stringify(node.data)}`);
    }
    
    // 找出该节点的所有输出连线
    const outgoingEdges = edges.filter(edge => edge.source === node.id);
    // 验证连线目标节点是否存在
    const targetIds = outgoingEdges.map(edge => {
      if (!nodeIds.has(edge.target)) {
        console.warn(`警告: 连线目标节点 ${edge.target} 不存在，将被忽略`);
        return null;
      }
      return edge.target;
    }).filter(id => id !== null);
    
    const wires = [targetIds];

    return {
      id: node.id,
      type: node.data.nodeType,
      config: node.data.config || {},
      position: node.position || { x: 0, y: 0 },
      wires: wires
    };
  });

  console.log(`[Converter] 转换完成: ${backendNodes.length} 个节点`);
  console.log(`[Converter] 节点ID列表:`, backendNodes.map(n => `${n.id}(${n.type})`).join(', '));

  return {
    id: flowId,
    label: flowLabel,
    nodes: backendNodes
  };
}

