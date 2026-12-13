'use strict';
/**
 * Master Test Suite Runner for Inquiro Backend
 * Usage: node tests/run-all.js OR npm test
 */

const { spawn } = require('child_process');
const path = require('path');

const testSuites = [
  { name: 'API Endpoints & RBAC Suite', file: 'api.test.js' },
  { name: 'Security & Edge Case Scenarios', file: 'scenarios.test.js' },
  { name: 'Authentication & Password Suite', file: 'auth.test.js' },
  { name: 'Inquiry Tracking & Notifications Suite', file: 'tracking.test.js' }
];

function runSuite(suite) {
  return new Promise((resolve) => {
    const filePath = path.resolve(__dirname, suite.file);
    const child = spawn(process.execPath, [filePath], {
      stdio: 'inherit',
      cwd: path.resolve(__dirname, '..')
    });

    child.on('close', (code) => {
      resolve({ name: suite.name, file: suite.file, passed: code === 0, code });
    });
  });
}

async function main() {
  console.log('\n======================================================');
  console.log('   Inquiro CRM - Unified Automated Test Suite Runner');
  console.log('======================================================\n');

  const results = [];
  const startTime = Date.now();

  for (const suite of testSuites) {
    console.log(`\n▶ Running: ${suite.name} (${suite.file})...`);
    console.log('------------------------------------------------------');
    const result = await runSuite(suite);
    results.push(result);
  }

  const duration = ((Date.now() - startTime) / 1000).toFixed(2);

  console.log('\n======================================================');
  console.log('                 TEST SUITE SUMMARY                   ');
  console.log('======================================================');

  let allPassed = true;
  results.forEach((r, idx) => {
    const status = r.passed ? '✔ PASS' : '✖ FAIL';
    if (!r.passed) allPassed = false;
    console.log(` ${idx + 1}. [${status}] ${r.name}`);
  });

  console.log('------------------------------------------------------');
  console.log(`Total Duration: ${duration}s | Status: ${allPassed ? 'ALL PASSED' : 'FAILURES DETECTED'}`);
  console.log('======================================================\n');

  process.exit(allPassed ? 0 : 1);
}

main();
