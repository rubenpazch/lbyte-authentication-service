import React from 'react';
import { useAuthService } from './AuthService';

// Configuration interface with extended options
export interface ApiClientConfig {
  baseURL?: string;
  defaultHeaders?: Record<string, string>;
  timeout?: number;
}

// Global configuration object that can be set by consuming applications
interface GlobalApiConfig {
  baseURL?: string;
  defaultHeaders?: Record<string, string>;
}

let globalConfig: GlobalApiConfig = {};

// Function to set global API configuration
export const setGlobalApiConfig = (config: GlobalApiConfig) => {
  globalConfig = { ...globalConfig, ...config };
};

// Function to get current global API configuration
export const getGlobalApiConfig = (): GlobalApiConfig => {
  return { ...globalConfig };
};

// Function to reset global API configuration (mainly for testing)
export const resetGlobalApiConfig = () => {
  globalConfig = {};
};

export class ApiClient {
  private baseURL: string;
  private defaultHeaders: Record<string, string>;
  private getToken: (() => string | null) | null = null;
  private onTokenExpired: (() => void) | null = null;
  private onRefreshToken: (() => Promise<boolean>) | null = null;

  constructor(config: ApiClientConfig = {}) {
    const global = getGlobalApiConfig();
    this.baseURL = config.baseURL || global.baseURL || '/api';
    this.defaultHeaders = { 
      ...global.defaultHeaders, 
      ...config.defaultHeaders 
    };
  }

  // Method to update base URL at runtime
  setBaseURL(baseURL: string) {
    this.baseURL = baseURL;
  }

  // Method to get current base URL
  getBaseURL(): string {
    return this.baseURL;
  }

  // Initialize with auth service methods
  initialize(
    getToken: () => string | null,
    onTokenExpired: () => void,
    onRefreshToken?: () => Promise<boolean>
  ) {
    this.getToken = getToken;
    this.onTokenExpired = onTokenExpired;
    this.onRefreshToken = onRefreshToken || null;
  }

  async request(endpoint: string, options: RequestInit = {}): Promise<Response> {
    const token = this.getToken?.();
    
    const config: RequestInit = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...this.defaultHeaders,
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...options.headers,
      },
    };

    // Construct the full URL properly
    let fullUrl: string;
    if (endpoint.startsWith('http://') || endpoint.startsWith('https://')) {
      // If endpoint is already a full URL, use it as is
      fullUrl = endpoint;
    } else if (this.baseURL.startsWith('http://') || this.baseURL.startsWith('https://')) {
      // If baseURL is a full URL, combine properly
      const base = this.baseURL.endsWith('/') ? this.baseURL.slice(0, -1) : this.baseURL;
      const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
      fullUrl = `${base}${path}`;
    } else {
      // Legacy behavior for relative URLs
      fullUrl = `${this.baseURL}${endpoint}`;
    }

    const response = await fetch(fullUrl, config);

    // Handle 401 - token expired
    if (response.status === 401) {
      if (this.onRefreshToken) {
        const refreshed = await this.onRefreshToken();
        if (refreshed) {
          // Retry request with new token
          return this.request(endpoint, options);
        }
      }
      
      // Token refresh failed or not available, logout user
      if (this.onTokenExpired) {
        this.onTokenExpired();
      }
      
      throw new Error('Authentication failed');
    }

    return response;
  }

  async get(endpoint: string, options: RequestInit = {}): Promise<Response> {
    return this.request(endpoint, { ...options, method: 'GET' });
  }

  async post(endpoint: string, data?: any, options: RequestInit = {}): Promise<Response> {
    return this.request(endpoint, {
      ...options,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put(endpoint: string, data?: any, options: RequestInit = {}): Promise<Response> {
    return this.request(endpoint, {
      ...options,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete(endpoint: string, options: RequestInit = {}): Promise<Response> {
    return this.request(endpoint, { ...options, method: 'DELETE' });
  }
}

export const apiClient = new ApiClient();

// Hook to use API client with auth service
export const useApiClient = () => {
  const { token, clearAuth } = useAuthService();
  
  // Initialize API client with auth service methods
  React.useEffect(() => {
    apiClient.initialize(
      () => token,
      () => clearAuth(),
      // Optional: implement refresh token logic
      // async () => {
      //   try {
      //     const refreshed = await refreshTokenAPI();
      //     setAuth({ token: refreshed.token });
      //     return true;
      //   } catch {
      //     return false;
      //   }
      // }
    );
  }, [token, clearAuth]);

  return apiClient;
};
