import axios from 'axios';

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://vistraa-backend.onrender.com/api/v1';

const API = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

API.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('vistraa_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export const loginUser = async (email, password) => {
  const response = await API.post('/auth/login', { email, password });
  return response.data;
};

export const registerUser = async (fullName, email, password) => {
  const response = await API.post('/auth/register', { fullName, email, password, role: 'USER' });
  return response.data;
};

export const fetchProducts = async () => {
  const response = await API.get('/products');
  return response.data;
};

export const saveUserDesign = async (designPayload) => {
  const response = await API.post('/designs', designPayload);
  return response.data;
};

export const fetchUserDesigns = async (email) => {
  const response = await API.get(`/designs/user/${encodeURIComponent(email)}`);
  return response.data;
};

export const deleteUserDesign = async (id) => {
  await API.delete(`/designs/${id}`);
};

export const fetchUserOrders = async (email) => {
  const response = await API.get(`/orders/user/${encodeURIComponent(email)}`);
  return response.data;
};

export const generateFabricPattern = async (textPrompt) => {
  try {
    const response = await API.post('/fabric/generate', { text_prompt: textPrompt });
    return response.data;
  } catch (error) {
    console.error('API Error:', error.response?.data || error.message);
    throw error.response?.data?.message || 'Failed to generate pattern from backend service.';
  }
};

export default API;
