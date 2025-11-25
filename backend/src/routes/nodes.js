import { Router } from 'express';
import { registry } from '../nodes/registry.js';
import { register } from '../nodes/registry.js';
import { injectNode } from '../nodes/builtin/inject.js';
import { debugNode } from '../nodes/builtin/debug.js';
import { functionNode } from '../nodes/builtin/function.js';
import { httpInNode } from '../nodes/builtin/http-in.js';
import { httpResponseNode } from '../nodes/builtin/http-response.js';
import { engine } from '../engine/flowEngine.js';
import { modularServiceNode } from '../nodes/custom/modular-service.js';
import { thermometerNode } from '../nodes/custom/thermometer.js';
import { electricBulbNode } from '../nodes/custom/electric-bulb.js';
import { telecommunicationNode } from '../nodes/custom/telecommunication.js';
import { fanNode } from '../nodes/custom/fan.js';


// 首次加载时注册内置节点，并将注册表注入引擎
if (!registry.get('inject')) {
  register(injectNode);
  register(debugNode);
  register(functionNode);
  register(httpInNode);
  register(httpResponseNode);
  register(modularServiceNode);
  register(thermometerNode);
  register(electricBulbNode);
  register(telecommunicationNode);
  register(fanNode);
  engine.setRegistry(registry);
}

export const nodesRouter = Router();
nodesRouter.get('/', (req, res) => {
  res.json(registry.list().map(d => ({
    type: d.type,
    label: d.label,
    category: d.category,
    defaults: d.defaults,
    icon: d.icon
  })));
});


