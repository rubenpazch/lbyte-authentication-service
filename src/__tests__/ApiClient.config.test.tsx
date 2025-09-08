import { setGlobalApiConfig, getGlobalApiConfig, resetGlobalApiConfig, ApiClient } from '../ApiClient';

describe('API Configuration', () => {
  beforeEach(() => {
    // Reset global config before each test
    resetGlobalApiConfig();
  });

  describe('Global Configuration', () => {
    it('should set and get global API configuration', () => {
      const config = { baseURL: 'https://api.example.com' };
      
      setGlobalApiConfig(config);
      const retrievedConfig = getGlobalApiConfig();
      
      expect(retrievedConfig.baseURL).toBe('https://api.example.com');
    });

    it('should merge configurations when setting multiple times', () => {
      setGlobalApiConfig({ baseURL: 'https://api.example.com' });
      setGlobalApiConfig({ defaultHeaders: { 'Custom-Header': 'value' } });
      
      const config = getGlobalApiConfig();
      
      expect(config.baseURL).toBe('https://api.example.com');
      expect(config.defaultHeaders).toEqual({ 'Custom-Header': 'value' });
    });

    it('should override previous values when setting the same property', () => {
      setGlobalApiConfig({ baseURL: 'https://api.example.com' });
      setGlobalApiConfig({ baseURL: 'https://new-api.example.com' });
      
      const config = getGlobalApiConfig();
      
      expect(config.baseURL).toBe('https://new-api.example.com');
    });
  });

  describe('ApiClient Configuration', () => {
    it('should use global configuration when no instance config provided', () => {
      setGlobalApiConfig({ baseURL: 'https://global-api.example.com' });
      
      const client = new ApiClient();
      
      // Access the private baseURL property through a type assertion for testing
      expect((client as any).baseURL).toBe('https://global-api.example.com');
    });

    it('should use instance configuration over global configuration', () => {
      setGlobalApiConfig({ baseURL: 'https://global-api.example.com' });
      
      const client = new ApiClient({ baseURL: 'https://instance-api.example.com' });
      
      expect((client as any).baseURL).toBe('https://instance-api.example.com');
    });

    it('should fall back to default when no configuration provided', () => {
      const client = new ApiClient();
      
      expect((client as any).baseURL).toBe('/api');
    });
  });

  describe('Configuration Validation', () => {
    it('should handle empty configuration object', () => {
      setGlobalApiConfig({});
      const config = getGlobalApiConfig();
      
      expect(config).toEqual({});
    });

    it('should handle partial configuration updates', () => {
      setGlobalApiConfig({ 
        baseURL: 'https://api.example.com',
        defaultHeaders: { 'Authorization': 'Bearer token' }
      });
      
      setGlobalApiConfig({ baseURL: 'https://new-api.example.com' });
      
      const config = getGlobalApiConfig();
      
      expect(config.baseURL).toBe('https://new-api.example.com');
      expect(config.defaultHeaders).toEqual({ 'Authorization': 'Bearer token' });
    });
  });
});
