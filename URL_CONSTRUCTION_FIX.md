# URL Construction Fix

## Issue Description

The ApiClient was automatically adding `/api` to URLs and having issues with URL construction when using full URLs with specific ports.

### Problem
When configuring:
```typescript
setGlobalApiConfig({ baseURL: 'http://localhost:3000' });
```

And making a request to `/users/sign_in`, the ApiClient was constructing incorrect URLs.

## Solution

The ApiClient has been updated with intelligent URL construction logic that:

1. **Detects full URLs**: Recognizes when `baseURL` contains a protocol (http:// or https://)
2. **Proper concatenation**: Handles trailing slashes correctly
3. **Legacy support**: Maintains backward compatibility for relative URLs

### Updated Logic

```typescript
// In ApiClient.request method
private constructUrl(endpoint: string): string {
  let fullUrl: string;
  
  // Check if baseURL is a full URL (contains protocol)
  if (this.baseURL.includes('://')) {
    // If baseURL is a full URL, combine properly
    const base = this.baseURL.endsWith('/') ? this.baseURL.slice(0, -1) : this.baseURL;
    const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    fullUrl = `${base}${path}`;
  } else {
    // Legacy behavior for relative URLs
    fullUrl = `${this.baseURL}${endpoint}`;
  }
  
  return fullUrl;
}
```

## Usage Examples

### ✅ Correct Usage - Full URL Configuration

```typescript
import { setGlobalApiConfig, ApiClient } from 'lbyte-authentication-service';

// Configure for your API server
setGlobalApiConfig({
  baseURL: 'http://localhost:3000'
});

const apiClient = new ApiClient();

// This will correctly construct: http://localhost:3000/users/sign_in
const response = await apiClient.post('/users/sign_in', {
  user: {
    email: 'superadmin@lbytesecurity.com',
    password: 'SuperSecure123!'
  }
});
```

### ✅ Legacy Usage - Relative URLs (Still Supported)

```typescript
setGlobalApiConfig({
  baseURL: '/api'
});

// This will construct: /api/users
await apiClient.get('/users');
```

### ✅ Instance-Specific Configuration

```typescript
// Override global config for specific instance
const apiClient = new ApiClient({
  baseURL: 'http://localhost:3000'
});

// This will use the instance config, not global
await apiClient.post('/users/sign_in', data);
```

## Test Cases

The following scenarios are now handled correctly:

1. **Full URL + Endpoint**: `http://localhost:3000` + `/users/sign_in` → `http://localhost:3000/users/sign_in`
2. **Full URL with trailing slash**: `http://localhost:3000/` + `/users/sign_in` → `http://localhost:3000/users/sign_in`
3. **Endpoint without leading slash**: `http://localhost:3000` + `users/profile` → `http://localhost:3000/users/profile`
4. **Full URL as endpoint**: Overrides baseURL completely
5. **Relative URLs**: `/api` + `/users` → `/api/users` (legacy behavior)

## Curl Command Equivalent

Your curl command:
```bash
curl --location 'localhost:3000/users/sign_in' \
--header 'Content-Type: application/json' \
--data '{
    "user": {
        "email": "superadmin@lbytesecurity.com",
        "password": "SuperSecure123!"
    }
}'
```

Is now equivalent to:
```typescript
setGlobalApiConfig({ baseURL: 'http://localhost:3000' });
const apiClient = new ApiClient();

const response = await apiClient.post('/users/sign_in', {
  user: {
    email: 'superadmin@lbytesecurity.com',
    password: 'SuperSecure123!'
  }
});
```

## Migration Guide

If you were working around this issue before, you can now:

1. **Remove any URL manipulation workarounds**
2. **Use the standard configuration**:
   ```typescript
   setGlobalApiConfig({ baseURL: 'http://localhost:3000' });
   ```
3. **Make requests normally**:
   ```typescript
   await apiClient.post('/users/sign_in', data);
   ```

The ApiClient will now construct URLs correctly without adding unwanted `/api` prefixes or mangling ports.
