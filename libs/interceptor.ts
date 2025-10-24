/**
 * Interceptor pattern implementation for request/response processing
 * 
 * @description Implements the middleware pattern for intercepting and processing
 * requests and responses. This allows for cross-cutting concerns like authentication,
 * logging, error handling, and data transformation to be handled in a modular way.
 * 
 * @author API Client Library
 * @version 1.0.0
 * 
 * @example
 * ```typescript
 * // Request interceptor for adding authentication
 * api.interceptors.request.use((request) => {
 *   request.headers.set('Authorization', `Bearer ${token}`);
 *   return request;
 * });
 * 
 * // Response interceptor for error handling
 * api.interceptors.response.use((response) => {
 *   if (!response.ok) {
 *     throw new Error(`HTTP ${response.status}: ${response.statusText}`);
 *   }
 *   return response;
 * });
 * ```
 */

/**
 * Generic interceptor for processing items with middleware pattern
 * 
 * @template T The type of item being processed (e.g., Request, Response)
 * 
 * @description Manages a chain of handler functions that can transform
 * the input item. Each handler receives the result of the previous handler,
 * allowing for sequential processing and transformation.
 * 
 * @example
 * ```typescript
 * // Create an interceptor for strings
 * const stringInterceptor = new Interceptor<string>();
 * 
 * // Add handlers to transform the string
 * stringInterceptor.use((str) => str.toUpperCase());
 * stringInterceptor.use((str) => `Hello, ${str}!`);
 * 
 * // Execute the chain
 * const result = await stringInterceptor.execute('world');
 * // Result: "Hello, WORLD!"
 * ```
 */
export class Interceptor<T> {
  /**
   * Array of handler functions to execute in sequence
   * 
   * @private
   * @description Each handler can be synchronous or asynchronous and should
   * return either the transformed item or a Promise resolving to it.
   */
  private handlers: Array<(item: T) => T | Promise<T>> = [];

  /**
   * Register a new interceptor handler
   * 
   * @param handler Function to process the item
   * @description Adds a handler to the end of the processing chain.
   * Handlers are executed in the order they were registered.
   * 
   * @example
   * ```typescript
   * // Add synchronous handler
   * interceptor.use((item) => {
   *   console.log('Processing:', item);
   *   return item;
   * });
   * 
   * // Add asynchronous handler
   * interceptor.use(async (item) => {
   *   const processed = await processAsync(item);
   *   return processed;
   * });
   * ```
   */
  use(handler: (item: T) => T | Promise<T>): void {
    // Validate input: handler must be a function
    if (typeof handler !== 'function') {
      throw new TypeError('Handler must be a function');
    }
    
    // Add handler to the processing chain
    this.handlers.push(handler);
  }

  /**
   * Execute all registered handlers in sequence
   * 
   * @param item Item to process through the handler chain
   * @returns Promise resolving to the processed item
   * 
   * @description Processes the item through each handler in registration order.
   * If any handler throws an error or returns a rejected Promise, the chain
   * stops and the error is propagated.
   * 
   * @example
   * ```typescript
   * try {
   *   const result = await interceptor.execute(originalItem);
   *   console.log('Processed result:', result);
   * } catch (error) {
   *   console.error('Processing failed:', error);
   * }
   * ```
   */
  async execute(item: T): Promise<T> {
    // Start with the original item
    let result = item;
    
    // Process through each handler sequentially
    for (const handler of this.handlers) {
      try {
        // Execute handler and await result (handles both sync and async)
        result = await handler(result);
      } catch (error) {
        // Re-throw error with context for better debugging
        throw new Error(
          `Interceptor handler failed: ${error instanceof Error ? error.message : 'Unknown error'}`
        );
      }
    }
    
    return result;
  }

  /**
   * Clear all registered handlers
   * 
   * @description Removes all handlers from the interceptor, effectively
   * resetting it to its initial state. Useful for testing or reconfiguration.
   * 
   * @example
   * ```typescript
   * // Remove all handlers
   * interceptor.clear();
   * 
   * // Interceptor is now empty and will pass items through unchanged
   * const result = await interceptor.execute(item); // result === item
   * ```
   */
  clear(): void {
    // Reset handlers array to empty
    this.handlers.length = 0;
  }

  /**
   * Get the number of registered handlers
   * 
   * @returns Number of handlers in the chain
   * 
   * @description Useful for debugging and testing to verify the number
   * of handlers registered with the interceptor.
   * 
   * @example
   * ```typescript
   * console.log(`Interceptor has ${interceptor.size} handlers`);
   * ```
   */
  get size(): number {
    return this.handlers.length;
  }

  /**
   * Check if the interceptor has any handlers
   * 
   * @returns True if no handlers are registered, false otherwise
   * 
   * @description Convenient method to check if the interceptor will
   * perform any processing or just pass items through unchanged.
   * 
   * @example
   * ```typescript
   * if (interceptor.isEmpty) {
   *   console.log('No processing will be performed');
   * }
   * ```
   */
  get isEmpty(): boolean {
    return this.handlers.length === 0;
  }
}