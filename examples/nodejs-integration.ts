/**
 * Node.js Server Integration Examples
 * 
 * This file demonstrates how to integrate the API client with Node.js/Express servers.
 * Run with: npx ts-node examples/nodejs-integration.ts
 */

import { ApiClient, ApiError } from '../libs';

// Simulate Express-like interfaces
interface Request {
  query: Record<string, any>;
  params: Record<string, any>;
  body: any;
  headers: Record<string, string>;
}

interface Response {
  status(code: number): Response;
  json(data: any): void;
  send(data: any): void;
}

// Types for our examples
interface User {
  id: number;
  name: string;
  email: string;
}

interface Post {
  id: number;
  title: string;
  body: string;
  userId: number;
}

// Example 1: External API Service
function createExternalApiService() {
  console.log('=== External API Service ===\n');

  class ExternalApiService {
    private apiClient: ApiClient;

    constructor() {
      this.apiClient = new ApiClient({
        baseURL: 'https://jsonplaceholder.typicode.com',
        timeout: 10000,
        headers: {
          'User-Agent': 'MyServer/1.0.0',
          'Accept': 'application/json'
        }
      });

      this.setupInterceptors();
    }

    private setupInterceptors() {
      // Request logging
      this.apiClient.interceptors.request.use((request) => {
        console.log(`External API: ${request.method} ${request.url}`);
        return request;
      });

      // Response logging with timing
      this.apiClient.interceptors.response.use((response) => {
        console.log(`External API Response: ${response.status} (${response.statusText})`);
        return response;
      });
    }

    async getUsers(): Promise<User[]> {
      try {
        return await this.apiClient.get<User[]>('/users');
      } catch (error) {
        console.error('Failed to fetch users from external API:', error);
        throw error;
      }
    }

    async getUser(id: number): Promise<User> {
      try {
        return await this.apiClient.get<User>(`/users/${id}`);
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          throw new Error(`User ${id} not found`);
        }
        throw error;
      }
    }

    async getUserPosts(userId: number): Promise<Post[]> {
      try {
        return await this.apiClient.get<Post[]>(`/users/${userId}/posts`);
      } catch (error) {
        console.error(`Failed to fetch posts for user ${userId}:`, error);
        throw error;
      }
    }

    async createUser(userData: Omit<User, 'id'>): Promise<User> {
      try {
        return await this.apiClient.post<User>('/users', userData);
      } catch (error) {
        console.error('Failed to create user:', error);
        throw error;
      }
    }
  }

  // Demonstrate the service
  const externalApi = new ExternalApiService();
  
  externalApi.getUsers().then(users => {
    console.log(`✓ External API Service loaded ${users.length} users\n`);
  }).catch(error => {
    console.error('❌ External API Service error:', error);
  });

  return externalApi;
}

// Example 2: Express Route Handlers
function createExpressRoutes() {
  console.log('=== Express Route Handlers ===\n');

  const externalApi = new ApiClient({
    baseURL: 'https://jsonplaceholder.typicode.com',
    timeout: 15000
  });

  // Route: GET /api/users
  async function getUsersHandler(req: Request, res: Response) {
    try {
      console.log('Route: GET /api/users');
      
      const limit = req.query.limit ? parseInt(req.query.limit) : undefined;
      const page = req.query.page ? parseInt(req.query.page) : undefined;
      
      let url = '/users';
      if (limit || page) {
        const params = new URLSearchParams();
        if (limit) params.append('_limit', limit.toString());
        if (page) params.append('_page', page.toString());
        url += `?${params.toString()}`;
      }
      
      const users = await externalApi.get<User[]>(url);
      
      res.status(200).json({
        success: true,
        data: users,
        count: users.length
      });
      
      console.log(`✓ Returned ${users.length} users`);
      
    } catch (error) {
      console.error('❌ Users route error:', error);
      
      if (error instanceof ApiError) {
        res.status(error.status || 500).json({
          success: false,
          error: {
            message: error.message,
            code: error.code,
            status: error.status
          }
        });
      } else {
        res.status(500).json({
          success: false,
          error: {
            message: 'Internal server error'
          }
        });
      }
    }
  }

  // Route: GET /api/users/:id
  async function getUserHandler(req: Request, res: Response) {
    try {
      console.log(`Route: GET /api/users/${req.params.id}`);
      
      const userId = parseInt(req.params.id);
      if (isNaN(userId)) {
        res.status(400).json({
          success: false,
          error: { message: 'Invalid user ID' }
        });
        return;
      }
      
      const user = await externalApi.get<User>(`/users/${userId}`);
      
      res.status(200).json({
        success: true,
        data: user
      });
      
      console.log(`✓ Returned user ${user.name}`);
      
    } catch (error) {
      console.error(`❌ User ${req.params.id} route error:`, error);
      
      if (error instanceof ApiError && error.status === 404) {
        res.status(404).json({
          success: false,
          error: { message: 'User not found' }
        });
      } else {
        res.status(500).json({
          success: false,
          error: { message: 'Failed to fetch user' }
        });
      }
    }
  }

  // Route: POST /api/users
  async function createUserHandler(req: Request, res: Response) {
    try {
      console.log('Route: POST /api/users');
      
      const { name, email } = req.body;
      
      if (!name || !email) {
        res.status(400).json({
          success: false,
          error: { message: 'Name and email are required' }
        });
        return;
      }
      
      const newUser = await externalApi.post<User>('/users', {
        name,
        email
      });
      
      res.status(201).json({
        success: true,
        data: newUser,
        message: 'User created successfully'
      });
      
      console.log(`✓ Created user ${newUser.name}`);
      
    } catch (error) {
      console.error('❌ Create user route error:', error);
      
      res.status(500).json({
        success: false,
        error: { message: 'Failed to create user' }
      });
    }
  }

  // Simulate route calls
  console.log('Testing Express routes:\n');
  
  // Test GET /api/users
  getUsersHandler(
    { query: { limit: '5' }, params: {}, body: {}, headers: {} },
    {
      status: (code) => ({ json: (data) => console.log(`Response ${code}:`, data) } as any),
      json: (data) => console.log('Response:', data),
      send: (data) => console.log('Response:', data)
    } as any
  );

  return { getUsersHandler, getUserHandler, createUserHandler };
}

// Example 3: Middleware for API Integration
function createApiMiddleware() {
  console.log('\n=== API Middleware ===\n');

  // API rate limiting middleware
  class RateLimitMiddleware {
    private requests = new Map<string, number[]>();
    private limit = 100; // requests per window
    private windowMs = 60 * 1000; // 1 minute

    middleware = (req: Request, res: Response, next: () => void) => {
      const clientIp = req.headers['x-forwarded-for'] || 'localhost';
      const now = Date.now();
      
      if (!this.requests.has(clientIp)) {
        this.requests.set(clientIp, []);
      }
      
      const clientRequests = this.requests.get(clientIp)!;
      
      // Remove old requests outside the window
      const validRequests = clientRequests.filter(
        timestamp => now - timestamp < this.windowMs
      );
      
      if (validRequests.length >= this.limit) {
        console.log(`Rate limit exceeded for ${clientIp}`);
        res.status(429).json({
          error: 'Rate limit exceeded',
          retryAfter: this.windowMs / 1000
        });
        return;
      }
      
      validRequests.push(now);
      this.requests.set(clientIp, validRequests);
      
      console.log(`Request allowed for ${clientIp} (${validRequests.length}/${this.limit})`);
      next();
    };
  }

  // API response caching middleware
  class CacheMiddleware {
    private cache = new Map<string, { data: any; timestamp: number }>();
    private cacheDuration = 5 * 60 * 1000; // 5 minutes

    middleware = (req: Request, res: Response, next: () => void) => {
      const cacheKey = `${req.params.id || 'all'}-${JSON.stringify(req.query)}`;
      const cached = this.cache.get(cacheKey);
      
      if (cached && Date.now() - cached.timestamp < this.cacheDuration) {
        console.log(`Cache hit for ${cacheKey}`);
        res.status(200).json(cached.data);
        return;
      }
      
      // Intercept response to cache it
      const originalJson = res.json;
      res.json = (data) => {
        if (res.status === 200) {
          this.cache.set(cacheKey, { data, timestamp: Date.now() });
          console.log(`Cached response for ${cacheKey}`);
        }
        return originalJson.call(res, data);
      };
      
      next();
    };
  }

  // Error handling middleware
  function errorHandlerMiddleware(error: Error, req: Request, res: Response, next: () => void) {
    console.log('Error middleware caught:', error.message);
    
    if (error instanceof ApiError) {
      res.status(error.status || 500).json({
        success: false,
        error: {
          message: error.message,
          code: error.code,
          type: 'API_ERROR'
        }
      });
    } else {
      res.status(500).json({
        success: false,
        error: {
          message: 'Internal server error',
          type: 'INTERNAL_ERROR'
        }
      });
    }
  }

  // Request logging middleware
  function loggingMiddleware(req: Request, res: Response, next: () => void) {
    const start = Date.now();
    console.log(`${new Date().toISOString()} - ${req.method || 'GET'} ${req.params.path || '/api/test'}`);
    
    // Simulate response end
    setTimeout(() => {
      const duration = Date.now() - start;
      console.log(`Request completed in ${duration}ms`);
    }, 100);
    
    next();
  }

  const rateLimiter = new RateLimitMiddleware();
  const cache = new CacheMiddleware();

  console.log('✓ Middleware stack created');
  
  return {
    rateLimiter: rateLimiter.middleware,
    cache: cache.middleware,
    errorHandler: errorHandlerMiddleware,
    logging: loggingMiddleware
  };
}

// Example 4: Background Jobs with API Integration
function createBackgroundJobs() {
  console.log('\n=== Background Jobs ===\n');

  const api = new ApiClient({
    baseURL: 'https://jsonplaceholder.typicode.com',
    timeout: 30000
  });

  // Data sync job
  class DataSyncJob {
    private isRunning = false;
    private lastSync = 0;
    private syncInterval = 5 * 60 * 1000; // 5 minutes

    async start() {
      if (this.isRunning) {
        console.log('Data sync job already running');
        return;
      }

      this.isRunning = true;
      console.log('Starting data sync job...');

      setInterval(async () => {
        await this.syncData();
      }, this.syncInterval);

      // Run initial sync
      await this.syncData();
    }

    private async syncData() {
      try {
        console.log('Running data sync...');
        const start = Date.now();

        // Fetch latest data from external API
        const users = await api.get<User[]>('/users');
        const posts = await api.get<Post[]>('/posts');

        // Simulate database operations
        console.log(`Synced ${users.length} users and ${posts.length} posts`);
        
        this.lastSync = Date.now();
        const duration = this.lastSync - start;
        console.log(`Data sync completed in ${duration}ms`);

      } catch (error) {
        console.error('Data sync failed:', error);
        
        if (error instanceof ApiError) {
          console.error(`API Error: ${error.code} - ${error.message}`);
          
          // Implement retry logic for failed syncs
          if (error.status && error.status >= 500) {
            console.log('Server error - will retry in 1 minute');
            setTimeout(() => this.syncData(), 60000);
          }
        }
      }
    }

    getLastSyncTime(): number {
      return this.lastSync;
    }

    stop() {
      this.isRunning = false;
      console.log('Data sync job stopped');
    }
  }

  // Analytics collection job
  class AnalyticsJob {
    private api: ApiClient;

    constructor() {
      this.api = new ApiClient({
        baseURL: 'https://api.analytics-service.com',
        timeout: 15000,
        headers: {
          'Authorization': 'Bearer analytics-api-key',
          'Content-Type': 'application/json'
        }
      });
    }

    async collectAndSend() {
      try {
        console.log('Collecting analytics data...');

        // Simulate collecting metrics
        const metrics = {
          timestamp: new Date().toISOString(),
          activeUsers: Math.floor(Math.random() * 1000),
          apiCalls: Math.floor(Math.random() * 5000),
          errors: Math.floor(Math.random() * 10),
          responseTime: Math.floor(Math.random() * 200) + 50
        };

        // Send to analytics service (simulated)
        console.log('Sending analytics:', metrics);
        // await this.api.post('/metrics', metrics);
        
        console.log('✓ Analytics data sent successfully');

      } catch (error) {
        console.error('Analytics collection failed:', error);
      }
    }

    startPeriodicCollection() {
      console.log('Starting periodic analytics collection...');
      
      // Collect every 10 minutes
      setInterval(() => {
        this.collectAndSend();
      }, 10 * 60 * 1000);

      // Run initial collection
      this.collectAndSend();
    }
  }

  // Health check job
  class HealthCheckJob {
    private services = [
      'https://jsonplaceholder.typicode.com',
      'https://httpbin.org'
    ];

    async checkServicesHealth() {
      console.log('Running health checks...');

      for (const service of this.services) {
        try {
          const healthApi = new ApiClient({
            baseURL: service,
            timeout: 5000
          });

          const start = Date.now();
          await healthApi.get('/');
          const responseTime = Date.now() - start;

          console.log(`✓ ${service} - Healthy (${responseTime}ms)`);

        } catch (error) {
          console.error(`❌ ${service} - Unhealthy:`, error instanceof ApiError ? error.message : 'Unknown error');
        }
      }
    }

    startHealthChecks() {
      console.log('Starting health check monitoring...');
      
      // Check every 2 minutes
      setInterval(() => {
        this.checkServicesHealth();
      }, 2 * 60 * 1000);

      // Run initial check
      this.checkServicesHealth();
    }
  }

  // Start all jobs
  const syncJob = new DataSyncJob();
  const analyticsJob = new AnalyticsJob();
  const healthJob = new HealthCheckJob();

  syncJob.start();
  analyticsJob.startPeriodicCollection();
  healthJob.startHealthChecks();

  console.log('✓ All background jobs started');

  return { syncJob, analyticsJob, healthJob };
}

// Run all Node.js integration examples
async function runNodeJsExamples() {
  createExternalApiService();
  createExpressRoutes();
  createApiMiddleware();
  createBackgroundJobs();
  
  console.log('\n=== Node.js Integration Examples Complete ===');
}

export default runNodeJsExamples;
export { 
  createExternalApiService, 
  createExpressRoutes, 
  createApiMiddleware, 
  createBackgroundJobs 
};