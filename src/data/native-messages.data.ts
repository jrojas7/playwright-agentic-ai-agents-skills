import type { z } from 'zod';
import { parseData } from '../helpers/parse-data';
import rawData from './native-messages.data.json';
import { nativeMessagesSchema, type nativeReason } from './schemas';

const messages = parseData(nativeMessagesSchema, rawData, 'native-messages.data.json');

/** The validation message that the given browser shows for a data row. */
export function nativeMessage(
  row: { reason: z.infer<typeof nativeReason>; message: string },
  browserName: 'chromium' | 'firefox' | 'webkit',
): string {
  return browserName === 'chromium' ? row.message : messages[browserName][row.reason];
}
