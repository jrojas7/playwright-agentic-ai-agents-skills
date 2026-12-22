import { requireEnv } from '../config/env';
import { parseData } from '../helpers/parse-data';
import type { Credentials } from '../types/credentials';
import rawData from './login.data.json';
import { loginDataSchema } from './schemas';

export const loginData = parseData(loginDataSchema, rawData, 'login.data.json');

/** The existing store account (LOGIN_* in .env locally, GitHub secrets in CI). */
export function loginAccount(): Credentials & { displayName: string } {
  return {
    email: requireEnv('LOGIN_EMAIL'),
    password: requireEnv('LOGIN_PASSWORD'),
    displayName: requireEnv('LOGIN_DISPLAY_NAME'),
  };
}

/** The account's credentials with a data row's overrides applied. */
export function credentialsFor(overrides: Partial<Credentials>): Credentials {
  const { email, password } = loginAccount();
  return { email, password, ...overrides };
}
