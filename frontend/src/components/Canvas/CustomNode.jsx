import React from 'react';
import { Handle, Position } from 'reactflow';
import { API_BASE_URL } from '../../services/api.js';

// 节点类型对应的颜色
const NODE_COLORS = {
  inject: '#e09f3e',
  debug: '#87bcde',
  function: '#e7e247',
  'http-in': '#a6c7ed',
  'http-response': '#a6c7ed',
  'modular-service': '#7fb069',
  thermometer: '#ff6b6b',
  default: '#d0d0d0'
};

export default function CustomNode({ data, selected }) {
  const color = NODE_COLORS[data.nodeType] || NODE_COLORS.default;
  const iconUrl = data.icon
    ? (data.icon.startsWith('http') ? data.icon : `${API_BASE_URL}${data.icon}`)
    : null;

  return (
    <div
      style={{
        padding: '10px 15px',
        borderRadius: 4,
        background: color,
        border: selected ? '2px solid #555' : '1px solid #333',
        minWidth: 120,
        textAlign: 'center',
        fontSize: 13,
        fontWeight: 500,
        color: '#333',
        cursor: 'move',
        boxShadow: selected ? '0 4px 8px rgba(0,0,0,0.2)' : '0 2px 4px rgba(0,0,0,0.1)'
      }}
    >
      {/* 输入端口 (左侧) */}
      <Handle
        type="target"
        position={Position.Left}
        style={{
          width: 10,
          height: 10,
          background: '#555',
          border: '2px solid white'
        }}
      />
      
      {/* 节点标签 */}
      <div>
        {iconUrl && (
          <div style={{ marginBottom: 4 }}>
            <img
              src={iconUrl}
              alt={`${data.label} 图标`}
              style={{ width: 32, height: 32, objectFit: 'contain' }}
              draggable={false}
            />
          </div>
        )}
        <div style={{ fontWeight: 600 }}>{data.label || data.nodeType}</div>
        {data.config && data.config.name && (
          <div style={{ fontSize: 11, color: '#666', marginTop: 2 }}>
            {data.config.name}
          </div>
        )}
      </div>
      
      {/* 输出端口 (右侧) */}
      <Handle
        type="source"
        position={Position.Right}
        style={{
          width: 10,
          height: 10,
          background: '#555',
          border: '2px solid white'
        }}
      />
    </div>
  );
}

