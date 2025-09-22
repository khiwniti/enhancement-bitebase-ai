#!/usr/bin/env tsx

/**
 * Health Check Script for BiteBase AI Backend
 * Tests all critical system components
 */

import { config } from 'dotenv';
import axios from 'axios';
import { PrismaClient } from '@prisma/client';

// Load environment variables
config();

interface HealthCheckResult {
  service: string;
  status: 'healthy' | 'unhealthy' | 'warning';
  latency?: number;
  error?: string;
  details?: any;
}

class HealthChecker {
  private prisma: PrismaClient;
  private baseUrl: string;

  constructor() {
    this.prisma = new PrismaClient();
    this.baseUrl = process.env.BACKEND_URL || 'http://localhost:8080';
  }

  async checkDatabase(): Promise<HealthCheckResult> {
    const start = Date.now();
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return {
        service: 'Database',
        status: 'healthy',
        latency: Date.now() - start
      };
    } catch (error: any) {
      return {
        service: 'Database',
        status: 'unhealthy',
        latency: Date.now() - start,
        error: error.message
      };
    }
  }

  async checkAPI(): Promise<HealthCheckResult> {
    const start = Date.now();
    try {
      const response = await axios.get(`${this.baseUrl}/health`, {
        timeout: 5000
      });
      return {
        service: 'API',
        status: response.status === 200 ? 'healthy' : 'warning',
        latency: Date.now() - start,
        details: response.data
      };
    } catch (error: any) {
      return {
        service: 'API',
        status: 'unhealthy',
        latency: Date.now() - start,
        error: error.message
      };
    }
  }

  async checkAgent(): Promise<HealthCheckResult> {
    const start = Date.now();
    try {
      const response = await axios.post(
        `${this.baseUrl}/api/agent/health`,
        { message: 'health check' },
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 10000
        }
      );
      return {
        service: 'Agent',
        status: response.status === 200 ? 'healthy' : 'warning',
        latency: Date.now() - start,
        details: response.data
      };
    } catch (error: any) {
      return {
        service: 'Agent',
        status: 'unhealthy',
        latency: Date.now() - start,
        error: error.message
      };
    }
  }

  async checkLangGraph(): Promise<HealthCheckResult> {
    const start = Date.now();
    try {
      // Check if LangGraph CLI is running
      const response = await axios.get('http://localhost:8123/health', {
        timeout: 3000
      });
      return {
        service: 'LangGraph',
        status: 'healthy',
        latency: Date.now() - start,
        details: response.data
      };
    } catch (error: any) {
      return {
        service: 'LangGraph',
        status: 'warning',
        latency: Date.now() - start,
        error: 'LangGraph Studio not running (optional)'
      };
    }
  }

  async checkExternalAPIs(): Promise<HealthCheckResult[]> {
    const checks = [];

    // Check OpenAI API
    if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'dummy') {
      try {
        const start = Date.now();
        await axios.get('https://api.openai.com/v1/models', {
          headers: { 'Authorization': `Bearer ${process.env.OPENAI_API_KEY}` },
          timeout: 5000
        });
        checks.push({
          service: 'OpenAI API',
          status: 'healthy' as const,
          latency: Date.now() - start
        });
      } catch (error: any) {
        checks.push({
          service: 'OpenAI API',
          status: 'unhealthy' as const,
          error: error.message
        });
      }
    }

    // Check Anthropic API
    if (process.env.ANTHROPIC_API_KEY) {
      try {
        const start = Date.now();
        await axios.get('https://api.anthropic.com/v1/models', {
          headers: { 
            'x-api-key': process.env.ANTHROPIC_API_KEY,
            'anthropic-version': '2023-06-01'
          },
          timeout: 5000
        });
        checks.push({
          service: 'Anthropic API',
          status: 'healthy' as const,
          latency: Date.now() - start
        });
      } catch (error: any) {
        checks.push({
          service: 'Anthropic API',
          status: 'unhealthy' as const,
          error: error.message
        });
      }
    }

    return checks;
  }

  async runAllChecks(): Promise<void> {
    console.log('🏥 Starting BiteBase AI Health Check\n');

    const results: HealthCheckResult[] = [];

    // Core services
    console.log('🔍 Checking core services...');
    results.push(await this.checkDatabase());
    results.push(await this.checkAPI());
    results.push(await this.checkAgent());
    results.push(await this.checkLangGraph());

    // External APIs
    console.log('\n🌐 Checking external APIs...');
    const externalChecks = await this.checkExternalAPIs();
    results.push(...externalChecks);

    // Display results
    console.log('\n📊 Health Check Results:');
    console.log('=' .repeat(60));

    let healthyCount = 0;
    let warningCount = 0;
    let unhealthyCount = 0;

    results.forEach(result => {
      const icon = result.status === 'healthy' ? '✅' : 
                   result.status === 'warning' ? '⚠️' : '❌';
      const latency = result.latency ? ` (${result.latency}ms)` : '';
      
      console.log(`${icon} ${result.service}${latency}`);
      if (result.error) {
        console.log(`   Error: ${result.error}`);
      }
      if (result.details) {
        console.log(`   Details: ${JSON.stringify(result.details, null, 2)}`);
      }

      switch (result.status) {
        case 'healthy': healthyCount++; break;
        case 'warning': warningCount++; break;
        case 'unhealthy': unhealthyCount++; break;
      }
    });

    // Summary
    console.log('\n📋 Summary:');
    console.log(`   Healthy: ${healthyCount}`);
    console.log(`   Warning: ${warningCount}`);
    console.log(`   Unhealthy: ${unhealthyCount}`);
    console.log(`   Total: ${results.length}`);

    // Overall status
    if (unhealthyCount > 0) {
      console.log('\n🚨 System Status: UNHEALTHY');
      process.exit(1);
    } else if (warningCount > 0) {
      console.log('\n⚠️  System Status: WARNING');
      process.exit(0);
    } else {
      console.log('\n✅ System Status: HEALTHY');
      process.exit(0);
    }
  }

  async cleanup(): Promise<void> {
    await this.prisma.$disconnect();
  }
}

// Run health check if script is executed directly
if (require.main === module) {
  const checker = new HealthChecker();
  checker.runAllChecks()
    .finally(() => checker.cleanup())
    .catch(console.error);
}

export { HealthChecker };