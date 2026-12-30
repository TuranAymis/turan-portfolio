import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../data/content';
import type { RuleId } from '../../lab/catalog';
import { judgeSavedCart, nextHint, reportBug } from '../../lab/findings';
import type { Finding, SavedCart } from '../../lab/progress';
import { describeCart } from '../../utils/cartEvidence';

const cart = (productIds: string[], couponCode: string | null = null): SavedCart => ({ productIds, couponCode });
const found = (...rules: RuleId[]): Finding[] => rules.map((rule) => ({ rule, severity: null }));

describe('the nine carts of the spec', () => {
  it.each([
    [cart(['headphones']), 450, 450, []],
    [cart(['keyboard']), 650, 650, []],
    [cart(['headphones', 'keyboard']), 1050, 1050, []],
    [cart(['keyboard'], 'YENIYIL10'), 590, 585, ['discount']],
    [cart(['headphones', 'keyboard'], 'YENIYIL10'), 950, 945, ['discount']],
    [cart(['headphones'], 'YENIYIL10'), 450, 405, ['minimum', 'discount']],
    [cart(['keyboard'], 'ESKI20'), 650, 520, ['expiry', 'discount']],
    [cart(['headphones'], 'ESKI20'), 450, 360, ['expiry', 'minimum', 'discount']],
    [cart(['mouse']), 0, 300, ['stock']],
  ])('%j', (saved, expected, shown, brokenRules) => {
    const judgement = judgeSavedCart(saved);
    expect(judgement.expected.totals.total).toBe(expected);
    expect(judgement.shown.totals.total).toBe(shown);
    expect(judgement.brokenRules).toEqual(brokenRules);
  });
});

describe('reporting a bug', () => {
  it('adds a finding with its cart when the cart breaks the rule', () => {
    const mouse = cart(['mouse']);
    expect(reportBug([], mouse, 'stock')).toEqual({
      status: 'added',
      findings: [{ rule: 'stock', severity: null, cart: mouse }],
    });
  });

  it('leaves the findings alone when the rule is not broken in the cart', () => {
    const findings = found('stock');
    expect(reportBug(findings, cart(['keyboard']), 'discount')).toEqual({ status: 'not_in_cart', findings });
    expect(reportBug(findings, cart([]), 'expiry')).toEqual({ status: 'not_in_cart', findings });
  });

  it('does not count the same rule twice, whatever the cart is', () => {
    const findings = found('stock');
    expect(reportBug(findings, cart(['mouse']), 'stock')).toEqual({ status: 'already_reported', findings });
    expect(reportBug(findings, cart(['keyboard']), 'stock')).toEqual({ status: 'already_reported', findings });
  });
});

describe('hints', () => {
  it('goes through the rules that are not reported yet', () => {
    expect(nextHint([], null)).toBe('stock');
    expect(nextHint([], 'stock')).toBe('expiry');
    expect(nextHint([], 'discount')).toBe('stock');
    expect(nextHint(found('stock', 'minimum'), 'expiry')).toBe('discount');
    expect(nextHint(found('stock', 'expiry', 'minimum'), 'discount')).toBe('discount');
    expect(nextHint(found('stock', 'expiry', 'minimum', 'discount'), 'discount')).toBeNull();
  });
});

describe('evidence of a finding', () => {
  const en = CONTENT.en.translations;
  const tr = CONTENT.tr.translations;

  it('shows a refused product and coupon next to what the store did', () => {
    expect(describeCart(cart(['mouse']), en)).toEqual({
      cart: 'Mouse',
      expected: 'Mouse cannot be added, total 0 TL',
      shown: 'Mouse added, total 300 TL',
    });
    expect(describeCart(cart(['headphones'], 'ESKI20'), tr)).toEqual({
      cart: 'Kulaklık + ESKI20',
      expected: 'kupon reddedilir, toplam 450 TL',
      shown: 'kupon kabul edilir, toplam 360 TL',
    });
  });
});
