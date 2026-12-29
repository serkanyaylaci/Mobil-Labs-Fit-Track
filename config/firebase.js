import { initializeApp, getApp, getApps } from 'firebase/app';
import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
  browserLocalPersistence,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Firebase yapılandırma bilgileri
const firebaseConfig = {
  apiKey: 'AIzaSyDVDp3-efpVE_9LV4F5wa1aMqOwsVAu8X8',
  authDomain: 'fittrack-5147a.firebaseapp.com',
  projectId: 'fittrack-5147a',
  storageBucket: 'fittrack-5147a.firebasestorage.app',
  messagingSenderId: '153308639981',
  appId: '1:153308639981:web:b79b804c66d3e7750552e4',
  measurementId: 'G-054YQXYDXW',
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

let auth;

try {
  auth = initializeAuth(app, {
    persistence:
      Platform.OS === 'web'
        ? browserLocalPersistence
        : getReactNativePersistence(AsyncStorage),
  });
} catch (error) {
  if (error.code === 'auth/already-initialized') {
    auth = getAuth(app);
  } else {
    throw error;
  }
}

const db = getFirestore(app);

export { auth, db };
