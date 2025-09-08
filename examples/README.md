# Examples

This directory contains comprehensive examples demonstrating how to use the Shared Authentication Service in different scenarios.

## Examples

This directory contains practical examples demonstrating how to use the Shared Authentication Service in your microfrontend applications.

### Available Examples

1. **BasicExample.tsx** - Basic authentication flow implementation
   - Shows how to set up the AuthServiceProvider
   - Demonstrates login/logout functionality
   - Example of accessing authentication state

2. **ApiClientExample.tsx** - API client integration
   - HTTP requests with automatic token injection
   - Token refresh handling
   - Error handling patterns

3. **ProtectedRoutesExample.tsx** - Route protection patterns
   - Protecting routes based on authentication state
   - Conditional rendering based on auth status
   - Integration with React Router

4. **ConfigurationExample.tsx** - API configuration management
   - Global API configuration setup
   - Environment-based configuration
   - Runtime configuration updates
   - Base URL management for different environments

### Quick Start

Each example can be run independently. To use them in your project:

1. Copy the relevant example file to your project
2. Update the import paths to match your package name
3. Integrate with your existing routing and state management

### Integration Notes

- All examples assume you have React Router set up
- The examples use TypeScript for better development experience
- Each example includes error handling and loading states

## 🚀 Running Examples

To run these examples in your development environment:

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Import and use in your React app:**
   ```tsx
   import BasicExample from './examples/BasicExample';
   import ApiClientExample from './examples/ApiClientExample';
   import ProtectedRoutesExample from './examples/ProtectedRoutesExample';

   function App() {
     return (
       <div>
         <BasicExample />
         <ApiClientExample />
         <ProtectedRoutesExample />
       </div>
     );
   }
   ```

3. **Or create a standalone demo:**
   ```tsx
   import React from 'react';
   import ReactDOM from 'react-dom';
   import BasicExample from './examples/BasicExample';

   ReactDOM.render(<BasicExample />, document.getElementById('root'));
   ```

## 🎯 Use Cases

### Basic Authentication
Use `BasicExample.tsx` when you need:
- Simple login/logout functionality
- Basic state management
- Learning the fundamentals

### API Integration
Use `ApiClientExample.tsx` when you need:
- Authenticated API calls
- Automatic token handling
- Complex application structure
- Dashboard-style applications

### Access Control
Use `ProtectedRoutesExample.tsx` when you need:
- Route protection
- Role-based access control
- Multiple permission levels
- Conditional content rendering

## 🔧 Customization

Each example can be customized for your specific needs:

1. **Authentication Logic**: Replace mock authentication with real API calls
2. **Styling**: Update styles to match your design system
3. **Routes**: Integrate with your routing solution (React Router, etc.)
4. **API Endpoints**: Configure real API endpoints
5. **User Roles**: Implement your role/permission system

## 📚 Learning Path

1. **Start with BasicExample** - Understand core concepts
2. **Move to ApiClientExample** - Learn API integration
3. **Explore ProtectedRoutesExample** - Implement access control
4. **Build your own** - Combine concepts for your use case

## 🛠️ Integration Tips

### With React Router
```tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthService } from 'lbyte-authentication-service';

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuthService();
  return isAuthenticated ? children : <Navigate to="/login" />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}
```

### With Next.js
```tsx
// pages/_app.tsx
import { AuthServiceProvider } from 'lbyte-authentication-service';

function MyApp({ Component, pageProps }) {
  return (
    <AuthServiceProvider>
      <Component {...pageProps} />
    </AuthServiceProvider>
  );
}

// pages/dashboard.tsx
import { useAuthService } from 'lbyte-authentication-service';
import { useRouter } from 'next/router';
import { useEffect } from 'react';

function Dashboard() {
  const { isAuthenticated } = useAuthService();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated]);

  return <div>Dashboard Content</div>;
}
```

### With Single-SPA
```tsx
// shell application
import { AuthServiceProvider } from 'lbyte-authentication-service';

function Shell() {
  return (
    <AuthServiceProvider>
      <div id="single-spa-application:shell">
        <Navigation />
        <main id="content" />
      </div>
    </AuthServiceProvider>
  );
}

// microfrontend application
import { useAuthService } from 'lbyte-authentication-service';

function Microfrontend() {
  const { isAuthenticated, user } = useAuthService();
  
  return (
    <div>
      {isAuthenticated ? `Welcome ${user?.name}` : 'Please login'}
    </div>
  );
}
```

## 🤝 Contributing

Feel free to contribute additional examples or improvements:

1. Create a new example file
2. Add documentation
3. Update this README
4. Submit a pull request

## 📞 Support

If you have questions about these examples, please:
1. Check the main README.md
2. Review the API documentation
3. Open an issue on GitHub
