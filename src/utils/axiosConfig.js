// axiosConfig.js
import axios from "axios";
import { toast } from "react-hot-toast";

const BASEURL = import.meta.env.VITE_BASE_URL;

// Create axios instance
const api = axios.create({
  baseURL: BASEURL,
  withCredentials: true, // Always send cookies
  timeout: 30000, // 30 second timeout
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // You can add any request modifications here if needed
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Response interceptor to handle auth errors globally
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Handle authentication errors
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // Import store dynamically to avoid circular dependencies
      const { default: useUserStore } = await import("../store/useAuthStore");
      const { clearAuthState } = useUserStore.getState();

      // Clear auth state
      clearAuthState();

      // Show error message
      toast.error("Session expired. Please login again.");

      // Redirect to login
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }

      return Promise.reject(error);
    }

    // Handle other HTTP errors
    if (error.response?.status === 403) {
      toast.error("Access denied. You do not have permission to perform this action.");
    } else if (error.response?.status === 404) {
      toast.error("Resource not found.");
    } else if (error.response?.status >= 500) {
      toast.error("Server error. Please try again later.");
    }

    return Promise.reject(error);
  },
);

export default api;

// For backward compatibility, also export as named export
export { api };
