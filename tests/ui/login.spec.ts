import { credentialsFor, loginAccount, loginData } from '../../src/data/login.data';
import { nativeMessage } from '../../src/data/native-messages.data';
import { expect, test } from '../../src/fixtures/test-fixtures';
import { qaseCase } from '../../src/helpers/qase';

const { validLogin, authenticationFailed, rejected, blockedByBrowser } = loginData;

test.describe('Login', { tag: '@scrum-6' }, () => {
  test(
    'logs in with valid credentials and lands on the store, signed in',
    { tag: [...validLogin.tags], annotation: qaseCase(validLogin.qaseId) },
    async ({ homePage, isMobile }) => {
      test.skip(
        isMobile,
        'The mobile header shows only an account icon after login: no "Sign out" and no name text (story describes the desktop header; see README "Known notes")',
      );
      const account = loginAccount();

      const loginPage = await homePage.header.signIn();
      await loginPage.expectOpened();
      await loginPage.login(account);

      await loginPage.expectLeft();
      // "Password masked" (case step 4) is checked in the rejected and blocked cases, where the form stays on screen.
      await homePage.header.expectLoggedIn(account.displayName);
      await expect(homePage.header.signOutLink).toBeVisible();
      await expect(homePage.header.signInLink).toBeHidden();
    },
  );

  test.describe('Rejected by the store', () => {
    for (const row of rejected) {
      test(`rejects ${row.name}`, { tag: [...row.tags], annotation: qaseCase(row.qaseId) }, async ({
        loginPage,
        header,
      }) => {
        await loginPage.login(credentialsFor(row.overrides));

        await loginPage.expectOpened();
        await loginPage.expectPasswordMasked();
        await loginPage.expectError(authenticationFailed);
        await header.expectLoggedOut();
      });
    }
  });

  test.describe('Blocked by the browser (required fields and formats)', () => {
    for (const row of blockedByBrowser) {
      test(`blocks the submit when ${row.name}`, { tag: [...row.tags], annotation: qaseCase(row.qaseId) }, async ({
        loginPage,
        header,
        browserName,
      }) => {
        // Logged defect (README "Known notes"): the assertions stay as the story says. Remove `bug` from the row when fixed.
        test.fail(row.bug !== undefined, row.bug);

        await loginPage.login(credentialsFor(row.overrides));

        // No store error first: if the browser let the form through, the store answers and the field is emptied.
        await loginPage.expectNoError();
        await loginPage.expectNativeMessage(row.invalidField, nativeMessage(row, browserName));
        await loginPage.expectOpened();
        await loginPage.expectPasswordMasked();
        await header.expectLoggedOut();
      });
    }
  });
});
