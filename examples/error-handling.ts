/**
 * Error Handling Examples
 * 
 * This file demonstrates comprehensive error handling patterns and error types.
 * Run with: npx ts-node examples/error-handling.ts
 */

import { ApiClient, ApiError, ERROR_CODES } from '../libs';

// Create API clients for testing different error scenarios
const api = new ApiClient({
  baseURL: 'https://jsonplaceholder.typicode.com',
  timeout: 10000
});

const timeoutApi = new ApiClient({
  baseURL: 'https://httpbin.org',
  timeout: 100 // Very short timeout for testing
});

async function errorHandlingExamples() {
  console.log('=== Error Handling Examples ===\n');

  // Example 1: HTTP 404 Error
  console.log('1. Testing HTTP 404 Error...');
  try {
    await api.get('/nonexistent-endpoint');
  } catch (error) {
    if (error instanceof ApiError) {
      console.log('✓ HTTP Error caught:');
      console.log(`  - Error Code: ${error.code}`);
      console.log(`  - HTTP Status: ${error.status}`);
      console.log(`  - Message: ${error.message}`);
      console.log(`  - Request URL: ${error.request?.url}\n`);
    }
  }

  // Example 2: Timeout Error
  console.log('2. Testing Timeout Error...');
  try {
    await timeoutApi.get('/delay/2'); // 2 second delay with 100ms timeout
  } catch (error) {
    if (error instanceof ApiError && error.code === ERROR_CODES.TIMEOUT) {
      console.log('✓ Timeout error handled correctly');
      console.log(`  - Timeout after: 100ms`);
      console.log(`  - Error Code: ${error.code}`);
      console.log(`  - Message: ${error.message}\n`);
    }
  }

  // Example 3: Network Error Simulation
  console.log('3. Testing Network Error...');
  const badApi = new ApiClient({
    baseURL: 'https://nonexistent-domain-12345.com'
  });
  
  try {
    await badApi.get('/test');
  } catch (error) {
    if (error instanceof ApiError && error.code === ERROR_CODES.NETWORK_ERROR) {
      console.log('✓ Network error handled correctly');
      console.log(`  - Error Code: ${error.code}`);
      console.log(`  - Message: ${error.message}\n`);
    }
  }

  // Example 4: Parse Error
  console.log('4. Testing Parse Error...');
  const parseApi = new ApiClient({
    baseURL: 'https://httpbin.org'
  });
  
  try {
    // Try to parse HTML as JSON
    await parseApi.get('/html', { responseType: 'json' });
  } catch (error) {
    if (error instanceof ApiError && error.code === ERROR_CODES.JSON_PARSE_ERROR) {
      console.log('✓ Parse error handled correctly');
      console.log(`  - Error Code: ${error.code}`);
      console.log(`  - Message: ${error.message}\n`);
    }
  }

  // Example 5: Error with Response Data
  console.log('5. Testing Error with Response Data...');
  try {
    await api.get('/posts/99999'); // Non-existent post
  } catch (error) {
    if (error instanceof ApiError) {
      console.log('✓ Error with response data:');
      console.log(`  - Status: ${error.status}`);
      console.log(`  - Has Response: ${error.response ? 'Yes' : 'No'}`);
      
      if (error.response) {
        try {
          const errorData = error.response ? (await error.response.json()) : null;
          console.log(`  - Response Data:`, errorData);
        } catch (parseError) {
          console.log(`  - Could not parse response data`);
        }
      }
      console.log();
    }
  }
}

// Comprehensive error handling wrapper
async function handleApiCall<T>(
  apiCall: () => Promise<T>,
  operation: string
): Promise<T | null> {
  try {
    console.log(`Attempting ${operation}...`);
    const result = await apiCall();
    console.log(`✓ ${operation} successful`);
    return result;
  } catch (error) {
    if (error instanceof ApiError) {
      console.error(`❌ ${operation} failed:`);
      
      switch (error.code) {
        case ERROR_CODES.NETWORK_ERROR:
          console.error('  → Network connection failed');
          console.error('  → Check your internet connection');
          break;
          
        case ERROR_CODES.TIMEOUT:
          console.error('  → Request timed out');
          console.error('  → Try increasing timeout or check server response time');
          break;
          
        case ERROR_CODES.HTTP_ERROR:
          console.error(`  → Server returned ${error.status} status`);
          if (error.status === 401) {
            console.error('  → Authentication required');
          } else if (error.status === 403) {
            console.error('  → Access forbidden');
          } else if (error.status === 404) {
            console.error('  → Resource not found');
          } else if (error.status >= 500) {
            console.error('  → Server error - try again later');
          }
          break;
          
        case ERROR_CODES.JSON_PARSE_ERROR:
          console.error('  → Failed to parse JSON response');
          console.error('  → Server may have returned invalid JSON');
          break;
          
        default:
          console.error(`  → Unknown error: ${error.message}`);
      }
      
      console.error(`  → Request URL: ${error.request?.url}`);
    } else {
      console.error(`❌ Unexpected error in ${operation}:`, error);
    }
    
    return null;
  }
}

// Advanced error handling examples
async function advancedErrorHandling() {
  console.log('=== Advanced Error Handling ===\n');

  // Using the error handling wrapper
  const users = await handleApiCall(
    () => api.get('/users'),
    'Fetch Users'
  );

  const nonExistentPost = await handleApiCall(
    () => api.get('/posts/99999'),
    'Fetch Non-existent Post'
  );

  const timeoutRequest = await handleApiCall(
    () => timeoutApi.get('/delay/1'),
    'Timeout Request'
  );

  console.log('\n=== Error Handling Complete ===');
}

// Run examples
async function runErrorExamples() {
  await errorHandlingExamples();
  await advancedErrorHandling();
}

export default runErrorExamples;
export { errorHandlingExamples, advancedErrorHandling, handleApiCall };