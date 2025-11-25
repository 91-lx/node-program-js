// 远程通联节点：简单调用后端接口并把结果反馈到流程中

const hasFetch = typeof fetch === 'function';

function serializePayload(payload) {
  if (payload === undefined || payload === null) {
    return JSON.stringify({});
  }
  if (typeof payload === 'string') {
    return payload;
  }
  try {
    return JSON.stringify(payload);
  } catch {
    return JSON.stringify({ value: payload });
  }
}

async function callRemote({ endpoint, method, body }) {
  if (!endpoint) throw new Error('未配置 endpoint');
  if (!hasFetch) throw new Error('当前 Node.js 版本不支持 fetch，请升级到 18+');

  const options = {
    method,
    headers: { 'Content-Type': 'application/json' }
  };
  if (body !== undefined) {
    options.body = body;
  }

  const res = await fetch(endpoint, options);

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`[telecommunication] HTTP ${res.status} ${res.statusText}: ${text}`);
  }

  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return res.json();
  }
  return res.text();
}

export const telecommunicationNode = {
  type: 'telecommunication',
  label: '远程',
  category: 'custom',
  icon: '/assets/icons/远程.png',
  defaults: {
    endpoint: { type: 'string', default: 'http://localhost:5005/api/remote' },
    method: { type: 'string', default: 'POST' },
    forwardPayload: { type: 'boolean', default: true }
  },
  init(config = {}, meta) {
    return {
      settings: {
        endpoint: config.endpoint || 'http://localhost:5005/api/remote',
        method: (config.method || 'POST').toUpperCase(),
        forwardPayload:
          typeof config.forwardPayload === 'boolean' ? config.forwardPayload : true
      },
      meta
    };
  },
  async onMessage(instance, msg, send, done) {
    const { endpoint, method, forwardPayload } = instance.settings;
    try {
      const body = method === 'GET' ? undefined : serializePayload(msg?.payload);
      const result = await callRemote({ endpoint, method, body });
      const nextMsg = forwardPayload
        ? { ...msg, remote: result }
        : { payload: result };
      send(nextMsg);
      done?.();
    } catch (error) {
      console.error('[telecommunication] 调用后台失败:', error);
      done?.(error);
    }
  }
};


