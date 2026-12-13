import axios from 'axios';

/**
 * Pre-configured Axios instance
 * Automatically includes credentials (session cookies) and sets default base URL
 */
const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  timeout: 10000
});

// Response interceptor for consistent error extraction
axiosClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const errorData = error.response?.data || {
      success: false,
      message: error.message || 'Network communication error. Please check your connection.'
    };
    return Promise.reject(errorData);
  }
);

export default axiosClient;
