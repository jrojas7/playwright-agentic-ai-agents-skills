import { parseData } from '../helpers/parse-data';
import rawData from './cart.data.json';
import { cartDataSchema } from './schemas';

export const cartData = parseData(cartDataSchema, rawData, 'cart.data.json');
