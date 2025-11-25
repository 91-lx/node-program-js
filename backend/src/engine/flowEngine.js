//流程引擎，负责加载、执行和管理流程的运行时状态



export class FlowEngine {
  constructor() {
    this.nodeInstances = new Map(); // nodeId -> { def, instance }
    this.adj = new Map(); // nodeId -> downstreamIds[]
    this.registry = null;
  }

  setRegistry(registry) {
    this.registry = registry;
  }

  load(flow) {
    console.log(`[Engine] 开始加载流程，节点数量: ${flow.nodes?.length || 0}`);
    this.nodeInstances.clear();
    this.adj.clear();
    
    const loadedNodes = [];
    const skippedNodes = [];
    
    for (const n of flow.nodes || []) {
      // 检查节点ID是否重复
      if (this.nodeInstances.has(n.id)) {
        console.warn(`[Engine] 警告: 节点ID重复 ${n.id}，将覆盖之前的节点`);
      }
      
      const def = this.registry.get(n.type);
      if (!def) {
        // 未注册节点，跳过但保留结构
        console.warn(`[Engine] 节点类型 ${n.type} 未注册，跳过节点 ${n.id}`);
        this.adj.set(n.id, (n.wires && n.wires.flat()) || []);
        skippedNodes.push({ id: n.id, type: n.type });
        continue;
      }
      
      try {
        const instance = def.init ? def.init(n.config, { id: n.id, type: n.type }) : {};
        this.nodeInstances.set(n.id, { def, instance });
        this.adj.set(n.id, (n.wires && n.wires.flat()) || []);
        loadedNodes.push({ id: n.id, type: n.type });
        
        // 启动型节点
        if (instance && typeof instance.start === 'function') {
          const send = (msg) => {
            const downstream = this.adj.get(n.id) || [];
            downstream.forEach(d => this.send(d, msg));
          };
          instance.start(send);
        }
      } catch (error) {
        console.error(`[Engine] 初始化节点 ${n.id} (${n.type}) 失败:`, error);
        skippedNodes.push({ id: n.id, type: n.type, error: error.message });
      }
    }
    
    console.log(`[Engine] 流程加载完成:`);
    console.log(`  - 成功加载: ${loadedNodes.length} 个节点`);
    console.log(`  - 跳过: ${skippedNodes.length} 个节点`);
    if (loadedNodes.length > 0) {
      console.log(`  - 已加载节点ID:`, loadedNodes.map(n => `${n.id}(${n.type})`).join(', '));
    }
  }

  async send(nodeId, msg) {
    const entry = this.nodeInstances.get(nodeId);
    if (!entry) return;
    const { def, instance } = entry;
    const send = (outMsg = msg) => {
      const downstream = this.adj.get(nodeId) || [];
      downstream.forEach(d => this.send(d, outMsg));
    };
    const done = (err) => { if (err) console.error(err); };
    if (def.onMessage) await def.onMessage(instance, msg, send, done);
    else send(msg);
  }
}

export const engine = new FlowEngine();


