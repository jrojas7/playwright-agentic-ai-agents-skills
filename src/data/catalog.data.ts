import { parseData } from '../helpers/parse-data';
import rawData from './catalog.data.json';
import { catalogDataSchema } from './schemas';

export const catalogData = parseData(catalogDataSchema, rawData, 'catalog.data.json');
