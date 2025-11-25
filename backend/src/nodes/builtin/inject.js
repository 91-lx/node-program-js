//注入节点，主动触发流程


export const injectNode = {
  type: 'inject',
  label: 'Inject',
  category: 'common',
  defaults: {
    payload: { type: 'string', default: 'hello' },
    intervalMs: { type: 'number', default: 0 }
  },
  init(config, ctx) {
    let timer = null;
    return {
      start(send) {
        const { intervalMs = 0, payload = 'hello' } = config || {};
        if (intervalMs > 0) {
          timer = setInterval(() => send({ payload }), intervalMs);
        }
      },
      stop() { if (timer) clearInterval(timer); },
      click(send) { send({ payload: (config && config.payload) || 'hello' }); }
    };
  },
  async onMessage(instance, msg, send) {
    send(msg);
  }
};


