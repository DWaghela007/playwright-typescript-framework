import path from 'node:path';

/** Saved login session, created once by `auth.setup.ts` and reused by every test. */
export const STORAGE_STATE = path.join(__dirname, '..', 'playwright', '.auth', 'standard-user.json');
