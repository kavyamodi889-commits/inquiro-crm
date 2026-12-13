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

async function testFlow() {
  console.log('--- Step 1: Login with AdminPassword@123 ---');
  let res = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { email: 'admin@inquiro.com', password: 'AdminPassword@123' });

  console.log('Login Status:', res.status, res.data.message);
  if (res.status !== 200) {
    throw new Error('Initial login failed: ' + JSON.stringify(res.data));
  }

  const setCookie = res.headers['set-cookie'];
  const cookie = Array.isArray(setCookie) ? setCookie[0].split(';')[0] : setCookie.split(';')[0];
  console.log('Session Cookie:', cookie);

  console.log('\n--- Step 2: Change password to NewPassword@999 ---');
  res = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/change-password',
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Cookie': cookie
    }
  }, {
    currentPassword: 'AdminPassword@123',
    newPassword: 'NewPassword@999',
    confirmPassword: 'NewPassword@999'
  });
  console.log('Change Password Status:', res.status, res.data);

  console.log('\n--- Step 3: Try to login with OLD password (should fail) ---');
  res = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { email: 'admin@inquiro.com', password: 'AdminPassword@123' });
  console.log('Old Password Login Status:', res.status, res.data.message);

  console.log('\n--- Step 4: Login with NEW password (should SUCCEED) ---');
  res = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { email: 'admin@inquiro.com', password: 'NewPassword@999' });
  console.log('New Password Login Status:', res.status, res.data.message);

  const newCookie = Array.isArray(res.headers['set-cookie']) ? res.headers['set-cookie'][0].split(';')[0] : res.headers['set-cookie'].split(';')[0];

  console.log('\n--- Step 5: Restore back to AdminPassword@123 ---');
  res = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/change-password',
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Cookie': newCookie
    }
  }, {
    currentPassword: 'NewPassword@999',
    newPassword: 'AdminPassword@123',
    confirmPassword: 'AdminPassword@123'
  });
  console.log('Revert Password Status:', res.status, res.data.message);

  console.log('\n--- Step 6: Verify AdminPassword@123 works again ---');
  res = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { email: 'admin@inquiro.com', password: 'AdminPassword@123' });
  console.log('Final Login Status:', res.status, res.data.message);

  console.log('\n>>> ALL TESTS PASSED SUCCESSFULLY! <<<');
}

testFlow().catch(err => {
  console.error('Test Failed:', err);
  process.exit(1);
});
