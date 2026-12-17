import { z } from 'zod';

const tags = z.array(z.templateLiteral(['@', z.string()])).default([]);
/** Qase case number in project TSTORE (5 for TSTORE-5). */
const qaseId = z.number().int().positive();

export const nativeReason = z.enum(['requiredField', 'requiredCheckbox', 'invalidEmail']);
const messagePerReason = z.record(nativeReason, z.string());

export const nativeMessagesSchema = z
  .object({ $comment: z.string(), firefox: messagePerReason, webkit: messagePerReason })
  .strict();

const userSchema = z
  .object({
    socialTitle: z.enum(['Mr.', 'Mrs.']).nullable(),
    firstName: z.string().nullable(),
    lastName: z.string().nullable(),
    email: z.string().nullable(),
    password: z.string().nullable(),
    birthdate: z.string().nullable(),
    partnerOffers: z.boolean(),
    newsletter: z.boolean(),
    acceptTerms: z.boolean(),
  })
  .strict();

const userRow = z.object({ name: z.string(), qaseId, overrides: userSchema.partial(), tags }).strict();

export const registrationDataSchema = z
  .object({
    $comment: z.string(),
    validUser: userSchema.omit({ email: true }),
    accepted: z.array(userRow),
    blockedByBrowser: z.array(
      userRow
        .extend({
          invalidField: z.enum(['firstName', 'lastName', 'email', 'password', 'terms']),
          reason: nativeReason,
          message: z.string(),
        })
        .strict(),
    ),
    rejected: z.array(userRow.extend({ message: z.string() }).strict()),
    duplicateEmail: z.object({ qaseId, message: z.string() }).strict(),
    missingSocialTitle: z.object({ qaseId }).strict(),
    formFromSignIn: z.object({ qaseId }).strict(),
  })
  .strict();
