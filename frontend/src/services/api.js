// ─────────────────────────────────────────────────────────
// API Service  (services/api.js)
// ─────────────────────────────────────────────────────────
// Central axios instance configured to talk to our Express
// backend.  Every component imports from here instead of
// hard-coding URLs.
// ─────────────────────────────────────────────────────────

import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000',   // our Express server
  headers: { 'Content-Type': 'application/json' },
});

// ── Materials API ───────────────────────────────────────
export const getAllMaterials  = ()           => API.get('/materials');
export const getMaterialById  = (id)        => API.get(`/materials/${id}`);
export const addMaterial      = (data)      => API.post('/materials', data);
export const updateMaterial   = (id, data)  => API.put(`/materials/${id}`, data);
export const deleteMaterial   = (id)        => API.delete(`/materials/${id}`);

// ── Voice Assistant API ─────────────────────────────────
export const sendVoiceAudio = (formData) =>
  API.post('/voice/transcribe', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const sendTextCommand = (text) =>
  API.post('/voice/command', { text });

// ── Amazon Polly (text-to-speech) ───────────────────────
export const speakText = (text, voice = 'Joanna') =>
  API.post('/voice/speak', { text, voice }, { responseType: 'blob' });

export const getPollyVoices = () =>
  API.get('/voice/voices');

// ── Reports API ─────────────────────────────────────────
export const getAnalyticsReport = (params = {}) =>
  API.get('/reports/analytics', { params });

export const exportReport = (params = {}) =>
  API.get('/reports/export', { params });

// ── Users API ───────────────────────────────────────────
export const getAllUsers = () =>
  API.get('/users');

export const getUserStats = () =>
  API.get('/users/stats');

export const createUser = (userData) =>
  API.post('/users', userData);

export const updateUser = (id, userData) =>
  API.put(`/users/${id}`, userData);

export const deleteUser = (id) =>
  API.delete(`/users/${id}`);

export const getRolesAndPermissions = () =>
  API.get('/users/roles');

// ── Security API ────────────────────────────────────────
export const getSecurityMetrics = (params = {}) =>
  API.get('/security/metrics', { params });

export const getAuditLogs = (params = {}) =>
  API.get('/security/audit-logs', { params });

export const getSecurityAlerts = () =>
  API.get('/security/alerts');

export const createAuditLog = (logData) =>
  API.post('/security/audit-log', logData);

export const getComplianceStatus = () =>
  API.get('/security/compliance');

// ── Blockchain API ──────────────────────────────────────
export const getBlockchain = (params = {}) =>
  API.get('/security/blockchain', { params });

export const validateBlockchain = () =>
  API.get('/security/blockchain/validate');

export const recordToBlockchain = (data) =>
  API.post('/security/blockchain/record', data);

export default API;
