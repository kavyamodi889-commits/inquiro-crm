'use strict';
const path = require('path');
module.paths.push(path.resolve(__dirname, '../backend/node_modules'));
const http = require('http');

function request(options, data) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, headers: res.headers, data: JSON.parse(body) });
        } catch {
          resolve({ status: res.statusCode, headers: res.headers, data: body });
        }
      });
    });
    req.on('error', reject);
    if (data) {
      req.write(typeof data === 'string' ? data : JSON.stringify(data));
    }
    req.end();
  });
}

async function testTracking() {
  console.log('--- Testing Inquiry Tracking ---');
  
  // Test case 1: Standard #INQ-0022
  let res = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/inquiries/track',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { ticketId: '#INQ-0022', email: 'kavyamodi746@gmail.com' });

  console.log('Test 1 (#INQ-0022):', res.status, res.data.success ? 'PASS' : 'FAIL');
  if (!res.data.success) throw new Error('Failed Test 1');

  // Test case 2: Without hash 'INQ-0022'
  res = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/inquiries/track',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { ticketId: 'INQ-0022', email: 'kavyamodi746@gmail.com' });

  console.log('Test 2 (INQ-0022):', res.status, res.data.success ? 'PASS' : 'FAIL');
  if (!res.data.success) throw new Error('Failed Test 2');

  // Test case 3: Just number '22'
  res = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/inquiries/track',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { ticketId: '22', email: 'kavyamodi746@gmail.com' });

  console.log('Test 3 (22):', res.status, res.data.success ? 'PASS' : 'FAIL');
  if (!res.data.success) throw new Error('Failed Test 3');

  // Test case 4: Wrong email (should fail 404)
  res = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/inquiries/track',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { ticketId: '22', email: 'wrong@example.com' });

  console.log('Test 4 (Wrong Email):', res.status, res.status === 404 ? 'PASS (Correctly Rejected)' : 'FAIL');

  console.log('\n>>> ALL TRACKING TESTS PASSED! <<<');
}

testTracking().catch(err => {
  console.error('Test Failed:', err);
  process.exit(1);
});
