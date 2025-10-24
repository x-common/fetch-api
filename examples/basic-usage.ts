/**
 * Basic Usage Examples
 * 
 * This file demonstrates the most common HTTP methods and basic usage patterns.
 * Run with: npx ts-node examples/basic-usage.ts
 */

import { ApiClient, ApiError } from '../libs';

// Define interfaces for type safety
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

// Create a basic API client
const api = new ApiClient({
  baseURL: 'https://jsonplaceholder.typicode.com',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'User-Agent': 'MyApp/1.0.0'
  }
});

async function basicExamples() {
  console.log('=== Basic Usage Examples ===\n');

  try {
    // GET request - Fetch all users
    console.log('1. Fetching users...');
    const users = await api.get<User[]>('/users');
    console.log(`✓ Retrieved ${users.length} users`);
    console.log(`First user: ${users[0].name} (${users[0].email})\n`);

    // GET request with query parameters
    console.log('2. Fetching posts with pagination...');
    const posts = await api.get<Post[]>('/posts', {
      params: { _limit: 5, _page: 1 }
    });
    console.log(`✓ Retrieved ${posts.length} posts from page 1\n`);

    // POST request - Create new post
    console.log('3. Creating a new post...');
    const newPost = await api.post<Post>('/posts', {
      title: 'My New Post',
      body: 'This is the content of my new post.',
      userId: 1
    });
    console.log(`✓ Created post with ID: ${newPost.id}`);
    console.log(`Title: ${newPost.title}\n`);

    // PUT request - Update entire resource
    console.log('4. Updating post...');
    const updatedPost = await api.put<Post>('/posts/1', {
      id: 1,
      title: 'Updated Post Title',
      body: 'This is the updated content.',
      userId: 1
    });
    console.log(`✓ Updated post: ${updatedPost.title}\n`);

    // PATCH request - Partial update
    console.log('5. Partially updating post...');
    const patchedPost = await api.patch<Post>('/posts/1', {
      title: 'Patched Title Only'
    });
    console.log(`✓ Patched post title: ${patchedPost.title}\n`);

    // DELETE request
    console.log('6. Deleting post...');
    await api.delete('/posts/1');
    console.log('✓ Post deleted successfully\n');

    // HEAD request - Get headers only
    console.log('7. Getting headers for users endpoint...');
    const headers = await api.head('/users');
    console.log('✓ Headers retrieved (no body data)\n');

  } catch (error) {
    if (error instanceof ApiError) {
      console.error('❌ API Error:', error.message);
      console.error('Error Code:', error.code);
      console.error('HTTP Status:', error.status);
    } else {
      console.error('❌ Unexpected Error:', error);
    }
  }
}

// Run the basic examples
export default basicExamples;
export { basicExamples };