import React from 'react';
import { AuthServiceProvider, useAuthService } from '../src';

// Protected Route Component
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthService();
  
  if (!isAuthenticated) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '200px',
        backgroundColor: '#f8f9fa',
        border: '1px dashed #dee2e6',
        borderRadius: '8px'
      }}>
        <div style={{ textAlign: 'center' }}>
          <h3>🔒 Access Denied</h3>
          <p>Please login to access this content</p>
        </div>
      </div>
    );
  }
  
  return <>{children}</>;
}

// Admin Route Component
function AdminRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuthService();
  
  if (!isAuthenticated) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '200px',
        backgroundColor: '#f8f9fa',
        border: '1px dashed #dee2e6',
        borderRadius: '8px'
      }}>
        <div style={{ textAlign: 'center' }}>
          <h3>🔒 Access Denied</h3>
          <p>Please login to access this content</p>
        </div>
      </div>
    );
  }

  // Simple role check (in real app, this would come from a more robust user object)
  const isAdmin = user?.name === 'Admin User';
  
  if (!isAdmin) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '200px',
        backgroundColor: '#fff3cd',
        border: '1px solid #ffeaa7',
        borderRadius: '8px'
      }}>
        <div style={{ textAlign: 'center' }}>
          <h3>⚠️ Insufficient Permissions</h3>
          <p>You need admin privileges to access this content</p>
        </div>
      </div>
    );
  }
  
  return <>{children}</>;
}

// Public Content Component
function PublicContent() {
  return (
    <div style={{ padding: '20px', backgroundColor: '#d4edda', borderRadius: '8px', marginBottom: '20px' }}>
      <h3>🌍 Public Content</h3>
      <p>This content is visible to everyone, regardless of authentication status.</p>
      <ul>
        <li>Company information</li>
        <li>Public blog posts</li>
        <li>Contact details</li>
      </ul>
    </div>
  );
}

// Protected Content Component
function ProtectedContent() {
  const { user } = useAuthService();
  
  return (
    <div style={{ padding: '20px', backgroundColor: '#cce5ff', borderRadius: '8px', marginBottom: '20px' }}>
      <h3>🔐 Protected Content</h3>
      <p>Welcome, {user?.name}! This content is only visible to authenticated users.</p>
      <ul>
        <li>Personal dashboard</li>
        <li>User settings</li>
        <li>Private messages</li>
      </ul>
    </div>
  );
}

// Admin Content Component
function AdminContent() {
  return (
    <div style={{ padding: '20px', backgroundColor: '#ffcccc', borderRadius: '8px', marginBottom: '20px' }}>
      <h3>👑 Admin Content</h3>
      <p>This is admin-only content with elevated privileges.</p>
      <ul>
        <li>User management</li>
        <li>System settings</li>
        <li>Analytics dashboard</li>
        <li>Security logs</li>
      </ul>
    </div>
  );
}

// Login Controls Component
function LoginControls() {
  const { isAuthenticated, user, setAuth, clearAuth } = useAuthService();

  const loginAsUser = () => {
    setAuth({
      isAuthenticated: true,
      user: { id: '1', name: 'Regular User' },
      token: 'user-token'
    });
  };

  const loginAsAdmin = () => {
    setAuth({
      isAuthenticated: true,
      user: { id: '2', name: 'Admin User' },
      token: 'admin-token'
    });
  };

  return (
    <div style={{ 
      padding: '20px', 
      backgroundColor: '#f8f9fa', 
      borderRadius: '8px', 
      marginBottom: '20px',
      border: '1px solid #dee2e6'
    }}>
      <h3>🎭 Authentication Controls</h3>
      
      {isAuthenticated ? (
        <div>
          <p>Logged in as: <strong>{user?.name}</strong> (ID: {user?.id})</p>
          <button 
            onClick={clearAuth}
            style={{ 
              padding: '8px 16px', 
              backgroundColor: '#dc3545', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Logout
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            onClick={loginAsUser}
            style={{ 
              padding: '8px 16px', 
              backgroundColor: '#007bff', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Login as User
          </button>
          <button 
            onClick={loginAsAdmin}
            style={{ 
              padding: '8px 16px', 
              backgroundColor: '#28a745', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Login as Admin
          </button>
        </div>
      )}
    </div>
  );
}

// Main Protected Routes Example
function ProtectedRoutesExample() {
  return (
    <AuthServiceProvider>
      <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '800px', margin: '0 auto' }}>
        <h1>🛡️ Protected Routes Example</h1>
        <p>This example demonstrates how to implement protected routes with different access levels.</p>
        
        <LoginControls />
        
        <div style={{ display: 'grid', gap: '20px' }}>
          {/* Public content - always visible */}
          <PublicContent />
          
          {/* Protected content - requires authentication */}
          <ProtectedRoute>
            <ProtectedContent />
          </ProtectedRoute>
          
          {/* Admin content - requires admin role */}
          <AdminRoute>
            <AdminContent />
          </AdminRoute>
        </div>
        
        <div style={{ 
          marginTop: '30px', 
          padding: '15px', 
          backgroundColor: '#e9ecef', 
          borderRadius: '8px',
          fontSize: '14px'
        }}>
          <h4>💡 How it works:</h4>
          <ol>
            <li><strong>Public Content:</strong> Always visible to everyone</li>
            <li><strong>Protected Content:</strong> Only visible when authenticated</li>
            <li><strong>Admin Content:</strong> Only visible to admin users</li>
          </ol>
          <p><strong>Try:</strong> Login as different user types to see how content access changes!</p>
        </div>
      </div>
    </AuthServiceProvider>
  );
}

export default ProtectedRoutesExample;
