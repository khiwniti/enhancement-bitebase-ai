import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: "AIzaSyB6cP2u5R8XpV2e3QJU7K9J8G4F6H5D3A2B",
  authDomain: "bitebase-3d5f9.firebaseapp.com",
  projectId: "bitebase-3d5f9",
  storageBucket: "bitebase-3d5f9.appspot.com",
  messagingSenderId: "104778038046791960946",
  appId: "1:104778038046791960946:web:abc123def456ghi789jkl",
  measurementId: "G-XXXXXXXXXX"
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// Initialize Firebase services
export const auth = getAuth(app);
export const firestore = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// Configure Google provider
googleProvider.addScope('profile');
googleProvider.addScope('email');

// Initialize Analytics only on client side
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;

export default app;