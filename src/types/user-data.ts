export interface UserData {
  /** null leaves the social title unselected. */
  socialTitle: 'Mr.' | 'Mrs.' | null;
  /** null leaves the field empty. */
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  password: string | null;
  birthdate: string | null;
  partnerOffers: boolean;
  newsletter: boolean;
  acceptTerms: boolean;
}
