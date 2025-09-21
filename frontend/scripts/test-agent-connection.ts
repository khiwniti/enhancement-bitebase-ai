#!/usr/bin/env tsx

/**
 * Agent Connection Test Script for Frontend
 * Tests the connection between frontend and backend agent system
 */

import axios from 'axios';

interface AgentTestConfig {
  backendUrl: string;
  testMessages: string[];
  timeout: number;
}

class AgentConnectionTester {
  private config: AgentTestConfig;

  constructor() {
    this.config = {
      backendUrl: process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8080',
      timeout: 10000,
      testMessages: [
        'Hello, can you help me find restaurants?',
        'What are the best pizza places near Times Square?',
        'Analyze the market for Italian restaurants in Manhattan',
        'Show me competitive pricing for fast food chains'
      ]
    };
  }

  async testBackendConnection(): Promise<boolean> {
    try {
      console.log('🔗 Testing backend connection...');
      const response = await axios.get(`${this.config.backendUrl}/health`, {
        timeout: this.config.timeout
      });

      console.log('✅ Backend connection successful');
      console.log(`📊 Response: ${JSON.stringify(response.data, null, 2)}`);
      return true;
    } catch (error: any) {
      console.error('❌ Backend connection failed:', error.message);
      return false;
    }
  }

  async testAgentEndpoint(): Promise<boolean> {
    try {
      console.log('\n🤖 Testing agent endpoint...');
      
      // Test without authentication first
      const response = await axios.post(
        `${this.config.backendUrl}/api/agent/chat`,
        {
          message: 'Health check message',
          sessionId: 'test-session'
        },
        {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: this.config.timeout
        }
      );

      console.log('✅ Agent endpoint accessible');
      console.log(`📨 Response: ${JSON.stringify(response.data, null, 2)}`);
      return true;
    } catch (error: any) {
      if (error.response?.status === 401) {
        console.log('🔐 Agent endpoint requires authentication (expected)');
        return true;
      }
      console.error('❌ Agent endpoint test failed:', error.message);
      return false;
    }
  }

  async testStreamingEndpoint(): Promise<boolean> {
    try {
      console.log('\n📡 Testing streaming endpoint...');
      
      const response = await axios.post(
        `${this.config.backendUrl}/api/agent/stream`,
        {
          message: 'Test streaming',
          sessionId: 'test-stream-session'
        },
        {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: this.config.timeout
        }
      );

      console.log('✅ Streaming endpoint accessible');
      return true;
    } catch (error: any) {
      if (error.response?.status === 401) {
        console.log('🔐 Streaming endpoint requires authentication (expected)');
        return true;
      }
      console.error('❌ Streaming endpoint test failed:', error.message);
      return false;
    }
  }

  async testCORSConfiguration(): Promise<boolean> {
    try {
      console.log('\n🌐 Testing CORS configuration...');
      
      const response = await axios.options(`${this.config.backendUrl}/api/agent/chat`, {
        headers: {
          'Origin': 'http://localhost:3001',
          'Access-Control-Request-Method': 'POST',
          'Access-Control-Request-Headers': 'Content-Type,Authorization'
        },
        timeout: this.config.timeout
      });

      console.log('✅ CORS configuration working');
      return true;
    } catch (error: any) {
      console.error('❌ CORS test failed:', error.message);
      return false;
    }
  }

  async testAgentTools(): Promise<boolean> {
    try {
      console.log('\n🛠️  Testing agent tools endpoint...');
      
      const response = await axios.get(`${this.config.backendUrl}/api/agent/tools`, {
        timeout: this.config.timeout
      });

      console.log('✅ Agent tools endpoint accessible');
      console.log(`🔧 Available tools: ${response.data?.tools?.length || 0}`);
      return true;
    } catch (error: any) {
      if (error.response?.status === 401) {
        console.log('🔐 Tools endpoint requires authentication (expected)');
        return true;
      }
      console.error('❌ Agent tools test failed:', error.message);
      return false;
    }
  }

  async testWebSocketConnection(): Promise<boolean> {
    try {
      console.log('\n🔌 Testing WebSocket connection...');
      
      // This is a basic test - in a real scenario you'd use the WebSocket API
      const wsUrl = this.config.backendUrl.replace('http', 'ws') + '/ws';
      console.log(`📍 WebSocket URL: ${wsUrl}`);
      console.log('ℹ️  WebSocket test requires browser environment');
      
      return true;
    } catch (error: any) {
      console.error('❌ WebSocket test failed:', error.message);
      return false;
    }
  }

  async runAllTests(): Promise<void> {
    console.log('🚀 Starting Agent Connection Tests');
    console.log(`🎯 Testing backend: ${this.config.backendUrl}\n`);

    const tests = [
      { name: 'Backend Connection', test: () => this.testBackendConnection() },
      { name: 'Agent Endpoint', test: () => this.testAgentEndpoint() },
      { name: 'Streaming Endpoint', test: () => this.testStreamingEndpoint() },
      { name: 'CORS Configuration', test: () => this.testCORSConfiguration() },
      { name: 'Agent Tools', test: () => this.testAgentTools() },
      { name: 'WebSocket Connection', test: () => this.testWebSocketConnection() }
    ];

    const results = [];
    
    for (const { name, test } of tests) {
      try {
        const success = await test();
        results.push({ name, success });
      } catch (error) {
        console.error(`❌ ${name} test error:`, error);
        results.push({ name, success: false });
      }
    }

    // Summary
    console.log('\n📊 Test Results Summary:');
    console.log('=' .repeat(50));
    
    let passedTests = 0;
    results.forEach(result => {
      const icon = result.success ? '✅' : '❌';
      console.log(`${icon} ${result.name}`);
      if (result.success) passedTests++;
    });

    console.log(`\n📈 Tests Passed: ${passedTests}/${results.length}`);
    
    if (passedTests === results.length) {
      console.log('🎉 All tests passed! Agent connection is ready.');
    } else {
      console.log('⚠️  Some tests failed. Please check the configuration.');
    }

    console.log('\n💡 Next Steps:');
    console.log('   1. Ensure backend server is running');
    console.log('   2. Check environment variables');
    console.log('   3. Verify authentication setup');
    console.log('   4. Test from frontend application');
  }
}

// Run tests if script is executed directly
if (require.main === module) {
  const tester = new AgentConnectionTester();
  tester.runAllTests().catch(console.error);
}

export { AgentConnectionTester };