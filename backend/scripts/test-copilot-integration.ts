#!/usr/bin/env tsx

/**
 * Copilot Integration Test Script
 * Tests OpenAI API integration with the BiteBase AI backend
 * (Using OpenAI API as GitHub Copilot API alternative)
 */

import { config } from 'dotenv';
import axios from 'axios';

// Load environment variables
config();

interface CopilotTestConfig {
  apiUrl: string;
  apiKey?: string;
  testPrompts: string[];
}

class CopilotIntegrationTester {
  private config: CopilotTestConfig;

  constructor() {
    this.config = {
      apiUrl: 'https://api.openai.com/v1',
      apiKey: process.env.OPENAI_API_KEY,
      testPrompts: [
        'Generate a restaurant recommendation system',
        'Create a market analysis for food delivery',
        'Build a location-based restaurant finder',
        'Design a competitive pricing algorithm'
      ]
    };
  }

  async testConnection(): Promise<boolean> {
    try {
      console.log('🔍 Testing OpenAI API connection...');
      
      if (!this.config.apiKey || this.config.apiKey === 'dummy') {
        console.warn('⚠️  No valid OPENAI_API_KEY found. Skipping API tests.');
        return false;
      }

      const response = await axios.get(`${this.config.apiUrl}/models`, {
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ OpenAI API connection successful');
      console.log(`📊 Available models: ${response.data?.data?.length || 0}`);
      return true;
    } catch (error: any) {
      console.error('❌ OpenAI API connection failed:', error.message);
      return false;
    }
  }

  async testCompletion(prompt: string): Promise<void> {
    try {
      console.log(`\n🧪 Testing completion for: "${prompt.substring(0, 50)}..."`);

      if (!this.config.apiKey) {
        console.log('⏭️  Skipping completion test (no API key)');
        return;
      }

      const response = await axios.post(
        `${this.config.apiUrl}/chat/completions`,
        {
          model: 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 100,
          temperature: 0.7
        },
        {
          headers: {
            'Authorization': `Bearer ${this.config.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      console.log('✅ Completion generated successfully');
      console.log(`📝 Response length: ${response.data?.choices?.[0]?.message?.content?.length || 0} characters`);
    } catch (error: any) {
      console.error('❌ Completion test failed:', error.message);
    }
  }

  async runAllTests(): Promise<void> {
    console.log('🚀 Starting Copilot Integration Tests\n');

    // Test connection
    const connected = await this.testConnection();

    if (connected) {
      // Test completions
      for (const prompt of this.config.testPrompts) {
        await this.testCompletion(prompt);
        // Add delay between requests
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    console.log('\n🎉 Copilot integration tests completed!');
  }
}

// Run tests if script is executed directly
if (require.main === module) {
  const tester = new CopilotIntegrationTester();
  tester.runAllTests().catch(console.error);
}

export { CopilotIntegrationTester };