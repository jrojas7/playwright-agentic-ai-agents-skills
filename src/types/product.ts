export interface Product {
  id: number;
  /** The variant (for example a color); 0 for a product without variants. */
  variantId: number;
  name: string;
  price: string;
  path: string;
}
