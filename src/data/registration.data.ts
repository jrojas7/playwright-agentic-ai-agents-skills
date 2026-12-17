import { parseData } from '../helpers/parse-data';
import rawData from './registration.data.json';
import { registrationDataSchema } from './schemas';

export const registrationData = parseData(registrationDataSchema, rawData, 'registration.data.json');
