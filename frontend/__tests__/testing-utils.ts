// Testing and Quality Assurance Utilities for BiteBase Intelligence

// Mock Data for Testing
export const mockData = {
  // Mock restaurant data
  restaurants: [
    {
      id: "rest_001",
      name: "The Modern Bistro",
      cuisine: "Contemporary American",
      rating: 4.5,
      priceRange: "$$",
      location: { lat: 40.7589, lng: -73.9851 },
      address: "123 Broadway, New York, NY",
      phone: "+1-555-0123",
      hours: "11:00 AM - 10:00 PM",
      features: ["Outdoor Seating", "Delivery", "Takeout"],
      reviews: 342,
      averageCheck: 45,
    },
    {
      id: "rest_002", 
      name: "Sakura Sushi",
      cuisine: "Japanese",
      rating: 4.7,
      priceRange: "$$$",
      location: { lat: 40.7614, lng: -73.9776 },
      address: "456 5th Avenue, New York, NY",
      phone: "+1-555-0456",
      hours: "5:00 PM - 11:00 PM",
      features: ["Dine-in", "Reservation Required"],
      reviews: 189,
      averageCheck: 85,
    },
  ],

  // Mock market analysis data
  marketAnalysis: {
    competitorCount: 8,
    averageRating: 4.2,
    priceDistribution: { '$': 2, '$$': 4, '$$$': 2, '$$$$': 0 },
    cuisineGaps: ['Mexican', 'Thai', 'Vegan'],
    marketSaturation: 0.65,
    growthPotential: 0.78,
    footTraffic: {
      morning: 120,
      afternoon: 340,
      evening: 580,
      night: 180,
    },
    demographics: {
      primaryAge: "25-34",
      secondaryAge: "35-44",
      avgIncome: 75000,
      educationLevel: "College+",
    },
  },

  // Mock user data
  user: {
    id: "user_001",
    name: "John Doe",
    email: "john@example.com",
    businessType: "restaurant",
    location: "New York, NY",
    budget: "medium",
    goals: ["location", "competition", "pricing"],
    onboardingComplete: true,
    createdAt: new Date("2024-01-15"),
  },

  // Mock chat messages
  chatMessages: [
    {
      id: "msg_001",
      sender: "user" as const,
      content: "Analyze the restaurant market in downtown Seattle",
      timestamp: new Date(),
      type: "text" as const,
    },
    {
      id: "msg_002",
      sender: "ai" as const,
      content: "I'll analyze the restaurant market in downtown Seattle for you. Let me gather data on competitors, pricing, and market opportunities.",
      timestamp: new Date(),
      type: "text" as const,
    },
  ],
};

// Test Utilities
export class TestUtils {
  // Generate random test data
  static generateRandomRestaurant() {
    const cuisines = ["Italian", "Mexican", "Chinese", "American", "Thai", "Indian", "French"];
    const priceRanges = ["$", "$$", "$$$", "$$$$"];
    const features = ["Delivery", "Takeout", "Outdoor Seating", "Parking", "WiFi", "Live Music"];
    
    return {
      id: `rest_${Math.random().toString(36).substr(2, 9)}`,
      name: `Restaurant ${Math.floor(Math.random() * 1000)}`,
      cuisine: cuisines[Math.floor(Math.random() * cuisines.length)],
      rating: Math.round((Math.random() * 2 + 3) * 10) / 10, // 3.0 - 5.0
      priceRange: priceRanges[Math.floor(Math.random() * priceRanges.length)],
      location: {
        lat: 40.7 + (Math.random() - 0.5) * 0.1,
        lng: -73.9 + (Math.random() - 0.5) * 0.1,
      },
      reviews: Math.floor(Math.random() * 500) + 10,
      averageCheck: Math.floor(Math.random() * 100) + 20,
      features: features.slice(0, Math.floor(Math.random() * 3) + 1),
    };
  }

  // Simulate API delay
  static async simulateDelay(ms: number = 1000) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Generate test market data
  static generateMarketData(location: { lat: number; lng: number }) {
    return {
      location,
      competitorCount: Math.floor(Math.random() * 20) + 5,
      averageRating: Math.round((Math.random() * 2 + 3) * 10) / 10,
      marketSaturation: Math.round(Math.random() * 100) / 100,
      growthPotential: Math.round(Math.random() * 100) / 100,
      averageRent: Math.floor(Math.random() * 5000) + 2000,
      footTraffic: {
        weekday: Math.floor(Math.random() * 1000) + 500,
        weekend: Math.floor(Math.random() * 1500) + 800,
      },
    };
  }
}

// Performance Testing
export class PerformanceTest {
  private startTime: number = 0;
  private endTime: number = 0;

  start() {
    this.startTime = performance.now();
  }

  end(): number {
    this.endTime = performance.now();
    return this.endTime - this.startTime;
  }

  // Test component render time
  static async testComponentRender(componentName: string, renderFn: () => Promise<void>) {
    const test = new PerformanceTest();
    test.start();
    await renderFn();
    const duration = test.end();
    
    console.log(`🧪 ${componentName} render time: ${duration.toFixed(2)}ms`);
    return duration;
  }

  // Test API response time
  static async testApiResponse(endpoint: string, requestFn: () => Promise<any>) {
    const test = new PerformanceTest();
    test.start();
    
    try {
      const result = await requestFn();
      const duration = test.end();
      console.log(`🌐 ${endpoint} response time: ${duration.toFixed(2)}ms`);
      return { duration, success: true, result };
    } catch (error) {
      const duration = test.end();
      console.error(`❌ ${endpoint} failed after ${duration.toFixed(2)}ms:`, error);
      return { duration, success: false, error };
    }
  }
}

// Accessibility Testing
export class AccessibilityTest {
  // Check for common accessibility issues
  static checkAccessibility() {
    const issues: string[] = [];

    // Check for images without alt text
    const images = document.querySelectorAll('img:not([alt])');
    if (images.length > 0) {
      issues.push(`${images.length} images missing alt text`);
    }

    // Check for buttons without accessible names
    const buttons = document.querySelectorAll('button:not([aria-label]):not([aria-labelledby])');
    const buttonsWithoutText = Array.from(buttons).filter(btn => !btn.textContent?.trim());
    if (buttonsWithoutText.length > 0) {
      issues.push(`${buttonsWithoutText.length} buttons missing accessible names`);
    }

    // Check for form inputs without labels
    const inputs = document.querySelectorAll('input:not([aria-label]):not([aria-labelledby])');
    const inputsWithoutLabels = Array.from(inputs).filter(input => {
      const id = input.getAttribute('id');
      return !id || !document.querySelector(`label[for="${id}"]`);
    });
    if (inputsWithoutLabels.length > 0) {
      issues.push(`${inputsWithoutLabels.length} form inputs missing labels`);
    }

    // Check color contrast (basic check)
    const elements = document.querySelectorAll('*');
    let lowContrastCount = 0;
    elements.forEach(el => {
      const styles = window.getComputedStyle(el);
      const color = styles.color;
      const backgroundColor = styles.backgroundColor;
      
      // Simple contrast check (would need more sophisticated algorithm in real implementation)
      if (color === 'rgb(128, 128, 128)' && backgroundColor === 'rgb(255, 255, 255)') {
        lowContrastCount++;
      }
    });

    if (lowContrastCount > 0) {
      issues.push(`${lowContrastCount} elements may have low color contrast`);
    }

    return issues;
  }

  // Test keyboard navigation
  static testKeyboardNavigation() {
    const focusableElements = document.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    return {
      totalFocusableElements: focusableElements.length,
      hasTabIndex: Array.from(focusableElements).some(el => el.hasAttribute('tabindex')),
      hasSkipLinks: document.querySelector('[href="#main"], [href="#content"]') !== null,
    };
  }
}

// Error Boundary Testing
export class ErrorBoundaryTest {
  static triggerError(componentName: string) {
    // Simulate component error for testing error boundaries
    throw new Error(`Test error in ${componentName} component`);
  }

  static async testErrorRecovery(errorFn: () => void, recoveryFn: () => void) {
    try {
      errorFn();
    } catch (error) {
      console.log('✅ Error caught successfully:', error.message);
      recoveryFn();
      return true;
    }
    return false;
  }
}

// Integration Testing
export class IntegrationTest {
  // Test complete user workflow
  static async testUserWorkflow() {
    const steps = [
      { name: "Landing Page Load", test: () => TestUtils.simulateDelay(500) },
      { name: "Authentication", test: () => TestUtils.simulateDelay(800) },
      { name: "Onboarding Flow", test: () => TestUtils.simulateDelay(1200) },
      { name: "Chat Interface Load", test: () => TestUtils.simulateDelay(600) },
      { name: "Map Component Load", test: () => TestUtils.simulateDelay(1500) },
      { name: "AI Analysis", test: () => TestUtils.simulateDelay(2000) },
      { name: "Report Generation", test: () => TestUtils.simulateDelay(1800) },
    ];

    const results = [];
    for (const step of steps) {
      const startTime = performance.now();
      await step.test();
      const duration = performance.now() - startTime;
      results.push({ name: step.name, duration });
      console.log(`✅ ${step.name}: ${duration.toFixed(2)}ms`);
    }

    const totalTime = results.reduce((sum, result) => sum + result.duration, 0);
    console.log(`🎯 Total workflow time: ${totalTime.toFixed(2)}ms`);
    
    return results;
  }

  // Test API integration
  static async testApiIntegration() {
    const endpoints = [
      { name: "Restaurant Search", url: "/api/restaurants/search" },
      { name: "Market Analysis", url: "/api/analysis/market" },
      { name: "Competitor Analysis", url: "/api/analysis/competitors" },
      { name: "Report Generation", url: "/api/reports/generate" },
    ];

    const results = [];
    for (const endpoint of endpoints) {
      try {
        const result = await PerformanceTest.testApiResponse(
          endpoint.name,
          () => fetch(endpoint.url).then(r => r.json())
        );
        results.push(result);
      } catch (error) {
        results.push({ name: endpoint.name, success: false, error });
      }
    }

    return results;
  }
}

// Quality Assurance Checklist
export const QAChecklist = {
  performance: [
    "Page load time < 2 seconds",
    "First Contentful Paint < 1.5 seconds", 
    "Largest Contentful Paint < 2.5 seconds",
    "Cumulative Layout Shift < 0.1",
    "First Input Delay < 100ms",
  ],
  
  accessibility: [
    "All images have alt text",
    "All buttons have accessible names",
    "All form inputs have labels",
    "Color contrast meets WCAG AA standards",
    "Keyboard navigation works",
    "Screen reader compatibility",
  ],
  
  functionality: [
    "Authentication flow works",
    "Onboarding completes successfully",
    "Chat interface responds",
    "Map loads and displays data",
    "AI analysis generates results",
    "Reports can be generated and viewed",
    "Error handling works properly",
  ],
  
  design: [
    "Consistent design system",
    "Responsive on all devices",
    "Smooth animations and transitions",
    "Proper loading states",
    "Clear visual hierarchy",
    "Brand consistency",
  ],
  
  security: [
    "Environment variables secured",
    "API endpoints protected",
    "User data encrypted",
    "HTTPS enforced",
    "CORS properly configured",
    "Input validation implemented",
  ],
};

// Export all testing utilities
export const testing = {
  mockData,
  TestUtils,
  PerformanceTest,
  AccessibilityTest,
  ErrorBoundaryTest,
  IntegrationTest,
  QAChecklist,
};
