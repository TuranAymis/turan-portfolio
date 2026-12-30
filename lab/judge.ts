// Works out what the written rules require, without using the store's own rule functions,
// and compares it with what a store shows for the same cart.
import { COUPONS, SHIPPING_FEE } from './catalog';
import type { Coupon, Product, RuleId, Totals } from './catalog';
import type { Store } from './store';

export const MINIMUM_SUBTOTAL = 500;

/** What the visitor tried to do: products in the order they were added, and a coupon code if any. */
export interface CartRequest {
  products: readonly Product[];
  couponCode: string | null;
}

export interface CartOutcome {
  productIds: string[];
  rejectedProductIds: string[];
  coupon: 'none' | 'accepted' | 'rejected';
  totals: Totals;
}

export interface Judgement {
  expected: CartOutcome;
  shown: CartOutcome;
  brokenRules: RuleId[];
}

const sumPrices = (items: readonly Product[]) => items.reduce((sum, item) => sum + item.price, 0);

const correctDiscount = (subtotal: number, coupon: Coupon) => (subtotal * coupon.percent) / 100;

function couponState(code: string | null, applied: Coupon | null): CartOutcome['coupon'] {
  if (code === null) return 'none';
  return applied ? 'accepted' : 'rejected';
}

export function getExpectedOutcome({ products, couponCode }: CartRequest): CartOutcome {
  const items: Product[] = [];
  const rejectedProductIds: string[] = [];
  for (const product of products) {
    const allowed = product.stock > 0 && !items.some((item) => item.id === product.id);
    if (allowed) items.push(product);
    else rejectedProductIds.push(product.id);
  }

  const subtotal = sumPrices(items);
  const shipping = items.length > 0 ? SHIPPING_FEE : 0;
  const applied =
    COUPONS.find(
      (coupon) => coupon.code === couponCode && coupon.status === 'active' && subtotal >= MINIMUM_SUBTOTAL,
    ) ?? null;
  const discount = applied ? correctDiscount(subtotal, applied) : 0;

  return {
    productIds: items.map((item) => item.id),
    rejectedProductIds,
    coupon: couponState(couponCode, applied),
    totals: { subtotal, shipping, discount, total: subtotal + shipping - discount },
  };
}

/** Runs the request through the store and lists every rule broken by the cart the store ends up with. */
export function judgeCart(store: Store, request: CartRequest): Judgement {
  let items: Product[] = [];
  const rejectedProductIds: string[] = [];
  for (const product of request.products) {
    const result = store.addProduct(items, product);
    if (result.accepted) items = result.items;
    else rejectedProductIds.push(product.id);
  }

  const couponResult = request.couponCode === null ? null : store.applyCoupon(items, request.couponCode);
  const applied = couponResult?.accepted ? couponResult.coupon : null;
  const totals = store.getTotals(items, applied);

  // Each rule is judged on its own, against the subtotal the visitor sees.
  const brokenRules: RuleId[] = [];
  if (items.some((item) => item.stock <= 0)) brokenRules.push('stock');
  if (applied && applied.status !== 'active') brokenRules.push('expiry');
  if (applied && totals.subtotal < MINIMUM_SUBTOTAL) brokenRules.push('minimum');
  if (applied && totals.discount !== correctDiscount(totals.subtotal, applied)) brokenRules.push('discount');

  return {
    expected: getExpectedOutcome(request),
    shown: {
      productIds: items.map((item) => item.id),
      rejectedProductIds,
      coupon: couponState(request.couponCode, applied),
      totals,
    },
    brokenRules,
  };
}
