import { Router, Request, Response } from 'express';
import { authenticateToken } from '../middleware/auth';

const router = Router();

interface RestaurantQuery {
  location?: string;
  cuisine?: string;
  priceRange?: string;
  rating?: string;
  radius?: string;
  limit?: string;
}

interface RestaurantAnalysisRequest {
  restaurantId?: string;
  location?: string;
  analysisType: 'competition' | 'market' | 'trends' | 'performance';
  filters?: {
    cuisine?: string[];
    priceRange?: string[];
    radius?: number;
  };
}

// Get restaurants near location
router.get('/search', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { 
      location = 'New York, NY',
      cuisine,
      priceRange,
      rating,
      radius = '5',
      limit = '20'
    }: RestaurantQuery = req.query as RestaurantQuery;

    // Mock restaurant data for now - replace with actual API integration
    const mockRestaurants = [
      {
        id: '1',
        name: 'The Golden Spoon',
        cuisine: 'Italian',
        location: location,
        address: '123 Main St, ' + location,
        rating: 4.5,
        priceRange: '$$$',
        phone: '(555) 123-4567',
        website: 'https://goldenspoon.com',
        hours: {
          monday: '11:00 AM - 10:00 PM',
          tuesday: '11:00 AM - 10:00 PM',
          wednesday: '11:00 AM - 10:00 PM',
          thursday: '11:00 AM - 10:00 PM',
          friday: '11:00 AM - 11:00 PM',
          saturday: '11:00 AM - 11:00 PM',
          sunday: '12:00 PM - 9:00 PM'
        },
        coordinates: {
          lat: 40.7128,
          lng: -74.0060
        },
        features: ['outdoor_seating', 'delivery', 'takeout', 'reservations'],
        photos: [
          'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4',
          'https://images.unsplash.com/photo-1414235077428-338989a2e8c0'
        ]
      },
      {
        id: '2',
        name: 'Sakura Sushi',
        cuisine: 'Japanese',
        location: location,
        address: '456 Oak Ave, ' + location,
        rating: 4.8,
        priceRange: '$$$$',
        phone: '(555) 987-6543',
        website: 'https://sakurasushi.com',
        hours: {
          monday: 'Closed',
          tuesday: '5:00 PM - 10:00 PM',
          wednesday: '5:00 PM - 10:00 PM',
          thursday: '5:00 PM - 10:00 PM',
          friday: '5:00 PM - 11:00 PM',
          saturday: '5:00 PM - 11:00 PM',
          sunday: '5:00 PM - 9:00 PM'
        },
        coordinates: {
          lat: 40.7150,
          lng: -74.0070
        },
        features: ['reservations', 'sake_bar', 'omakase'],
        photos: [
          'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351',
          'https://images.unsplash.com/photo-1553621042-f6e147245754'
        ]
      }
    ];

    // Apply filters
    let filteredRestaurants = mockRestaurants;
    
    if (cuisine) {
      filteredRestaurants = filteredRestaurants.filter(r => 
        r.cuisine.toLowerCase().includes(cuisine.toLowerCase())
      );
    }
    
    if (priceRange) {
      filteredRestaurants = filteredRestaurants.filter(r => 
        r.priceRange === priceRange
      );
    }
    
    if (rating) {
      const minRating = parseFloat(rating);
      filteredRestaurants = filteredRestaurants.filter(r => 
        r.rating >= minRating
      );
    }

    // Apply limit
    const limitNum = parseInt(limit);
    filteredRestaurants = filteredRestaurants.slice(0, limitNum);

    res.json({
      success: true,
      data: {
        restaurants: filteredRestaurants,
        total: filteredRestaurants.length,
        filters: {
          location,
          cuisine,
          priceRange,
          rating,
          radius: `${radius} miles`,
          limit: limitNum
        }
      }
    });
  } catch (error) {
    console.error('Restaurant search error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search restaurants'
    });
  }
});

// Get restaurant details by ID
router.get('/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Mock detailed restaurant data
    const mockRestaurant = {
      id,
      name: 'The Golden Spoon',
      cuisine: 'Italian',
      location: 'New York, NY',
      address: '123 Main St, New York, NY 10001',
      rating: 4.5,
      reviewCount: 1247,
      priceRange: '$$$',
      phone: '(555) 123-4567',
      website: 'https://goldenspoon.com',
      description: 'Authentic Italian cuisine with a modern twist. Family-owned since 1985.',
      hours: {
        monday: '11:00 AM - 10:00 PM',
        tuesday: '11:00 AM - 10:00 PM',
        wednesday: '11:00 AM - 10:00 PM',
        thursday: '11:00 AM - 10:00 PM',
        friday: '11:00 AM - 11:00 PM',
        saturday: '11:00 AM - 11:00 PM',
        sunday: '12:00 PM - 9:00 PM'
      },
      coordinates: {
        lat: 40.7128,
        lng: -74.0060
      },
      features: ['outdoor_seating', 'delivery', 'takeout', 'reservations'],
      photos: [
        'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4',
        'https://images.unsplash.com/photo-1414235077428-338989a2e8c0',
        'https://images.unsplash.com/photo-1555396273-367ea4eb4db5'
      ],
      menu: {
        categories: [
          {
            name: 'Appetizers',
            items: [
              { name: 'Bruschetta', price: '$12', description: 'Toasted bread with fresh tomatoes and basil' },
              { name: 'Calamari Fritti', price: '$16', description: 'Crispy fried squid with marinara sauce' }
            ]
          },
          {
            name: 'Main Courses',
            items: [
              { name: 'Pasta Carbonara', price: '$22', description: 'Traditional Roman pasta with eggs, cheese, and pancetta' },
              { name: 'Osso Buco', price: '$34', description: 'Braised veal shanks with risotto Milanese' }
            ]
          }
        ]
      },
      analytics: {
        peakHours: ['7:00 PM - 9:00 PM'],
        busyDays: ['Friday', 'Saturday'],
        averageWaitTime: '15-20 minutes',
        reservationRate: '75%'
      }
    };

    res.json({
      success: true,
      data: mockRestaurant
    });
  } catch (error) {
    console.error('Restaurant details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get restaurant details'
    });
  }
});

// Get restaurant analytics and insights
router.post('/analyze', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const { 
      restaurantId, 
      location, 
      analysisType,
      filters 
    }: RestaurantAnalysisRequest = req.body;

    if (!analysisType) {
      res.status(400).json({
        success: false,
        message: 'Analysis type is required'
      });
      return;
    }

    // Mock analysis data based on type
    let analysisData;

    switch (analysisType) {
      case 'competition':
        analysisData = {
          competitors: [
            {
              name: 'Rival Restaurant',
              distance: '0.3 miles',
              rating: 4.2,
              priceRange: '$$',
              strengthScore: 85
            },
            {
              name: 'Another Competitor',
              distance: '0.7 miles',
              rating: 4.6,
              priceRange: '$$$',
              strengthScore: 92
            }
          ],
          marketPosition: 'Strong',
          competitiveAdvantages: [
            'Unique menu offerings',
            'Prime location',
            'Strong online presence'
          ],
          threats: [
            'New competitor opening nearby',
            'Higher-rated options available'
          ]
        };
        break;

      case 'market':
        analysisData = {
          marketSize: '$2.1M annually',
          growthRate: '5.2%',
          demographics: {
            primaryAge: '25-45',
            incomeLevel: 'Middle to Upper-Middle',
            diningFrequency: '2-3 times per week'
          },
          trends: [
            'Increased demand for healthy options',
            'Growing preference for local ingredients',
            'Rise in delivery orders'
          ],
          opportunities: [
            'Expand lunch menu',
            'Add vegan options',
            'Partner with delivery platforms'
          ]
        };
        break;

      case 'trends':
        analysisData = {
          cuisineTrends: [
            'Plant-based options gaining popularity',
            'Fusion cuisine interest increasing',
            'Comfort food demand stable'
          ],
          pricingTrends: {
            averageIncrease: '3.2%',
            consumerSensitivity: 'Moderate',
            optimalRange: '$15-$25'
          },
          seasonalPatterns: {
            peak: 'Summer (June-August)',
            low: 'January-February',
            holidays: 'Valentine\'s Day, Mother\'s Day high demand'
          }
        };
        break;

      case 'performance':
        analysisData = {
          revenueMetrics: {
            monthly: '$145,000',
            yearOverYear: '+8.3%',
            seasonalAdjusted: '+12.1%'
          },
          operationalMetrics: {
            tablesTurnover: 2.3,
            averageTicket: '$42',
            laborCostRatio: '28%'
          },
          customerMetrics: {
            repeatCustomerRate: '35%',
            averageRating: 4.5,
            reviewVolume: 'High'
          },
          recommendations: [
            'Optimize menu pricing',
            'Improve lunch service efficiency',
            'Enhance customer loyalty program'
          ]
        };
        break;

      default:
        res.status(400).json({
          success: false,
          message: 'Invalid analysis type'
        });
        return;
    }

    res.json({
      success: true,
      data: {
        analysisType,
        restaurantId,
        location,
        generatedAt: new Date().toISOString(),
        ...analysisData
      }
    });
  } catch (error) {
    console.error('Restaurant analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to analyze restaurant data'
    });
  }
});

export default router;