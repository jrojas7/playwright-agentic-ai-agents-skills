import type { Locator, Page } from '@playwright/test';
import { RegistrationPage } from './registration.page';

export class LoginPage {
  readonly createAccountLink: Locator;

  constructor(private readonly page: Page) {
    this.createAccountLink = page.getByRole('link', { name: 'No account? Create one here' });
  }

  async openRegistration(): Promise<RegistrationPage> {
    await this.createAccountLink.click();
    return new RegistrationPage(this.page);
  }
}
