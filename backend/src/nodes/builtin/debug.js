const buffer = [];

export const debugNode = {
  type: 'debug',
  label: 'Debug',
  category: 'common',
  defaults: {},
  init() { return {}; },
  async onMessage(instance, msg, send, done) {
    buffer.push({ ts: Date.now(), msg });
    console.log('[debug]', msg);
    done && done();
  },
  pull() { return buffer.splice(0, buffer.length); }
};


