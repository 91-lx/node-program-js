import React, { useState, useEffect } from 'react';

export default function ConfigPanel({ selectedNode, nodeDefinitions, onUpdate, onClose }) {
  const [config, setConfig] = useState({});

  useEffect(() => {
    if (selectedNode) {
      setConfig(selectedNode.data.config || {});
    }
  }, [selectedNode]);

  if (!selectedNode) {
    return (
      <div style={{ 
        width: 320, 
        borderLeft: '1px solid #333', 
        padding: 16,
        background: '#f9f9f9',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#999'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 24, marginBottom: 8 }}>⚙️</div>
          <div>选择一个节点</div>
          <div style={{ fontSize: 12, marginTop: 4 }}>查看和编辑配置</div>
        </div>
      </div>
    );
  }

  const nodeDef = nodeDefinitions.find(n => n.type === selectedNode.data.nodeType);
  const defaults = nodeDef?.defaults || {};

  const handleConfigChange = (key, value) => {
    const newConfig = { ...config, [key]: value };
    setConfig(newConfig);
  };

  const handleSave = () => {
    onUpdate(selectedNode.id, config);
  };

  const handleDelete = () => {
    if (confirm(`确定要删除节点 "${selectedNode.data.label}" 吗？`)) {
      onClose(selectedNode.id, true); // true 表示删除
    }
  };

  return (
    <div style={{ 
      width: '100%', 
      borderLeft: '1px solid #333', 
      padding: 16,
      background: '#f9f9f9',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      overflowY: 'auto'
    }}>
      {/* 头部 */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <h3 style={{ margin: 0, fontSize: 16 }}>节点配置</h3>
          <button
            onClick={() => onClose(null)}
            style={{
              background: 'none',
              border: 'none',
              fontSize: 20,
              cursor: 'pointer',
              color: '#666'
            }}
          >
            ×
          </button>
        </div>
        <div style={{ fontSize: 13, color: '#666' }}>
          {selectedNode.data.label} ({selectedNode.data.nodeType})
        </div>
        <div style={{ fontSize: 11, color: '#999', marginTop: 4 }}>
          ID: {selectedNode.id}
        </div>
      </div>

      {/* 配置表单 */}
      <div style={{ flex: 1 }}>
        {/* 节点名称（所有节点都有） */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 4 }}>
            节点名称
          </label>
          <input
            type="text"
            value={config.name || ''}
            onChange={(e) => handleConfigChange('name', e.target.value)}
            placeholder="可选的节点名称"
            style={{
              width: '100%',
              padding: '6px 8px',
              border: '1px solid #ddd',
              borderRadius: 4,
              fontSize: 13
            }}
          />
        </div>

        {/* 根据节点类型动态生成配置字段 */}
        {Object.entries(defaults).map(([key, fieldDef]) => {
          if (key === 'name') return null; // 名称已经单独处理

          return (
            <div key={key} style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 4 }}>
                {key}
              </label>
              
              {fieldDef.type === 'number' ? (
                <input
                  type="number"
                  value={config[key] ?? fieldDef.default ?? ''}
                  onChange={(e) => handleConfigChange(key, parseFloat(e.target.value))}
                  style={{
                    width: '100%',
                    padding: '6px 8px',
                    border: '1px solid #ddd',
                    borderRadius: 4,
                    fontSize: 13
                  }}
                />
              ) : fieldDef.type === 'boolean' ? (
                <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={config[key] ?? fieldDef.default ?? false}
                    onChange={(e) => handleConfigChange(key, e.target.checked)}
                    style={{ marginRight: 8 }}
                  />
                  <span style={{ fontSize: 13 }}>启用</span>
                </label>
              ) : (
                <input
                  type="text"
                  value={config[key] ?? fieldDef.default ?? ''}
                  onChange={(e) => handleConfigChange(key, e.target.value)}
                  placeholder={`默认: ${fieldDef.default}`}
                  style={{
                    width: '100%',
                    padding: '6px 8px',
                    border: '1px solid #ddd',
                    borderRadius: 4,
                    fontSize: 13
                  }}
                />
              )}
              
              {fieldDef.default !== undefined && (
                <div style={{ fontSize: 11, color: '#999', marginTop: 2 }}>
                  默认: {String(fieldDef.default)}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 按钮组 */}
      <div style={{ borderTop: '1px solid #ddd', paddingTop: 16, marginTop: 16 }}>
        <button
          onClick={handleSave}
          style={{
            width: '100%',
            padding: '8px 16px',
            background: '#4CAF50',
            color: 'white',
            border: 'none',
            borderRadius: 4,
            fontSize: 13,
            fontWeight: 500,
            cursor: 'pointer',
            marginBottom: 8
          }}
        >
          保存配置
        </button>
        <button
          onClick={handleDelete}
          style={{
            width: '100%',
            padding: '8px 16px',
            background: '#f44336',
            color: 'white',
            border: 'none',
            borderRadius: 4,
            fontSize: 13,
            fontWeight: 500,
            cursor: 'pointer'
          }}
        >
          删除节点
        </button>
      </div>
    </div>
  );
}

