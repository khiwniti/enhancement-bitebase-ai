import { Router, Request, Response } from 'express';

const router = Router();

// Create session
router.post('/create', async (req: Request, res: Response) => {
  try {
    const { user_id } = req.body;
    
    const sessionId = generateSessionId();
    const session = {
      session_id: sessionId,
      user_id: user_id || 'anonymous',
      created_at: new Date().toISOString(),
      state: {
        chat_history: [],
        map_state: null,
        active_reports: [],
        ui_state: {}
      }
    };

    // Save session to database
    await saveSession(session);
    
    res.json({
      success: true,
      session_id: sessionId,
      user_id: session.user_id,
      created_at: session.created_at
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to create session'
    });
  }
});

// Get session
router.get('/:session_id', async (req: Request, res: Response) => {
  try {
    const { session_id } = req.params;
    
    const session = await getSession(session_id);
    
    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Session not found'
      });
    }

    res.json({
      success: true,
      session
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve session'
    });
  }
});

// Update session state
router.put('/:session_id/state', async (req: Request, res: Response) => {
  try {
    const { session_id } = req.params;
    const { state_key, state_value } = req.body;
    
    const updated = await updateSessionState(session_id, state_key, state_value);
    
    if (!updated) {
      return res.status(404).json({
        success: false,
        error: 'Session not found'
      });
    }

    res.json({
      success: true,
      message: 'Session state updated',
      session_id,
      updated_key: state_key
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to update session state'
    });
  }
});

// Delete session
router.delete('/:session_id', async (req: Request, res: Response) => {
  try {
    const { session_id } = req.params;
    
    const deleted = await deleteSession(session_id);
    
    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: 'Session not found'
      });
    }

    res.json({
      success: true,
      message: 'Session deleted',
      session_id
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to delete session'
    });
  }
});

// Mock session storage (replace with database)
const sessions = new Map();

function generateSessionId(): string {
  return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

async function saveSession(session: any) {
  sessions.set(session.session_id, session);
  return session;
}

async function getSession(sessionId: string) {
  return sessions.get(sessionId) || null;
}

async function updateSessionState(sessionId: string, stateKey: string, stateValue: any) {
  const session = sessions.get(sessionId);
  if (!session) return false;
  
  session.state[stateKey] = stateValue;
  session.updated_at = new Date().toISOString();
  sessions.set(sessionId, session);
  return true;
}

async function deleteSession(sessionId: string) {
  return sessions.delete(sessionId);
}

export default router;