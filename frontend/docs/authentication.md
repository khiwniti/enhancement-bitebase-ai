# Google Authentication Setup for BiteBase AI

This document explains the Google Authentication implementation using Firebase.

## Overview

The enhanced BiteBase AI system now includes secure Google authentication using Firebase Auth and Firestore for user management.

## Components Added

### 1. Firebase Configuration
- **Client-side**: `app/lib/firebase.ts` - Firebase client configuration
- **Server-side**: `app/lib/firebase-admin.ts` - Firebase Admin SDK configuration
- **Service Account**: `firebase-service-account.json` - Firebase service account credentials (git-ignored)

### 2. Authentication Service
- **`app/lib/firebase-auth.ts`**: Core authentication service with methods for:
  - Google Sign-In with popup
  - User profile creation/update in Firestore
  - User preferences management
  - Authentication state management

### 3. React Context Provider
- **`app/components/auth/AuthProvider.tsx`**: React context for authentication state
  - Provides user object and profile data
  - Handles authentication state changes
  - Manages loading states

### 4. UI Components
- **`app/components/auth/AuthButton.tsx`**: Authentication button component
  - Shows "Sign in with Google" when not authenticated
  - Shows user avatar and dropdown menu when authenticated
  - Includes user profile options and sign-out functionality

### 5. API Routes
- **`app/api/auth/verify/route.ts`**: Server-side token verification endpoint
  - Verifies Firebase ID tokens
  - Returns user information for authenticated requests

## Configuration

### Environment Variables
```bash
# Firebase Configuration
FIREBASE_PROJECT_ID=bitebase-3d5f9
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-fbsvc@bitebase-3d5f9.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

### Service Account Key
The Firebase service account JSON is stored in `firebase-service-account.json` (git-ignored for security).

## Features

### User Management
- Automatic user profile creation on first sign-in
- User preference storage and management
- Last sign-in timestamp tracking
- Email verification status

### Security
- Server-side token verification
- Environment variable configuration fallback
- Secure credential storage with git-ignore
- Firebase Admin SDK for server operations

### User Experience
- Seamless Google sign-in popup
- Persistent authentication state
- Loading states during authentication
- User avatar display
- Dropdown menu with profile options

## Integration

The authentication system is integrated into the main layout (`app/layout.tsx`) and appears in the header of the landing page. Users can:

1. Sign in with their Google account
2. Access their profile information
3. Manage preferences (future enhancement)
4. Sign out securely

## Security Considerations

- Service account credentials are kept secure and not committed to version control
- Environment variables provide configuration fallback
- Firebase security rules should be configured for production use
- ID tokens are verified server-side for API requests

## Future Enhancements

- Role-based access control
- User preferences UI
- Advanced profile management
- Integration with restaurant data access permissions