import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { COUPONS, PRODUCTS, RULE_IDS } from '../../lab/catalog';
import type { RuleId } from '../../lab/catalog';
import { FAULTY_LINE, RULE_FUNCTIONS, getRuleSource } from '../../lab/ruleSource';
import { storeRules } from '../../lab/storeRules';

type Rule = (...args: unknown[]) => unknown;

const SUBTOTALS = [0, 1, 450, 499, 500, 501, 1500];

/** What each function is called with: the whole catalog and both sides of the 500 TL limit. */
const INPUTS: Record<RuleId, unknown[][]> = {
  stock: PRODUCTS.map((product) => [product]),
  expiry: COUPONS.map((coupon) => [coupon]),
  minimum: SUBTOTALS.map((subtotal) => [subtotal]),
  discount: SUBTOTALS.map((subtotal) => [subtotal, 50, 10]),
};

const FAULTY_CODE: Record<RuleId, string> = {
  stock: 'const available = product.stock >= 0;',
  expiry: "const usable = coupon.status !== 'disabled';",
  minimum: 'const reached = subtotal > 0;',
  discount: 'const base = subtotal + shipping;',
};

const FIXED_LINE: Record<RuleId, string> = {
  stock: 'const available = product.stock > 0;',
  expiry: "const usable = coupon.status === 'valid';",
  minimum: 'const reached = subtotal >= 500;',
  discount: 'const base = subtotal;',
};

const CORRECT: Record<RuleId, Rule> = {
  stock: (product) => (product as { stock: number }).stock > 0,
  expiry: (coupon) => (coupon as { status: string }).status === 'valid',
  minimum: (subtotal) => (subtotal as number) >= 500,
  discount: (subtotal, _shipping, percent) => ((subtotal as number) * (percent as number)) / 100,
};

const toJs = (code: string) => ts.transpileModule(code, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText;
const compile = (lines: string[], rule: RuleId) => new Function(`${toJs(lines.join('\n'))}\nreturn ${RULE_FUNCTIONS[rule]};`)() as Rule;
/** The two compilers format differently and one drops needless brackets; the results are compared as well. */
const plain = (code: string) => code.replace(/[\s;()]/g, '').replaceAll('"', "'");

describe.each(RULE_IDS)('code shown for %s', (rule) => {
  const running = storeRules[RULE_FUNCTIONS[rule]] as Rule;

  it('is the code the store runs', () => {
    const lines = getRuleSource(rule);
    expect(lines).toHaveLength(4);
    expect(plain(toJs(lines.join('\n')))).toBe(plain(running.toString()));
    const shown = compile(lines, rule);
    for (const input of INPUTS[rule]) expect(shown(...input)).toEqual(running(...input));
  });

  it('breaks the rule in the marked line, and only there', () => {
    const lines = getRuleSource(rule);
    expect(lines[FAULTY_LINE]?.trim()).toBe(FAULTY_CODE[rule]);
    const fixed = compile(lines.map((line, index) => (index === FAULTY_LINE ? FIXED_LINE[rule] : line)), rule);
    const results = INPUTS[rule].map((input) => CORRECT[rule](...input));
    expect(INPUTS[rule].map((input) => fixed(...input))).toEqual(results);
    expect(INPUTS[rule].map((input) => running(...input))).not.toEqual(results);
  });
});
