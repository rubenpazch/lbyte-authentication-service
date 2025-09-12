import React, { useState } from 'react';
import { AuthServiceProvider, useAuthService, ApiClient, setGlobalApiConfig } from '../src/index';

// Configure the API client for your local development server
setGlobalApiConfig({
  baseURL: 'http://localhost:3000'
});

const LoginForm: React.FC = () => {
  const authService = useAuthService();
  const [email, setEmail] = useState('superadmin@lbytesecurity.com');
  const [password, setPassword] = useState('SuperSecure123!');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    
    try {
      // Using ApiClient directly for the specific endpoint
      const apiClient = new ApiClient();
      const response = await apiClient.post('/users/sign_in', {
        user: {
          email,
          password
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Update auth state with response
      if (data.user && data.token) {
        authService.setAuth({
          isAuthenticated: true,
          user: { id: data.user.id.toString(), name: data.user.email || email },
          token: data.token
        });
      }
      
      console.log('Login successful via ApiClient');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Login failed');
      console.error('Login failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDirectApiCall = async () => {
    setError(null);
    
    // Direct ApiClient usage for comparison
    const apiClient = new ApiClient();
    
    try {
      const response = await apiClient.post('/users/sign_in', {
        user: {
          email,
          password
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      console.log('Direct API call successful:', data);
      alert('Direct API call successful! Check console for details.');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'API call failed');
      console.error('Direct API call failed:', error);
    }
  };

  if (authService.isAuthenticated && authService.user) {
    return (
      <div>
        <h2>Welcome back!</h2>
        <p>User: {authService.user.name}</p>
        <p>ID: {authService.user.id}</p>
        <button onClick={() => authService.clearAuth()}>Logout</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>LByte Authentication Login</h2>
      
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
      
      <div>
        <label>
          Email:
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
      </div>
      
      <div>
        <label>
          Password:
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
      </div>
      
      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Logging in...' : 'Login with AuthService'}
      </button>
      
      <button type="button" onClick={handleDirectApiCall}>
        Test Direct API Call
      </button>
      
      <div style={{ marginTop: '20px', fontSize: '12px', color: '#666' }}>
        <p><strong>API Endpoint:</strong> http://localhost:3000/users/sign_in</p>
        <p><strong>Expected Payload:</strong></p>
        <pre>{JSON.stringify({
          user: {
            email: "superadmin@lbytesecurity.com",
            password: "SuperSecure123!"
          }
        }, null, 2)}</pre>
      </div>
    </form>
  );
};

// Main App component
const App: React.FC = () => {
  return (
    <AuthServiceProvider>
      <div style={{ padding: '20px', maxWidth: '500px', margin: '0 auto' }}>
        <LoginForm />
      </div>
    </AuthServiceProvider>
  );
};

export default App;
