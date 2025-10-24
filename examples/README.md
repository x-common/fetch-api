# API Client Examples

This directory contains comprehensive examples demonstrating various features and integration patterns of the fetch-api library.

## Examples Overview

### 1. Basic Usage (`basic-usage.ts`)
Demonstrates fundamental HTTP operations and common usage patterns:
- GET, POST, PUT, PATCH, DELETE, HEAD requests
- Query parameters and request headers
- Basic error handling
- TypeScript type safety

**Run:** `npx ts-node examples/basic-usage.ts`

### 2. Error Handling (`error-handling.ts`)
Shows comprehensive error handling strategies:
- Different error types (HTTP, Network, Timeout, Parse)
- Error classification and response
- Advanced error handling patterns
- Error logging and reporting

**Run:** `npx ts-node examples/error-handling.ts`

### 3. Response Types (`response-types.ts`)
Covers various response parsing and content type handling:
- JSON, Text, Blob, ArrayBuffer responses
- Automatic content type detection
- Binary data processing
- Response metadata access

**Run:** `npx ts-node examples/response-types.ts`

### 4. Interceptors (`interceptors.ts`)
Demonstrates middleware functionality with interceptors:
- Request interceptors for authentication and logging
- Response interceptors for global error handling
- Combined interceptor patterns
- Advanced interceptor use cases

**Run:** `npx ts-node examples/interceptors.ts`

### 5. Retry Logic (`retry-logic.ts`)
Shows automatic retry functionality:
- Basic and advanced retry configurations
- Exponential backoff strategies
- Custom retry logic
- Real-world retry scenarios

**Run:** `npx ts-node examples/retry-logic.ts`

### 6. Timeout Configuration (`timeout-config.ts`)
Covers timeout management and configuration:
- Global and per-request timeouts
- Different timeouts for different operations
- Timeout with retry combinations
- Best practices for timeout handling

**Run:** `npx ts-node examples/timeout-config.ts`

### 7. React Integration (`react-integration.ts`)
Demonstrates integration with React applications:
- Custom hooks for API calls
- Component patterns
- Error boundaries
- Context API integration
- Advanced patterns (caching, optimistic updates, real-time)

**Run:** `npx ts-node examples/react-integration.ts`

### 8. Node.js Integration (`nodejs-integration.ts`)
Shows server-side integration patterns:
- External API service patterns
- Express route handlers
- Middleware integration
- Background jobs and scheduled tasks

**Run:** `npx ts-node examples/nodejs-integration.ts`

## Running Examples

### Run All Examples
```bash
npx ts-node examples/index.ts
```

### Run Specific Example
```bash
# Basic usage examples
npx ts-node examples/index.ts basic

# Error handling examples
npx ts-node examples/index.ts error

# Response types examples
npx ts-node examples/index.ts response

# Interceptors examples
npx ts-node examples/index.ts interceptors

# Retry logic examples
npx ts-node examples/index.ts retry

# Timeout configuration examples
npx ts-node examples/index.ts timeout

# React integration examples
npx ts-node examples/index.ts react

# Node.js integration examples
npx ts-node examples/index.ts nodejs
```

### Run Individual Example Files
```bash
npx ts-node examples/basic-usage.ts
npx ts-node examples/error-handling.ts
npx ts-node examples/response-types.ts
# ... etc
```

## Prerequisites

Make sure you have the required dependencies installed:

```bash
npm install
```

For TypeScript compilation and execution:
```bash
npm install -g ts-node typescript
```

## Example Structure

Each example file follows a consistent structure:

1. **Imports** - Required dependencies and types
2. **Setup** - API client configuration for the examples
3. **Example Functions** - Individual demonstration functions
4. **Main Runner** - Function to execute all examples in the file
5. **Exports** - Export functions for use in other modules

## Key Learning Points

### Basic Usage
- How to configure the API client
- Making different types of HTTP requests
- Handling responses and data
- Basic error handling

### Error Handling
- Understanding different error types
- Implementing robust error handling
- Error recovery strategies
- Logging and monitoring errors

### Response Types
- Working with different content types
- Binary data handling
- Response metadata access
- Custom response processing

### Interceptors
- Request transformation
- Response processing
- Global error handling
- Authentication patterns

### Retry Logic
- Implementing retry strategies
- Handling transient failures
- Exponential backoff
- Custom retry conditions

### Timeout Configuration
- Setting appropriate timeouts
- Different timeouts for different operations
- Combining timeouts with retries
- Performance optimization

### React Integration
- Creating reusable API hooks
- Component integration patterns
- State management with API calls
- Error boundaries for API errors

### Node.js Integration
- Server-side API integration
- Express middleware patterns
- Background job processing
- Health monitoring

## Best Practices Demonstrated

1. **Type Safety** - All examples use TypeScript for type safety
2. **Error Handling** - Comprehensive error handling in all scenarios
3. **Configuration** - Proper client configuration for different use cases
4. **Separation of Concerns** - Clear separation between API logic and application logic
5. **Reusability** - Patterns that can be reused across applications
6. **Performance** - Efficient patterns for caching, retries, and timeouts
7. **Monitoring** - Logging and monitoring patterns for production use

## Real-World Applications

These examples demonstrate patterns commonly used in:

- **Web Applications** - Frontend API integration
- **Mobile Apps** - React Native integration patterns
- **Server Applications** - Backend API integration
- **Microservices** - Service-to-service communication
- **CLI Tools** - Command-line API clients
- **Testing** - API testing and mocking patterns

## Troubleshooting

If you encounter issues running the examples:

1. **TypeScript Errors** - Ensure you have the latest TypeScript version
2. **Import Errors** - Check that the library is built (`npm run build`)
3. **Network Errors** - Some examples use external APIs that may be temporarily unavailable
4. **Timeout Errors** - Adjust timeout values if your network is slow

## Contributing

To add new examples:

1. Create a new `.ts` file in the examples directory
2. Follow the existing structure and patterns
3. Add comprehensive comments and documentation
4. Include the new example in `index.ts`
5. Update this README with the new example information

## Support

If you have questions about the examples or need help with implementation:

- Check the main README for API documentation
- Review the generated TypeScript documentation
- Open an issue on the GitHub repository
- Join the discussion in GitHub Discussions