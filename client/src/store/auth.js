import { create } from 'zustand';
import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000' });

export const useAuthStore = create((set,get)=>({
  token: localStorage.getItem('token')||null,
  user: JSON.parse(localStorage.getItem('user')||'null'),
  async login(email,password){
    const { data } = await api.post('/api/auth/login',{email,password});
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    set({ token: data.token, user: data.user });
  },
  logout(){ localStorage.removeItem('token'); localStorage.removeItem('user'); set({ token:null, user:null }); },
  authHeaders(){ const t = get().token; return t? { Authorization: `Bearer ${t}` } : {}; }
}));

export const apiClient = {
  async get(path){ const headers = useAuthStore.getState().authHeaders(); return api.get(path,{ headers }); },
  async post(path, body){ const headers = useAuthStore.getState().authHeaders(); return api.post(path, body, { headers }); }
};
