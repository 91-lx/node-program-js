export const httpInNode = {
  type: 'http-in',
  label: 'HTTP In',
  category: 'network',
  defaults: { method: { type: 'string', default: 'get' }, path: { type: 'string', default: '/ping' } },
  init(config) { return { config }; },
  async onMessage(instance, msg, send, done) {
    // 交给路由层处理，http-in 本身不转发
    done && done();
  }
};


