// services/api.js — Axios API client
//
// All API calls go through this file.
// The base URL points to our FastAPI backend.
// Using the Vite proxy, "/api" prefix gets stripped and forwarded to localhost:8000

import axios from 'axios'

// Create an axios instance with default settings
const api = axios.create({
  baseURL: '/api',            // All requests go to /api/* which Vite proxies to FastAPI
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,             // 30 second timeout (AI calls can be slow)
})

// ─────────────────────────────────────────────
// HCP API Calls
// ─────────────────────────────────────────────

export const hcpApi = {
  // Get all HCPs
  getAll: () => api.get('/hcp'),
  
  // Get one HCP by ID
  getById: (id) => api.get(`/hcp/${id}`),
  
  // Search HCPs by name
  search: (name) => api.get('/hcp/search', { params: { name } }),
  
  // Create a new HCP
  create: (data) => api.post('/hcp', data),
}

// ─────────────────────────────────────────────
// Interaction API Calls
// ─────────────────────────────────────────────

export const interactionApi = {
  // Get all interactions
  getAll: () => api.get('/interaction'),
  
  // Get one by ID
  getById: (id) => api.get(`/interaction/${id}`),
  
  // Create new interaction (used by both form and AI)
  create: (data) => api.post('/interaction', data),
  
  // Update existing interaction
  update: (id, data) => api.put(`/interaction/${id}`, data),
  
  // Delete interaction
  delete: (id) => api.delete(`/interaction/${id}`),
}

// ─────────────────────────────────────────────
// AI Chat API Calls
// ─────────────────────────────────────────────

export const chatApi = {
  // Send a message to the AI agent
  sendMessage: (message, conversationHistory = []) =>
    api.post('/chat', {
      message,
      conversation_history: conversationHistory,
    }),
}

export default api
