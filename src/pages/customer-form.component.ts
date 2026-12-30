import { expect, type Locator } from '@playwright/test';
import type { UserData } from '../types/user-data';

export type CustomerField = 'firstName' | 'lastName' | 'email' | 'password' | 'terms';

/** The customer fields of the registration form and of the guest checkout. */
export class CustomerFormComponent {
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly birthdate: Locator;
  readonly partnerOffers: Locator;
  readonly terms: Locator;
  readonly newsletter: Locator;
  readonly saveButton: Locator;
  readonly errors: Locator;

  constructor(private readonly root: Locator) {
    this.firstName = root.getByRole('textbox', { name: 'First name' });
    this.lastName = root.getByRole('textbox', { name: 'Last name' });
    this.email = root.getByRole('textbox', { name: 'Email' });
    this.password = root.getByLabel('Password input');
    this.birthdate = root.getByRole('textbox', { name: 'Birthdate' });
    this.partnerOffers = root.getByRole('checkbox', { name: 'Receive offers from our partners' });
    this.terms = root.getByRole('checkbox', { name: 'I agree to the terms and conditions and the privacy policy' });
    this.newsletter = root.getByRole('checkbox', { name: 'Sign up for our newsletter' });
    this.saveButton = root.getByRole('button', { name: 'Save' });
    // CSS: the server-side errors under each field have no role.
    this.errors = root.locator('.alert-danger');
  }

  socialTitle(title: 'Mr.' | 'Mrs.'): Locator {
    return this.root.getByRole('radio', { name: title, exact: true });
  }

  field(name: CustomerField): Locator {
    return this[name];
  }

  /** Fills the form; null values are left empty or unselected. */
  async fill(user: UserData) {
    if (user.socialTitle) await this.socialTitle(user.socialTitle).check();
    if (user.firstName !== null) await this.firstName.fill(user.firstName);
    if (user.lastName !== null) await this.lastName.fill(user.lastName);
    if (user.email !== null) await this.email.fill(user.email);
    if (user.password !== null) await this.password.fill(user.password);
    if (user.birthdate !== null) await this.birthdate.fill(user.birthdate);
    await this.partnerOffers.setChecked(user.partnerOffers);
    await this.newsletter.setChecked(user.newsletter);
    await this.terms.setChecked(user.acceptTerms);
  }

  async save() {
    await this.saveButton.click();
  }

  /** The form shows the user's title, names and email. */
  async expectFilled({ socialTitle, firstName, lastName, email }: UserData) {
    if (socialTitle) await expect(this.socialTitle(socialTitle)).toBeChecked();
    await expect(this.firstName).toHaveValue(firstName ?? '');
    await expect(this.lastName).toHaveValue(lastName ?? '');
    await expect(this.email).toHaveValue(email ?? '');
  }

  /** The browser blocked the submit and shows its own message on the field. */
  async expectNativeMessage(field: CustomerField, message: string) {
    await expect(this.field(field)).toHaveJSProperty('validationMessage', message);
  }

  /** The store rejected the submit and shows this error. */
  async expectError(message: string) {
    await expect(this.errors.filter({ hasText: message }).first()).toBeVisible();
  }
}
