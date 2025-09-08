import React from 'react';
import { AuthServiceProvider, useAuthService } from '../src';

// Basic Login Component Example
function LoginComponent() {
  const { isAuthenticated, user, setAuth, clearAuth } = useAuthService();

  const handleLogin = () => {
    // Simulate login API call
    setTimeout(() => {
      setAuth({
        isAuthenticated: true,
        user: { id: '1', name: 'John Doe' },
        token: 'mock-jwt-token'
      });
    }, 1000);
  };

  const handleLogout = () => {
    clearAuth();
  };

  if (isAuthenticated) {
    return (
      <div>
        <h2>Welcome, {user?.name}!</h2>
        <p>User ID: {user?.id}</p>
        <button onClick={handleLogout}>Logout</button>
      </div>
    );
  }

  return (
    <div>
      <h2>Please Login</h2>
      <button onClick={handleLogin}>Login</button>
    </div>
  );
}

// Main App Example
function BasicExample() {
  return (
    <AuthServiceProvider>
      <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
        <h1>Basic Authentication Example</h1>
        <LoginComponent />
      </div>
    </AuthServiceProvider>
  );
}

export default BasicExample;
