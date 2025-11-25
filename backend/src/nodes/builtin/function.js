//函数节点，允许通过自定义 JavaScript 代码处理流经的消息，实现灵活的业务逻辑处理



import vm from 'node:vm';

export const functionNode = {
  type: 'function',
  label: 'Function',
  category: 'function',
  defaults: { code: { type: 'string', default: 'return msg;' } },
  init(config) { return { code: (config && config.code) || 'return msg;' }; },
  async onMessage(instance, msg, send, done) {
    const sandbox = { msg, console: { log: (...a) => console.log('[fn]', ...a) } };
    const context = vm.createContext(sandbox, { name: 'fn' });
    const script = new vm.Script(`(async function(){ ${instance.code} })()`);
    try {
      const result = await script.runInContext(context, { timeout: 1000 });
      const out = (await result) ?? sandbox.msg;
      send(out);
      done && done();
    } catch (e) {
      console.error('function node error:', e && e.message ? e.message : e);
      done && done(e);
    }
  }
};


