// Reporting a bug on the QA Lab page: a report counts only when the current cart breaks the chosen rule.
import { PRODUCTS, RULE_IDS } from './catalog';
import type { RuleId } from './catalog';
import { judgeCart } from './judge';
import type { Judgement } from './judge';
import type { Finding, SavedCart } from './progress';
import { store } from './store';

export type ReportStatus = 'added' | 'already_reported' | 'not_in_cart';

export function judgeSavedCart({ productIds, couponCode }: SavedCart): Judgement {
  const products = productIds.flatMap((id) => PRODUCTS.find((product) => product.id === id) ?? []);
  return judgeCart(store, { products, couponCode });
}

export function reportBug(
  findings: Finding[],
  cart: SavedCart,
  rule: RuleId,
): { status: ReportStatus; findings: Finding[] } {
  if (findings.some((finding) => finding.rule === rule)) return { status: 'already_reported', findings };
  if (!judgeSavedCart(cart).brokenRules.includes(rule)) return { status: 'not_in_cart', findings };
  return { status: 'added', findings: [...findings, { rule, severity: null, cart }] };
}

/**
 * True when the cart breaks the rule only once the products the rules refuse are taken out of it. The evidence
 * of a finding judges the cart that way, so a plain "not in this cart" would contradict it.
 */
export function isRuleHiddenByRefusedProduct(cart: SavedCart, rule: RuleId): boolean {
  const { expected, brokenRules } = judgeSavedCart(cart);
  if (brokenRules.includes(rule)) return false;
  return judgeSavedCart({ ...cart, productIds: expected.productIds }).brokenRules.includes(rule);
}

/** The next rule to hint at after `current`, skipping the reported ones. Null when all are reported. */
export function nextHint(findings: readonly Finding[], current: RuleId | null): RuleId | null {
  const start = current === null ? 0 : RULE_IDS.indexOf(current) + 1;
  const inOrder = [...RULE_IDS.slice(start), ...RULE_IDS.slice(0, start)];
  return inOrder.find((rule) => !findings.some((finding) => finding.rule === rule)) ?? null;
}
