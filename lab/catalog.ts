// Data and identifiers shared by the QA Lab demo store, the rule judge and the test runner.
// Everything here is an identifier or a number; display texts belong to the UI.

export const RULE_IDS = ['stock', 'expiry', 'minimum', 'discount'] as const;
export type RuleId = (typeof RULE_IDS)[number];

export interface Product {
  id: string;
  price: number;
  stock: number;
}

export interface Coupon {
  code: string;
  percent: number;
  status: 'active' | 'expired' | 'disabled';
}

export interface Totals {
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
}

/** Prices are in TL in both languages. */
export const SHIPPING_FEE = 50;

export const HEADPHONES: Product = { id: 'headphones', price: 400, stock: 8 };
export const KEYBOARD: Product = { id: 'keyboard', price: 600, stock: 5 };
export const MOUSE: Product = { id: 'mouse', price: 250, stock: 0 };

export const PRODUCTS: readonly Product[] = [HEADPHONES, KEYBOARD, MOUSE];

export const VALID_COUPON: Coupon = { code: 'YENIYIL10', percent: 10, status: 'active' };
export const EXPIRED_COUPON: Coupon = { code: 'ESKI20', percent: 20, status: 'expired' };

export const COUPONS: readonly Coupon[] = [VALID_COUPON, EXPIRED_COUPON];
