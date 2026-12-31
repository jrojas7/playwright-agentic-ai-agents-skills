import { expect, type Locator, type Page } from '@playwright/test';
import type { Address } from '../types/address';
import type { UserData } from '../types/user-data';
import { CustomerFormComponent } from './customer-form.component';

export type AddressField = 'firstName' | 'lastName' | 'address' | 'city' | 'state' | 'zip';

/** The one-page checkout for guests: Personal Information, Addresses, Shipping Method and Payment. */
export class CheckoutPage {
  readonly guestForm: CustomerFormComponent;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly address: Locator;
  readonly city: Locator;
  readonly state: Locator;
  readonly zip: Locator;
  readonly selectedCountry: Locator;
  readonly addressErrors: Locator;
  readonly carrier: Locator;
  readonly summary: Locator;
  readonly termsOfService: Locator;
  readonly placeOrderButton: Locator;
  private readonly personalInformationStep: Locator;
  private readonly addressesStep: Locator;
  private readonly shippingStep: Locator;
  private readonly paymentStep: Locator;

  constructor(private readonly page: Page) {
    // CSS: the steps are sections with an id and no accessible name; each one has its own "Continue".
    this.personalInformationStep = page.locator('#checkout-personal-information-step');
    this.addressesStep = page.locator('#checkout-addresses-step');
    this.shippingStep = page.locator('#checkout-delivery-step');
    this.paymentStep = page.locator('#checkout-payment-step');

    this.guestForm = new CustomerFormComponent(this.personalInformationStep);

    // CSS: these two fields have a visible label that is not connected to the input.
    this.firstName = this.addressesStep.locator('input[name="firstname"]');
    this.lastName = this.addressesStep.locator('input[name="lastname"]');
    this.address = this.addressesStep.getByRole('textbox', { name: 'Address', exact: true });
    this.city = this.addressesStep.getByRole('textbox', { name: 'City' });
    this.state = this.addressesStep.getByRole('combobox', { name: 'State' });
    this.zip = this.addressesStep.getByRole('textbox', { name: 'Zip/Postal Code' });
    // CSS: option values are internal ids, so the selected option is read by its text.
    this.selectedCountry = this.addressesStep.getByRole('combobox', { name: 'Country' }).locator('option:checked');
    // CSS: the store's errors have no role.
    this.addressErrors = this.addressesStep.locator('.alert-danger');

    this.carrier = this.shippingStep.getByRole('radio', { name: 'My carrier' });

    // CSS: the order summary has no role or accessible name.
    this.summary = page.locator('#js-checkout-summary');
    this.termsOfService = this.paymentStep.getByRole('checkbox', { name: 'I agree to the terms of service' });
    this.placeOrderButton = this.paymentStep.getByRole('button', { name: 'Place order' });
  }

  async goto() {
    await this.page.goto('/index.php?controller=order');
  }

  async submitPersonalInformation(guest: UserData) {
    await this.guestForm.fill(guest);
    await this.continueFrom(this.personalInformationStep);
  }

  async editPersonalInformation() {
    // "Edit" is a plain <span>, not a button.
    await this.personalInformationStep.getByText('Edit').click();
  }

  /** Fills the address and continues; see Address for what null and missing values do. */
  async submitAddress(data: Address) {
    if (data.firstName !== undefined) await this.firstName.fill(data.firstName ?? '');
    if (data.lastName !== undefined) await this.lastName.fill(data.lastName ?? '');
    if (data.address !== null) await this.address.fill(data.address);
    if (data.city !== null) await this.city.fill(data.city);
    if (data.state !== null) await this.state.selectOption(data.state);
    // Typed key by key: the browser checks the minimum length only on values the user typed.
    if (data.zip !== null) await this.zip.pressSequentially(data.zip);
    await this.continueFrom(this.addressesStep);
  }

  async submitShippingMethod() {
    await this.continueFrom(this.shippingStep);
  }

  paymentOption(name: string): Locator {
    return this.paymentStep.getByRole('radio', { name });
  }

  /** Creates a real, unpaid order in the store. */
  async placeOrder() {
    await this.placeOrderButton.click();
  }

  async expectPersonalInformationOpened() {
    await expect(this.guestForm.firstName).toBeVisible();
    await expect(this.address).toBeHidden();
  }

  async expectAddressesOpened() {
    await expect(this.address).toBeVisible();
    await expect(this.carrier).toBeHidden();
  }

  async expectShippingOpened() {
    await expect(this.carrier).toBeVisible();
    await expect(this.carrier).toBeChecked();
  }

  async expectShippingOption(texts: string[]) {
    for (const text of texts) await expect(this.shippingStep).toContainText(text);
  }

  async expectSummary(texts: string[]) {
    for (const text of texts) await expect(this.summary).toContainText(text);
  }

  /** The browser blocked the submit and shows its own message on the field. */
  async expectAddressNativeMessage(field: AddressField, message: string) {
    await expect(this[field]).toHaveJSProperty('validationMessage', message);
  }

  /** No error is visible on any step (the page also holds hidden error templates). */
  async expectNoErrorShown() {
    await expect(this.page.locator('.alert-danger').filter({ visible: true })).toHaveCount(0);
  }

  /** The store rejected the address and shows this error. */
  async expectAddressError(message: string) {
    await expect(this.addressErrors.filter({ hasText: message }).first()).toBeVisible();
  }

  private async continueFrom(step: Locator) {
    await step.getByRole('button', { name: 'Continue', exact: true }).click();
  }
}
