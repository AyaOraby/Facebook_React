import axios from 'axios';

const API_BASE_URL = "https://tarmeezacademy.com/api/v1";

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (username, password) => 
    api.post('/login', { username, password }),
  
  register: (formData) => 
    api.post('/register', formData),
  
  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
};

// Posts API
export const postsAPI = {
  getAll: (page = 1, limit = 10) => 
    api.get(`/posts?limit=${limit}&page=${page}`),
  
  getById: (id) => api.get(`/posts/${id}`),
  
  getUserPosts: (userId) => api.get(`/users/${userId}/posts`),
  
  create: (formData) => api.post('/posts', formData),
  
  update: (id, formData) => {
    formData.append('_method', 'put');
    return api.post(`/posts/${id}`, formData);
  },
  
  delete: (id) => api.delete(`/posts/${id}`),
};

// Users API
export const usersAPI = {
  getById: (id) => api.get(`/users/${id}`),
  
  update: (id, formData) => {
    formData.append('_method', 'put');
    return api.post(`/users/${id}`, formData);
  },
};

// Comments API
export const commentsAPI = {
  getByPost: (postId) => api.get(`/posts/${postId}/comments`),
  
  create: (postId, body) => api.post(`/posts/${postId}/comments`, { body }),
  
  delete: (commentId) => api.delete(`/comments/${commentId}`),
};

export default api;