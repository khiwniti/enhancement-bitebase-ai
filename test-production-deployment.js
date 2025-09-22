#!/usr/bin/env node

/**
 * BiteBase AI - Production Deployment Test
 * Tests the integration between deployed frontend and backend
 */

const axios = require('axios');

// Configuration
const FRONTEND_URL = process.env.FRONTEND_URL || 'https://your-frontend-domain.vercel.app';
const BACKEND_URL = process.env.BACKEND_URL || 'https://your-backend-domain.vercel.app';

const colors = {
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

function log(color, message) {
  console.log(`${color}${message}${colors.reset}`);
}

function success(message) {
  log(colors.green, `✅ ${message}`);
}

function error(message) {
  log(colors.red, `❌ ${message}`);
}

function info(message) {
  log(colors.blue, `ℹ️  ${message}`);
}

function warning(message) {
  log(colors.yellow, `⚠️  ${message}`);
}

async function testEndpoint(url, method = 'GET', data = null, description = '') {
  try {
    const config = {
      method,
      url,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'BiteBase-AI-Test/1.0'
      }
    };

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    success(`${description}: ${response.status} ${response.statusText}`);
    return { success: true, data: response.data, status: response.status };
  } catch (err) {
    error(`${description}: ${err.message}`);
    return { success: false, error: err.message, status: err.response?.status };
  }
}

async function runTests() {
  log(colors.bold, '🚀 BiteBase AI - Production Deployment Test');
  log(colors.bold, '===============================================');
  console.log();

  info(`Frontend URL: ${FRONTEND_URL}`);
  info(`Backend URL:  ${BACKEND_URL}`);
  console.log();

  let passedTests = 0;
  let totalTests = 0;

  // Test 1: Backend Health Check
  console.log('🔍 Testing Backend Health...');
  totalTests++;
  const healthTest = await testEndpoint(`${BACKEND_URL}/health`, 'GET', null, 'Health Check');
  if (healthTest.success) {
    passedTests++;
    if (healthTest.data?.status === 'healthy') {
      success('Backend is healthy');
    } else {
      warning('Backend responded but may have issues');
    }
  }

  // Test 2: Backend Deep Health Check
  totalTests++;
  const deepHealthTest = await testEndpoint(`${BACKEND_URL}/api/health/deep`, 'GET', null, 'Deep Health Check');
  if (deepHealthTest.success) {
    passedTests++;
    const services = deepHealthTest.data?.services || {};
    info(`Database: ${services.database?.status || 'unknown'}`);
    info(`Agent: ${services.agent?.status || 'unknown'}`);
  }

  // Test 3: Session Creation
  console.log('\n📝 Testing Session Management...');
  totalTests++;
  const sessionTest = await testEndpoint(
    `${BACKEND_URL}/api/session/create`,
    'POST',
    { user_id: 'test-user' },
    'Session Creation'
  );
  if (sessionTest.success) {
    passedTests++;
    const sessionId = sessionTest.data?.session_id;
    if (sessionId) {
      success(`Session created: ${sessionId}`);

      // Test 4: Session Retrieval
      totalTests++;
      const getSessionTest = await testEndpoint(
        `${BACKEND_URL}/api/session/${sessionId}`,
        'GET',
        null,
        'Session Retrieval'
      );
      if (getSessionTest.success) {
        passedTests++;
      }
    }
  }

  // Test 5: Chat API
  console.log('\n💬 Testing Chat Interface...');
  totalTests++;
  const chatTest = await testEndpoint(
    `${BACKEND_URL}/api/chat`,
    'POST',
    { message: 'Hello, test message', session_id: 'test-session' },
    'Chat API'
  );
  if (chatTest.success) {
    passedTests++;
  }

  // Test 6: Map API
  console.log('\n🗺️  Testing Map Interface...');
  totalTests++;
  const mapTest = await testEndpoint(`${BACKEND_URL}/api/map/locations`, 'GET', null, 'Map Locations');
  if (mapTest.success) {
    passedTests++;
  }

  // Test 7: UI Generation API
  console.log('\n🎨 Testing UI Generation...');
  totalTests++;
  const uiTest = await testEndpoint(
    `${BACKEND_URL}/api/ui/generate`,
    'POST',
    { prompt: 'Create a test component', type: 'card' },
    'UI Generation'
  );
  if (uiTest.success) {
    passedTests++;
  }

  // Test 8: State Management API
  console.log('\n🔄 Testing State Management...');
  totalTests++;
  const stateTest = await testEndpoint(`${BACKEND_URL}/api/state/global`, 'GET', null, 'Global State');
  if (stateTest.success) {
    passedTests++;
  }

  // Test 9: Frontend Accessibility
  console.log('\n🌐 Testing Frontend...');
  totalTests++;
  const frontendTest = await testEndpoint(FRONTEND_URL, 'GET', null, 'Frontend Loading');
  if (frontendTest.success) {
    passedTests++;
  }

  // Test 10: CORS Configuration
  console.log('\n🔒 Testing CORS Configuration...');
  totalTests++;
  try {
    const corsResponse = await axios.options(`${BACKEND_URL}/api/health`, {
      headers: {
        'Origin': FRONTEND_URL,
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'Content-Type'
      },
      timeout: 5000
    });
    
    const corsHeaders = corsResponse.headers;
    if (corsHeaders['access-control-allow-origin']) {
      success('CORS Configuration: Headers present');
      passedTests++;
    } else {
      warning('CORS Configuration: May need adjustment');
    }
  } catch (err) {
    error(`CORS Configuration: ${err.message}`);
  }

  // Results Summary
  console.log('\n' + '='.repeat(50));
  log(colors.bold, '📊 Test Results Summary');
  console.log('='.repeat(50));

  const successRate = Math.round((passedTests / totalTests) * 100);
  
  if (successRate >= 90) {
    success(`${passedTests}/${totalTests} tests passed (${successRate}%)`);
    success('🎉 Deployment is ready for production!');
  } else if (successRate >= 70) {
    warning(`${passedTests}/${totalTests} tests passed (${successRate}%)`);
    warning('⚠️  Deployment has some issues that should be addressed');
  } else {
    error(`${passedTests}/${totalTests} tests passed (${successRate}%)`);
    error('❌ Deployment has significant issues');
  }

  console.log('\n📋 Next Steps:');
  if (passedTests < totalTests) {
    console.log('1. Check failed endpoints in Vercel deployment logs');
    console.log('2. Verify environment variables are set correctly');
    console.log('3. Ensure database connectivity');
    console.log('4. Check CORS configuration');
  }
  console.log('5. Set up monitoring and alerts');
  console.log('6. Configure custom domains if needed');
  console.log('7. Enable analytics and error tracking');

  process.exit(successRate >= 70 ? 0 : 1);
}

// Run tests
if (require.main === module) {
  runTests().catch(err => {
    error(`Test runner failed: ${err.message}`);
    process.exit(1);
  });
}

module.exports = { runTests, testEndpoint };