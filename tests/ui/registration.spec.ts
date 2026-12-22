import { registrationData } from '../../src/data/registration.data';
import { nativeMessage } from '../../src/data/native-messages.data';
import { buildUser, displayName } from '../../src/factories/user.factory';
import { expect, test } from '../../src/fixtures/test-fixtures';
import { qaseCase } from '../../src/helpers/qase';

const { accepted, blockedByBrowser, rejected, duplicateEmail, missingSocialTitle, formFromSignIn } = registrationData;

test.describe('Registration', { tag: '@scrum-1' }, () => {
  test.describe('Account creation', () => {
    for (const row of accepted) {
      test(`creates an account with ${row.name}`, { tag: [...row.tags], annotation: qaseCase(row.qaseId) }, async ({
        registrationPage,
        header,
      }) => {
        const user = buildUser(row.overrides);

        await registrationPage.register(user);

        await registrationPage.expectLeft();
        await header.expectLoggedIn(displayName(user));
        await expect(header.signInLink).toBeHidden();
      });
    }

    test(
      'opens the registration form from Sign in -> "No account? Create one here"',
      { tag: '@ac1', annotation: qaseCase(formFromSignIn.qaseId) },
      async ({ homePage }) => {
        const loginPage = await homePage.header.signIn();
        const registrationPage = await loginPage.openRegistration();

        await registrationPage.expectOpened();
        await expect(registrationPage.form.firstName).toBeVisible();
      },
    );
  });

  test.describe('Required fields and email format (blocked by the browser)', () => {
    for (const row of blockedByBrowser) {
      test(`blocks the submit when ${row.name}`, { tag: [...row.tags], annotation: qaseCase(row.qaseId) }, async ({
        registrationPage,
        header,
        browserName,
      }) => {
        await registrationPage.register(buildUser(row.overrides));

        await registrationPage.form.expectNativeMessage(row.invalidField, nativeMessage(row, browserName));
        await registrationPage.expectOpened();
        await header.expectLoggedOut();
      });
    }

    test(
      'requires a Social title',
      { tag: ['@ac2', '@negative'], annotation: qaseCase(missingSocialTitle.qaseId) },
      async ({ registrationPage, header }) => {
        // Logged defect (README "Known notes"). The assertions stay as the story says; when the store is fixed this
        // test passes, Playwright reports "expected to fail" and the marker must be removed.
        test.fail(true, 'SCRUM-8: the store creates the account without a Social title');

        await registrationPage.register(buildUser({ socialTitle: null }));

        await registrationPage.expectOpened();
        await header.expectLoggedOut();
      },
    );
  });

  test.describe('Rejected by the store', () => {
    for (const row of rejected) {
      test(`rejects ${row.name}`, { tag: [...row.tags], annotation: qaseCase(row.qaseId) }, async ({
        registrationPage,
        header,
      }) => {
        await registrationPage.register(buildUser(row.overrides));

        await registrationPage.form.expectError(row.message);
        await registrationPage.expectOpened();
        await header.expectLoggedOut();
      });
    }

    test(
      'rejects an email that is already registered',
      { tag: ['@ac1', '@negative', '@email'], annotation: qaseCase(duplicateEmail.qaseId) },
      async ({ existingCustomer, registrationPage, header }) => {
        await registrationPage.register(buildUser({ email: existingCustomer.email }));

        await registrationPage.form.expectError(duplicateEmail.message);
        await registrationPage.expectOpened();
        await header.expectLoggedOut();
      },
    );
  });
});
