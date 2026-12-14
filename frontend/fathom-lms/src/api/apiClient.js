import axios from "axios";
import { clearSessionHint, hasSessionHint } from "./sessionHint";

const HTTP_BAD_REQUEST = 400;

const isLogging = false;

const baseURL =
  import.meta.env.VITE_BACKEND_API_BASE_URL || "http://localhost:8000/";

const apiClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});
export default apiClient;

let onLogoutCallback = () => {
  window.location.href = "/sign-in";
};

export const refreshClient = axios.create({
  baseURL,
  withCredentials: true,
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve();
    }
  });
  failedQueue = [];
};

const endSession = (originalRequest) => {
  clearSessionHint();
  if (!originalRequest.url.includes("/auth/user")) {
    onLogoutCallback();
  }
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      originalRequest.url.includes("/auth/login") ||
      originalRequest.url.includes("/auth/token/refresh")
    ) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (!hasSessionHint()) {
        endSession(originalRequest);
        return Promise.reject(error);
      }
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(() => apiClient(originalRequest))
          .catch((error) => Promise.reject(error));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        await refreshClient.post("/api/users/auth/token/refresh");

        processQueue(null);

        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError);
        endSession(originalRequest);
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export function logResponse(response) {
  if (isLogging) {
    console.log("Status: ", response.status);
    console.log("Data: ", JSON.stringify(response.data));
  }
}

export function isRequestCanceled(error) {
  return axios.isCancel(error);
}

export function isClientError(error) {
  return axios.isAxiosError(error);
}

export function getFieldErrors(error) {
  if (error.response?.status === HTTP_BAD_REQUEST && error.response.data) {
    return error.response.data;
  }
  return null;
}
