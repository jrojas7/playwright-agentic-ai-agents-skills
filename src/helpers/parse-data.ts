import { z } from 'zod';

/** Validates JSON test data and names the file when it does not match its schema. */
export function parseData<T extends z.ZodType>(schema: T, data: unknown, file: string): z.infer<T> {
  const result = schema.safeParse(data);
  if (!result.success) throw new Error(`Invalid test data in ${file}:\n${z.prettifyError(result.error)}`);
  return result.data;
}
