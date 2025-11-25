import React, { useEffect, useState } from 'react';
import { Handle, Position } from 'reactflow';
import { API_BASE_URL } from '../../services/api.js';

const resolveState = (value) => {
  if (typeof value === 'boolean') return value ? 'on' : 'off';
  if (typeof value === 'string') {
    const lower = value.trim().toLowerCase();
    if (['on', '亮', 'light', 'open', 'true', '1'].includes(lower)) return 'on';
    return 'off';
  }
  if (typeof value === 'number') return value > 0 ? 'on' : 'off';
  return 'off';
};

export default function ElectricBulbNode({ data, selected }) {
  const [state, setState] = useState(resolveState(data.config?.initialState));
  const [isPolling, setIsPolling] = useState(false);

  const endpoint = data.config?.endpoint;
  const method = (data.config?.method || 'GET').toUpperCase();
  const pollInterval = Math.max(500, data.config?.pollInterval || 3000);
  const brightness = data.config?.brightness ?? 1;
  const iconUrl = data.icon
    ? data.icon.startsWith('http')
      ? data.icon
      : `${API_BASE_URL}${data.icon}`
    : null;

  const isOn = resolveState(state) === 'on';

  useEffect(() => {
    if (data.config?.initialState) {
      setState(resolveState(data.config.initialState));
    }
  }, [data.config?.initialState]);

  useEffect(() => {
    if (typeof data.state !== 'undefined') {
      setState(resolveState(data.state));
    }
  }, [data.state]);

  useEffect(() => {
    if (!endpoint) return;

    setIsPolling(true);
    let aborted = false;

    const fetchState = async () => {
      try {
        const res = await fetch(endpoint, {
          method,
          headers: { 'Content-Type': 'application/json' }
        });
        if (!res.ok) return;
        const payload = await res.json().catch(() => ({}));
        const remoteState =
          payload.state ?? payload.status ?? payload.value ?? payload;
        if (!aborted) {
          setState(resolveState(remoteState));
        }
      } catch (error) {
        console.error('[ElectricBulbNode] 获取状态失败:', error);
      }
    };

    fetchState();
    const timer = setInterval(fetchState, pollInterval);
    return () => {
      aborted = true;
      clearInterval(timer);
      setIsPolling(false);
    };
  }, [endpoint, method, pollInterval]);

  const glowColor = isOn ? '#FFD54F' : '#90A4AE';
  const glowShadow = isOn
    ? `0 0 14px rgba(255,213,79,${0.6 * brightness})`
    : 'none';
  const iconFilter = isOn
    ? 'drop-shadow(0 0 8px rgba(255,213,79,0.6))'
    : 'grayscale(0.8) brightness(0.7)';

  return (
    <div
      style={{
        padding: '12px 16px',
        borderRadius: 10,
        background: '#fff',
        border: selected ? '2px solid #FFC107' : '1px solid #ddd',
        minWidth: 150,
        textAlign: 'center',
        fontSize: 13,
        fontWeight: 500,
        color: '#333',
        cursor: 'move',
        boxShadow: selected
          ? '0 4px 12px rgba(0,0,0,0.15)'
          : '0 2px 6px rgba(0,0,0,0.08)'
      }}
    >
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

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10
        }}
      >
        <div
          style={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            background: isOn
              ? 'radial-gradient(circle at 30% 30%, #FFF9C4, #FFE082)'
              : 'radial-gradient(circle at 30% 30%, #ECEFF1, #CFD8DC)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: glowShadow,
            transition: 'all 0.3s ease'
          }}
        >
          {iconUrl ? (
            <img
              src={iconUrl}
              alt="电灯"
              style={{ width: 48, height: 48, filter: iconFilter }}
              draggable={false}
            />
          ) : (
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: glowColor
              }}
            />
          )}
        </div>

        <div
          style={{
            fontSize: 18,
            fontWeight: 700,
            color: isOn ? '#FFA000' : '#90A4AE',
            letterSpacing: 1
          }}
        >
          {isOn ? 'ON' : 'OFF'}
        </div>
        <div style={{ fontSize: 12, color: '#666' }}>
          {data.label || '电灯节点'}
        </div>
        {data.config?.name && (
          <div style={{ fontSize: 10, color: '#999' }}>{data.config.name}</div>
        )}
        {isPolling && (
          <div style={{ fontSize: 9, color: '#4CAF50' }}>● 实时更新</div>
        )}
      </div>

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


