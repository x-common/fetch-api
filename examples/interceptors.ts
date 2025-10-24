/**
 * Interceptors Examples
 * 
 * This file demonstrates request and response interceptors for middleware functionality.
 * Run with: npx ts-node examples/interceptors.ts
 */

import { ApiClient, ApiRequest, ApiResponse } from '../libs';

// Create API client for interceptor examples
const api = new ApiClient({
  baseURL: 'https://httpbin.org',
  timeout: 10000
});

async function requestInterceptorExamples() {
  console.log('=== Request Interceptor Examples ===\n');

  // Example 1: Add authentication header
  console.log('1. Adding authentication to all requests:');
  api.interceptors.request.use((request: ApiRequest) => {
    console.log(`  → Adding auth header to ${request.method} ${request.url}`);
    request.headers.set('Authorization', 'Bearer demo-token-12345');
    return request;
  });

  // Example 2: Add request timestamp
  console.log('2. Adding timestamp to all requests:');
  api.interceptors.request.use((request: ApiRequest) => {
    const timestamp = new Date().toISOString();
    console.log(`  → Adding timestamp: ${timestamp}`);
    request.headers.set('X-Request-Time', timestamp);
    return request;
  });

  // Example 3: Log all outgoing requests
  console.log('3. Logging all outgoing requests:');
  api.interceptors.request.use((request: ApiRequest) => {
    console.log(`  → [REQUEST] ${request.method} ${request.url}`);
    console.log(`  → Headers:`, Object.fromEntries(request.headers.entries()));
    return request;
  });

  // Example 4: Modify request body for POST requests
  console.log('4. Modifying POST request bodies:');
  api.interceptors.request.use((request: ApiRequest) => {
    if (request.method === 'POST' && request.data) {
      try {
        const data = JSON.parse(request.data as string);
        data.intercepted = true;
        data.interceptedAt = new Date().toISOString();
        request.data = JSON.stringify(data);
        console.log(`  → Modified POST body, added metadata`);
      } catch (e) {
        // Body is not JSON, skip modification
      }
    }
    return request;
  });

  // Test the interceptors
  console.log('\nTesting request interceptors:');
  try {
    await api.get('/headers');
    console.log('✓ GET request with interceptors completed\n');
  } catch (error) {
    console.error('❌ Request interceptor error:', error);
  }
}

async function responseInterceptorExamples() {
  console.log('=== Response Interceptor Examples ===\n');

  // Create a new client for response examples to avoid conflicts
  const responseApi = new ApiClient({
    baseURL: 'https://httpbin.org',
    timeout: 10000
  });

  // Example 1: Log all responses
  console.log('1. Logging all responses:');
  responseApi.interceptors.response.use((response: ApiResponse) => {
    console.log(`  → [RESPONSE] ${response.status} from ${response.request.url}`);
    console.log(`  → Content-Type: ${response.headers.get('content-type')}`);
    return response;
  });

  // Example 2: Handle authentication errors globally
  console.log('2. Global authentication error handling:');
  responseApi.interceptors.response.use((response: ApiResponse) => {
    if (response.status === 401) {
      console.log('  → 401 Unauthorized detected - would redirect to login');
      // In a real app: window.location.href = '/login';
    }
    return response;
  });

  // Example 3: Add response metadata
  console.log('3. Adding response metadata:');
  responseApi.interceptors.response.use((response: ApiResponse) => {
    // Add processing time metadata
    const originalGetData = response.getData.bind(response);
    response.getData = async () => {
      const startTime = Date.now();
      const data = await originalGetData();
      const processingTime = Date.now() - startTime;
      
      console.log(`  → Response processed in ${processingTime}ms`);
      
      // Wrap response with metadata
      return {
        data,
        metadata: {
          status: response.status,
          processingTime,
          contentType: response.headers.get('content-type'),
          timestamp: new Date().toISOString()
        }
      };
    };
    return response;
  });

  // Example 4: Cache responses
  console.log('4. Response caching:');
  const responseCache = new Map<string, any>();
  
  responseApi.interceptors.response.use((response: ApiResponse) => {
    const cacheKey = `${response.request.method}:${response.request.url}`;
    
    // Wrap getData to implement caching
    const originalGetData = response.getData.bind(response);
    response.getData = async () => {
      if (responseCache.has(cacheKey)) {
        console.log(`  → Cache hit for ${cacheKey}`);
        return responseCache.get(cacheKey);
      }
      
      const data = await originalGetData();
      responseCache.set(cacheKey, data);
      console.log(`  → Cached response for ${cacheKey}`);
      return data;
    };
    
    return response;
  });

  // Test the response interceptors
  console.log('\nTesting response interceptors:');
  try {
    const result = await responseApi.get('/json');
    console.log('✓ Response interceptors applied successfully');
    console.log('✓ Result with metadata:', typeof result);
    
    // Test cache
    console.log('\nTesting cache:');
    await responseApi.get('/json');
    console.log('✓ Cache interceptor working\n');
    
  } catch (error) {
    console.error('❌ Response interceptor error:', error);
  }
}

async function combinedInterceptorExamples() {
  console.log('=== Combined Interceptor Examples ===\n');

  // Create a new client with both request and response interceptors
  const combinedApi = new ApiClient({
    baseURL: 'https://jsonplaceholder.typicode.com',
    timeout: 10000
  });

  // Request interceptor: Add API key and request ID
  combinedApi.interceptors.request.use((request: ApiRequest) => {
    const requestId = Math.random().toString(36).substring(7);
    request.headers.set('X-API-Key', 'demo-api-key');
    request.headers.set('X-Request-ID', requestId);
    console.log(`→ [${requestId}] ${request.method} ${request.url}`);
    return request;
  });

  // Response interceptor: Log response with request ID
  combinedApi.interceptors.response.use((response: ApiResponse) => {
    const requestId = response.request.headers.get('X-Request-ID');
    console.log(`← [${requestId}] ${response.status} ${response.statusText}`);
    return response;
  });

  // Example API calls
  console.log('Testing combined interceptors:');
  try {
    const users = await combinedApi.get('/users?_limit=3');
    console.log(`✓ Retrieved ${(users as any[]).length} users`);
    
    const posts = await combinedApi.get('/posts?_limit=2');
    console.log(`✓ Retrieved ${(posts as any[]).length} posts`);
    
  } catch (error) {
    console.error('❌ Combined interceptor error:', error);
  }
}

// Advanced interceptor patterns
async function advancedInterceptorPatterns() {
  console.log('\n=== Advanced Interceptor Patterns ===\n');

  const advancedApi = new ApiClient({
    baseURL: 'https://httpbin.org',
    timeout: 10000
  });

  // Pattern 1: Conditional interceptors
  console.log('1. Conditional interceptors:');
  advancedApi.interceptors.request.use((request: ApiRequest) => {
    // Only add special header for specific endpoints
    if (request.url.includes('/json')) {
      request.headers.set('X-Special-Endpoint', 'true');
      console.log('  → Added special header for /json endpoint');
    }
    return request;
  });

  // Pattern 2: Error transformation interceptor
  console.log('2. Error transformation:');
  advancedApi.interceptors.response.use((response: ApiResponse) => {
    // Transform 4xx errors into more specific messages
    if (response.status >= 400 && response.status < 500) {
      console.log(`  → Transforming ${response.status} error`);
      // You could throw a custom error here or modify the response
    }
    return response;
  });

  // Pattern 3: Multiple interceptors with different priorities
  console.log('3. Multiple interceptors:');
  
  // First interceptor
  advancedApi.interceptors.request.use((request: ApiRequest) => {
    console.log('  → First request interceptor');
    request.headers.set('X-Interceptor-1', 'true');
    return request;
  });
  
  // Second interceptor
  advancedApi.interceptors.request.use((request: ApiRequest) => {
    console.log('  → Second request interceptor');
    request.headers.set('X-Interceptor-2', 'true');
    return request;
  });

  // Test advanced patterns
  console.log('\nTesting advanced patterns:');
  try {
    await advancedApi.get('/json');
    console.log('✓ Advanced interceptor patterns working\n');
  } catch (error) {
    console.error('❌ Advanced interceptor error:', error);
  }
}

// Run all interceptor examples
async function runInterceptorExamples() {
  await requestInterceptorExamples();
  await responseInterceptorExamples();
  await combinedInterceptorExamples();
  await advancedInterceptorPatterns();
  
  console.log('=== Interceptor Examples Complete ===');
}

export default runInterceptorExamples;
export { 
  requestInterceptorExamples, 
  responseInterceptorExamples, 
  combinedInterceptorExamples, 
  advancedInterceptorPatterns 
};