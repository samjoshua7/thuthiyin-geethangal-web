import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getDatabase, Database } from 'firebase/database';
import { getFirebaseConfig } from './config';

let appInstance: FirebaseApp | null = null;
let dbInstance: Database | null = null;

export function getFirebaseApp(): FirebaseApp | null {
  if (appInstance) return appInstance;

  const config = getFirebaseConfig();
  if (!config) {
    return null;
  }

  const existingApps = getApps();
  if (existingApps.length > 0) {
    appInstance = existingApps[0];
  } else {
    appInstance = initializeApp(config);
  }

  return appInstance;
}

export function getFirebaseDatabase(): Database | null {
  if (dbInstance) return dbInstance;

  const app = getFirebaseApp();
  if (!app) return null;

  dbInstance = getDatabase(app);
  return dbInstance;
}
