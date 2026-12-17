import type { Page } from '@playwright/test';
import { HeaderComponent } from './header.component';

export class HomePage {
  readonly header: HeaderComponent;

  constructor(private readonly page: Page) {
    this.header = new HeaderComponent(page);
  }

  async goto() {
    await this.page.goto('/');
  }
}
