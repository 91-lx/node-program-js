// 温度计节点：实时显示锅炉温度，支持轮询获取数据并动态更新

const hasFetch = typeof fetch === 'function';

async function fetchTemperature(endpoint, method = 'GET') {
  if (!hasFetch) {
    throw new Error('当前 Node.js 版本不支持 fetch，请升级到 18+');
  }

  try {
    const res = await fetch(endpoint, {
      method,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ${res.statusText}`);
    }

    const data = await res.json();
    // 支持多种数据格式：{ temperature: 75 } 或 { value: 75 } 或直接是数字
    return data.temperature ?? data.value ?? data ?? 0;
  } catch (error) {
    console.error('[thermometer] 获取温度失败:', error);
    throw error;
  }
}

export const thermometerNode = {
  type: 'thermometer',
  label: '温度计',
  category: 'custom',
  icon: '/assets/icons/温度计.png', // 如果有图标文件的话
  defaults: {
    endpoint: {
      type: 'string',
      default: 'http://localhost:5005/api/boiler/temperature'
    },
    method: { type: 'string', default: 'GET' },
    pollInterval: {
      type: 'number',
      default: 2000
    }, // 轮询间隔（毫秒）
    minTemp: { type: 'number', default: 0 },
    maxTemp: { type: 'number', default: 100 },
    dataPath: {
      type: 'string',
      default: 'temperature'
    } // JSON 路径，如 "data.temperature"
  },
  init(config = {}, meta) {
    const pollInterval = Math.max(500, config.pollInterval || 2000); // 最少 500ms
    let pollTimer = null;
    let lastTemperature = null;

    // 轮询函数
    const poll = async (send) => {
      try {
        const method = (config.method || 'GET').toUpperCase();
        const temp = await fetchTemperature(config.endpoint, method);
        lastTemperature = temp;

        // 发送温度数据到下游节点
        send({
          payload: temp,
          temperature: temp,
          timestamp: Date.now()
        });
      } catch (error) {
        console.error('[thermometer] 轮询失败:', error);
      }
    };

    return {
      settings: {
        endpoint: config.endpoint || 'http://localhost:5005/api/boiler/temperature',
        method: (config.method || 'GET').toUpperCase(),
        pollInterval,
        minTemp: config.minTemp ?? 0,
        maxTemp: config.maxTemp ?? 100,
        dataPath: config.dataPath || 'temperature'
      },
      meta,
      lastTemperature,
      start(send) {
        // 立即获取一次
        poll(send);
        // 设置定时轮询
        pollTimer = setInterval(() => poll(send), pollInterval);
        console.log(`[thermometer] 开始轮询温度，间隔: ${pollInterval}ms`);
      },
      stop() {
        if (pollTimer) {
          clearInterval(pollTimer);
          pollTimer = null;
          console.log('[thermometer] 停止轮询');
        }
      }
    };
  },
  async onMessage(instance, msg, send, done) {
    // 如果收到上游消息，可以触发一次温度获取
    try {
      const method = instance.settings.method;
      const temp = await fetchTemperature(instance.settings.endpoint, method);
      instance.lastTemperature = temp;
      send({
        ...msg,
        payload: temp,
        temperature: temp,
        timestamp: Date.now()
      });
      done && done();
    } catch (error) {
      console.error('[thermometer] 获取温度失败:', error);
      done && done(error);
    }
  }
};

