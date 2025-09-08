import React, { useEffect, useState } from 'react';
import { AuthServiceProvider, useAuthService, useApiClient } from '../src';

// Mock API data
const mockApiData = {
  '/api/user/profile': { id: '1', name: 'John Doe', email: 'john@example.com', role: 'admin' },
  '/api/dashboard/stats': { visits: 1234, revenue: 5678, users: 89 },
  '/api/posts': [
    { id: 1, title: 'First Post', content: 'Hello World!' },
    { id: 2, title: 'Second Post', content: 'Another post here' }
  ]
};

// Mock fetch to simulate API calls
const originalFetch = globalThis.fetch;

const mockFetch = (input: RequestInfo | URL, options?: RequestInit): Promise<Response> => {
  const url = typeof input === 'string' ? input : input.toString();
  
  return new Promise((resolve) => {
    setTimeout(() => {
      // Check if Authorization header is present
      const headers = options?.headers as Record<string, string> || {};
      const hasAuth = headers['Authorization'];
      
      if (!hasAuth) {
        resolve({
          status: 401,
          json: async () => ({ error: 'Unauthorized' })
        } as Response);
        return;
      }

      // Simulate different endpoints
      const endpoint = url.replace('/api', '/api');
      const data = mockApiData[endpoint as keyof typeof mockApiData];
      
      if (data) {
        resolve({
          status: 200,
          json: async () => data
        } as Response);
      } else {
        resolve({
          status: 404,
          json: async () => ({ error: 'Not found' })
        } as Response);
      }
    }, 500); // Simulate network delay
  });
};

// Dashboard Component
function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const apiClient = useApiClient();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch dashboard stats
        const statsResponse = await apiClient.get('/dashboard/stats');
        const statsData = await statsResponse.json();
        setStats(statsData);
        
        // Fetch posts
        const postsResponse = await apiClient.get('/posts');
        const postsData = await postsResponse.json();
        setPosts(postsData);
        
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [apiClient]);

  if (loading) {
    return <div>Loading dashboard...</div>;
  }

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      <h2>Dashboard</h2>
      
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
          <div style={{ padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}>
            <h3>Visits</h3>
            <p style={{ fontSize: '24px', margin: 0 }}>{stats.visits}</p>
          </div>
          <div style={{ padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}>
            <h3>Revenue</h3>
            <p style={{ fontSize: '24px', margin: 0 }}>${stats.revenue}</p>
          </div>
          <div style={{ padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}>
            <h3>Users</h3>
            <p style={{ fontSize: '24px', margin: 0 }}>{stats.users}</p>
          </div>
        </div>
      )}
      
      <div>
        <h3>Recent Posts</h3>
        {posts.map(post => (
          <div key={post.id} style={{ padding: '10px', border: '1px solid #eee', marginBottom: '10px' }}>
            <h4>{post.title}</h4>
            <p>{post.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// Profile Component
function Profile() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const apiClient = useApiClient();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const response = await apiClient.get('/user/profile');
        const profileData = await response.json();
        setProfile(profileData);
      } catch (error) {
        console.error('Failed to fetch profile:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [apiClient]);

  if (loading) {
    return <div>Loading profile...</div>;
  }

  return (
    <div>
      <h2>Profile</h2>
      {profile && (
        <div style={{ display: 'grid', gap: '10px', maxWidth: '300px' }}>
          <div>
            <strong>Name:</strong> {profile.name}
          </div>
          <div>
            <strong>Email:</strong> {profile.email}
          </div>
          <div>
            <strong>Role:</strong> {profile.role}
          </div>
        </div>
      )}
    </div>
  );
}

// Navigation Component
function Navigation({ currentView, setCurrentView }: { currentView: string; setCurrentView: (view: string) => void }) {
  const { clearAuth } = useAuthService();

  return (
    <nav style={{ display: 'flex', gap: '10px', padding: '10px', borderBottom: '1px solid #ccc' }}>
      <button 
        onClick={() => setCurrentView('dashboard')}
        style={{ 
          padding: '8px 16px', 
          backgroundColor: currentView === 'dashboard' ? '#007bff' : '#f8f9fa',
          color: currentView === 'dashboard' ? 'white' : 'black',
          border: '1px solid #ccc',
          borderRadius: '4px'
        }}
      >
        Dashboard
      </button>
      <button 
        onClick={() => setCurrentView('profile')}
        style={{ 
          padding: '8px 16px', 
          backgroundColor: currentView === 'profile' ? '#007bff' : '#f8f9fa',
          color: currentView === 'profile' ? 'white' : 'black',
          border: '1px solid #ccc',
          borderRadius: '4px'
        }}
      >
        Profile
      </button>
      <button 
        onClick={clearAuth}
        style={{ 
          padding: '8px 16px', 
          backgroundColor: '#dc3545',
          color: 'white',
          border: '1px solid #dc3545',
          borderRadius: '4px',
          marginLeft: 'auto'
        }}
      >
        Logout
      </button>
    </nav>
  );
}

// Login Form Component
function LoginForm() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { setAuth } = useAuthService();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Simulate login API call
    setTimeout(() => {
      if (username && password) {
        setAuth({
          isAuthenticated: true,
          user: { id: '1', name: username },
          token: 'mock-jwt-token-' + Date.now()
        });
      }
      setLoading(false);
    }, 1000);
  };

  return (
    <div style={{ maxWidth: '300px', margin: '50px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
      <h2>Login</h2>
      <form onSubmit={handleLogin} style={{ display: 'grid', gap: '10px' }}>
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={{ padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
          required
        />
        <button 
          type="submit" 
          disabled={loading}
          style={{ 
            padding: '10px', 
            backgroundColor: '#007bff', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
      <p style={{ fontSize: '12px', color: '#666', marginTop: '10px' }}>
        Use any username and password to login
      </p>
    </div>
  );
}

// Main App Component
function AppContent() {
  const { isAuthenticated } = useAuthService();
  const [currentView, setCurrentView] = useState('dashboard');

  // Setup mock fetch
  React.useEffect(() => {
    globalThis.fetch = mockFetch;
    return () => {
      globalThis.fetch = originalFetch;
    };
  }, []);

  if (!isAuthenticated) {
    return <LoginForm />;
  }

  return (
    <div style={{ fontFamily: 'Arial, sans-serif' }}>
      <Navigation currentView={currentView} setCurrentView={setCurrentView} />
      <div style={{ padding: '20px' }}>
        {currentView === 'dashboard' && <Dashboard />}
        {currentView === 'profile' && <Profile />}
      </div>
    </div>
  );
}

// Full Example with API Client
function ApiClientExample() {
  return (
    <AuthServiceProvider>
      <AppContent />
    </AuthServiceProvider>
  );
}

export default ApiClientExample;
