// 电灯节点：根据后台状态或配置点亮/熄灭

const hasFetch = typeof fetch === 'function';
const VALID_STATES = ['on', 'off'];

function normalizeState(value, fallback = 'off') {
  if (typeof value === 'boolean') {
    return value ? 'on' : 'off';
  }
  if (typeof value === 'string') {
    const lower = value.trim().toLowerCase();
    if (VALID_STATES.includes(lower)) return lower;
    if (['1', 'true', '亮', 'light', 'open'].includes(lower)) return 'on';
    if (['0', 'false', '暗', 'close'].includes(lower)) return 'off';
  }
  if (typeof value === 'number') {
    return value > 0 ? 'on' : 'off';
  }
  return fallback;
}

async function fetchBulbState(endpoint, method = 'GET') {
  if (!hasFetch) {
    throw new Error('当前 Node.js 版本不支持 fetch，请升级到 18+');
  }

  const res = await fetch(endpoint, {
    method,
    headers: {
      'Content-Type': 'application/json'
    }
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`[electric-bulb] HTTP ${res.status}: ${text}`);
  }

  let data;
  try {
    data = await res.json();
  } catch {
    data = await res.text();
  }

  return normalizeState(
    data?.state ?? data?.status ?? data?.value ?? data,
    'off'
  );
}

export const electricBulbNode = {
  type: 'electric-bulb',
  label: '电灯',
  category: 'custom',
  icon: '/assets/icons/电灯.png',
  defaults: {
    endpoint: {
      type: 'string',
      default: ''
    },
    method: { type: 'string', default: 'GET' },
    pollInterval: { type: 'number', default: 3000 },
    initialState: { type: 'string', default: 'off' },
    brightness: { type: 'number', default: 1 }
  },
  init(config = {}, meta) {
    const pollInterval = Math.max(500, config.pollInterval || 3000);
    let pollTimer = null;
    let currentState = normalizeState(config.initialState, 'off');

    const emitState = (send) => {
      send({
        payload: currentState === 'on',
        state: currentState,
        brightness: config.brightness ?? 1,
        timestamp: Date.now()
      });
    };

    const poll = async (send) => {
      if (!config.endpoint) return;
      try {
        const method = (config.method || 'GET').toUpperCase();
        currentState = await fetchBulbState(config.endpoint, method);
        emitState(send);
      } catch (error) {
        console.error('[electric-bulb] 轮询失败:', error);
      }
    };

    return {
      settings: {
        endpoint: config.endpoint || '',
        method: (config.method || 'GET').toUpperCase(),
        pollInterval,
        brightness: config.brightness ?? 1
      },
      meta,
      start(send) {
        emitState(send);
        if (config.endpoint) {
          pollTimer = setInterval(() => poll(send), pollInterval);
          console.log(
            `[electric-bulb] 开始轮询灯状态，间隔 ${pollInterval}ms`
          );
        }
      },
      stop() {
        if (pollTimer) {
          clearInterval(pollTimer);
          pollTimer = null;
          console.log('[electric-bulb] 停止轮询');
        }
      }
    };
  },
  async onMessage(instance, msg, send, done) {
    try {
      let newState = normalizeState(
        msg.state ?? msg.payload ?? instance.settings?.initialState,
        'off'
      );
      if (instance.settings?.endpoint) {
        newState = await fetchBulbState(
          instance.settings.endpoint,
          instance.settings.method
        );
      }
      send({
        ...msg,
        payload: newState === 'on',
        state: newState,
        timestamp: Date.now()
      });
      done && done();
    } catch (error) {
      console.error('[electric-bulb] 处理消息失败:', error);
      done && done(error);
    }
  }
};


