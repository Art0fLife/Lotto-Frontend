import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:7001';
const TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const DEVICE_KEY = 'device_id';
const USER_DATA_KEY = 'user_data';
const REMEMBER_ME_KEY = 'remember_me';

// Auth tokens and user_data are stored in sessionStorage (per-tab) so multiple
// users can be logged in simultaneously in different browser tabs on the same device.
// When "remember me" is checked, tokens are also mirrored to localStorage so the
// session can be restored automatically when the user opens a new tab.

function generateDeviceId() {
  if (typeof window !== 'undefined' && typeof window.crypto?.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }

  return `device-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export function getOrCreateDeviceId() {
  if (typeof window === 'undefined') {
    return 'server-device';
  }

  // Keep device id tab-scoped so different tabs can hold different user sessions.
  const existingDeviceId = sessionStorage.getItem(DEVICE_KEY);
  if (existingDeviceId) {
    return existingDeviceId;
  }

  const newDeviceId = generateDeviceId();
  sessionStorage.setItem(DEVICE_KEY, newDeviceId);
  return newDeviceId;
}

export function setStoredDeviceId(deviceId: string, rememberMe = false) {
  if (typeof window === 'undefined') return;
  sessionStorage.setItem(DEVICE_KEY, deviceId);
  if (rememberMe) {
    localStorage.setItem(DEVICE_KEY, deviceId);
  } else {
    localStorage.removeItem(DEVICE_KEY);
  }
}

function redirectToLogin() {
  if (typeof window === 'undefined') return;
  if (window.location.pathname === '/login') return;
  window.location.href = '/login';
}

function isAuthFreeEndpoint(url?: string): boolean {
  if (!url) return false;
  return url.includes('/api/auth/login');
}

let isRefreshing = false;
let queuedRequests: Array<(token: string | null) => void> = [];
let pendingRequestCount = 0;
let loadingSubscribers: Array<(isLoading: boolean) => void> = [];

function notifyLoadingSubscribers() {
  const isLoading = pendingRequestCount > 0;
  // Defer notifications to a microtask so subscriber state updates
  // don't run synchronously during another component's render.
  Promise.resolve().then(() => {
    loadingSubscribers.forEach((callback) => callback(isLoading));
  });
}

export function startGlobalLoading() {
  pendingRequestCount += 1;
  notifyLoadingSubscribers();
}

export function finishGlobalLoading() {
  if (pendingRequestCount > 0) {
    pendingRequestCount -= 1;
  }
  notifyLoadingSubscribers();
}

export function subscribeGlobalLoading(callback: (isLoading: boolean) => void) {
  loadingSubscribers.push(callback);
  callback(pendingRequestCount > 0);

  return () => {
    loadingSubscribers = loadingSubscribers.filter((subscriber) => subscriber !== callback);
  };
}

export function setAuthTokens(accessToken: string, refreshToken: string, rememberMe = false) {
  sessionStorage.setItem(TOKEN_KEY, accessToken);
  sessionStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  if (rememberMe) {
    localStorage.setItem(TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  } else {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  }
}

export function clearAuthTokens() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(REFRESH_TOKEN_KEY);
  sessionStorage.removeItem(DEVICE_KEY);
  sessionStorage.removeItem(USER_DATA_KEY);
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(DEVICE_KEY);
  localStorage.removeItem(USER_DATA_KEY);
  localStorage.removeItem(REMEMBER_ME_KEY);
}


// Reads user_data from sessionStorage first, then localStorage (for remember-me restore).
export function getStoredUserData(): string | null {
  if (typeof window === 'undefined') return null;
  return sessionStorage.getItem(USER_DATA_KEY) || localStorage.getItem(USER_DATA_KEY);
}

// Writes user_data to sessionStorage. If rememberMe=true, also persists to localStorage.
export function setStoredUserData(data: string, rememberMe = false) {
  if (typeof window === 'undefined') return;
  sessionStorage.setItem(USER_DATA_KEY, data);
  if (rememberMe) {
    localStorage.setItem(USER_DATA_KEY, data);
  } else {
    localStorage.removeItem(USER_DATA_KEY);
  }
}

function resolveQueue(token: string | null) {
  queuedRequests.forEach((callback) => callback(token));
  queuedRequests = [];
}

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

const refreshClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  startGlobalLoading();

  if (typeof window !== 'undefined') {
    const token = sessionStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    finishGlobalLoading();
    return response;
  },
  async (error) => {
    finishGlobalLoading();

    if (typeof window === 'undefined') {
      return Promise.reject(error);
    }

    const originalRequest = error?.config;
    const isUnauthorized = error?.response?.status === 401;
    // Check sessionStorage first; fall back to localStorage (remember-me scenario)
    const refreshToken = sessionStorage.getItem(REFRESH_TOKEN_KEY) || localStorage.getItem(REFRESH_TOKEN_KEY);
    const requestUrl = String(originalRequest?.url || '');
    const shouldSkipAutoRedirect = isAuthFreeEndpoint(requestUrl);

    if (!isUnauthorized || !originalRequest || originalRequest._retry || !refreshToken) {
      if (isUnauthorized && !shouldSkipAutoRedirect) {
        clearAuthTokens();
        redirectToLogin();
      }
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        queuedRequests.push((newToken) => {
          if (!newToken) {
            reject(error);
            return;
          }
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          resolve(api(originalRequest));
        });
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const response = await refreshClient.post('/api/auth/refresh', {
        deviceId: getOrCreateDeviceId(),
        refreshToken,
      });

      const newAccessToken = response.data?.access_token;
      const newRefreshToken = response.data?.refresh_token;

      if (!newAccessToken || !newRefreshToken) {
        throw new Error('Invalid refresh response');
      }

      const rememberMe = localStorage.getItem(REMEMBER_ME_KEY) === '1';
      setAuthTokens(newAccessToken, newRefreshToken, rememberMe);
      resolveQueue(newAccessToken);

      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      return api(originalRequest);
    } catch (refreshError) {
      clearAuthTokens();
      resolveQueue(null);

      if (!shouldSkipAutoRedirect) {
        redirectToLogin();
      }

      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);

export default api;
