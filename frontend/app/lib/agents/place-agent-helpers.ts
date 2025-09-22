/**
 * Helper methods for Enhanced Place Agent
 */

import { EnhancedLocationContext } from "./place-agent";

export class PlaceAgentHelpers {
  
  // Data processing helpers
  static processDDPropertyData(rawData: any): any {
    return {
      properties: rawData.properties?.map((prop: any) => ({
        title: prop.title,
        price: this.parsePrice(prop.price),
        area: this.parseArea(prop.area),
        location: prop.location,
        type: prop.type,
        features: prop.features?.split(',') || [],
        source: 'ddproperty'
      })) || [],
      totalCount: rawData.properties?.length || 0,
      averagePrice: rawData.averagePrice,
      source: "ddproperty",
      scrapedAt: new Date()
    };
  }

  static processRentHubData(rawData: any): any {
    return {
      properties: rawData.properties?.map((prop: any) => ({
        title: prop.title,
        rent: this.parsePrice(prop.rent),
        size: this.parseArea(prop.size),
        address: prop.address,
        propertyType: prop.propertyType,
        amenities: prop.amenities?.split(',') || [],
        source: 'renthub'
      })) || [],
      totalCount: rawData.properties?.length || 0,
      marketData: rawData.marketData,
      source: "renthub",
      scrapedAt: new Date()
    };
  }

  static combinePropertyData(ddPropertyData: any, rentHubData: any): any {
    return {
      properties: [
        ...(ddPropertyData.properties || []),
        ...(rentHubData.properties || [])
      ],
      sources: ["ddproperty", "renthub"],
      totalCount: (ddPropertyData.properties?.length || 0) + (rentHubData.properties?.length || 0),
      combinedAt: new Date()
    };
  }

  static calculateRentalMetrics(propertyData: any): any {
    const properties = propertyData.properties || [];
    const prices = properties
      .map((p: any) => p.price || p.rent)
      .filter((price: number) => price > 0);

    if (prices.length === 0) {
      return {
        averageRent: 0,
        rentRange: { min: 0, max: 0 },
        priceDistribution: [],
        trends: { direction: 'stable', confidence: 0 }
      };
    }

    prices.sort((a: number, b: number) => a - b);

    return {
      averageRent: prices.reduce((sum: number, price: number) => sum + price, 0) / prices.length,
      rentRange: {
        min: prices[0],
        max: prices[prices.length - 1],
        median: prices[Math.floor(prices.length / 2)]
      },
      priceDistribution: this.createPriceDistribution(prices),
      trends: this.analyzePriceTrends(prices),
      totalProperties: properties.length
    };
  }

  static analyzePropertySuitability(propertyData: any, researchContext: EnhancedLocationContext): any {
    const properties = propertyData.properties || [];
    const budget = researchContext.propertyBudget;
    
    let suitableProperties = properties;
    
    // Filter by budget if specified
    if (budget) {
      suitableProperties = properties.filter((prop: any) => {
        const price = prop.price || prop.rent || 0;
        return price >= budget.min && price <= budget.max;
      });
    }

    // Filter by property type if specified
    if (researchContext.preferredPropertyTypes?.length) {
      suitableProperties = suitableProperties.filter((prop: any) => 
        researchContext.preferredPropertyTypes!.some(type => 
          prop.type?.toLowerCase().includes(type.toLowerCase()) ||
          prop.propertyType?.toLowerCase().includes(type.toLowerCase())
        )
      );
    }

    return {
      totalProperties: properties.length,
      suitableProperties: suitableProperties.length,
      suitabilityRate: properties.length > 0 ? suitableProperties.length / properties.length : 0,
      budgetMatch: budget ? this.calculateBudgetMatch(suitableProperties, budget) : null,
      typeMatch: researchContext.preferredPropertyTypes ? 
        this.calculateTypeMatch(suitableProperties, researchContext.preferredPropertyTypes) : null,
      recommendations: this.generatePropertySuitabilityRecommendations(suitableProperties, properties)
    };
  }

  static generatePropertyRecommendations(rentalMetrics: any, suitabilityAnalysis: any): string[] {
    const recommendations: string[] = [];

    if (rentalMetrics.averageRent > 0) {
      recommendations.push(`Average rental cost: ฿${rentalMetrics.averageRent.toLocaleString()} per month`);
    }

    if (suitabilityAnalysis.suitabilityRate < 0.3) {
      recommendations.push("Limited suitable properties available - consider expanding search criteria");
    } else if (suitabilityAnalysis.suitabilityRate > 0.7) {
      recommendations.push("Good selection of suitable properties available");
    }

    if (rentalMetrics.trends.direction === 'increasing') {
      recommendations.push("Rental prices are trending upward - consider securing property soon");
    } else if (rentalMetrics.trends.direction === 'decreasing') {
      recommendations.push("Rental prices are trending downward - good time to negotiate");
    }

    return recommendations;
  }

  // Competitor analysis helpers
  static analyzeCompetitorClustering(competitorData: any): any {
    return {
      clusters: competitorData.clusters || [],
      clusterCount: competitorData.clusters?.length || 0,
      averageClusterSize: competitorData.averageClusterSize || 0,
      hotspots: competitorData.hotspots || [],
      coldspots: competitorData.coldspots || [],
      heatmapData: competitorData.heatmapData || []
    };
  }

  static calculateMarketSaturation(competitorData: any, researchContext: EnhancedLocationContext): any {
    const competitorCount = competitorData.totalCompetitors || 0;
    const analysisArea = Math.PI * Math.pow(researchContext.competitorRadius || 1000, 2); // m²
    const density = competitorCount / (analysisArea / 1000000); // competitors per km²

    let saturationLevel: 'low' | 'medium' | 'high' | 'critical';
    if (density < 5) saturationLevel = 'low';
    else if (density < 15) saturationLevel = 'medium';
    else if (density < 30) saturationLevel = 'high';
    else saturationLevel = 'critical';

    return {
      competitorCount,
      density,
      saturationLevel,
      analysisArea: analysisArea / 1000000, // km²
      competitorsPerKm2: density,
      marketCapacity: this.estimateMarketCapacity(density, saturationLevel)
    };
  }

  static identifyMarketGaps(competitorData: any, researchContext: EnhancedLocationContext): any[] {
    // Analyze gaps in competitor coverage
    const gaps: any[] = [];
    
    // This would be implemented with actual spatial analysis
    // For now, return placeholder data
    return [
      {
        location: { lat: researchContext.location.lat + 0.001, lng: researchContext.location.lng + 0.001 },
        gapType: 'cuisine_gap',
        opportunity: 'Limited Thai cuisine options',
        confidence: 0.8
      }
    ];
  }

  static assessProximityThreats(competitorData: any): any {
    return {
      immediate: competitorData.competitors?.filter((c: any) => c.distance < 250) || [],
      nearby: competitorData.competitors?.filter((c: any) => c.distance >= 250 && c.distance < 500) || [],
      distant: competitorData.competitors?.filter((c: any) => c.distance >= 500) || [],
      threatLevel: this.calculateThreatLevel(competitorData.competitors || [])
    };
  }

  static identifyCompetitiveAdvantages(competitorData: any, researchContext: EnhancedLocationContext): string[] {
    const advantages: string[] = [];
    
    const saturation = this.calculateMarketSaturation(competitorData, researchContext);
    
    if (saturation.saturationLevel === 'low') {
      advantages.push("Low competitor density - first mover advantage");
    }
    
    if (competitorData.marketGaps?.length > 0) {
      advantages.push(`${competitorData.marketGaps.length} market gaps identified`);
    }
    
    return advantages;
  }

  // Delivery and accessibility helpers
  static analyzeFootTraffic(researchContext: EnhancedLocationContext): Promise<any> {
    // Placeholder for foot traffic analysis
    return Promise.resolve({
      peakHours: ['12:00-14:00', '18:00-20:00'],
      averageFootTraffic: 150,
      weekdayPattern: { monday: 100, tuesday: 120, wednesday: 130, thursday: 140, friday: 180, saturday: 200, sunday: 160 },
      seasonalVariation: { high: 'Dec-Jan', medium: 'Mar-May', low: 'Jun-Aug' }
    });
  }

  static assessTransportationAccess(researchContext: EnhancedLocationContext): Promise<any> {
    // Placeholder for transportation accessibility analysis
    return Promise.resolve({
      publicTransport: {
        btsDistance: 800,
        mrtDistance: 1200,
        busStops: 3,
        accessibilityScore: 0.7
      },
      roadAccess: {
        mainRoadDistance: 200,
        trafficLevel: 'medium',
        parkingAvailability: 'limited',
        accessibilityScore: 0.6
      },
      walkability: {
        sidewalkQuality: 'good',
        pedestrianFriendly: true,
        walkabilityScore: 0.8
      }
    });
  }

  static calculateAccessibilityScore(accessibilityData: any): any {
    const weights = {
      deliveryCoverage: 0.4,
      footTraffic: 0.3,
      transportation: 0.3
    };

    const scores = {
      deliveryCoverage: accessibilityData.deliveryCoverage?.coverageScore || 0.5,
      footTraffic: accessibilityData.footTrafficAnalysis?.trafficScore || 0.5,
      transportation: accessibilityData.transportationAccess?.overallScore || 0.5
    };

    const overall = Object.entries(weights).reduce((total, [factor, weight]) => {
      return total + (scores[factor as keyof typeof scores] * weight);
    }, 0);

    return {
      overall,
      components: scores,
      rating: overall > 0.8 ? 'excellent' : overall > 0.6 ? 'good' : overall > 0.4 ? 'fair' : 'poor'
    };
  }

  // Utility methods
  private static parsePrice(priceStr: string): number {
    if (!priceStr) return 0;
    const cleaned = priceStr.replace(/[^\d]/g, '');
    return parseInt(cleaned) || 0;
  }

  private static parseArea(areaStr: string): number {
    if (!areaStr) return 0;
    const cleaned = areaStr.replace(/[^\d.]/g, '');
    return parseFloat(cleaned) || 0;
  }

  private static createPriceDistribution(prices: number[]): any[] {
    const ranges = [
      { min: 0, max: 20000, label: '0-20K' },
      { min: 20000, max: 50000, label: '20-50K' },
      { min: 50000, max: 100000, label: '50-100K' },
      { min: 100000, max: 200000, label: '100-200K' },
      { min: 200000, max: Infinity, label: '200K+' }
    ];

    return ranges.map(range => ({
      range: range.label,
      count: prices.filter(price => price >= range.min && price < range.max).length
    }));
  }

  private static analyzePriceTrends(prices: number[]): any {
    // Simple trend analysis - in reality would use historical data
    return {
      direction: 'stable',
      confidence: 0.6,
      monthlyChange: 0.02
    };
  }

  private static calculateBudgetMatch(properties: any[], budget: any): any {
    const inBudget = properties.filter(p => {
      const price = p.price || p.rent || 0;
      return price >= budget.min && price <= budget.max;
    });

    return {
      matchCount: inBudget.length,
      matchRate: properties.length > 0 ? inBudget.length / properties.length : 0,
      averagePriceInBudget: inBudget.length > 0 ? 
        inBudget.reduce((sum, p) => sum + (p.price || p.rent || 0), 0) / inBudget.length : 0
    };
  }

  private static calculateTypeMatch(properties: any[], preferredTypes: string[]): any {
    const matchingProperties = properties.filter(p => 
      preferredTypes.some(type => 
        p.type?.toLowerCase().includes(type.toLowerCase()) ||
        p.propertyType?.toLowerCase().includes(type.toLowerCase())
      )
    );

    return {
      matchCount: matchingProperties.length,
      matchRate: properties.length > 0 ? matchingProperties.length / properties.length : 0,
      availableTypes: [...new Set(properties.map(p => p.type || p.propertyType).filter(Boolean))]
    };
  }

  private static generatePropertySuitabilityRecommendations(suitable: any[], all: any[]): string[] {
    const recommendations: string[] = [];
    
    if (suitable.length === 0) {
      recommendations.push("No properties match current criteria - consider adjusting requirements");
    } else if (suitable.length < 3) {
      recommendations.push("Limited options available - expand search radius or adjust criteria");
    } else {
      recommendations.push(`${suitable.length} suitable properties found - good selection available`);
    }

    return recommendations;
  }

  private static estimateMarketCapacity(density: number, saturationLevel: string): any {
    const capacityMultipliers = {
      low: 3.0,
      medium: 1.5,
      high: 0.8,
      critical: 0.3
    };

    return {
      estimatedCapacity: density * capacityMultipliers[saturationLevel as keyof typeof capacityMultipliers],
      growthPotential: saturationLevel === 'low' ? 'high' : saturationLevel === 'medium' ? 'medium' : 'low'
    };
  }

  private static calculateThreatLevel(competitors: any[]): string {
    const immediateThreats = competitors.filter(c => c.distance < 250).length;
    const nearbyThreats = competitors.filter(c => c.distance < 500).length;

    if (immediateThreats > 3) return 'high';
    if (nearbyThreats > 5) return 'medium';
    return 'low';
  }
}
