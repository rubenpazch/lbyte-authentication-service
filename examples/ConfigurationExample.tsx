import React, { useState } from 'react';
import { 
  AuthServiceProvider, 
  useApiClient, 
  setGlobalApiConfig, 
  getGlobalApiConfig 
} from '../src';

// Example: Environment-based configuration
const initializeApiConfiguration = () => {
  let baseURL: string;
  
  // Determine base URL based on environment
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      baseURL = 'http://localhost:3001';
    } else if (hostname.includes('staging')) {
      baseURL = 'https://staging-api.example.com';
    } else if (hostname.includes('dev')) {
      baseURL = 'https://dev-api.example.com';
    } else {
      baseURL = 'https://api.example.com';
    }
  } else {
    // Server-side rendering fallback
    baseURL = 'https://api.example.com';
  }
  
  setGlobalApiConfig({ baseURL });
  return baseURL;
};

const ConfigurationDisplay: React.FC = () => {
  const [currentConfig, setCurrentConfig] = useState(getGlobalApiConfig());
  const apiClient = useApiClient();

  const updateConfiguration = () => {
    const newBaseURL = prompt('Enter new base URL:', currentConfig.baseURL);
    if (newBaseURL) {
      setGlobalApiConfig({ baseURL: newBaseURL });
      setCurrentConfig(getGlobalApiConfig());
    }
  };

  const testApiCall = async () => {
    try {
      const response = await apiClient.get('/health');
      console.log('API Response:', response);
      alert('API call successful! Check console for response.');
    } catch (error) {
      console.error('API Error:', error);
      alert('API call failed. Check console for details.');
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h2>API Configuration Example</h2>
      
      <div style={{ marginBottom: '20px' }}>
        <h3>Current Configuration</h3>
        <p><strong>Base URL:</strong> {currentConfig.baseURL}</p>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <button 
          onClick={updateConfiguration}
          style={{ 
            padding: '10px 15px', 
            marginRight: '10px',
            backgroundColor: '#007acc',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Update Base URL
        </button>
        
        <button 
          onClick={testApiCall}
          style={{ 
            padding: '10px 15px',
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Test API Call
        </button>
      </div>

      <div style={{ backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '4px' }}>
        <h4>Configuration Methods:</h4>
        <ul>
          <li><strong>Global Configuration:</strong> Use <code>setGlobalApiConfig()</code> to set the base URL for all API calls</li>
          <li><strong>Environment Detection:</strong> Automatically configure based on hostname</li>
          <li><strong>Runtime Updates:</strong> Change configuration dynamically</li>
          <li><strong>Per-instance:</strong> Create custom ApiClient instances with different configurations</li>
        </ul>
      </div>
    </div>
  );
};

// Example usage in your microfrontend
export const ConfigurationExample: React.FC = () => {
  // Initialize configuration on component mount
  React.useEffect(() => {
    const baseUrl = initializeApiConfiguration();
    console.log('API configured with base URL:', baseUrl);
  }, []);

  return (
    <AuthServiceProvider>
      <ConfigurationDisplay />
    </AuthServiceProvider>
  );
};

export default ConfigurationExample;
