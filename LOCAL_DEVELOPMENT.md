# Local Development Guide

This guide explains how to use the shared authentication library locally in other applications or microfrontends during development.

## 🔧 Method 1: npm link (Recommended for Development)

### Step 1: Link the library
In your lbyte-authentication-service package directory:
```bash
cd /Users/rubenpaz/personal/lbyte-authentication-service/packages/lbyte-authentication-service
npm link
```

### Step 2: Use the library in your app
In your consuming application:
```bash
cd /path/to/your-app
npm link lbyte-authentication-service
```

### Step 3: Build and watch for changes
In the lbyte-authentication-service directory, run the build in watch mode:
```bash
npm run build:watch
```

Add this script to your package.json:
```json
{
  "scripts": {
    "build:watch": "webpack --mode development --watch"
  }
}
```

### Step 4: Use in your application
```tsx
// your-app/src/App.tsx
import React from 'react';
import { AuthServiceProvider, useAuthService } from 'lbyte-authentication-service';

function App() {
  return (
    <AuthServiceProvider>
      <MyComponent />
    </AuthServiceProvider>
  );
}

function MyComponent() {
  const { isAuthenticated, user } = useAuthService();
  return (
    <div>
      {isAuthenticated ? `Hello ${user?.name}` : 'Please login'}
    </div>
  );
}
```

## 🏗️ Method 2: Local Registry (Verdaccio)

### Step 1: Install Verdaccio
```bash
npm install -g verdaccio
```

### Step 2: Start local registry
```bash
verdaccio
# Access at http://localhost:4873
```

### Step 3: Configure npm to use local registry
```bash
npm set registry http://localhost:4873
```

### Step 4: Publish to local registry
```bash
cd lbyte-authentication-service
npm publish
```

### Step 5: Install in your apps
```bash
cd your-app
npm install lbyte-authentication-service
```

## 📁 Method 3: File Path Reference

### Step 1: Build the library
```bash
cd lbyte-authentication-service
npm run build
```

### Step 2: Reference in package.json
```json
{
  "dependencies": {
    "lbyte-authentication-service": "file:../lbyte-authentication-service"
  }
}
```

### Step 3: Install
```bash
npm install
```

## 🔄 Method 4: Workspace Setup (Monorepo)

### Step 1: Create workspace package.json at root
```json
{
  "name": "lbyte-authentication-service",
  "private": true,
  "workspaces": [
    "packages/*",
    "apps/*"
  ],
  "scripts": {
    "build": "npm run build --workspaces",
    "test": "npm run test --workspaces"
  }
}
```

### Step 2: Create apps directory
```bash
mkdir -p apps/dashboard
mkdir -p apps/profile
mkdir -p apps/shell
```

### Step 3: Create example apps
```bash
cd apps/dashboard
npm init -y
npm install react react-dom
```

### Step 4: Reference lbyte-authentication-service in apps
```json
{
  "name": "dashboard-app",
  "dependencies": {
    "lbyte-authentication-service": "*",
    "react": "^18.0.0",
    "react-dom": "^18.0.0"
  }
}
```

### Step 5: Install all dependencies
```bash
# From root directory
npm install
```

## 🚀 Method 5: Development Server with Module Federation

### Step 1: Update webpack config for lbyte-authentication-service
```js
// lbyte-authentication-service/webpack.config.js
const ModuleFederationPlugin = require('@module-federation/webpack');

module.exports = {
  mode: 'development',
  devServer: {
    port: 3001,
  },
  plugins: [
    new ModuleFederationPlugin({
      name: 'sharedAuth',
      filename: 'remoteEntry.js',
      exposes: {
        './AuthService': './src/AuthService',
        './ApiClient': './src/ApiClient',
        './index': './src/index',
      },
      shared: {
        react: { singleton: true },
        'react-dom': { singleton: true },
      },
    }),
  ],
};
```

### Step 2: Consume in other apps
```js
// your-app/webpack.config.js
const ModuleFederationPlugin = require('@module-federation/webpack');

module.exports = {
  plugins: [
    new ModuleFederationPlugin({
      name: 'dashboardApp',
      remotes: {
        sharedAuth: 'sharedAuth@http://localhost:3001/remoteEntry.js',
      },
      shared: {
        react: { singleton: true },
        'react-dom': { singleton: true },
      },
    }),
  ],
};
```

### Step 3: Use federated module
```tsx
// your-app/src/App.tsx
import React from 'react';

const AuthService = React.lazy(() => import('sharedAuth/AuthService'));
const ApiClient = React.lazy(() => import('sharedAuth/ApiClient'));

function App() {
  return (
    <React.Suspense fallback={<div>Loading...</div>}>
      <AuthService.AuthServiceProvider>
        <Dashboard />
      </AuthService.AuthServiceProvider>
    </React.Suspense>
  );
}
```

## 🎯 Recommended Development Workflow

### For Single Repository Development
1. Use **npm link** for quick development
2. Run `npm run build:watch` in lbyte-authentication-service
3. Changes reflect immediately in consuming apps

### For Monorepo Setup
1. Use **workspaces** approach
2. Better dependency management
3. Consistent tooling across all packages

### For Microfrontend Architecture
1. Use **Module Federation** for runtime sharing
2. Independent deployments
3. Shared dependencies

## 📋 Example Project Structure

```
lbyte-authentication-service/
├── packages/
│   └── lbyte-authentication-service/
│       ├── src/
│       ├── dist/
│       └── package.json
├── apps/
│   ├── shell/              # Main shell application
│   ├── dashboard/          # Dashboard microfrontend
│   ├── profile/            # Profile microfrontend
│   └── admin/              # Admin microfrontend
├── package.json            # Root workspace config
└── README.md
```

## 🔨 Development Scripts

Add these scripts to your root package.json:

```json
{
  "scripts": {
    "dev": "concurrently \"npm run dev:lbyte-authentication-service\" \"npm run dev:shell\" \"npm run dev:dashboard\"",
    "dev:lbyte-authentication-service": "cd packages/lbyte-authentication-service && npm run build:watch",
    "dev:shell": "cd apps/shell && npm start",
    "dev:dashboard": "cd apps/dashboard && npm start",
    "build:all": "npm run build --workspaces",
    "test:all": "npm run test --workspaces"
  },
  "devDependencies": {
    "concurrently": "^7.0.0"
  }
}
```

## 🚨 Common Issues & Solutions

### Issue: Module not found after npm link
```bash
# Clear npm cache
npm cache clean --force

# Re-link
cd lbyte-authentication-service && npm unlink
cd lbyte-authentication-service && npm link
cd your-app && npm unlink lbyte-authentication-service
cd your-app && npm link lbyte-authentication-service
```

### Issue: React hooks violations with npm link
Add to your app's webpack config:
```js
module.exports = {
  resolve: {
    alias: {
      react: path.resolve('./node_modules/react'),
      'react-dom': path.resolve('./node_modules/react-dom'),
    },
  },
};
```

### Issue: TypeScript can't find types
Add to your app's tsconfig.json:
```json
{
  "compilerOptions": {
    "paths": {
      "lbyte-authentication-service": ["../lbyte-authentication-service/src/index.ts"]
    }
  }
}
```

## 🎉 Quick Start Commands

```bash
# 1. Build the library
cd packages/lbyte-authentication-service
npm run build

# 2. Link for development
npm link

# 3. Create a test app
mkdir test-app && cd test-app
npm init -y
npm install react react-dom
npm link lbyte-authentication-service

# 4. Use in your app
echo 'import { AuthServiceProvider } from "lbyte-authentication-service";' > index.js
```

Choose the method that best fits your development workflow and architecture needs!
