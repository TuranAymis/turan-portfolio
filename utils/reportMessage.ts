import type { RuleId } from '../lab/catalog';
import { isRuleHiddenByRefusedProduct } from '../lab/findings';
import type { ReportStatus } from '../lab/findings';
import type { SavedCart } from '../lab/progress';
import type { TranslationDictionary } from '../types';

/** What the visitor reads after reporting `rule` with `cart`. */
export function describeReport(status: ReportStatus, cart: SavedCart, rule: RuleId, t: TranslationDictionary): string {
  if (status === 'not_in_cart') {
    return isRuleHiddenByRefusedProduct(cart, rule) ? t.labReportSoldOutInCart : t.labReportNotInCart;
  }
  return `${status === 'added' ? t.labReportAdded : t.labReportAlready}: ${t.testRules[rule]}`;
}
