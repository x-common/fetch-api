/**
 * Timeout Configuration Examples
 * 
 * This file demonstrates various timeout configurations and handling.
 * Run with: npx ts-node examples/timeout-config.ts
 */

import { ApiClient, ApiError, ERROR_CODES } from '../libs';

async function basicTimeoutExamples() {
  console.log('=== Basic Timeout Examples ===\n');

  // Example 1: Global timeout configuration
  console.log('1. Global timeout configuration:');
  const globalTimeoutApi = new ApiClient({
    baseURL: 'https://httpbin.org',
    timeout: 5000 // 5 seconds for all requests
  });

  try {
    await globalTimeoutApi.get('/delay/3'); // 3 second delay - should succeed
    console.log('✓ Request completed within 5 second timeout\n');
  } catch (error) {
    console.error('❌ Unexpected timeout error:', error);
  }

  // Example 2: Request that times out
  console.log('2. Request timeout example:');
  const shortTimeoutApi = new ApiClient({
    baseURL: 'https://httpbin.org',
    timeout: 2000 // 2 seconds timeout
  });

  try {
    await shortTimeoutApi.get('/delay/5'); // 5 second delay - should timeout
  } catch (error) {
    if (error instanceof ApiError && error.code === ERROR_CODES.TIMEOUT) {
      console.log('✓ Request timed out as expected');
      console.log(`  Error: ${error.message}`);
      console.log(`  Timeout: 2000ms\n`);
    }
  }
}

async function perRequestTimeoutExamples() {
  console.log('=== Per-Request Timeout Examples ===\n');

  const api = new ApiClient({
    baseURL: 'https://httpbin.org',
    timeout: 10000 // Default 10 seconds
  });

  // Example 1: Override timeout for specific request
  console.log('1. Per-request timeout override:');
  try {
    await api.get('/delay/1', {
      timeout: 500 // Override to 500ms - should timeout
    });
  } catch (error) {
    if (error instanceof ApiError && error.code === ERROR_CODES.TIMEOUT) {
      console.log('✓ Short timeout override worked');
      console.log(`  Request timed out after 500ms\n`);
    }
  }

  // Example 2: Longer timeout for specific operation
  console.log('2. Extended timeout for long operation:');
  try {
    await api.get('/delay/2', {
      timeout: 30000 // 30 seconds for this operation
    });
    console.log('✓ Long operation completed within extended timeout\n');
  } catch (error) {
    console.error('❌ Long operation failed:', error);
  }
}

async function differentOperationTimeouts() {
  console.log('=== Different Operation Timeouts ===\n');

  const api = new ApiClient({
    baseURL: 'https://httpbin.org'
  });

  // Example 1: Quick data retrieval
  console.log('1. Quick data retrieval (short timeout):');
  try {
    const quickData = await api.get('/json', {
      timeout: 3000 // 3 seconds for quick operations
    });
    console.log('✓ Quick data retrieved successfully');
    console.log(`  Data keys: ${Object.keys(quickData as object).length}\n`);
  } catch (error) {
    console.error('❌ Quick operation failed:', error);
  }

  // Example 2: File upload simulation (long timeout)
  console.log('2. File upload simulation (long timeout):');
  try {
    await api.post('/delay/3', { data: 'large file content' }, {
      timeout: 60000 // 60 seconds for upload operations
    });
    console.log('✓ Upload completed within timeout\n');
  } catch (error) {
    console.error('❌ Upload failed:', error);
  }

  // Example 3: Real-time data (very short timeout)
  console.log('3. Real-time data (very short timeout):');
  try {
    await api.get('/delay/1', {
      timeout: 800 // 800ms for real-time requirements
    });
  } catch (error) {
    if (error instanceof ApiError && error.code === ERROR_CODES.TIMEOUT) {
      console.log('✓ Real-time timeout enforced correctly');
      console.log('  Real-time operations require fast responses\n');
    }
  }
}

async function timeoutWithRetryExamples() {
  console.log('=== Timeout with Retry Examples ===\n');

  // Example 1: Short timeout with retries
  console.log('1. Short timeout with retry logic:');
  const retryTimeoutApi = new ApiClient({
    baseURL: 'https://httpbin.org',
    timeout: 1000, // 1 second timeout
    retry: {
      maxRetries: 3,
      delay: 500,
      shouldRetry: [ERROR_CODES.TIMEOUT]
    }
  });

  try {
    await retryTimeoutApi.get('/delay/2'); // 2 second delay
  } catch (error) {
    if (error instanceof ApiError) {
      console.log('✓ Request failed after retries');
      console.log(`  Final error: ${error.code}`);
      console.log('  Retried 3 times with 1 second timeout each\n');
    }
  }

  // Example 2: Progressive timeout increase
  console.log('2. Progressive timeout strategy:');
  const api = new ApiClient({
    baseURL: 'https://httpbin.org'
  });

  const timeouts = [2000, 4000, 8000]; // Progressive timeout values
  let success = false;

  for (let i = 0; i < timeouts.length && !success; i++) {
    try {
      console.log(`  → Attempt ${i + 1} with ${timeouts[i]}ms timeout`);
      await api.get('/delay/3', { timeout: timeouts[i] });
      success = true;
      console.log(`✓ Success on attempt ${i + 1}\n`);
    } catch (error) {
      if (error instanceof ApiError && error.code === ERROR_CODES.TIMEOUT) {
        console.log(`  → Timeout on attempt ${i + 1}`);
      }
    }
  }

  if (!success) {
    console.log('✓ All attempts with progressive timeouts completed\n');
  }
}

async function timeoutBestPractices() {
  console.log('=== Timeout Best Practices ===\n');

  // Practice 1: Different clients for different purposes
  console.log('1. Specialized clients with appropriate timeouts:');
  
  // Fast API client for quick operations
  const fastApi = new ApiClient({
    baseURL: 'https://httpbin.org',
    timeout: 5000, // 5 seconds
    headers: { 'X-Client-Type': 'fast' }
  });

  // Slow API client for long operations
  const slowApi = new ApiClient({
    baseURL: 'https://httpbin.org',
    timeout: 30000, // 30 seconds
    headers: { 'X-Client-Type': 'slow' }
  });

  // Bulk API client for batch operations
  const bulkApi = new ApiClient({
    baseURL: 'https://httpbin.org',
    timeout: 120000, // 2 minutes
    headers: { 'X-Client-Type': 'bulk' }
  });

  try {
    await fastApi.get('/json');
    console.log('✓ Fast API client - quick operation');
    
    await slowApi.get('/delay/1');
    console.log('✓ Slow API client - medium operation');
    
    await bulkApi.post('/delay/2', { bulk: true });
    console.log('✓ Bulk API client - long operation\n');
  } catch (error) {
    console.error('Error in specialized clients:', error);
  }

  // Practice 2: Dynamic timeout based on operation type
  console.log('2. Dynamic timeout configuration:');
  
  const dynamicApi = new ApiClient({
    baseURL: 'https://httpbin.org'
  });

  function getTimeoutForOperation(operationType: string): number {
    const timeouts = {
      'quick': 2000,      // 2 seconds
      'standard': 10000,  // 10 seconds
      'upload': 60000,    // 1 minute
      'batch': 300000     // 5 minutes
    };
    return timeouts[operationType as keyof typeof timeouts] || 10000;
  }

  const operations = ['quick', 'standard', 'upload'];
  
  for (const operation of operations) {
    try {
      const timeout = getTimeoutForOperation(operation);
      console.log(`  → ${operation} operation: ${timeout}ms timeout`);
      
      await dynamicApi.get('/json', { timeout });
      console.log(`  ✓ ${operation} operation completed`);
    } catch (error) {
      console.log(`  ❌ ${operation} operation failed`);
    }
  }

  console.log();

  // Practice 3: Timeout monitoring and logging
  console.log('3. Timeout monitoring:');
  
  const monitoredApi = new ApiClient({
    baseURL: 'https://httpbin.org',
    timeout: 5000
  });

  // Add monitoring interceptor
  monitoredApi.interceptors.request.use((request) => {
    const startTime = Date.now();
    (request as any).startTime = startTime;
    console.log(`  → Request started: ${request.url}`);
    return request;
  });

  monitoredApi.interceptors.response.use((response) => {
    const endTime = Date.now();
    const startTime = (response.request as any).startTime;
    const duration = endTime - startTime;
    
    console.log(`  ← Response received: ${duration}ms`);
    
    if (duration > 3000) {
      console.log(`  ⚠ Slow response detected: ${duration}ms`);
    }
    
    return response;
  });

  try {
    await monitoredApi.get('/delay/1');
    console.log('✓ Request monitoring completed\n');
  } catch (error) {
    console.error('Monitoring error:', error);
  }
}

// Run all timeout examples
async function runTimeoutExamples() {
  await basicTimeoutExamples();
  await perRequestTimeoutExamples();
  await differentOperationTimeouts();
  await timeoutWithRetryExamples();
  await timeoutBestPractices();
  
  console.log('=== Timeout Configuration Examples Complete ===');
}

export default runTimeoutExamples;
export { 
  basicTimeoutExamples, 
  perRequestTimeoutExamples, 
  differentOperationTimeouts, 
  timeoutWithRetryExamples, 
  timeoutBestPractices 
};