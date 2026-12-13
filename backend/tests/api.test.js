/**
 * Comprehensive Automated REST API Test Suite for Inquiro Backend
 * Usage: node backend/test-api.js
 */

const http = require('http');

let sessionCookie = '';
let newlyCreatedId = null;

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function makeRequest({ method, path, headers = {}, body = null }) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(sessionCookie ? { 'Cookie': sessionCookie } : {}),
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      // Capture Set-Cookie
      const setCookie = res.headers['set-cookie'];
      if (setCookie && setCookie.length > 0) {
        sessionCookie = setCookie[0].split(';')[0];
      }

      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        let json = null;
        try {
          json = JSON.parse(data);
        } catch (e) {
          json = data;
        }
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          data: json
        });
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

function assert(condition, testName, details = '') {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✔ [PASS] ${testName} ${details ? `(${details})` : ''}`);
  } else {
    failedTests++;
    console.error(`  ❌ [FAIL] ${testName} ${details ? `(${details})` : ''}`);
  }
}

async function runTests() {
  console.log('\n======================================================');
  console.log('   Inquiro REST API - Automated Integration Tests');
  console.log('======================================================\n');

  try {
    // 1. Healthcheck
    const health = await makeRequest({ method: 'GET', path: '/api/health' });
    assert(health.statusCode === 200 && health.data.status === 'healthy', 'GET /api/health returns HTTP 200 healthy');

    // 2. Public Inquiry: Validation failure on empty body
    const emptySubmit = await makeRequest({ method: 'POST', path: '/api/inquiries', body: {} });
    assert(emptySubmit.statusCode === 422 && !emptySubmit.data.success, 'POST /api/inquiries rejects empty request with HTTP 422');

    // 3. Public Inquiry: Validation failure on invalid email
    const invalidEmailSubmit = await makeRequest({
      method: 'POST',
      path: '/api/inquiries',
      body: {
        name: 'John Doe',
        email: 'invalid-email-string',
        phone: '+1 555-1234',
        service: 'UI/UX Design',
        message: 'This is a test message that has enough characters.'
      }
    });
    assert(invalidEmailSubmit.statusCode === 422, 'POST /api/inquiries rejects invalid email format with HTTP 422');

    // 4. Public Inquiry: Valid submission
    const testEmail = `interview.candidate.${Date.now()}@inquiro-test.com`;
    const validSubmit = await makeRequest({
      method: 'POST',
      path: '/api/inquiries',
      body: {
        name: 'Interview Candidate',
        email: testEmail,
        phone: '+1 (555) 789-0123',
        service: 'Web Application Development',
        message: 'We require a scalable web application with modern frontend state management and clean REST API.'
      }
    });
    assert(validSubmit.statusCode === 201 && validSubmit.data.success, 'POST /api/inquiries creates new inquiry with HTTP 201', `Ticket: ${validSubmit.data?.data?.ticket_id}`);
    newlyCreatedId = validSubmit.data?.data?.id;

    // 5. Protected Route Access Without Auth
    const unauthInquiries = await makeRequest({ method: 'GET', path: '/api/inquiries' });
    assert(unauthInquiries.statusCode === 401, 'GET /api/inquiries blocks unauthenticated access with HTTP 401');

    // 6. Admin Login: Wrong credentials
    const badLogin = await makeRequest({
      method: 'POST',
      path: '/api/auth/login',
      body: { email: 'admin@inquiro.com', password: 'WrongPassword@999' }
    });
    assert(badLogin.statusCode === 401, 'POST /api/auth/login rejects incorrect password with HTTP 401');

    // 7. Admin Login: Correct credentials
    const goodLogin = await makeRequest({
      method: 'POST',
      path: '/api/auth/login',
      body: { email: 'admin@inquiro.com', password: 'AdminPassword@123' }
    });
    assert(goodLogin.statusCode === 200 && goodLogin.data.success, 'POST /api/auth/login authenticates admin & returns HTTP 200', `Session: ${sessionCookie}`);

    // 8. Admin Profile Check
    const me = await makeRequest({ method: 'GET', path: '/api/auth/me' });
    assert(me.statusCode === 200 && me.data.data?.admin?.email === 'admin@inquiro.com', 'GET /api/auth/me returns active admin profile with session');

    // 9. Dashboard Statistics
    const stats = await makeRequest({ method: 'GET', path: '/api/dashboard/stats' });
    assert(stats.statusCode === 200 && stats.data.data?.stats?.total > 0, 'GET /api/dashboard/stats returns real MySQL KPI metrics', `Total Inquiries: ${stats.data?.data?.stats?.total}`);

    // 10. Dashboard Recent Inquiries
    const recent = await makeRequest({ method: 'GET', path: '/api/dashboard/recent-inquiries?limit=5' });
    assert(recent.statusCode === 200 && Array.isArray(recent.data.data?.inquiries), 'GET /api/dashboard/recent-inquiries returns latest records');

    // 11. Search & Filter Inquiries
    const searchResult = await makeRequest({ method: 'GET', path: '/api/inquiries?q=Candidate&status=Pending' });
    assert(searchResult.statusCode === 200 && searchResult.data.data?.inquiries?.length > 0, 'GET /api/inquiries executes parameterized search & filter query');

    // 12. Single Inquiry Details
    const singleInq = await makeRequest({ method: 'GET', path: `/api/inquiries/${newlyCreatedId}` });
    assert(singleInq.statusCode === 200 && singleInq.data.data?.inquiry?.id === newlyCreatedId, `GET /api/inquiries/${newlyCreatedId} returns full details`);

    // 13. Update Status
    const updateRes = await makeRequest({
      method: 'PATCH',
      path: `/api/inquiries/${newlyCreatedId}/status`,
      body: { status: 'In Progress' }
    });
    assert(updateRes.statusCode === 200 && updateRes.data.data?.inquiry?.status === 'In Progress', `PATCH /api/inquiries/${newlyCreatedId}/status transitions state to 'In Progress'`);

    // 14. Delete Inquiry
    const deleteRes = await makeRequest({ method: 'DELETE', path: `/api/inquiries/${newlyCreatedId}` });
    assert(deleteRes.statusCode === 200 && deleteRes.data.success, `DELETE /api/inquiries/${newlyCreatedId} permanently removes record`);

    // 15. Verify Record Deletion
    const verifyDelete = await makeRequest({ method: 'GET', path: `/api/inquiries/${newlyCreatedId}` });
    assert(verifyDelete.statusCode === 404, `GET /api/inquiries/${newlyCreatedId} confirms deleted record returns HTTP 404`);

    // 16. Admin Logout
    const logoutRes = await makeRequest({ method: 'POST', path: '/api/auth/logout' });
    assert(logoutRes.statusCode === 200, 'POST /api/auth/logout terminates server session');

    // 17. Verify Session is Invalid After Logout
    const postLogoutCheck = await makeRequest({ method: 'GET', path: '/api/auth/me' });
    assert(postLogoutCheck.statusCode === 401, 'GET /api/auth/me returns HTTP 401 after logout');

    console.log('\n======================================================');
    console.log(`   Test Results: ${passedTests}/${totalTests} Passed (${Math.round((passedTests / totalTests) * 100)}%)`);
    if (failedTests === 0) {
      console.log('   🎉 ALL REST API ENDPOINTS FULLY VERIFIED!');
    } else {
      console.error(`   ❌ ${failedTests} tests failed.`);
    }
    console.log('======================================================\n');

    process.exit(failedTests === 0 ? 0 : 1);
  } catch (err) {
    console.error('Test execution error:', err);
    process.exit(1);
  }
}

runTests();
