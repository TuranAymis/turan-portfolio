// The code `inspect` shows: cut out of the store's own file at build time, never a copy
// (docs/specs/001-qa-lab.md, section 4).
import type { RuleId } from './catalog';
import type { StoreRules } from './storeRules';
import storeRulesFile from './storeRules.ts?raw';

/** The store function that is meant to keep each rule. */
export const RULE_FUNCTIONS: Record<RuleId, keyof StoreRules> = {
  stock: 'canAddProduct',
  expiry: 'isCouponUsable',
  minimum: 'meetsMinimum',
  discount: 'calculateDiscount',
};

/** In all four functions the bug is in the first line of the body; the unit test checks each one. */
export const FAULTY_LINE = 1;

const fileLines = storeRulesFile.split(/\r?\n/);

export function getRuleSource(rule: RuleId): string[] {
  const start = fileLines.findIndex((line) => line.startsWith(`function ${RULE_FUNCTIONS[rule]}(`));
  return fileLines.slice(start, fileLines.indexOf('}', start) + 1);
}
