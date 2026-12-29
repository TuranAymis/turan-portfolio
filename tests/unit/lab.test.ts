import { describe, expect, it } from 'vitest';
import { HEADPHONES, KEYBOARD, MOUSE } from '../../lab/catalog';
import type { Product, RuleId } from '../../lab/catalog';
import { getExpectedOutcome, judgeCart } from '../../lab/judge';
import { createStore, store } from '../../lab/store';
import { storeRules } from '../../lab/storeRules';
import type { StoreRules } from '../../lab/storeRules';
import { runStoreTests } from '../../lab/testRunner';

// The corrected rules live only here. The demo store keeps its four intentional bugs.
const fixedRules: StoreRules = {
  canAddProduct: (product) => product.stock > 0,
  isCouponUsable: (coupon) => coupon.status === 'active',
  meetsMinimum: (subtotal) => subtotal >= 500,
  calculateDiscount: (subtotal, _shipping, percent) => (subtotal * percent) / 100,
};
const fixedStore = createStore(fixedRules);

type CouponState = 'none' | 'accepted' | 'rejected';
interface Row {
  name: string;
  products: Product[];
  couponCode: string | null;
  expected: { productIds: string[]; coupon: CouponState; total: number };
  shown: { productIds: string[]; coupon: CouponState; total: number };
  brokenRules: RuleId[];
}

const row = (
  products: Product[],
  couponCode: string | null,
  expected: [coupon: CouponState, total: number],
  shown: [coupon: CouponState, total: number],
  brokenRules: RuleId[],
  expectedProducts = products,
): Row => ({
  name: `${products.map((p) => p.id).join(' + ')} / ${couponCode ?? 'no coupon'}`,
  products,
  couponCode,
  expected: { productIds: expectedProducts.map((p) => p.id), coupon: expected[0], total: expected[1] },
  shown: { productIds: products.map((p) => p.id), coupon: shown[0], total: shown[1] },
  brokenRules,
});

// The nine rows of the cart table in docs/specs/001-qa-lab.md, section 3.
const SPEC_TABLE: Row[] = [
  row([HEADPHONES], null, ['none', 450], ['none', 450], []),
  row([KEYBOARD], null, ['none', 650], ['none', 650], []),
  row([HEADPHONES, KEYBOARD], null, ['none', 1050], ['none', 1050], []),
  row([KEYBOARD], 'YENIYIL10', ['accepted', 590], ['accepted', 585], ['discount']),
  row([HEADPHONES, KEYBOARD], 'YENIYIL10', ['accepted', 950], ['accepted', 945], ['discount']),
  row([HEADPHONES], 'YENIYIL10', ['rejected', 450], ['accepted', 405], ['minimum', 'discount']),
  row([KEYBOARD], 'ESKI20', ['rejected', 650], ['accepted', 520], ['expiry', 'discount']),
  row([HEADPHONES], 'ESKI20', ['rejected', 450], ['accepted', 360], ['expiry', 'minimum', 'discount']),
  row([MOUSE], null, ['none', 0], ['none', 300], ['stock'], []),
];

const summary = (outcome: ReturnType<typeof getExpectedOutcome>) => ({
  productIds: outcome.productIds,
  coupon: outcome.coupon,
  total: outcome.totals.total,
});

describe('demo store against the spec table', () => {
  it('covers all nine rows', () => {
    expect(SPEC_TABLE).toHaveLength(9);
  });

  it.each(SPEC_TABLE)('$name', ({ products, couponCode, expected, shown, brokenRules }) => {
    const judgement = judgeCart(store, { products, couponCode });
    expect(summary(judgement.expected)).toEqual(expected);
    expect(summary(judgement.shown)).toEqual(shown);
    expect(judgement.brokenRules).toEqual(brokenRules);
  });

  it.each(SPEC_TABLE)('corrected store breaks no rule: $name', ({ products, couponCode, expected }) => {
    const judgement = judgeCart(fixedStore, { products, couponCode });
    expect(summary(judgement.shown)).toEqual(expected);
    expect(judgement.shown).toEqual(judgement.expected);
    expect(judgement.brokenRules).toEqual([]);
  });
});

describe('500 TL minimum', () => {
  const priced = (price: number): Product => ({ id: `sample-${price}`, price, stock: 1 });
  const request = (price: number) => ({ products: [priced(price)], couponCode: 'YENIYIL10' });

  it('expects the coupon to be rejected at 499 and accepted at 500', () => {
    expect(getExpectedOutcome(request(499)).coupon).toBe('rejected');
    expect(getExpectedOutcome(request(500)).coupon).toBe('accepted');
    expect(getExpectedOutcome(request(500)).totals.total).toBe(500);
  });

  it('is ignored by the demo store, which accepts both', () => {
    const below = judgeCart(store, request(499));
    expect(below.shown.coupon).toBe('accepted');
    expect(below.brokenRules).toEqual(['minimum', 'discount']);

    const exact = judgeCart(store, request(500));
    expect(exact.shown.coupon).toBe('accepted');
    expect(exact.brokenRules).toEqual(['discount']);
  });
});

describe('cart details', () => {
  it('shows zero totals and takes no coupon for an empty cart', () => {
    expect(store.getTotals([], null)).toEqual({ subtotal: 0, shipping: 0, discount: 0, total: 0 });
    expect(store.applyCoupon([], 'YENIYIL10')).toEqual({ accepted: false, reason: 'empty_cart' });
    expect(judgeCart(store, { products: [], couponCode: null }).brokenRules).toEqual([]);
  });

  it('takes each product once', () => {
    expect(store.addProduct([KEYBOARD], KEYBOARD)).toEqual({ accepted: false, reason: 'already_in_cart' });
    const judgement = judgeCart(store, { products: [KEYBOARD, KEYBOARD], couponCode: null });
    expect(judgement.shown).toEqual(judgement.expected);
    expect(judgement.brokenRules).toEqual([]);
  });

  it('rejects an unknown coupon without breaking a rule', () => {
    expect(store.applyCoupon([KEYBOARD], 'NOPE')).toEqual({ accepted: false, reason: 'unknown' });
    const judgement = judgeCart(store, { products: [KEYBOARD], couponCode: 'NOPE' });
    expect(judgement.shown).toEqual(judgement.expected);
    expect(judgement.brokenRules).toEqual([]);
  });

  it('judges the minimum against the subtotal the visitor sees', () => {
    const judgement = judgeCart(store, { products: [HEADPHONES, MOUSE], couponCode: 'YENIYIL10' });
    expect(judgement.shown.totals.subtotal).toBe(650);
    expect(judgement.brokenRules).toEqual(['stock', 'discount']);
    expect(summary(judgement.expected)).toEqual({ productIds: ['headphones'], coupon: 'rejected', total: 450 });
  });
});

describe('test runner', () => {
  const statuses = (rules: StoreRules) =>
    Object.fromEntries(runStoreTests(createStore(rules)).results.map(({ id, status }) => [id, status]));

  it('reports 3 PASS then 3 FAIL for the demo store and leaves the discount rule out of scope', () => {
    expect(runStoreTests(store)).toEqual({
      results: [
        { id: 'in_stock_product_added', status: 'pass' },
        { id: 'total_without_coupon', status: 'pass' },
        { id: 'valid_coupon_accepted', status: 'pass' },
        { id: 'out_of_stock_rejected', status: 'fail' },
        { id: 'expired_coupon_rejected', status: 'fail' },
        { id: 'coupon_below_minimum_rejected', status: 'fail' },
      ],
      passed: 3,
      failed: 3,
      outOfScope: ['discount'],
    });
  });

  it('reports 6 PASS for the corrected store', () => {
    const run = runStoreTests(fixedStore);
    expect(run.results.map((result) => result.status)).toEqual(Array(6).fill('pass'));
    expect(run).toMatchObject({ passed: 6, failed: 0, outOfScope: ['discount'] });
  });

  it.each([
    ['canAddProduct', 'out_of_stock_rejected'],
    ['isCouponUsable', 'expired_coupon_rejected'],
    ['meetsMinimum', 'coupon_below_minimum_rejected'],
  ] as const)('turns only the matching check green when %s is corrected', (rule, checkId) => {
    const before = statuses(storeRules);
    expect(statuses({ ...storeRules, [rule]: fixedRules[rule] })).toEqual({ ...before, [checkId]: 'pass' });
  });

  it('fails the first three checks when the store breaks what they cover', () => {
    const rejectsEverything = statuses({ ...fixedRules, canAddProduct: () => false, isCouponUsable: () => false });
    expect(rejectsEverything).toMatchObject({ in_stock_product_added: 'fail', valid_coupon_accepted: 'fail' });

    const wrongTotals = runStoreTests({
      ...fixedStore,
      getTotals: (items, coupon) => ({ ...fixedStore.getTotals(items, coupon), total: 0 }),
    });
    expect(wrongTotals.results.filter((result) => result.status === 'fail')).toEqual([
      { id: 'total_without_coupon', status: 'fail' },
    ]);
  });

  it('does not notice a corrected discount', () => {
    const corrected = { ...storeRules, calculateDiscount: fixedRules.calculateDiscount };
    expect(statuses(corrected)).toEqual(statuses(storeRules));
  });
});
