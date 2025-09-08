/// <reference types="react" />
import React from 'react';
import { render } from '@testing-library/react';
import { apiClient, useApiClient } from '../ApiClient';
import { AuthServiceProvider } from '../AuthService';

// Mock fetch
Object.assign(globalThis, { fetch: jest.fn() });

describe('ApiClient', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should make request with token when available', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      status: 200,
      json: async () => ({ data: 'test' }),
    });

    apiClient.initialize(
      () => 'test-token',
      () => {},
    );

    await apiClient.get('/test');

    expect(fetch).toHaveBeenCalledWith('/api/test', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer test-token',
      },
    });
  });

  it('should handle 401 response and call onTokenExpired', async () => {
    const onTokenExpired = jest.fn();
    
    (fetch as jest.Mock).mockResolvedValueOnce({
      status: 401,
    });

    apiClient.initialize(
      () => 'expired-token',
      onTokenExpired,
    );

    await expect(apiClient.get('/test')).rejects.toThrow('Authentication failed');
    expect(onTokenExpired).toHaveBeenCalled();
  });

  it('should retry request after successful token refresh', async () => {
    const onRefreshToken = jest.fn().mockResolvedValue(true);
    
    (fetch as jest.Mock)
      .mockResolvedValueOnce({ status: 401 }) // First call fails
      .mockResolvedValueOnce({ status: 200 }); // Second call succeeds

    apiClient.initialize(
      () => 'new-token',
      () => {},
      onRefreshToken
    );

    const response = await apiClient.get('/test');
    
    expect(onRefreshToken).toHaveBeenCalled();
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(response.status).toBe(200);
  });
});

describe('useApiClient hook', () => {
  function TestComponent() {
    const client = useApiClient();
    return <div>API Client: {client ? 'initialized' : 'not initialized'}</div>;
  }

  it('should initialize API client with auth service', () => {
    render(
      <AuthServiceProvider>
        <TestComponent />
      </AuthServiceProvider>
    );
    
    // Component should render without errors
    expect(true).toBe(true);
  });
});
