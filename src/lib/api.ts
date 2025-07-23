import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL 
  ? `${import.meta.env.VITE_API_URL}/api` 
  : 'https://electric-assist-chat.lovable.app/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});
console.log("API_BASE_URL", API_BASE_URL);

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  login: (email: string, password: string) => 
    api.post('/auth/login-admin', { phone: email, password }),
  sendOtp: (phone: string, email?: string) => 
    api.post('/auth/send-otp', { phone, email }),
  verifyOtp: (phone: string, otpCode: string) => 
    api.post('/auth/verify-otp', { phone, otpCode }),
  register: (data: { name: string; email: string; phone: string }) =>
    api.post('/auth/register-admin', data),
};

// Chat API
export const chatAPI = {
  getChats: (params?: { page?: number; limit?: number; search?: string }) =>
    api.get('/chats', { params }),
  getChat: (id: string) => 
    api.get(`/chats/${id}`),
  createChat: (data: { title: string }) => 
    api.post('/chats', data),
  sendMessage: (chatId: string, data: { content: string; attachmentPath?: string; attachmentName?: string }) =>
    api.post(`/chats/${chatId}/messages`, data),
  markUnsatisfactory: (messageId: string) =>
    api.put(`/chats/messages/${messageId}/unsatisfactory`),
  escalateChat: (chatId: string, data: { reason: string }) =>
    api.put(`/chats/${chatId}/escalate`, data),
};

// FAQ API
export const faqAPI = {
  getFaqs: (params?: { page?: number; limit?: number; search?: string; isActive?: boolean }) =>
    api.get('/faqs', { params }),
  getFaq: (id: string) => 
    api.get(`/faqs/${id}`),
  createFaq: (data: { question: string; answer: string; keywords: string[] }) =>
    api.post('/faqs', data),
  updateFaq: (id: string, data: { question?: string; answer?: string; keywords?: string[]; isActive?: boolean }) =>
    api.put(`/faqs/${id}`, data),
  deleteFaq: (id: string) =>
    api.delete(`/faqs/${id}`),
  seedFaqs: () =>
    api.post('/faqs/seed'),
};

// Upload API
export const uploadAPI = {
  uploadFile: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};

export default api;