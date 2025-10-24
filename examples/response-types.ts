/**
 * Response Types Examples
 * 
 * This file demonstrates different response parsing types and content handling.
 * Run with: npx ts-node examples/response-types.ts
 */

import { ApiClient } from '../libs';

// Create API client for testing different response types
const api = new ApiClient({
  baseURL: 'https://httpbin.org',
  timeout: 15000
});

async function responseTypeExamples() {
  console.log('=== Response Type Examples ===\n');

  try {
    // Example 1: JSON Response (default)
    console.log('1. JSON Response (automatic detection):');
    const jsonData = await api.get<Record<string, any>>('/json');
    console.log(`✓ JSON data received: ${Object.keys(jsonData).length} properties`);
    console.log(`  Sample data:`, JSON.stringify(jsonData, null, 2).substring(0, 200) + '...\n');

    // Example 2: Text Response
    console.log('2. Text Response:');
    const textData = await api.get<string>('/robots.txt', {
      responseType: 'text'
    });
    console.log(`✓ Text data received: ${textData.length} characters`);
    console.log(`  Content preview: ${textData.substring(0, 100)}...\n`);

    // Example 3: Binary Response (Blob)
    console.log('3. Binary Response (PNG image as Blob):');
    const blobData = await api.get<Blob>('/image/png', {
      responseType: 'blob'
    });
    console.log(`✓ Blob data received: ${blobData.size} bytes`);
    console.log(`  MIME type: ${blobData.type}\n`);

    // Example 4: ArrayBuffer Response
    console.log('4. ArrayBuffer Response:');
    const bufferData = await api.get<ArrayBuffer>('/bytes/1024', {
      responseType: 'arrayBuffer'
    });
    console.log(`✓ ArrayBuffer received: ${bufferData.byteLength} bytes`);
    console.log(`  First 10 bytes: ${Array.from(new Uint8Array(bufferData.slice(0, 10)))}\n`);

    // Example 5: Force JSON parsing on text endpoint
    console.log('5. Force JSON parsing:');
    try {
      await api.get('/robots.txt', { responseType: 'json' });
    } catch (error) {
      console.log('✓ JSON parse error caught as expected');
      console.log(`  Error: Cannot parse plain text as JSON\n`);
    }

    // Example 6: Auto-detection based on Content-Type
    console.log('6. Auto-detection examples:');
    
    // XML content (will be parsed as text)
    const xmlData = await api.get<string>('/xml', {
      responseType: 'auto'
    });
    console.log(`✓ XML auto-parsed as text: ${xmlData.length} characters`);
    
    // JSON content (will be parsed as JSON)
    const autoJsonData = await api.get<Record<string, any>>('/json', {
      responseType: 'auto'
    });
    console.log(`✓ JSON auto-parsed as object: ${Object.keys(autoJsonData).length} properties\n`);

  } catch (error) {
    console.error('❌ Response type error:', error);
  }
}

// Working with different content types
async function contentTypeExamples() {
  console.log('=== Content Type Examples ===\n');

  try {
    // Example 1: HTML Content
    console.log('1. HTML Content:');
    const htmlData = await api.get<string>('/html', {
      responseType: 'text'
    });
    console.log(`✓ HTML received: ${htmlData.length} characters`);
    console.log(`  Title tag: ${htmlData.match(/<title>(.*?)<\/title>/)?.[1] || 'Not found'}\n`);

    // Example 2: XML Content
    console.log('2. XML Content:');
    const xmlData = await api.get<string>('/xml', {
      responseType: 'text'
    });
    console.log(`✓ XML received: ${xmlData.length} characters`);
    console.log(`  Root element: ${xmlData.match(/<(\w+)/)?.[1] || 'Not found'}\n`);

    // Example 3: CSV-like Data
    console.log('3. CSV-like Data (using text parsing):');
    // Simulate CSV by getting a simple text response
    const csvData = await api.get<string>('/robots.txt', {
      responseType: 'text'
    });
    const lines = csvData.split('\n').filter(line => line.trim());
    console.log(`✓ CSV-like data: ${lines.length} lines`);
    console.log(`  First 3 lines:`, lines.slice(0, 3));

  } catch (error) {
    console.error('❌ Content type error:', error);
  }
}

// Binary data handling examples
async function binaryDataExamples() {
  console.log('\n=== Binary Data Examples ===\n');

  try {
    // Example 1: Image handling
    console.log('1. Image Data Handling:');
    const imageBlob = await api.get<Blob>('/image/jpeg', {
      responseType: 'blob'
    });
    
    console.log(`✓ JPEG image received: ${imageBlob.size} bytes`);
    console.log(`  MIME type: ${imageBlob.type}`);
    
    // Convert to ArrayBuffer to examine header
    const arrayBuffer = await imageBlob.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);
    const header = Array.from(uint8Array.slice(0, 4))
      .map(b => b.toString(16).padStart(2, '0'))
      .join(' ');
    console.log(`  File header: ${header}\n`);

    // Example 2: Binary data processing
    console.log('2. Binary Data Processing:');
    const binaryData = await api.get<ArrayBuffer>('/bytes/100', {
      responseType: 'arrayBuffer'
    });
    
    const dataView = new DataView(binaryData);
    console.log(`✓ Binary data: ${binaryData.byteLength} bytes`);
    console.log(`  First 4 bytes as uint32: ${dataView.getUint32(0)}`);
    console.log(`  Byte values: ${Array.from(new Uint8Array(binaryData.slice(0, 10)))}\n`);

  } catch (error) {
    console.error('❌ Binary data error:', error);
  }
}

// Response metadata examples
async function responseMetadataExamples() {
  console.log('=== Response Metadata Examples ===\n');

  try {
    // Using the raw request method to access response metadata
    const response = await api.request({
      url: '/json',
      method: 'GET'
    });

    console.log('✓ Response metadata:');
    console.log(`  Status: ${response.status} ${response.statusText}`);
    console.log(`  Content-Type: ${response.headers.get?.('content-type') || 'Unknown'}`);
    console.log(`  Content-Length: ${response.headers.get?.('content-length') || 'Unknown'}`);
    console.log(`  Server: ${response.headers.get?.('server') || 'Unknown'}`);
    
    // Get the actual data
    const data = await response.getData();
    console.log(`  Data type: ${typeof data}`);
    console.log(`  Data preview: ${JSON.stringify(data).substring(0, 100)}...\n`);

  } catch (error) {
    console.error('❌ Response metadata error:', error);
  }
}

// Run all response type examples
async function runResponseTypeExamples() {
  await responseTypeExamples();
  await contentTypeExamples();
  await binaryDataExamples();
  await responseMetadataExamples();
  
  console.log('=== Response Type Examples Complete ===');
}

export default runResponseTypeExamples;
export { 
  responseTypeExamples, 
  contentTypeExamples, 
  binaryDataExamples, 
  responseMetadataExamples 
};