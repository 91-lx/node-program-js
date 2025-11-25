//节点注册表，用于管理所有内置和自定义节点

const defs = new Map();
export function register(def) { defs.set(def.type, def); }
export function get(type) { return defs.get(type); }
export function list() { return Array.from(defs.values()); }
export const registry = { register, get, list };


