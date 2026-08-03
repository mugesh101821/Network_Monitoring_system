import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export const getDevices = () => api.get('/devices').then(r => r.data);
export const getDevice = (id) => api.get(`/devices/${id}`).then(r => r.data);
export const addDevice = (device) => api.post('/devices', device).then(r => r.data);
export const updateDevice = (id, device) => api.put(`/devices/${id}`, device).then(r => r.data);
export const deleteDevice = (id) => api.delete(`/devices/${id}`).then(r => r.data);

export const getLogs = () => api.get('/logs').then(r => r.data);
export const getLogsForDevice = (deviceId) => api.get(`/logs/device/${deviceId}`).then(r => r.data);

export const getAlerts = () => api.get('/alerts').then(r => r.data);
export const resolveAlert = (id) => api.put(`/alerts/${id}/resolve`).then(r => r.data);

export const getReport = (period) => api.get(`/reports?period=${period}`).then(r => r.data);

export default api;
