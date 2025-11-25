//流程存储，负责读写流程定义文件


import { promises as fs } from 'fs';
import path from 'path';

const dataDir = path.resolve(process.cwd(), 'data');
const flowFile = path.join(dataDir, 'flows.json');

//确保data目录存在,不存在自己创建

async function ensureDir() {
  await fs.mkdir(dataDir, { recursive: true });
}

export async function readFlows() {
  await ensureDir();
  try {
    const buf = await fs.readFile(flowFile, 'utf8');
    return JSON.parse(buf);
  } catch (e) {
    if (e.code === 'ENOENT') return { id: 'flow-1', label: 'Default', nodes: [] };
    throw e;
  }
}

export async function writeFlows(flow) {
  await ensureDir();
  await fs.writeFile(flowFile, JSON.stringify(flow, null, 2), 'utf8');
}


