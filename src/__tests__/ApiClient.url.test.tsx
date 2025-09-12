import { ApiClient, setGlobalApiConfig, resetGlobalApiConfig } from '../ApiClient';

// Mock fetch
const mockFetch = jest.fn();
Object.defineProperty(globalThis, 'fetch', {
  value: mockFetch,
  writable: true,
});

describe('ApiClient URL Construction', () => {
  beforeEach(() => {
    resetGlobalApiConfig();
    mockFetch.mockClear();
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: () => Promise.resolve({}),
      text: () => Promise.resolve(''),
    });
  });

  describe('URL Construction Logic', () => {
    it('should handle full URL baseURL with endpoint', () => {
      setGlobalApiConfig({ baseURL: 'http://localhost:3000' });
      const client = new ApiClient();
      
      client.get('/users/sign_in');
      
      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3000/users/sign_in',
        expect.any(Object)
      );
    });

    it('should handle full URL baseURL with trailing slash', () => {
      setGlobalApiConfig({ baseURL: 'http://localhost:3000/' });
      const client = new ApiClient();
      
      client.get('/users/sign_in');
      
      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3000/users/sign_in',
        expect.any(Object)
      );
    });

    it('should handle instance config override', () => {
      setGlobalApiConfig({ baseURL: 'http://global.com' });
      const client = new ApiClient({ baseURL: 'http://localhost:3000' });
      
      client.post('/users/sign_in', { test: 'data' });
      
      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3000/users/sign_in',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ test: 'data' })
        })
      );
    });

    it('should handle relative URLs (legacy behavior)', () => {
      setGlobalApiConfig({ baseURL: '/api' });
      const client = new ApiClient();
      
      client.get('/users');
      
      expect(mockFetch).toHaveBeenCalledWith(
        '/api/users',
        expect.any(Object)
      );
    });

    it('should handle endpoint without leading slash', () => {
      setGlobalApiConfig({ baseURL: 'http://localhost:3000' });
      const client = new ApiClient();
      
      client.get('users/profile');
      
      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3000/users/profile',
        expect.any(Object)
      );
    });

    it('should handle full URL as endpoint', () => {
      setGlobalApiConfig({ baseURL: 'http://localhost:3000' });
      const client = new ApiClient();
      
      client.get('https://api.example.com/external');
      
      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/external',
        expect.any(Object)
      );
    });
  });

  describe('LByte Authentication API Integration', () => {
    it('should construct correct URL for sign_in endpoint', () => {
      setGlobalApiConfig({ baseURL: 'http://localhost:3000' });
      const client = new ApiClient();
      
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({
          user: { id: 1, email: 'test@example.com' },
          token: 'jwt-token'
        }),
      });
      
      const loginData = {
        user: {
          email: 'superadmin@lbytesecurity.com',
          password: 'SuperSecure123!'
        }
      };
      
      client.post('/users/sign_in', loginData);
      
      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3000/users/sign_in',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json'
          }),
          body: JSON.stringify(loginData)
        })
      );
    });
  });
});
