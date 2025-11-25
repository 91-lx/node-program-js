export const httpResponseNode = {
  type: 'http-response',
  label: 'HTTP Response',
  category: 'network',
  defaults: {},
  init() { return {}; },
  async onMessage(instance, msg, send, done) {
    // 由外层 HTTP 路由对接 Express res 对象，这里仅占位
    done && done();
  }
};


