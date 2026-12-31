import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../data/content';
import type { RuleId } from '../../lab/catalog';
import { judgeSavedCart, nextHint, reportBug } from '../../lab/findings';
import type { Finding, SavedCart } from '../../lab/progress';
import { describeCart } from '../../utils/cartEvidence';
import { describeReport } from '../../utils/reportMessage';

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

describe('the message of a wrong report on a mixed cart', () => {
  const languages = [CONTENT.en.translations, CONTENT.tr.translations];
  const message = (saved: SavedCart, rule: RuleId) =>
    languages.map((t) => describeReport(reportBug([], saved, rule).status, saved, rule, t));

  it.each([
    [cart(['headphones', 'mouse'], 'YENIYIL10')],
    [cart(['mouse', 'headphones'], 'YENIYIL10')],
    [cart(['headphones', 'mouse'], 'ESKI20')],
  ])('names the sold-out product when it hides the minimum rule: %j', (saved) => {
    expect(describeCart(saved, CONTENT.en.translations).expected).toContain('coupon rejected');
    expect(message(saved, 'minimum')).toEqual([
      'The sold-out product lifts the subtotal above the minimum. Remove it and try again',
      'Tükenen ürün ara toplamı alt sınırın üstüne çıkarıyor. Onu çıkarıp yeniden dene',
    ]);
    expect(reportBug([], saved, 'minimum')).toEqual({ status: 'not_in_cart', findings: [] });
    const without = { ...saved, productIds: saved.productIds.filter((id) => id !== 'mouse') };
    expect(reportBug([], without, 'minimum').status).toBe('added');
  });

  it.each([
    [cart(['keyboard', 'mouse'], 'YENIYIL10'), 'minimum'],
    [cart(['headphones', 'mouse'], 'YENIYIL10'), 'expiry'],
    [cart(['headphones', 'mouse']), 'minimum'],
    [cart(['mouse'], 'YENIYIL10'), 'expiry'],
    [cart(['headphones']), 'stock'],
  ] as const)('stays the plain one when removing it would not help: %j %s', (saved, rule) => {
    expect(message(saved, rule)).toEqual(['Try another cart', 'Başka bir sepet dene']);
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
