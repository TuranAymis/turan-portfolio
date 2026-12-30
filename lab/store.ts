import { COUPONS, SHIPPING_FEE } from './catalog';
import type { Coupon, Product, Totals } from './catalog';
import { storeRules } from './storeRules';
import type { StoreRules } from './storeRules';

export type AddResult =
  | { accepted: true; items: Product[] }
  | { accepted: false; reason: 'already_in_cart' | 'out_of_stock' };

export type CouponResult =
  | { accepted: true; coupon: Coupon }
  | { accepted: false; reason: 'empty_cart' | 'unknown' | 'expired' | 'below_minimum' };

export interface Store {
  addProduct(items: readonly Product[], product: Product): AddResult;
  applyCoupon(items: readonly Product[], code: string): CouponResult;
  getTotals(items: readonly Product[], coupon: Coupon | null): Totals;
}

const sumPrices = (items: readonly Product[]) => items.reduce((sum, item) => sum + item.price, 0);

/** Builds a store around a set of rules, so tests can run the same store with corrected rules. */
export function createStore(rules: StoreRules): Store {
  return {
    addProduct(items, product) {
      if (items.some((item) => item.id === product.id)) return { accepted: false, reason: 'already_in_cart' };
      if (!rules.canAddProduct(product)) return { accepted: false, reason: 'out_of_stock' };
      return { accepted: true, items: [...items, product] };
    },

    applyCoupon(items, code) {
      if (items.length === 0) return { accepted: false, reason: 'empty_cart' };
      const coupon = COUPONS.find((candidate) => candidate.code === code);
      if (!coupon) return { accepted: false, reason: 'unknown' };
      if (!rules.isCouponUsable(coupon)) return { accepted: false, reason: 'expired' };
      if (!rules.meetsMinimum(sumPrices(items))) return { accepted: false, reason: 'below_minimum' };
      return { accepted: true, coupon };
    },

    getTotals(items, coupon) {
      if (items.length === 0) return { subtotal: 0, shipping: 0, discount: 0, total: 0 };
      const subtotal = sumPrices(items);
      const shipping = SHIPPING_FEE;
      const discount = coupon ? rules.calculateDiscount(subtotal, shipping, coupon.percent) : 0;
      return { subtotal, shipping, discount, total: subtotal + shipping - discount };
    },
  };
}

export const store = createStore(storeRules);
