import axios from 'axios';

export const API_BASE_URL = 'http://localhost:4001';

const API = axios.create({ baseURL: API_BASE_URL });
export const getFlows = () => API.get('/flows').then(r => r.data);
export const putFlows = (flow) => API.put('/flows', flow);
export const deploy = (flow) => API.post('/deploy', flow || null);
export const getNodes = () => API.get('/nodes').then(r => r.data);
export const getLogs = () => API.get('/logs').then(r => r.data);
export const triggerNode = (nodeId) => API.post(`/trigger/${nodeId}`);


