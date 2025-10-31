// utils/api.ts
import axios, { type AxiosRequestConfig, type Method } from 'axios';
import toast from 'react-hot-toast';
import { getAccessToken, clearTokens } from './tokenUtils';
import { refreshToken as doRefresh } from './refreshToken';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

export interface ApiRequestOptions {
  url: string;
  method?: Method;
  data?: any;
  params?: any;
  headers?: Record<string, string>;
  withAuth?: boolean;
}

export async function apiRequest<T = any>({
  url,
  method = 'GET',
  data,
  params,
  headers,
  withAuth = true,
}: ApiRequestOptions): Promise<T> {
  try {
    let token = withAuth ? getAccessToken() : null;
    
    if (withAuth && !token) {
      try {
        const newToken = await doRefresh();
        token = newToken;
      } catch {
        clearTokens();
        toast.error('Session expired, please log in again.');
        throw new Error('Authentication expired');
      }
    }

    const config: AxiosRequestConfig = {
      baseURL: API_BASE_URL,
      url,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...headers,
      },
      params,
      data,
    };

    const response = await axios.request<T>(config);
    return response.data;
  } catch (err: any) {
    // Handle 401 errors by attempting token refresh
    if (err.response?.status === 401 && withAuth) {
      try {
        await doRefresh();
        // Retry original request with fresh token
        return apiRequest<T>({ url, method, data, params, headers, withAuth });
      } catch {
        // Failed to refresh, force logout
        clearTokens();
        toast.error('Session expired, please log in again.');
        window.location.href = '/login';
        throw new Error('Authentication expired');
      }
    }

    const msg =
      err.response?.data?.message ||
      err.response?.data?.error ||
      err.message ||
      'Something went wrong';
    
    toast.error(msg);
    throw new Error(msg);
  }
}

// Shorthand helpers
export const get = <T>(url: string, opts: Omit<ApiRequestOptions, 'url' | 'method'> = {}) =>
  apiRequest<T>({ url, method: 'GET', ...opts });

export const post = <T>(url: string, opts: Omit<ApiRequestOptions, 'url' | 'method'> = {}) =>
  apiRequest<T>({ url, method: 'POST', ...opts });

export const put = <T>(url: string, opts: Omit<ApiRequestOptions, 'url' | 'method'> = {}) =>
  apiRequest<T>({ url, method: 'PUT', ...opts });

export const patch = <T>(url: string, opts: Omit<ApiRequestOptions, 'url' | 'method'> = {}) =>
  apiRequest<T>({ url, method: 'PATCH', ...opts });

export const del = <T>(url: string, opts: Omit<ApiRequestOptions, 'url' | 'method'> = {}) =>
  apiRequest<T>({ url, method: 'DELETE', ...opts });