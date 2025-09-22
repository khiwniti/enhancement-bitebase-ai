import { 
  signInWithPopup, 
  signOut as firebaseSignOut, 
  onAuthStateChanged,
  User,
  UserCredential
} from 'firebase/auth';
import { doc, setDoc, getDoc, Timestamp } from 'firebase/firestore';
import { auth, googleProvider, firestore } from './firebase';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  createdAt: Timestamp;
  lastSignIn: Timestamp;
  metadata?: {
    preferences?: Record<string, any>;
    settings?: Record<string, any>;
  };
}

export class FirebaseAuthService {
  static async signInWithGoogle(): Promise<UserCredential> {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      
      // Store user profile in Firestore
      if (result.user) {
        await this.createOrUpdateUserProfile(result.user);
      }
      
      return result;
    } catch (error) {
      console.error('Google sign-in error:', error);
      throw error;
    }
  }

  static async signOut(): Promise<void> {
    try {
      await firebaseSignOut(auth);
    } catch (error) {
      console.error('Sign-out error:', error);
      throw error;
    }
  }

  static async getCurrentUser(): Promise<User | null> {
    return auth.currentUser;
  }

  static onAuthStateChange(callback: (user: User | null) => void): () => void {
    return onAuthStateChanged(auth, callback);
  }

  static async createOrUpdateUserProfile(user: User): Promise<void> {
    try {
      const userRef = doc(firestore, 'users', user.uid);
      const userSnap = await getDoc(userRef);
      
      const now = Timestamp.now();
      
      if (!userSnap.exists()) {
        // Create new user profile
        const newUserProfile: UserProfile = {
          uid: user.uid,
          email: user.email || '',
          displayName: user.displayName || '',
          photoURL: user.photoURL || undefined,
          createdAt: now,
          lastSignIn: now,
          metadata: {
            preferences: {
              theme: 'light',
              notifications: true,
              language: 'en'
            },
            settings: {
              emailNotifications: true,
              marketingEmails: false
            }
          }
        };
        
        await setDoc(userRef, newUserProfile);
      } else {
        // Update existing user profile
        await setDoc(userRef, {
          lastSignIn: now,
          email: user.email || '',
          displayName: user.displayName || '',
          photoURL: user.photoURL || undefined
        }, { merge: true });
      }
    } catch (error) {
      console.error('Error creating/updating user profile:', error);
      throw error;
    }
  }

  static async getUserProfile(uid: string): Promise<UserProfile | null> {
    try {
      const userRef = doc(firestore, 'users', uid);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        return userSnap.data() as UserProfile;
      }
      
      return null;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw error;
    }
  }

  static async updateUserPreferences(uid: string, preferences: Record<string, any>): Promise<void> {
    try {
      const userRef = doc(firestore, 'users', uid);
      
      await setDoc(userRef, {
        metadata: {
          preferences: preferences
        }
      }, { merge: true });
    } catch (error) {
      console.error('Error updating user preferences:', error);
      throw error;
    }
  }
}

export default FirebaseAuthService;