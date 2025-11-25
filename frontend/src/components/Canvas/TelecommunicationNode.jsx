import React, { useEffect, useMemo, useState } from 'react';
import { Handle, Position } from 'reactflow';
import { API_BASE_URL } from '../../services/api.js';

const STATUS_MAP = {
  idle: { label: '待机', color: '#90A4AE' },
  loading: { label: '通讯中', color: '#42A5F5' },
  success: { label: '在线', color: '#4CAF50' },
  error: { label: '异常', color: '#EF5350' }
};

export default function TelecommunicationNode({ data, selected }) {
  const [status, setStatus] = useState('idle');
  const [lastResponse, setLastResponse] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const endpoint = data.config?.endpoint;
  const method = (data.config?.method || 'POST').toUpperCase();
  const pollInterval = Math.max(2000, data.config?.pollInterval || 5000);
  const samplePayload = data.config?.samplePayload;

  const iconUrl = data.icon
    ? (data.icon.startsWith('http') ? data.icon : `${API_BASE_URL}${data.icon}`)
    : null;

  useEffect(() => {
    if (!endpoint) {
      setStatus('idle');
      setLastResponse(null);
      setErrorMsg('未配置 endpoint');
      return;
    }

    let cancelled = false;
    const fetchRemote = async () => {
      setStatus('loading');
      setErrorMsg('');
      try {
        const options = { method };
        if (method !== 'GET') {
          const body =
            typeof samplePayload === 'string'
              ? samplePayload
              : JSON.stringify(samplePayload ?? { ping: 'remote' });
          options.headers = { 'Content-Type': 'application/json' };
          options.body = body;
        }
        const res = await fetch(endpoint, options);
        const contentType = res.headers.get('content-type') || '';
        const payload = contentType.includes('application/json')
          ? await res.json()
          : await res.text();
        if (!cancelled) {
          setLastResponse(payload);
          setLastUpdated(new Date());
          setStatus('success');
        }
      } catch (error) {
        if (!cancelled) {
          setStatus('error');
          setErrorMsg(error.message);
        }
      }
    };

    fetchRemote();
    const timer = setInterval(fetchRemote, pollInterval);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [endpoint, method, pollInterval, samplePayload]);

  useEffect(() => {
    if (data.remote !== undefined) {
      setLastResponse(data.remote);
    }
  }, [data.remote]);

  const responsePreview = useMemo(() => {
    if (lastResponse === null || lastResponse === undefined) {
      return '暂无返回数据';
    }
    if (typeof lastResponse === 'string') {
      return lastResponse.slice(0, 80);
    }
    try {
      return JSON.stringify(lastResponse).slice(0, 80);
    } catch {
      return String(lastResponse);
    }
  }, [lastResponse]);

  const statusMeta = STATUS_MAP[status] || STATUS_MAP.idle;

  return (
    <div
      style={{
        padding: '12px 16px',
        borderRadius: 10,
        background: '#fff',
        border: selected ? '2px solid #42A5F5' : '1px solid #ddd',
        minWidth: 180,
        fontSize: 13,
        color: '#333',
        boxShadow: selected
          ? '0 6px 14px rgba(0,0,0,0.15)'
          : '0 2px 6px rgba(0,0,0,0.08)'
      }}
    >
      <Handle
        type="target"
        position={Position.Left}
        style={{ width: 10, height: 10, background: '#555', border: '2px solid #fff' }}
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: '12px',
              background: '#E3F2FD',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: status === 'success' ? '0 0 12px rgba(76,175,80,0.4)' : 'none'
            }}
          >
            {iconUrl ? (
              <img
                src={iconUrl}
                alt="远程图标"
                style={{
                  width: 36,
                  height: 36,
                  objectFit: 'contain',
                  filter: status === 'error' ? 'grayscale(1)' : 'none'
                }}
              />
            ) : (
              <span role="img" aria-label="remote">
                🌐
              </span>
            )}
          </div>
          <div>
            <div style={{ fontWeight: 600 }}>{data.label || '远程'}</div>
            <div
              style={{
                marginTop: 4,
                fontSize: 12,
                color: statusMeta.color,
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: statusMeta.color
                }}
              />
              {statusMeta.label}
            </div>
          </div>
        </div>

        <div
          style={{
            padding: '8px 10px',
            borderRadius: 6,
            background: '#FAFAFA',
            border: '1px solid #eee',
            minHeight: 48,
            fontFamily: 'Consolas, Menlo, monospace',
            fontSize: 12,
            color: '#555'
          }}
        >
          {responsePreview}
        </div>

        {lastUpdated && (
          <div style={{ fontSize: 11, color: '#999' }}>
            上次更新：{lastUpdated.toLocaleTimeString()}
          </div>
        )}

        {status === 'error' && errorMsg && (
          <div style={{ fontSize: 11, color: '#EF5350' }}>错误：{errorMsg}</div>
        )}

        {!endpoint && (
          <div style={{ fontSize: 11, color: '#FF9800' }}>请在右侧配置 endpoint。</div>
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


