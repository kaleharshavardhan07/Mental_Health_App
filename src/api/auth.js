import apiClient from './client';

export const signup = (name, email, password, age, gender) =>
  apiClient.post('/api/auth/signup', { name, email, password, age, gender });

export const login = (email, password) =>
  apiClient.post('/api/auth/login', { email, password });

export const logout = () => apiClient.post('/api/auth/logout');

export const acceptConsent = () => apiClient.post('/api/auth/consent/accept');

export const getMe = () => apiClient.get('/api/auth/me');
