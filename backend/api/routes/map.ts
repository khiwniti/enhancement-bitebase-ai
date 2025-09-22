import { Router, Request, Response } from 'express';

const router = Router();

// Get map locations
router.get('/locations', async (req: Request, res: Response) => {
  try {
    // Mock location data - replace with actual data source
    const locations = [
      {
        id: '1',
        name: 'Downtown Bistro',
        type: 'restaurant',
        coordinates: [-122.4194, 37.7749],
        address: '123 Main St, San Francisco, CA',
        rating: 4.5,
        price_range: '$$',
        cuisine: 'American'
      },
      {
        id: '2',
        name: 'Coastal Cafe',
        type: 'restaurant',
        coordinates: [-122.4094, 37.7849],
        address: '456 Ocean Ave, San Francisco, CA',
        rating: 4.2,
        price_range: '$',
        cuisine: 'Mediterranean'
      },
      {
        id: '3',
        name: 'Tech Hub Eatery',
        type: 'restaurant',
        coordinates: [-122.4294, 37.7649],
        address: '789 Tech St, San Francisco, CA',
        rating: 4.8,
        price_range: '$$$',
        cuisine: 'Asian Fusion'
      }
    ];

    res.json({
      success: true,
      locations,
      count: locations.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve locations'
    });
  }
});

// Search locations
router.post('/search', async (req: Request, res: Response) => {
  try {
    const { query, filters, bounds, session_id } = req.body;
    
    // Mock search implementation
    const results = await searchLocations(query, filters, bounds);
    
    res.json({
      success: true,
      query,
      results,
      count: results.length,
      session_id,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to search locations'
    });
  }
});

// Get location details
router.get('/location/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    // Mock location details
    const location = await getLocationDetails(id);
    
    if (!location) {
      return res.status(404).json({
        success: false,
        error: 'Location not found'
      });
    }

    res.json({
      success: true,
      location,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve location details'
    });
  }
});

// Update map state
router.post('/state', async (req: Request, res: Response) => {
  try {
    const { viewport, filters, session_id } = req.body;
    
    // Save map state for session
    await saveMapState(session_id, { viewport, filters });
    
    res.json({
      success: true,
      message: 'Map state saved',
      session_id,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to save map state'
    });
  }
});

// Mock functions
async function searchLocations(query: string, filters?: any, bounds?: any) {
  // Simulate search delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  return [
    {
      id: '1',
      name: 'Downtown Bistro',
      type: 'restaurant',
      coordinates: [-122.4194, 37.7749],
      relevance: 0.9,
      match_reason: 'Name and location match'
    }
  ];
}

async function getLocationDetails(id: string) {
  const locations = {
    '1': {
      id: '1',
      name: 'Downtown Bistro',
      type: 'restaurant',
      coordinates: [-122.4194, 37.7749],
      address: '123 Main St, San Francisco, CA',
      rating: 4.5,
      price_range: '$$',
      cuisine: 'American',
      hours: {
        monday: '11:00 AM - 10:00 PM',
        tuesday: '11:00 AM - 10:00 PM',
        wednesday: '11:00 AM - 10:00 PM',
        thursday: '11:00 AM - 10:00 PM',
        friday: '11:00 AM - 11:00 PM',
        saturday: '10:00 AM - 11:00 PM',
        sunday: '10:00 AM - 9:00 PM'
      },
      contact: {
        phone: '(555) 123-4567',
        website: 'https://downtownbistro.com',
        email: 'info@downtownbistro.com'
      },
      features: ['outdoor_seating', 'wifi', 'parking', 'takeout'],
      reviews_count: 245,
      photos: []
    }
  };
  
  return locations[id] || null;
}

async function saveMapState(sessionId: string, state: any) {
  // This would save to database
  console.log(`Saving map state for session ${sessionId}:`, state);
  return true;
}

export default router;