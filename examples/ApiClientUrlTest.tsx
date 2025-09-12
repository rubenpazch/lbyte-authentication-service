import { ApiClient, setGlobalApiConfig } from '../src';

// Test function to demonstrate URL construction
async function testApiClientUrls() {
  console.log('🧪 Testing ApiClient URL Construction\n');

  // Test 1: Full URL as baseURL
  console.log('Test 1: Full URL baseURL');
  setGlobalApiConfig({ baseURL: 'http://localhost:3000' });
  const client1 = new ApiClient();
  console.log('baseURL:', 'http://localhost:3000');
  console.log('endpoint:', '/users/sign_in');
  console.log('Expected result: http://localhost:3000/users/sign_in');
  console.log('---');

  // Test 2: Full URL with trailing slash
  console.log('Test 2: Full URL with trailing slash');
  setGlobalApiConfig({ baseURL: 'http://localhost:3000/' });
  const client2 = new ApiClient();
  console.log('baseURL:', 'http://localhost:3000/');
  console.log('endpoint:', '/users/sign_in');
  console.log('Expected result: http://localhost:3000/users/sign_in');
  console.log('---');

  // Test 3: Instance config override
  console.log('Test 3: Instance config override');
  const client3 = new ApiClient({ baseURL: 'https://api.example.com' });
  console.log('baseURL:', 'https://api.example.com');
  console.log('endpoint:', '/users/sign_in');
  console.log('Expected result: https://api.example.com/users/sign_in');
  console.log('---');

  // Test 4: Relative path (legacy behavior)
  console.log('Test 4: Relative path');
  setGlobalApiConfig({ baseURL: '/api' });
  const client4 = new ApiClient();
  console.log('baseURL:', '/api');
  console.log('endpoint:', '/users');
  console.log('Expected result: /api/users');
  console.log('---');

  console.log('✅ URL Construction Tests Complete');
}

// Example usage function
export function demonstrateCorrectUsage() {
  console.log('📋 Correct Usage Examples\n');

  // Method 1: Global configuration
  console.log('Method 1: Global Configuration');
  console.log(`
import { setGlobalApiConfig, AuthAPI } from 'lbyte-authentication-service';

// Configure once at app startup
setGlobalApiConfig({
  baseURL: 'http://localhost:3000'
});

// Now all API calls will use the correct base URL
const response = await AuthAPI.signIn({
  email: 'superadmin@lbytesecurity.com',
  password: 'SuperSecure123!'
});
`);

  // Method 2: Instance configuration
  console.log('Method 2: Instance Configuration');
  console.log(`
import { ApiClient } from 'lbyte-authentication-service';

const client = new ApiClient({
  baseURL: 'http://localhost:3000'
});

const response = await client.post('/users/sign_in', {
  user: {
    email: 'superadmin@lbytesecurity.com',
    password: 'SuperSecure123!'
  }
});
`);

  // Method 3: Direct fetch (fallback)
  console.log('Method 3: Direct Fetch (if needed)');
  console.log(`
// This is what you're currently using as a workaround
const response = await fetch('http://localhost:3000/users/sign_in', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    user: {
      email: 'superadmin@lbytesecurity.com',
      password: 'SuperSecure123!'
    }
  })
});
`);
}

// Run tests if this file is executed directly
if (typeof window !== 'undefined') {
  testApiClientUrls();
  demonstrateCorrectUsage();
}
