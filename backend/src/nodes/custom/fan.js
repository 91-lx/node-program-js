// 风机节点：根据后台状态或配置控制风机开关与转速

const hasFetch = typeof fetch === 'function';

function normalizeState(value, fallback = 'off') {
  if (typeof value === 'boolean') return value ? 'on' : 'off';
  if (typeof value === 'number') return value > 0 ? 'on' : 'off';
  if (typeof value === 'string') {
    const lower = value.trim().toLowerCase();
    if (['on', 'open', 'true', '1', 'start', '运行', '开启'].includes(lower)) return 'on';
    if (['off', 'close', 'false', '0', 'stop', '停止', '关闭'].includes(lower)) return 'off';
  }
  return fallback;
}

function clampSpeed(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return 50;
  return Math.min(100, Math.max(0, num));
}

async function fetchFanState(endpoint, method = 'GET') {
  if (!endpoint || !hasFetch) {
    throw new Error('无法获取风机状态：缺少 endpoint 或当前 Node.js 不支持 fetch');
  }

  const res = await fetch(endpoint, {
    method,
    headers: { 'Content-Type': 'application/json' }
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`[fan] HTTP ${res.status} ${res.statusText}: ${text}`);
  }

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : await res.text();
  const state = normalizeState(data?.state ?? data?.status ?? data);
  const speed = clampSpeed(data?.speed ?? data?.rpm ?? 50);
  return { state, speed };
}

export const fanNode = {
  type: 'fan',
  label: '风机',
  category: 'custom',
  icon: '/assets/icons/风机.png',
  defaults: {
    endpoint: { type: 'string', default: '' },
    method: { type: 'string', default: 'GET' },
    pollInterval: { type: 'number', default: 3000 },
    initialState: { type: 'string', default: 'off' },
    speed: { type: 'number', default: 50 }
  },
  init(config = {}, meta) {
    const pollInterval = Math.max(500, config.pollInterval || 3000);
    let pollTimer = null;
    let currentState = normalizeState(config.initialState, 'off');
    let currentSpeed = clampSpeed(config.speed ?? 50);

    const emit = (send) => {
      send({
        payload: { state: currentState, speed: currentSpeed },
        state: currentState,
        speed: currentSpeed,
        timestamp: Date.now()
      });
    };

    const poll = async (send) => {
      if (!config.endpoint) return;
      try {
        const method = (config.method || 'GET').toUpperCase();
        const { state, speed } = await fetchFanState(config.endpoint, method);
        currentState = state;
        currentSpeed = speed;
        emit(send);
      } catch (err) {
        console.error('[fan] 轮询失败:', err.message);
      }
    };

    return {
      settings: {
        endpoint: config.endpoint || '',
        method: (config.method || 'GET').toUpperCase(),
        pollInterval,
        speed: currentSpeed
      },
      meta,
      start(send) {
        emit(send);
        if (config.endpoint) {
          pollTimer = setInterval(() => poll(send), pollInterval);
          poll(send);
        }
      },
      stop() {
        if (pollTimer) clearInterval(pollTimer);
      }
    };
  },
  async onMessage(instance, msg, send, done) {
    try {
      let state = normalizeState(msg.state ?? msg.payload?.state ?? msg.payload);
      let speed = clampSpeed(msg.speed ?? msg.payload?.speed ?? instance.settings.speed);
      if (instance.settings.endpoint) {
        const method = instance.settings.method;
        const result = await fetchFanState(instance.settings.endpoint, method);
        state = result.state;
        speed = result.speed;
      }
      send({
        ...msg,
        payload: { state, speed },
        state,
        speed,
        timestamp: Date.now()
      });
      done?.();
    } catch (error) {
      console.error('[fan] 处理消息失败:', error);
      done?.(error);
    }
  }
};


