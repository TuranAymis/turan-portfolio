// The checks behind the site's `run-tests` command. They call the given store for real.
// Three of them fail against the demo store on purpose, and the discount rule is left
// uncovered on purpose (docs/specs/001-qa-lab.md): do not add a seventh check.
import { EXPIRED_COUPON, HEADPHONES, KEYBOARD, MOUSE, VALID_COUPON } from './catalog';
import type { Product, RuleId } from './catalog';
import type { Store } from './store';

export type CheckId =
  | 'in_stock_product_added'
  | 'total_without_coupon'
  | 'valid_coupon_accepted'
  | 'out_of_stock_rejected'
  | 'expired_coupon_rejected'
  | 'coupon_below_minimum_rejected';

export interface CheckResult {
  id: CheckId;
  status: 'pass' | 'fail';
}

export interface TestRun {
  results: CheckResult[];
  passed: number;
  failed: number;
  outOfScope: RuleId[];
}

const totalOf = (store: Store, items: Product[]) => store.getTotals(items, null).total;

const CHECKS: readonly { id: CheckId; passes: (store: Store) => boolean }[] = [
  {
    id: 'in_stock_product_added',
    passes: (store) => {
      const result = store.addProduct([], HEADPHONES);
      return result.accepted && result.items.some((item) => item.id === HEADPHONES.id);
    },
  },
  {
    id: 'total_without_coupon',
    passes: (store) =>
      totalOf(store, [HEADPHONES]) === 450 &&
      totalOf(store, [KEYBOARD]) === 650 &&
      totalOf(store, [HEADPHONES, KEYBOARD]) === 1050,
  },
  {
    // Only acceptance is checked: the amount would cover the discount rule.
    id: 'valid_coupon_accepted',
    passes: (store) => store.applyCoupon([KEYBOARD], VALID_COUPON.code).accepted,
  },
  {
    id: 'out_of_stock_rejected',
    passes: (store) => !store.addProduct([], MOUSE).accepted,
  },
  {
    // The keyboard is above the minimum, so only the expiry rule can reject the coupon.
    id: 'expired_coupon_rejected',
    passes: (store) => !store.applyCoupon([KEYBOARD], EXPIRED_COUPON.code).accepted,
  },
  {
    // The coupon is valid, so only the minimum rule can reject it.
    id: 'coupon_below_minimum_rejected',
    passes: (store) => !store.applyCoupon([HEADPHONES], VALID_COUPON.code).accepted,
  },
];

export const CHECK_IDS: readonly CheckId[] = CHECKS.map(({ id }) => id);

/** Rebuilds the run from its results, which are all that is saved. */
export function summarizeRun(results: CheckResult[]): TestRun {
  const passed = results.filter((result) => result.status === 'pass').length;
  return { results, passed, failed: results.length - passed, outOfScope: ['discount'] };
}

export function runStoreTests(store: Store): TestRun {
  return summarizeRun(CHECKS.map(({ id, passes }) => ({ id, status: passes(store) ? 'pass' : 'fail' })));
}
