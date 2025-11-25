import React, { useEffect, useRef, useState, useCallback } from 'react';
import { getNodes, getFlows, putFlows, deploy, getLogs, triggerNode } from './services/api.js';
import { addEdge, applyNodeChanges, applyEdgeChanges } from 'reactflow';
import { v4 as uuidv4 } from 'uuid';
import Canvas from './components/Canvas/Canvas.jsx';
import NodePanel from './components/NodePanel/NodePanel.jsx';
import ConfigPanel from './components/ConfigPanel/ConfigPanel.jsx';
import { backendToReactFlow, reactFlowToBackend } from './utils/flowConverter.js';

export default function App() {
  const [nodeDefinitions, setNodeDefinitions] = useState([]);
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [status, setStatus] = useState('');
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showNodePanel, setShowNodePanel] = useState(true);
  const [showConfigPanel, setShowConfigPanel] = useState(true);
  const [showLogs, setShowLogs] = useState(true);
  const [leftWidth, setLeftWidth] = useState(220);
  const [rightWidth, setRightWidth] = useState(320);
  const [logHeight, setLogHeight] = useState(200);
  
  const reactFlowWrapper = useRef(null);
  const reactFlowInstance = useRef(null);

  const startResize = useCallback((type, event) => {
    event.preventDefault();
    const startX = event.clientX;
      const startY = event.clientY;
      const initialLeft = leftWidth;
    const initialRight = rightWidth;
    const initialLog = logHeight;

      const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

    const onMouseMove = (e) => {
      if (type === 'left') {
        const delta = e.clientX - startX;
        setLeftWidth(clamp(initialLeft + delta, 200, 320));
      } else if (type === 'right') {
        const delta = startX - e.clientX;
        setRightWidth(clamp(initialRight + delta, 220, 420));
      } else if (type === 'log') {
        const delta = e.clientY - startY;
        setLogHeight(clamp(initialLog - delta, 120, 400));
      }
    };

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  }, [leftWidth, rightWidth, logHeight]);

  // 加载节点定义和流程
  useEffect(() => {
    (async () => {
      try {
        console.log('🔄 正在加载节点列表...');
        const nodesList = await getNodes();
        console.log('✅ 节点列表加载成功:', nodesList);
        setNodeDefinitions(nodesList);
        
        console.log('🔄 正在加载流程...');
        const flowData = await getFlows();
        console.log('✅ 流程加载成功:', flowData);
        
        // 转换为 React Flow 格式
        const { nodes: rfNodes, edges: rfEdges } = backendToReactFlow(flowData, nodesList);
        setNodes(rfNodes);
        setEdges(rfEdges);
        
        // 自动部署流程
        if (flowData && flowData.nodes && flowData.nodes.length > 0) {
          console.log('🔄 自动部署流程到引擎...');
          await deploy();
          console.log('✅ 流程部署成功');
          setStatus('已自动部署');
          setTimeout(() => setStatus(''), 3000);
        }
        
        setLoading(false);
      } catch (e) {
        console.error('❌ 加载失败:', e);
        setError(e.message);
        setLoading(false);
      }
    })();
  }, []);

  // 日志轮询
  useEffect(() => {
    const t = setInterval(async () => {
      try {
        const { items } = await getLogs();
        if (items && items.length) {
          setLogs(prev => [...prev, ...items]);
        }
      } catch { /* ignore */ }
    }, 2000);
    return () => clearInterval(t);
  }, []);

  // 节点变化处理
  const onNodesChange = useCallback((changes) => {
    setNodes((nds) => applyNodeChanges(changes, nds));
    // 如果节点被删除，同时删除相关连线
    changes.forEach((change) => {
      if (change.type === 'remove') {
        setEdges((eds) => eds.filter((e) => e.source !== change.id && e.target !== change.id));
      }
    });
  }, []);

  // 边变化处理
  const onEdgesChange = useCallback((changes) => {
    setEdges((eds) => applyEdgeChanges(changes, eds));
  }, []);

  // 节点删除处理（额外保障）
  const onNodesDelete = useCallback((deletedNodes) => {
    const deletedIds = deletedNodes.map((n) => n.id);
    setEdges((eds) => eds.filter((e) => !deletedIds.includes(e.source) && !deletedIds.includes(e.target)));
  }, []);

  // 连接处理
  const onConnect = useCallback((params) => {
    setEdges((eds) => addEdge(params, eds));
  }, []);

  // 拖拽处理
  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const getDefaultConfig = useCallback((nodeType) => {
    const def = nodeDefinitions.find((n) => n.type === nodeType);
    if (!def || !def.defaults) return {};
    return Object.entries(def.defaults).reduce((acc, [key, field]) => {
      if (field.default !== undefined) {
        acc[key] = field.default;
      }
      return acc;
    }, {});
  }, [nodeDefinitions]);

  const getNodeIcon = useCallback((nodeType) => {
    const def = nodeDefinitions.find((n) => n.type === nodeType);
    return def?.icon || null;
  }, [nodeDefinitions]);

  const onDrop = useCallback((event) => {
    event.preventDefault();

    const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
    const nodeType = event.dataTransfer.getData('application/reactflow/nodetype');
    const nodeLabel = event.dataTransfer.getData('application/reactflow/nodelabel');

    if (!nodeType) return;

    // 如果有 React Flow 实例，使用 project 方法转换坐标（考虑缩放和平移）
    // 否则使用简单的坐标计算
    let position;
    if (reactFlowInstance.current) {
      position = reactFlowInstance.current.project({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      });
    } else {
      position = {
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      };
    }

    const reactNodeType = (() => {
      switch (nodeType) {
        case 'thermometer':
          return 'thermometer';
        case 'electric-bulb':
          return 'electricBulb';
        case 'telecommunication':
          return 'telecommunication';
        case 'fan':
          return 'fan';
        default:
          return 'customNode';
      }
    })();

    const newNode = {
      id: `node-${uuidv4()}`,
      type: reactNodeType,
      position,
      data: {
        nodeType: nodeType,
        label: nodeLabel || nodeType,
        icon: getNodeIcon(nodeType),
        config: getDefaultConfig(nodeType)
      }
    };

    setNodes((nds) => nds.concat(newNode));
  }, [getDefaultConfig, getNodeIcon]);

  // 初始化 React Flow 实例
  const onInit = useCallback((instance) => {
    reactFlowInstance.current = instance;
  }, []);

  // 点击节点
  const onNodeClick = useCallback((event, node) => {
    setSelectedNode(node);
  }, []);

  // 更新节点配置
  const onUpdateNodeConfig = useCallback((nodeId, newConfig) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          return {
            ...node,
            data: {
              ...node.data,
              config: newConfig
            }
          };
        }
        return node;
      })
    );
    setStatus('配置已更新');
    setTimeout(() => setStatus(''), 2000);
  }, []);

  // 关闭配置面板
  const onCloseConfigPanel = useCallback((nodeId, shouldDelete) => {
    if (shouldDelete && nodeId) {
      // 删除节点
      setNodes((nds) => nds.filter((n) => n.id !== nodeId));
      // 删除相关连线
      setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId));
    }
    setSelectedNode(null);
  }, []);

  // 保存流程
  const onSave = useCallback(async () => {
    try {
      setStatus('保存中...');
      
      // 验证节点数据
      const invalidNodes = nodes.filter(n => !n.data || !n.data.nodeType);
      if (invalidNodes.length > 0) {
        throw new Error(`有 ${invalidNodes.length} 个节点缺少 nodeType，请删除后重新添加`);
      }
      
      const backendFlow = reactFlowToBackend(nodes, edges);
      console.log('保存流程数据:', backendFlow);
      
      await putFlows(backendFlow);
      setStatus('✅ 保存成功');
      setTimeout(() => setStatus(''), 2000);
    } catch (e) {
      console.error('保存失败:', e);
      setStatus(`❌ 保存失败: ${e.message}`);
      setTimeout(() => setStatus(''), 5000);
    }
  }, [nodes, edges]);

  // 部署流程
  const onDeploy = useCallback(async () => {
    try {
      setStatus('保存中...');
      
      // 验证节点数据
      const invalidNodes = nodes.filter(n => !n.data || !n.data.nodeType);
      if (invalidNodes.length > 0) {
        throw new Error(`有 ${invalidNodes.length} 个节点缺少 nodeType，请删除后重新添加`);
      }
      
      const backendFlow = reactFlowToBackend(nodes, edges);
      console.log('部署流程数据:', backendFlow);
      
      // 先保存到文件
      await putFlows(backendFlow);
      setStatus('部署中...');
      
      // 直接传递流程数据给部署 API，避免文件读取的时序问题
      const result = await deploy(backendFlow);
      console.log('部署结果:', result);
      setStatus('✅ 部署成功');
      setTimeout(() => setStatus(''), 2000);
    } catch (e) {
      console.error('部署失败:', e);
      const errorMsg = e.response?.data?.error || e.message;
      setStatus(`❌ 部署失败: ${errorMsg}`);
      setTimeout(() => setStatus(''), 5000);
    }
  }, [nodes, edges]);

  // 触发节点
  const onTrigger = useCallback(async (nodeId) => {
    try {
      console.log(`[Frontend] 触发节点: ${nodeId}`);
      const result = await triggerNode(nodeId);
      console.log(`[Frontend] 触发结果:`, result);
      setStatus(`✅ 已触发 ${nodeId}`);
      setTimeout(() => setStatus(''), 2000);
    } catch (e) {
      console.error('触发节点失败:', e);
      if (e.response) {
        const errorData = e.response.data;
        if (e.response.status === 404) {
          const availableNodes = errorData?.availableNodes || [];
          const errorMsg = availableNodes.length > 0 
            ? `❌ 节点未找到。可用节点: ${availableNodes.join(', ')}。请先点击 Deploy 按钮`
            : `❌ 节点未找到，请先点击 Deploy 按钮`;
          setStatus(errorMsg);
        } else {
          setStatus(`❌ 错误: ${errorData?.error || e.message}`);
        }
      } else {
        setStatus(`❌ 错误: ${e.message}`);
      }
      setTimeout(() => setStatus(''), 5000);
    }
  }, []);

  if (loading) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
        <div style={{ fontSize: 24, marginBottom: 12 }}>🔄 加载中...</div>
        <div style={{ color: '#666' }}>正在连接后端 (http://localhost:4001)</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
        <div style={{ fontSize: 24, marginBottom: 12, color: '#d32f2f' }}>❌ 加载失败</div>
        <div style={{ color: '#666', marginBottom: 20 }}>{error}</div>
        <div style={{ textAlign: 'left', background: '#f5f5f5', padding: 20, borderRadius: 4 }}>
          <strong>请检查：</strong>
          <ol>
            <li>后端是否正在运行（端口 4001）</li>
            <li>运行命令: <code>npm run dev</code></li>
            <li>检查终端是否显示 "Backend listening on 4001"</li>
            <li>浏览器控制台 (F12) 查看详细错误</li>
          </ol>
        </div>
        <button onClick={() => window.location.reload()} style={{ marginTop: 20, padding: '8px 16px' }}>
          重新加载
        </button>
      </div>
    );
  }

  return (
    <div style={{ height: '100vh', fontFamily: 'sans-serif', display: 'flex', flexDirection: 'column' }}>
      {/* 顶部横栏 */}
      <div style={{ background: '#d32f2f', color: '#fff', padding: '10px 16px', fontWeight: 700, letterSpacing: '0.5px' }}>
        PLC   Editor
      </div>

      {/* 主内容区 */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {showNodePanel && (
          <>
            <div
              style={{
                width: leftWidth,
                minWidth: 200,
                maxWidth: 320,
                display: 'flex',
                flexDirection: 'column',
                transition: 'width 0.1s',
                background: '#f9f9f9'
              }}
            >
              <NodePanel nodes={nodeDefinitions} />
            </div>
            <div
              style={{
                width: 4,
                cursor: 'col-resize',
                background: '#cfcfcf'
              }}
              onMouseDown={(e) => startResize('left', e)}
            />
          </>
        )}

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <div style={{ padding: '8px 12px', borderBottom: '1px solid #ddd', background: '#f9f9f9' }}>
            <button 
              onClick={onSave}
              style={{ 
                padding: '6px 12px', 
                marginRight: 8,
                background: '#4CAF50',
                color: 'white',
                border: 'none',
                borderRadius: 4,
                cursor: 'pointer',
                fontSize: 13
              }}
            >
              💾 保存
            </button>
            <button 
              onClick={onDeploy}
              style={{ 
                padding: '6px 12px', 
                marginRight: 8,
                background: '#2196F3',
                color: 'white',
                border: 'none',
                borderRadius: 4,
                cursor: 'pointer',
                fontSize: 13
              }}
            >
              🚀 部署
            </button>
            {nodes.filter(n => n.data.nodeType === 'inject').map(n => (
              <button 
                key={n.id} 
                onClick={() => onTrigger(n.id)} 
                style={{ 
                  padding: '6px 12px', 
                  marginRight: 8,
                  background: '#FF9800',
                  color: 'white',
                  border: 'none',
                  borderRadius: 4,
                  cursor: 'pointer',
                  fontSize: 13
                }}
              >
                ▶️ {n.data.config?.name || n.id}
              </button>
            ))}
            <span style={{ marginLeft: 12, fontSize: 13, color: '#666' }}>{status}</span>
            <div style={{ display: 'inline-flex', gap: 8, marginLeft: 12, flexWrap: 'wrap' }}>
              <button
                onClick={() => setShowNodePanel((prev) => !prev)}
                style={{
                  padding: '6px 10px',
                  background: showNodePanel ? '#e0e0e0' : '#fff',
                  border: '1px solid #ccc',
                  borderRadius: 4,
                  cursor: 'pointer',
                  fontSize: 12
                }}
              >
                {showNodePanel ? '隐藏节点面板' : '显示节点面板'}
              </button>
              <button
                onClick={() => setShowLogs((prev) => !prev)}
                style={{
                  padding: '6px 10px',
                  background: showLogs ? '#e0e0e0' : '#fff',
                  border: '1px solid #ccc',
                  borderRadius: 4,
                  cursor: 'pointer',
                  fontSize: 12
                }}
              >
                {showLogs ? '隐藏日志' : '显示日志'}
              </button>
              <button
                onClick={() => setShowConfigPanel((prev) => !prev)}
                style={{
                  padding: '6px 10px',
                  background: showConfigPanel ? '#e0e0e0' : '#fff',
                  border: '1px solid #ccc',
                  borderRadius: 4,
                  cursor: 'pointer',
                  fontSize: 12
                }}
              >
                {showConfigPanel ? '隐藏配置' : '显示配置'}
              </button>
            </div>
          </div>

          <div style={{ flex: 1, position: 'relative', minHeight: 0, padding: '0 8px', boxSizing: 'border-box' }}>
            <Canvas
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onDrop={onDrop}
              onDragOver={onDragOver}
              onNodeClick={onNodeClick}
              onNodesDelete={onNodesDelete}
              onInit={onInit}
              reactFlowWrapper={reactFlowWrapper}
            />
          </div>

          {showLogs && (
            <>
              <div
                style={{ height: 6, cursor: 'row-resize', background: '#e0e0e0' }}
                onMouseDown={(e) => startResize('log', e)}
              />
              <div style={{ height: logHeight, borderTop: '1px solid #333', padding: 8, overflow: 'auto', background: '#f9f9f9', margin: '0 8px' }}>
                <strong>Debug Logs</strong>
                {logs.length === 0 ? (
                  <div style={{ color: '#999', fontSize: 14, marginTop: 8 }}>
                    暂无日志。请部署并触发 inject 节点。
                  </div>
                ) : (
                  <ul style={{ margin: '8px 0', padding: '0 0 0 20px' }}>
                    {logs.map((l, idx) => (
                      <li key={idx} style={{ fontSize: 12, marginBottom: 4 }}>
                        <code>{JSON.stringify(l.msg)}</code>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}
        </div>

        {showConfigPanel && (
          <>
            <div
              style={{ width: 6, cursor: 'col-resize', background: '#e0e0e0' }}
              onMouseDown={(e) => startResize('right', e)}
            />
            <div style={{ width: rightWidth, minWidth: 220, borderLeft: '1px solid #333', display: 'flex', flexDirection: 'column', background: '#f9f9f9' }}>
              <ConfigPanel
                selectedNode={selectedNode}
                nodeDefinitions={nodeDefinitions}
                onUpdate={onUpdateNodeConfig}
                onClose={onCloseConfigPanel}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

