/**
 * React Integration Examples
 * 
 * This file demonstrates how to integrate the API client with React applications.
 * Run with: npx ts-node examples/react-integration.ts
 */

import { ApiClient, ApiError } from '../libs';

// Types for our examples
interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
}

interface Post {
  id: number;
  title: string;
  body: string;
  userId: number;
}

// Create API client instance
const api = new ApiClient({
  baseURL: 'https://jsonplaceholder.typicode.com',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Example 1: Custom Hook for API calls
function createApiHook() {
  console.log('=== Custom API Hook Pattern ===\n');

  // Simulated useState (in real React, use actual useState)
  function useState<T>(initialValue: T): [T, (value: T) => void] {
    let value = initialValue;
    const setValue = (newValue: T) => {
      value = newValue;
      console.log('State updated:', newValue);
    };
    return [value, setValue];
  }

  // Simulated useEffect (in real React, use actual useEffect)
  function useEffect(effect: () => void, deps?: any[]) {
    console.log('Effect triggered with deps:', deps);
    effect();
  }

  // Custom hook for fetching users
  function useUsers() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError(null);
        console.log('Fetching users...');
        
        const userData = await api.get<User[]>('/users');
        setUsers(userData);
        console.log(`✓ Loaded ${userData.length} users`);
        
      } catch (err) {
        const errorMessage = err instanceof ApiError 
          ? `API Error: ${err.message} (${err.code})`
          : 'An unexpected error occurred';
        setError(errorMessage);
        console.error('❌ Failed to load users:', errorMessage);
      } finally {
        setLoading(false);
      }
    };

    // Simulate useEffect
    useEffect(() => {
      fetchUsers();
    }, []);

    return { users, loading, error, refetch: fetchUsers };
  }

  // Demonstrate the hook
  const { users, loading, error, refetch } = useUsers();
  console.log('Hook state:', { 
    userCount: Array.isArray(users) ? users.length : 0, 
    loading, 
    error 
  });

  return { useUsers };
}

// Example 2: React Component Pattern
function createReactComponent() {
  console.log('\n=== React Component Pattern ===\n');

  // Simulated React component
  class UserListComponent {
    private users: User[] = [];
    private loading: boolean = true;
    private error: string | null = null;

    constructor() {
      this.componentDidMount();
    }

    async componentDidMount() {
      await this.fetchUsers();
    }

    async fetchUsers() {
      try {
        this.setLoading(true);
        this.setError(null);
        console.log('Component: Fetching users...');

        const users = await api.get<User[]>('/users');
        this.setUsers(users);
        console.log(`✓ Component loaded ${users.length} users`);

      } catch (error) {
        if (error instanceof ApiError) {
          this.setError(`Failed to load users: ${error.message}`);
        } else {
          this.setError('An unexpected error occurred');
        }
      } finally {
        this.setLoading(false);
      }
    }

    async createUser(userData: Omit<User, 'id'>) {
      try {
        console.log('Component: Creating user...');
        const newUser = await api.post<User>('/users', userData);
        this.setUsers([...this.users, newUser]);
        console.log(`✓ Created user: ${newUser.name}`);
        return newUser;
      } catch (error) {
        const errorMessage = error instanceof ApiError 
          ? error.message 
          : 'Failed to create user';
        console.error('❌ Create user failed:', errorMessage);
        throw error;
      }
    }

    async deleteUser(userId: number) {
      try {
        console.log(`Component: Deleting user ${userId}...`);
        await api.delete(`/users/${userId}`);
        this.setUsers(this.users.filter(user => user.id !== userId));
        console.log(`✓ Deleted user ${userId}`);
      } catch (error) {
        const errorMessage = error instanceof ApiError 
          ? error.message 
          : 'Failed to delete user';
        console.error('❌ Delete user failed:', errorMessage);
        throw error;
      }
    }

    private setUsers(users: User[]) {
      this.users = users;
      this.render();
    }

    private setLoading(loading: boolean) {
      this.loading = loading;
      this.render();
    }

    private setError(error: string | null) {
      this.error = error;
      this.render();
    }

    private render() {
      console.log('Component render:', {
        userCount: this.users.length,
        loading: this.loading,
        error: this.error
      });
    }

    // Public interface
    getState() {
      return {
        users: this.users,
        loading: this.loading,
        error: this.error
      };
    }
  }

  // Demonstrate the component
  const userList = new UserListComponent();
  setTimeout(() => {
    console.log('Final component state:', userList.getState());
  }, 1000);

  return userList;
}

// Example 3: Error Boundary Pattern
function createErrorBoundary() {
  console.log('\n=== Error Boundary Pattern ===\n');

  class ApiErrorBoundary {
    private hasError: boolean = false;
    private error: Error | null = null;

    static getDerivedStateFromError(error: Error) {
      console.log('Error boundary caught error:', error.message);
      return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: any) {
      if (error instanceof ApiError) {
        console.log('API Error details:');
        console.log(`  Code: ${error.code}`);
        console.log(`  Status: ${error.status}`);
        console.log(`  Message: ${error.message}`);
        console.log(`  URL: ${error.request?.url}`);
        
        // Log to error reporting service
        this.logErrorToService(error);
      } else {
        console.log('Non-API Error:', error.message);
      }
    }

    private logErrorToService(error: ApiError) {
      console.log('Logging to error service:', {
        type: 'API_ERROR',
        code: error.code,
        status: error.status,
        url: error.request?.url,
        timestamp: new Date().toISOString()
      });
    }

    render() {
      if (this.hasError) {
        return '<ErrorFallback />';
      }
      return '<Children />';
    }
  }

  // Simulate error boundary usage
  const errorBoundary = new ApiErrorBoundary();
  
  // Simulate an error
  try {
    throw new ApiError('HTTP_ERROR', 404, 'User not found', undefined, {} as any);
  } catch (error) {
    ApiErrorBoundary.getDerivedStateFromError(error as Error);
    errorBoundary.componentDidCatch(error as Error, {});
  }

  return errorBoundary;
}

// Example 4: Context API Pattern
function createApiContext() {
  console.log('\n=== Context API Pattern ===\n');

  // Simulated React Context
  class ApiContext {
    private static instance: ApiContext;
    private apiClient: ApiClient;

    constructor() {
      this.apiClient = new ApiClient({
        baseURL: 'https://jsonplaceholder.typicode.com',
        timeout: 15000
      });

      // Add global interceptors
      this.setupInterceptors();
    }

    static getInstance(): ApiContext {
      if (!ApiContext.instance) {
        ApiContext.instance = new ApiContext();
      }
      return ApiContext.instance;
    }

    private setupInterceptors() {
      // Request interceptor for authentication
      this.apiClient.interceptors.request.use((request) => {
        const token = this.getAuthToken();
        if (token) {
          request.headers.set('Authorization', `Bearer ${token}`);
        }
        console.log(`Context: ${request.method} ${request.url}`);
        return request;
      });

      // Response interceptor for error handling
      this.apiClient.interceptors.response.use((response) => {
        if (response.status === 401) {
          this.handleAuthError();
        }
        console.log(`Context: Response ${response.status}`);
        return response;
      });
    }

    private getAuthToken(): string | null {
      // Simulate getting token from storage
      return 'demo-token-12345';
    }

    private handleAuthError() {
      console.log('Context: Authentication error - redirecting to login');
      // In real app: redirect to login
    }

    getApiClient(): ApiClient {
      return this.apiClient;
    }

    // Helper methods for common operations
    async getUsers(): Promise<User[]> {
      return this.apiClient.get<User[]>('/users');
    }

    async getUser(id: number): Promise<User> {
      return this.apiClient.get<User>(`/users/${id}`);
    }

    async createUser(userData: Omit<User, 'id'>): Promise<User> {
      return this.apiClient.post<User>('/users', userData);
    }

    async updateUser(id: number, userData: Partial<User>): Promise<User> {
      return this.apiClient.patch<User>(`/users/${id}`, userData);
    }

    async deleteUser(id: number): Promise<void> {
      await this.apiClient.delete(`/users/${id}`);
    }
  }

  // Provider component simulation
  class ApiProvider {
    private context: ApiContext;

    constructor() {
      this.context = ApiContext.getInstance();
      console.log('✓ API Provider initialized');
    }

    getContext(): ApiContext {
      return this.context;
    }
  }

  // Consumer hook simulation
  function useApiContext(): ApiContext {
    const provider = new ApiProvider();
    return provider.getContext();
  }

  // Demonstrate usage
  const context = useApiContext();
  
  // Test context methods
  context.getUsers().then(users => {
    console.log(`✓ Context loaded ${users.length} users`);
  }).catch(error => {
    console.error('❌ Context error:', error);
  });

  return { ApiProvider, useApiContext };
}

// Example 5: Advanced React Patterns
function createAdvancedPatterns() {
  console.log('\n=== Advanced React Patterns ===\n');

  // Pattern 1: Data fetching with cache
  class DataCache {
    private cache = new Map<string, { data: any; timestamp: number }>();
    private cacheDuration = 5 * 60 * 1000; // 5 minutes

    get<T>(key: string): T | null {
      const cached = this.cache.get(key);
      if (cached && Date.now() - cached.timestamp < this.cacheDuration) {
        console.log(`Cache hit for ${key}`);
        return cached.data;
      }
      return null;
    }

    set(key: string, data: any): void {
      this.cache.set(key, { data, timestamp: Date.now() });
      console.log(`Cached data for ${key}`);
    }

    clear(): void {
      this.cache.clear();
      console.log('Cache cleared');
    }
  }

  // Pattern 2: Optimistic updates
  class OptimisticUpdates {
    private users: User[] = [];
    private pendingOperations = new Set<string>();

    async updateUserOptimistically(userId: number, updates: Partial<User>) {
      const operationId = `update-${userId}-${Date.now()}`;
      
      // Optimistic update
      const userIndex = this.users.findIndex(u => u.id === userId);
      if (userIndex !== -1) {
        const originalUser = { ...this.users[userIndex] };
        this.users[userIndex] = { ...this.users[userIndex], ...updates };
        console.log(`Optimistic update applied for user ${userId}`);
        
        this.pendingOperations.add(operationId);
        
        try {
          // Make actual API call
          const updatedUser = await api.patch<User>(`/users/${userId}`, updates);
          this.users[userIndex] = updatedUser;
          console.log(`✓ Server confirmed update for user ${userId}`);
        } catch (error) {
          // Revert optimistic update
          this.users[userIndex] = originalUser;
          console.error(`❌ Reverted optimistic update for user ${userId}`);
          throw error;
        } finally {
          this.pendingOperations.delete(operationId);
        }
      }
    }

    isPending(operationId: string): boolean {
      return this.pendingOperations.has(operationId);
    }
  }

  // Pattern 3: Real-time updates simulation
  class RealTimeUpdates {
    private subscribers = new Set<(data: any) => void>();

    subscribe(callback: (data: any) => void): () => void {
      this.subscribers.add(callback);
      console.log('Subscribed to real-time updates');
      
      return () => {
        this.subscribers.delete(callback);
        console.log('Unsubscribed from real-time updates');
      };
    }

    private notify(data: any): void {
      this.subscribers.forEach(callback => callback(data));
    }

    // Simulate real-time data
    startSimulation(): void {
      console.log('Starting real-time simulation...');
      
      setInterval(() => {
        const update = {
          type: 'USER_UPDATE',
          userId: Math.floor(Math.random() * 10) + 1,
          changes: { lastSeen: new Date().toISOString() }
        };
        
        console.log('Real-time update:', update);
        this.notify(update);
      }, 5000);
    }
  }

  // Demonstrate advanced patterns
  const cache = new DataCache();
  const optimistic = new OptimisticUpdates();
  const realTime = new RealTimeUpdates();

  // Test caching
  cache.set('users', [{ id: 1, name: 'John' }]);
  const cachedUsers = cache.get('users');
  console.log('Cached users:', cachedUsers);

  // Test real-time subscription
  const unsubscribe = realTime.subscribe((data) => {
    console.log('Received real-time update:', data);
  });

  return { cache, optimistic, realTime, unsubscribe };
}

// Run all React integration examples
async function runReactExamples() {
  createApiHook();
  createReactComponent();
  createErrorBoundary();
  createApiContext();
  createAdvancedPatterns();
  
  console.log('\n=== React Integration Examples Complete ===');
}

export default runReactExamples;
export { 
  createApiHook, 
  createReactComponent, 
  createErrorBoundary, 
  createApiContext, 
  createAdvancedPatterns 
};