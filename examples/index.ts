/**
 * Examples Index
 * 
 * This file provides a centralized way to run all example categories.
 * Run with: npx ts-node examples/index.ts
 */

import basicUsage from './basic-usage';
import errorHandling from './error-handling';
import responseTypes from './response-types';
import interceptors from './interceptors';
import retryLogic from './retry-logic';
import timeoutConfig from './timeout-config';
import reactIntegration from './react-integration';
import nodejsIntegration from './nodejs-integration';

async function runAllExamples() {
  console.log('🚀 Starting API Client Examples\n');
  console.log('===============================================\n');

  const examples = [
    { name: 'Basic Usage', runner: basicUsage },
    { name: 'Error Handling', runner: errorHandling },
    { name: 'Response Types', runner: responseTypes },
    { name: 'Interceptors', runner: interceptors },
    { name: 'Retry Logic', runner: retryLogic },
    { name: 'Timeout Configuration', runner: timeoutConfig },
    { name: 'React Integration', runner: reactIntegration },
    { name: 'Node.js Integration', runner: nodejsIntegration }
  ];

  for (const example of examples) {
    try {
      console.log(`\n🔄 Running ${example.name} Examples...`);
      console.log('='.repeat(50));
      
      await example.runner();
      
      console.log(`✅ ${example.name} Examples Completed`);
      console.log('='.repeat(50));
      
      // Add delay between examples
      await new Promise(resolve => setTimeout(resolve, 1000));
      
    } catch (error) {
      console.error(`❌ ${example.name} Examples Failed:`, error);
      console.log('='.repeat(50));
    }
  }

  console.log('\n🎉 All Examples Completed Successfully!');
  console.log('===============================================');
}

async function runSpecificExample(exampleName: string) {
  const exampleMap: Record<string, () => Promise<void>> = {
    'basic': basicUsage,
    'error': errorHandling,
    'response': responseTypes,
    'interceptors': interceptors,
    'retry': retryLogic,
    'timeout': timeoutConfig,
    'react': reactIntegration,
    'nodejs': nodejsIntegration
  };

  const runner = exampleMap[exampleName.toLowerCase()];
  
  if (!runner) {
    console.error(`❌ Unknown example: ${exampleName}`);
    console.log('\nAvailable examples:');
    Object.keys(exampleMap).forEach(key => {
      console.log(`  - ${key}`);
    });
    return;
  }

  console.log(`🔄 Running ${exampleName} Example...`);
  console.log('='.repeat(50));
  
  try {
    await runner();
    console.log(`✅ ${exampleName} Example Completed`);
  } catch (error) {
    console.error(`❌ ${exampleName} Example Failed:`, error);
  }
}

// Command line interface
function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    // Run all examples
    runAllExamples().catch(console.error);
  } else {
    // Run specific example
    const exampleName = args[0];
    runSpecificExample(exampleName).catch(console.error);
  }
}

// Export individual runners
export {
  basicUsage,
  errorHandling,
  responseTypes,
  interceptors,
  retryLogic,
  timeoutConfig,
  reactIntegration,
  nodejsIntegration,
  runAllExamples,
  runSpecificExample
};

// Run if executed directly
if (require.main === module) {
  main();
}