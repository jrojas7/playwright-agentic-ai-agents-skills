import { parseData } from '../helpers/parse-data';
import type { Address } from '../types/address';
import rawData from './checkout.data.json';
import { checkoutDataSchema } from './schemas';

export const checkoutData = parseData(checkoutDataSchema, rawData, 'checkout.data.json');

/** The valid address with a data row's overrides applied. */
export function addressWith(overrides: Partial<Address>): Address {
  return { ...checkoutData.address, ...overrides };
}
