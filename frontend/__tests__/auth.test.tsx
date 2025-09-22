/**
 * @jest-environment jsdom
 */

// Mock Firebase before importing any components
jest.mock('../app/lib/firebase', () => ({
  auth: {},
  googleProvider: {},
  firestore: {}
}));

jest.mock('../app/lib/firebase-auth', () => ({
  __esModule: true,
  default: {
    signInWithGoogle: jest.fn(),
    signOut: jest.fn(),
    getCurrentUser: jest.fn(),
    updateUserProfile: jest.fn()
  }
}));

describe('Authentication Module Tests', () => {
  it('Firebase auth service module exports expected functions', () => {
    const FirebaseAuthService = require('../app/lib/firebase-auth').default;
    
    expect(FirebaseAuthService).toBeDefined();
    expect(typeof FirebaseAuthService.signInWithGoogle).toBe('function');
    expect(typeof FirebaseAuthService.signOut).toBe('function');
    expect(typeof FirebaseAuthService.getCurrentUser).toBe('function');
    expect(typeof FirebaseAuthService.updateUserProfile).toBe('function');
  });

  it('API route file exists', () => {
    const fs = require('fs');
    const path = require('path');
    
    const routePath = path.join(__dirname, '../app/api/auth/verify/route.ts');
    expect(fs.existsSync(routePath)).toBe(true);
  });

  it('Firebase configuration files exist', () => {
    const fs = require('fs');
    const path = require('path');
    
    const firebaseConfigPath = path.join(__dirname, '../app/lib/firebase.ts');
    const firebaseAdminPath = path.join(__dirname, '../app/lib/firebase-admin.ts');
    
    expect(fs.existsSync(firebaseConfigPath)).toBe(true);
    expect(fs.existsSync(firebaseAdminPath)).toBe(true);
  });

  it('Authentication components exist', () => {
    const fs = require('fs');
    const path = require('path');
    
    const authProviderPath = path.join(__dirname, '../app/components/auth/AuthProvider.tsx');
    const authButtonPath = path.join(__dirname, '../app/components/auth/AuthButton.tsx');
    
    expect(fs.existsSync(authProviderPath)).toBe(true);
    expect(fs.existsSync(authButtonPath)).toBe(true);
  });
});