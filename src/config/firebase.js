import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
  connectAuthEmulator,
} from 'firebase/auth';
import {
  initializeFirestore,
  getFirestore,
  connectFirestoreEmulator,
} from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { firebaseConfig } from './keys';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// initializeAuth/initializeFirestore throw if called twice (fast refresh),
// so fall back to the already-created instance.
let auth;
try {
  auth = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
} catch (e) {
  auth = getAuth(app);
}

let db;
try {
  db = initializeFirestore(app, { experimentalAutoDetectLongPolling: true });
} catch (e) {
  db = getFirestore(app);
}

if (__DEV__ && !global.__FIREBASE_EMULATORS_CONNECTED__) {
  const EMULATOR_HOST = '127.0.0.1';
  try {
    connectAuthEmulator(auth, `http://${EMULATOR_HOST}:9099`, { disableWarnings: true });
    connectFirestoreEmulator(db, EMULATOR_HOST, 8080);
    global.__FIREBASE_EMULATORS_CONNECTED__ = true;
  } catch (e) {
    console.warn('Emulator connection skipped:', e.message);
  }
}

export { auth, db };
export default app;
