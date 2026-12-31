export interface Address {
  /** Missing keeps the name prefilled from the personal information; null clears it. */
  firstName?: string | null;
  lastName?: string | null;
  /** null leaves the field empty or unselected. */
  address: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
}
