import React from 'react';
import { API_BASE_URL } from '../../services/api.js';

export default function NodePanel({ nodes }) {
  // 按类别分组节点
  const groupedNodes = nodes.reduce((acc, node) => {
    const category = node.category || 'other';
    if (!acc[category]) acc[category] = [];
    acc[category].push(node);
    return acc;
  }, {});

  const resolveIconUrl = (iconPath) => {
    if (!iconPath) return null;
    return iconPath.startsWith('http') ? iconPath : `${API_BASE_URL}${iconPath}`;
  };

  const onDragStart = (event, nodeType, label) => {
    event.dataTransfer.setData('application/reactflow/nodetype', nodeType);
    event.dataTransfer.setData('application/reactflow/nodelabel', label);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div style={{ 
      width: '100%', 
      borderRight: 'none', 
      padding: 12,
      height: '100%',
      overflowY: 'auto',
      background: '#f9f9f9'
    }}>
      <h3 style={{ margin: '0 0 16px 0', fontSize: 16 }}>节点面板</h3>
      
      {Object.entries(groupedNodes).map(([category, categoryNodes]) => (
        <div key={category} style={{ marginBottom: 20 }}>
          <div style={{ 
            fontSize: 12, 
            fontWeight: 600, 
            color: '#666', 
            marginBottom: 8,
            textTransform: 'uppercase'
          }}>
            {category}
          </div>
          
          {categoryNodes.map(node => {
            const iconUrl = resolveIconUrl(node.icon);
            return (
            <div
              key={node.type}
              draggable
              onDragStart={(e) => onDragStart(e, node.type, node.label)}
              style={{
                padding: '8px 12px',
                marginBottom: 6,
                background: 'white',
                border: '1px solid #ddd',
                borderRadius: 4,
                cursor: 'grab',
                fontSize: 13,
                transition: 'all 0.2s',
                userSelect: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                boxSizing: 'border-box',
                width: '80%',
                margin: '10 auto',
                maxWidth: '100%'
              }}
              onMouseOver={(e) => {
                const card = e.currentTarget;
                card.style.background = '#f0f0f0';
                card.style.borderColor = '#999';
              }}
              onMouseOut={(e) => {
                const card = e.currentTarget;
                card.style.background = 'white';
                card.style.borderColor = '#ddd';
              }}
            >
              {iconUrl && (
                <img
                  src={iconUrl}
                  alt={`${node.label} 图标`}
                  style={{ width: 28, height: 28, objectFit: 'contain' }}
                  draggable={false}
                />
              )}
              <div>
                <div style={{ fontWeight: 500 }}>{node.label}</div>
                {node.type !== node.label && (
                  <div style={{ fontSize: 11, color: '#999', marginTop: 2 }}>
                    {node.type}
                  </div>
                )}
              </div>
            </div>
          );})}
        </div>
      ))}
      
      <div style={{ 
        fontSize: 11, 
        color: '#999', 
        marginTop: 20,
        padding: 8,
        background: '#fff',
        border: '1px dashed #ddd',
        borderRadius: 4
      }}>
        💡 提示：拖拽节点到画布创建
      </div>
    </div>
  );
}

