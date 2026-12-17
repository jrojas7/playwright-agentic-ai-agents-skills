import { expect, type Locator, type Page } from '@playwright/test';
import type { UserData } from '../types/user-data';
import { CustomerFormComponent } from './customer-form.component';

export class RegistrationPage {
  readonly heading: Locator;
  readonly form: CustomerFormComponent;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Create an account' });
    // CSS: the form has no accessible name; the footer newsletter form is a sibling.
    this.form = new CustomerFormComponent(page.locator('#customer-form'));
  }

  async goto() {
    await this.page.goto('/index.php?controller=registration');
  }

  async register(user: UserData) {
    await this.form.fill(user);
    await this.form.save();
  }

  /** The registration form is shown (the submit did not leave the page). */
  async expectOpened() {
    await expect(this.page).toHaveURL(/controller=registration/);
    await expect(this.heading).toBeVisible();
  }

  /** The submit left the registration page for the store. */
  async expectLeft() {
    await expect(this.page).not.toHaveURL(/controller=registration/);
  }
}
