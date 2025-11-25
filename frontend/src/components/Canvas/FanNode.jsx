import React, { useEffect, useState } from 'react';
import { Handle, Position } from 'reactflow';
import { API_BASE_URL } from '../../services/api.js';

const STATES = {
  on: { label: '运行', color: '#4CAF50' },
  off: { label: '停止', color: '#90A4AE' }
};

export default function FanNode({ data, selected }) {
  const [state, setState] = useState(() => normalizeState(data.state ?? data.config?.initialState ?? 'off'));
  const [speed, setSpeed] = useState(() => clampSpeed(data.speed ?? data.config?.speed ?? 50));
  const [polling, setPolling] = useState(false);

  const endpoint = data.config?.endpoint;
  const method = (data.config?.method || 'GET').toUpperCase();
  const pollInterval = Math.max(500, data.config?.pollInterval || 3000);
  const iconUrl = data.icon
    ? (data.icon.startsWith('http') ? data.icon : `${API_BASE_URL}${data.icon}`)
    : null;

  useEffect(() => {
    if (!endpoint) return;
    setPolling(true);
    let stopped = false;

    const fetchState = async () => {
      try {
        const res = await fetch(endpoint, { method, headers: { 'Content-Type': 'application/json' } });
        const contentType = res.headers.get('content-type') || '';
        const payload = contentType.includes('application/json') ? await res.json() : await res.text();
        const nextState = normalizeState(payload?.state ?? payload?.status ?? payload);
        const nextSpeed = clampSpeed(payload?.speed ?? payload?.rpm ?? speed);
        if (!stopped) {
          setState(nextState);
          setSpeed(nextSpeed);
        }
      } catch (error) {
        console.error('[FanNode] 轮询失败:', error);
      }
    };

    fetchState();
    const timer = setInterval(fetchState, pollInterval);
    return () => {
      stopped = true;
      clearInterval(timer);
      setPolling(false);
    };
  }, [endpoint, method, pollInterval]);

  useEffect(() => {
    setState(normalizeState(data.state ?? data.config?.initialState ?? 'off'));
  }, [data.state, data.config?.initialState]);

  useEffect(() => {
    const incomingSpeed = data.speed ?? data.config?.speed;
    if (incomingSpeed !== undefined) {
      setSpeed(clampSpeed(incomingSpeed));
    }
  }, [data.speed, data.config?.speed]);

  const normalizedState = state === 'on' ? 'on' : 'off';
  const meta = STATES[normalizedState];
  const spinDuration =
    normalizedState === 'on'
      ? `${Math.max(0.25, 1.5 - (clampSpeed(speed) / 80))}s`
      : '0s';
  const bladeColor = normalizedState === 'on' ? '#4FC3F7' : '#CFD8DC';

  return (
    <div
      style={{
        padding: '12px 16px',
        borderRadius: 10,
        background: '#fff',
        border: selected ? '2px solid #4FC3F7' : '1px solid #ddd',
        minWidth: 160,
        textAlign: 'center',
        fontSize: 13,
        color: '#333',
        boxShadow: selected ? '0 6px 14px rgba(0,0,0,0.15)' : '0 2px 6px rgba(0,0,0,0.08)'
      }}
    >
      <Handle
        type="target"
        position={Position.Left}
        style={{ width: 10, height: 10, background: '#555', border: '2px solid #fff' }}
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
        <div style={{ width: 64, height: 64, position: 'relative' }}>
          <div
            style={{
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              border: '3px solid #B0BEC5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#ECEFF1'
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                border: '2px solid #90A4AE',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: '#607D8B'
                }}
              />
            </div>
          </div>
          <div
            style={{
              position: 'absolute',
              top: 8,
              left: 8,
              right: 8,
              bottom: 8,
              animation: normalizedState === 'on' ? `fanSpin ${spinDuration} linear infinite` : 'none',
              transformOrigin: '50% 50%'
            }}
          >
            {[0, 120, 240].map((angle) => (
              <div
                key={angle}
                style={{
                  position: 'absolute',
                  width: '50%',
                  height: 6,
                  background: bladeColor,
                  borderRadius: 6,
                  top: 'calc(50% - 3px)',
                  left: '25%',
                  transformOrigin: '6px 50%',
                  transform: `rotate(${angle}deg)`
                }}
              />
            ))}
          </div>
        </div>

        <style>
          {`@keyframes fanSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}
        </style>

        <div style={{ fontSize: 16, fontWeight: 600 }}>{data.label || '风机'}</div>
        <div style={{ color: meta.color, fontWeight: 600 }}>
          {meta.label} · {Math.round(speed)}%
        </div>
        {polling && (
          <div style={{ fontSize: 10, color: '#4FC3F7' }}>● 实时更新</div>
        )}
      </div>

      <Handle
        type="source"
        position={Position.Right}
        style={{ width: 10, height: 10, background: '#555', border: '2px solid #fff' }}
      />
    </div>
  );
}

function normalizeState(value) {
  if (typeof value === 'string') {
    const lower = value.toLowerCase();
    if (['on', 'open', 'start', 'true', '1', '运行'].includes(lower)) return 'on';
    return 'off';
  }
  if (typeof value === 'boolean') return value ? 'on' : 'off';
  if (typeof value === 'number') return value > 0 ? 'on' : 'off';
  return 'off';
}

function clampSpeed(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return 50;
  return Math.min(100, Math.max(0, num));
}


