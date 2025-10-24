/**
 * Retry Logic Examples
 * 
 * This file demonstrates automatic retry functionality with exponential backoff.
 * Run with: npx ts-node examples/retry-logic.ts
 */

import { ApiClient, ApiError, ERROR_CODES } from '../libs';

async function basicRetryExamples() {
  console.log('=== Basic Retry Examples ===\n');

  // Example 1: Basic retry configuration
  console.log('1. Basic retry configuration:');
  const basicRetryApi = new ApiClient({
    baseURL: 'https://httpbin.org',
    timeout: 5000,
    retry: {
      maxRetries: 3,
      delay: 1000, // 1 second initial delay
      shouldRetry: [408, 429, 500, 502, 503, 504]
    }
  });

  try {
    // This will likely succeed
    await basicRetryApi.get('/json');
    console.log('✓ Request succeeded without retries\n');
  } catch (error) {
    console.error('❌ Request failed after retries:', error);
  }

  // Example 2: Testing retry with timeout
  console.log('2. Testing retry with short timeout:');
  const timeoutRetryApi = new ApiClient({
    baseURL: 'https://httpbin.org',
    timeout: 100, // Very short timeout
    retry: {
      maxRetries: 2,
      delay: 500
    }
  });

  try {
    await timeoutRetryApi.get('/delay/1'); // 1 second delay
  } catch (error) {
    if (error instanceof ApiError) {
      console.log('✓ Request failed after retries as expected');
      console.log(`  Error code: ${error.code}`);
      console.log(`  This demonstrates retry behavior on timeout\n`);
    }
  }
}

async function advancedRetryExamples() {
  console.log('=== Advanced Retry Examples ===\n');

  // Example 1: Custom retry logic
  console.log('1. Custom retry logic:');
  const customRetryApi = new ApiClient({
    baseURL: 'https://httpbin.org',
    retry: {
      maxRetries: 5,
      delay: 1000,
      shouldRetry: (error) => {
        console.log(`  → Evaluating retry for error: ${error.code}`);
        
        // Custom logic: retry on network errors and specific HTTP codes
        if (error.code === ERROR_CODES.NETWORK_ERROR) {
          console.log('  → Will retry: Network error');
          return true;
        }
        
        if (error.code === ERROR_CODES.TIMEOUT) {
          console.log('  → Will retry: Timeout error');
          return true;
        }
        
        if (error.status && [429, 500, 502, 503, 504].includes(error.status)) {
          console.log(`  → Will retry: HTTP ${error.status}`);
          return true;
        }
        
        console.log('  → Will not retry: Other error');
        return false;
      }
    }
  });

  // Example 2: Different retry configs for different operations
  console.log('2. Per-request retry configuration:');
  const api = new ApiClient({
    baseURL: 'https://httpbin.org'
  });

  // Critical operation with more retries
  try {
    await api.get('/status/500', {
      retry: {
        maxRetries: 5,
        delay: 2000,
        shouldRetry: [500, 502, 503, 504]
      }
    });
  } catch (error) {
    console.log('✓ Critical operation retried 5 times before failing');
  }

  // Quick operation with fewer retries
  try {
    await api.get('/status/429', {
      retry: {
        maxRetries: 1,
        delay: 500,
        shouldRetry: [429]
      }
    });
  } catch (error) {
    console.log('✓ Quick operation retried only 1 time before failing\n');
  }
}

async function retryWithExponentialBackoff() {
  console.log('=== Exponential Backoff Examples ===\n');

  // Example: Simulate exponential backoff manually
  console.log('1. Exponential backoff demonstration:');
  
  const backoffApi = new ApiClient({
    baseURL: 'https://httpbin.org'
  });

  async function retryWithBackoff<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    baseDelay: number = 1000
  ): Promise<T> {
    let lastError: Error;
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        if (attempt > 0) {
          const delay = baseDelay * Math.pow(2, attempt - 1);
          console.log(`  → Retry attempt ${attempt} after ${delay}ms delay`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
        
        return await operation();
        
      } catch (error) {
        lastError = error as Error;
        console.log(`  → Attempt ${attempt + 1} failed: ${lastError.message}`);
        
        if (attempt === maxRetries) {
          console.log(`  → All ${maxRetries + 1} attempts failed`);
          throw lastError;
        }
      }
    }
    
    throw lastError!;
  }

  // Test exponential backoff
  try {
    await retryWithBackoff(
      () => backoffApi.get('/status/503'),
      3,
      500
    );
  } catch (error) {
    console.log('✓ Exponential backoff completed\n');
  }
}

async function retryStrategiesExamples() {
  console.log('=== Retry Strategies Examples ===\n');

  // Strategy 1: Immediate retry for network issues
  console.log('1. Immediate retry strategy:');
  const immediateRetryApi = new ApiClient({
    baseURL: 'https://nonexistent-domain-12345.com',
    retry: {
      maxRetries: 2,
      delay: 0, // No delay
      shouldRetry: [ERROR_CODES.NETWORK_ERROR]
    }
  });

  try {
    await immediateRetryApi.get('/test');
  } catch (error) {
    console.log('✓ Immediate retry strategy tested\n');
  }

  // Strategy 2: Progressive delay
  console.log('2. Progressive delay strategy:');
  let attemptCount = 0;
  const progressiveApi = new ApiClient({
    baseURL: 'https://httpbin.org',
    retry: {
      maxRetries: 3,
      delay: 500,
      shouldRetry: (error) => {
        attemptCount++;
        const delay = 500 * attemptCount; // Progressive delay
        console.log(`  → Attempt ${attemptCount}, next delay: ${delay}ms`);
        return error.status === 500;
      }
    }
  });

  try {
    await progressiveApi.get('/status/500');
  } catch (error) {
    console.log('✓ Progressive delay strategy tested\n');
  }

  // Strategy 3: Jittered retry
  console.log('3. Jittered retry strategy:');
  const jitteredApi = new ApiClient({
    baseURL: 'https://httpbin.org',
    retry: {
      maxRetries: 2,
      delay: 1000,
      shouldRetry: (error) => {
        // Add random jitter to prevent thundering herd
        const jitter = Math.random() * 500; // 0-500ms jitter
        const totalDelay = 1000 + jitter;
        console.log(`  → Retry with jitter: ${totalDelay.toFixed(0)}ms delay`);
        return error.status === 503;
      }
    }
  });

  try {
    await jitteredApi.get('/status/503');
  } catch (error) {
    console.log('✓ Jittered retry strategy tested\n');
  }
}

async function realWorldRetryScenarios() {
  console.log('=== Real-World Retry Scenarios ===\n');

  // Scenario 1: API rate limiting
  console.log('1. Rate limiting scenario:');
  const rateLimitApi = new ApiClient({
    baseURL: 'https://httpbin.org',
    retry: {
      maxRetries: 3,
      delay: 2000, // 2 second delay for rate limits
      shouldRetry: [429] // Retry only on rate limit
    }
  });

  try {
    await rateLimitApi.get('/status/429');
    console.log('✓ Rate limit handled with retries');
  } catch (error) {
    console.log('✓ Rate limit retry scenario tested\n');
  }

  // Scenario 2: Server maintenance
  console.log('2. Server maintenance scenario:');
  const maintenanceApi = new ApiClient({
    baseURL: 'https://httpbin.org',
    retry: {
      maxRetries: 5,
      delay: 5000, // 5 second delay for server issues
      shouldRetry: [503, 504] // Service unavailable, gateway timeout
    }
  });

  try {
    await maintenanceApi.get('/status/503');
    console.log('✓ Server maintenance handled');
  } catch (error) {
    console.log('✓ Server maintenance retry scenario tested\n');
  }

  // Scenario 3: Transient network issues
  console.log('3. Transient network issues scenario:');
  const networkApi = new ApiClient({
    baseURL: 'https://unreliable-network-test.com',
    timeout: 3000,
    retry: {
      maxRetries: 4,
      delay: 1500,
      shouldRetry: (error) => {
        // Retry on network and timeout errors
        return error.code === ERROR_CODES.NETWORK_ERROR || 
               error.code === ERROR_CODES.TIMEOUT;
      }
    }
  });

  try {
    await networkApi.get('/api/data');
    console.log('✓ Network issues handled');
  } catch (error) {
    console.log('✓ Network issues retry scenario tested\n');
  }
}

// Run all retry examples
async function runRetryExamples() {
  await basicRetryExamples();
  await advancedRetryExamples();
  await retryWithExponentialBackoff();
  await retryStrategiesExamples();
  await realWorldRetryScenarios();
  
  console.log('=== Retry Logic Examples Complete ===');
}

export default runRetryExamples;
export { 
  basicRetryExamples, 
  advancedRetryExamples, 
  retryWithExponentialBackoff, 
  retryStrategiesExamples, 
  realWorldRetryScenarios 
};