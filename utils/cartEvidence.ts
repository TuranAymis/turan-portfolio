import type { CartOutcome } from '../lab/judge';
import type { SavedCart } from '../lab/progress';
import { judgeSavedCart } from '../lab/findings';
import type { TranslationDictionary } from '../types';

/** What a finding's cart held, what the rules require for it and what the store showed. */
export function describeCart(cart: SavedCart, t: TranslationDictionary) {
  const { expected, shown } = judgeSavedCart(cart);
  const describe = (outcome: CartOutcome) =>
    [
      // Only products the rules refuse are named; the others are the same on both sides.
      ...expected.rejectedProductIds.map(
        (id) => `${t.labProducts[id]} ${outcome.productIds.includes(id) ? t.labProductAdded : t.labProductRefused}`,
      ),
      ...(outcome.coupon === 'none' ? [] : [outcome.coupon === 'accepted' ? t.labCouponAccepted : t.labCouponRejected]),
      `${t.labEvidenceTotal} ${outcome.totals.total} TL`,
    ].join(', ');

  return {
    cart: [...cart.productIds.map((id) => t.labProducts[id]), ...(cart.couponCode ? [cart.couponCode] : [])].join(' + '),
    expected: describe(expected),
    shown: describe(shown),
  };
}
