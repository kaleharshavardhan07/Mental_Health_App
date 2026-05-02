import axios from 'axios';

// We now use the .env file to manage the API URL.
// If the variable isn't set, it falls back to localhost for web testing.
export const BASE_URL = process.env.EXPO_PUBLIC_API_URL ;

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Intercept responses to surface error messages neatly
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.error ||
      error?.message ||
      'An unexpected error occurred';
    return Promise.reject(new Error(message));
  }
);

export default apiClient;
