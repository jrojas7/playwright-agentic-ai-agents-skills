import { z } from 'zod';

const tags = z.array(z.templateLiteral(['@', z.string()])).default([]);
/** Qase case number in project TSTORE (5 for TSTORE-5). */
const qaseId = z.number().int().positive();

export const nativeReason = z.enum(['requiredField', 'requiredCheckbox', 'invalidEmail', 'patternMismatch', 'requiredSelection', 'tooShort']);
const messagePerReason = z.record(nativeReason, z.string());

/** Login form values; a missing key uses the account from .env, null leaves the field empty. */
const credentialOverrides = z
  .object({ email: z.string().nullable(), password: z.string().nullable() })
  .partial()
  .strict();

const loginRow = z.object({ name: z.string(), qaseId, overrides: credentialOverrides, tags }).strict();

export const loginDataSchema = z
  .object({
    $comment: z.string(),
    validLogin: z.object({ qaseId, tags }).strict(),
    authenticationFailed: z.string(),
    emptyCredentials: loginRow
      .extend({ invalidField: z.enum(['email', 'password']), reason: nativeReason, message: z.string() })
      .strict(),
    accountWithoutSession: z.object({ qaseId, tags }).strict(),
    signOut: z.object({ qaseId, tags }).strict(),
    rejected: z.array(loginRow),
    blockedByBrowser: z.array(
      loginRow
        .extend({
          invalidField: z.enum(['email', 'password']),
          reason: nativeReason,
          message: z.string(),
          /** Logged defect ("<BUG-KEY>: what the site does"): the test is an expected failure until it is fixed. */
          bug: z.string().optional(),
        })
        .strict(),
    ),
  })
  .strict();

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

const testCase = z.object({ qaseId, tags }).strict();

const sortRow = z.object({ option: z.string(), qaseId, tags }).strict();

export const catalogDataSchema = z
  .object({
    $comment: z.string(),
    art: z.object({ path: z.string(), productCount: z.object({ desktop: z.string(), mobile: z.string() }).strict(), defaultSort: z.string() }).strict(),
    sortedByName: z.array(sortRow.extend({ names: z.array(z.string()) }).strict()),
    sortedByPrice: z.array(
      sortRow
        .extend({ prices: z.array(z.string()), fixedPosition: z.object({ index: z.number().int(), name: z.string() }).strict() })
        .strict(),
    ),
  })
  .strict();

const productSchema = z
  .object({
    id: z.number().int().positive(),
    variantId: z.number().int().nonnegative(),
    name: z.string(),
    price: z.string(),
    path: z.string(),
  })
  .strict();

export const cartDataSchema = z
  .object({
    $comment: z.string(),
    mug: productSchema,
    cushion: productSchema,
    cushionColor: z.string(),
    addedTitle: z.string(),
    oneItem: z.string(),
    twoItems: z.string(),
    totals: z.object({ items: z.string(), shipping: z.string(), taxIncluded: z.string() }).strict(),
    cases: z
      .object({
        addFirst: testCase,
        addSecond: testCase,
        deleteOne: testCase,
        deleteLast: testCase,
        contents: testCase,
        continueShopping: testCase,
      })
      .strict(),
  })
  .strict();

const addressSchema = z
  .object({
    firstName: z.string().nullable().optional(),
    lastName: z.string().nullable().optional(),
    address: z.string().nullable(),
    city: z.string().nullable(),
    state: z.string().nullable(),
    zip: z.string().nullable(),
  })
  .strict();

const addressRow = z
  .object({ name: z.string(), qaseId, overrides: addressSchema.partial(), message: z.string(), tags })
  .strict();

export const checkoutDataSchema = z
  .object({
    $comment: z.string(),
    guest: userSchema.omit({ email: true }),
    address: addressSchema,
    country: z.string(),
    shippingOption: z.array(z.string()),
    orderSummary: z.array(z.string()),
    paymentOptions: z.array(z.string()),
    payment: z.string(),
    confirmation: z.array(z.string()),
    personalInformationBlocked: z.array(
      userRow
        .extend({
          invalidField: z.enum(['firstName', 'lastName', 'email', 'terms']),
          reason: nativeReason,
          message: z.string(),
        })
        .strict(),
    ),
    addressBlocked: z.array(
      addressRow
        .extend({
          invalidField: z.enum(['firstName', 'lastName', 'address', 'city', 'state', 'zip']),
          reason: nativeReason,
        })
        .strict(),
    ),
    addressRejected: z.array(addressRow),
    cases: z
      .object({
        validAddress: testCase,
        paymentSummary: testCase,
        placeOrderEnabled: testCase,
        termsOnly: testCase,
        purchase: testCase,
        leaveCheckout: testCase,
        editPersonalInformation: testCase,
      })
      .strict(),
  })
  .strict();
