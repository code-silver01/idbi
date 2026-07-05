// Sarathi — API Client Utility

const API_BASE = import.meta.env.VITE_API_URL || '';

export async function apiCall(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    headers: { 'Content-Type': 'application/json' },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined
  };

  const response = await fetch(url, config);
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: response.statusText }));
    throw new Error(error.error || 'API request failed');
  }
  return response.json();
}

// Chat
export const sendMessage = (customerId, message, channel = 'app', language = 'en') =>
  apiCall('/api/chat/message', { method: 'POST', body: { customerId, message, channel, language } });

export const getChatHistory = (customerId) =>
  apiCall(`/api/chat/history/${customerId}`);

// Customers
export const getCustomers = () => apiCall('/api/customers');
export const getCustomer = (customerId) => apiCall(`/api/customers/${customerId}`);

// Dashboard
export const getDashboardOverview = () => apiCall('/api/dashboard/overview');
export const getAcquisitionData = () => apiCall('/api/dashboard/acquisition');
export const getAdoptionData = () => apiCall('/api/dashboard/adoption');
export const getEngagementData = () => apiCall('/api/dashboard/engagement');
export const getComplianceData = () => apiCall('/api/dashboard/compliance');

// Demo
export const demoReset = () => apiCall('/api/demo/reset', { method: 'POST' });
export const demoStep = () => apiCall('/api/demo/step', { method: 'POST' });
export const demoRunAll = () => apiCall('/api/demo/run-all', { method: 'POST' });
export const getDemoState = () => apiCall('/api/demo/state');
export const getDemoSteps = () => apiCall('/api/demo/steps');
