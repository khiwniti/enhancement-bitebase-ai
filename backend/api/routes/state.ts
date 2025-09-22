import { Router, Request, Response } from 'express';

const router = Router();

// Test shared state endpoint
router.post('/test', async (req: Request, res: Response) => {
  try {
    const { test, timestamp } = req.body;
    
    // Mock state management test
    const stateResult = await testStateManagement(test, timestamp);
    
    res.json({
      success: true,
      message: 'State management test completed',
      result: stateResult,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'State management test failed'
    });
  }
});

// Get global state
router.get('/global', async (req: Request, res: Response) => {
  try {
    const globalState = await getGlobalState();
    
    res.json({
      success: true,
      state: globalState,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve global state'
    });
  }
});

// Update global state
router.put('/global', async (req: Request, res: Response) => {
  try {
    const { key, value } = req.body;
    
    const updated = await updateGlobalState(key, value);
    
    res.json({
      success: true,
      message: 'Global state updated',
      updated,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to update global state'
    });
  }
});

// Session state operations
router.get('/session/:session_id', async (req: Request, res: Response) => {
  try {
    const { session_id } = req.params;
    
    const sessionState = await getSessionState(session_id);
    
    if (!sessionState) {
      return res.status(404).json({
        success: false,
        error: 'Session state not found'
      });
    }

    res.json({
      success: true,
      session_id,
      state: sessionState
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve session state'
    });
  }
});

router.put('/session/:session_id', async (req: Request, res: Response) => {
  try {
    const { session_id } = req.params;
    const { updates } = req.body;
    
    const updated = await updateSessionState(session_id, updates);
    
    res.json({
      success: true,
      session_id,
      message: 'Session state updated',
      updated
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to update session state'
    });
  }
});

// Component state synchronization
router.post('/sync', async (req: Request, res: Response) => {
  try {
    const { component_states, session_id } = req.body;
    
    const syncResult = await synchronizeComponentStates(component_states, session_id);
    
    res.json({
      success: true,
      message: 'Component states synchronized',
      synchronized_count: syncResult.count,
      conflicts: syncResult.conflicts || []
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to synchronize component states'
    });
  }
});

// Mock state storage
const globalState = new Map();
const sessionStates = new Map();

async function testStateManagement(testData: any, timestamp: number) {
  // Test state persistence and retrieval
  const testKey = `test_${timestamp}`;
  globalState.set(testKey, {
    data: testData,
    created_at: new Date().toISOString(),
    test_id: testKey
  });
  
  // Verify retrieval
  const retrieved = globalState.get(testKey);
  
  return {
    stored: !!retrieved,
    data_match: JSON.stringify(retrieved?.data) === JSON.stringify(testData),
    test_key: testKey
  };
}

async function getGlobalState() {
  const state = {};
  for (const [key, value] of globalState.entries()) {
    state[key] = value;
  }
  return state;
}

async function updateGlobalState(key: string, value: any) {
  globalState.set(key, {
    ...value,
    updated_at: new Date().toISOString()
  });
  return { key, updated: true };
}

async function getSessionState(sessionId: string) {
  return sessionStates.get(sessionId) || null;
}

async function updateSessionState(sessionId: string, updates: any) {
  const currentState = sessionStates.get(sessionId) || {};
  const newState = {
    ...currentState,
    ...updates,
    updated_at: new Date().toISOString()
  };
  sessionStates.set(sessionId, newState);
  return newState;
}

async function synchronizeComponentStates(componentStates: any[], sessionId: string) {
  const conflicts = [];
  let syncCount = 0;

  for (const componentState of componentStates) {
    try {
      // Mock synchronization logic
      await updateSessionState(sessionId, {
        [`component_${componentState.id}`]: componentState
      });
      syncCount++;
    } catch (error) {
      conflicts.push({
        component_id: componentState.id,
        error: error.message
      });
    }
  }

  return {
    count: syncCount,
    conflicts
  };
}

export default router;