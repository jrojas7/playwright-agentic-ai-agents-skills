import { randomUUID } from 'node:crypto';
import { checkoutData } from '../data/checkout.data';
import { registrationData } from '../data/registration.data';
import type { UserData } from '../types/user-data';

export function uniqueEmail(domain = 'example.com'): string {
  return `qa.scrum1+${randomUUID().slice(0, 13)}@${domain}`;
}

/** A valid user with a unique email; pass only the values the test cares about. */
export function buildUser(overrides: Partial<UserData> = {}): UserData {
  return { ...registrationData.validUser, email: uniqueEmail(), ...overrides };
}

/** A valid checkout guest with a unique email. */
export function buildGuest(overrides: Partial<UserData> = {}): UserData {
  return { ...checkoutData.guest, email: uniqueEmail(), ...overrides };
}

/** The name the store shows in the header for a user. */
export function displayName(user: Pick<UserData, 'firstName' | 'lastName'>): string {
  return `${user.firstName} ${user.lastName}`;
}
