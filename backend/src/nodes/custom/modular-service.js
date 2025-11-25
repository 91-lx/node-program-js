// 模块化业务节点：示例如何通过端口调用已有后台系统
// 该节点会把上游消息转发给您的专有接口，并把返回结果继续送到流程下游

const hasFetch = typeof fetch === 'function';

function buildPayload(template, msg) {
  try {
    if (!template) {
      return JSON.stringify(msg?.payload ?? {});
    }
    // 简单的模板替换：将 {{payload}} 替换成 JSON 字符串
    return template.replace(
      /{{\s*payload\s*}}/g,
      JSON.stringify(msg?.payload ?? {})
    );
  } catch (error) {
    console.warn('[modular-service] 载荷模板渲染失败，回退到原始 payload', error);
    return JSON.stringify(msg?.payload ?? {});
  }
}

async function callBackend({ endpoint, method, body }) {
  if (!hasFetch) {
    throw new Error(
      '当前 Node.js 版本不支持 fetch，请升级到 18+ 或自行引入 node-fetch'
    );
  }

  const res = await fetch(endpoint, {
    method,
    headers: {
      'Content-Type': 'application/json'
    },
    body
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(
      `[modular-service] HTTP ${res.status} ${res.statusText}: ${text}`
    );
  }

  // 如果接口不返回 JSON，也不会抛错，直接返回文本
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return res.json();
  }
  return res.text();
}

export const modularServiceNode = {
  type: 'modular-service',
  label: '模块化',
  category: 'custom',
  icon: '/assets/icons/模块化.png',
  defaults: {
    endpoint: {
      type: 'string',
      default: 'http://localhost:5005/api/modules/execute'
    },
    method: { type: 'string', default: 'POST' },
    payloadTemplate: {
      type: 'string',
      default: '{"moduleId":"A-01","inputs":{{payload}}}'
    },
    forwardPayload: { type: 'boolean', default: true }
  },
  init(config = {}, meta) {
    const method = (config.method || 'POST').toUpperCase();
    return {
      settings: {
        endpoint: config.endpoint || 'http://localhost:5005/api/modules/execute',
        method,
        payloadTemplate:
          config.payloadTemplate ||
          '{"moduleId":"A-01","inputs":{{payload}}}',
        forwardPayload:
          typeof config.forwardPayload === 'boolean'
            ? config.forwardPayload
            : true
      },
      meta
    };
  },
  async onMessage(instance, msg, send, done) {
    const { endpoint, method, payloadTemplate, forwardPayload } =
      instance.settings;
    try {
      const body = method === 'GET' ? undefined : buildPayload(payloadTemplate, msg);
      const result = await callBackend({ endpoint, method, body });
      const nextMsg = forwardPayload
        ? { ...msg, backend: result }
        : { payload: result };
      send(nextMsg);
      done && done();
    } catch (error) {
      console.error('[modular-service] 调用后台失败', error);
      done && done(error);
    }
  }
};


