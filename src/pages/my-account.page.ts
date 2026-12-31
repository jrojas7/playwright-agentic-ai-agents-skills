import type { Page } from '@playwright/test';
import { LoginPage } from './login.page';

export class MyAccountPage {
  constructor(private readonly page: Page) {}

  /** Without a session the store sends the visitor to the login page. */
  async gotoWithoutSession(): Promise<LoginPage> {
    await this.page.goto('/index.php?controller=my-account');
    return new LoginPage(this.page);
  }
}
