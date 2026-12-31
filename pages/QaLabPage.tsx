import React, { useId, useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronRight, FlaskConical, Lightbulb, Play, XCircle } from 'lucide-react';
import FindingEvidence from '../components/FindingEvidence';
import { CARD, CARD_TITLE, FOCUS, PRIMARY, SECONDARY } from '../components/labStyles';
import LeadScenario from '../components/LeadScenario';
import ReleaseDecision from '../components/ReleaseDecision';
import ReleaseReport from '../components/ReleaseReport';
import SEO from '../components/SEO';
import { useGame } from '../context/GameContext';
import { useLocaleContext } from '../context/LocaleContext';
import { COUPONS, PRODUCTS, RULE_IDS } from '../lab/catalog';
import type { RuleId } from '../lab/catalog';
import { judgeSavedCart, nextHint, reportBug } from '../lab/findings';
import type { ReportStatus } from '../lab/findings';
import type { SavedCart } from '../lab/progress';
import { getQuestionRole } from '../lab/release';
import { store } from '../lab/store';
import { runStoreTests, summarizeRun } from '../lab/testRunner';
import { describeCart } from '../utils/cartEvidence';
import { describeReport } from '../utils/reportMessage';
import { formatTestRun } from '../utils/testRunReport';

const LINE_COLORS = { SUCCESS: 'text-emerald-400', ERROR: 'text-red-400' } as Record<string, string>;

const EMPTY_CART: SavedCart = { productIds: [], couponCode: null };

const QaLab: React.FC = () => {
  const { t, language } = useLocaleContext();
  const { progress, updateProgress } = useGame();
  const id = useId();

  const [cart, setCart] = useState<SavedCart>(EMPTY_CART);
  const [areRulesOpen, setAreRulesOpen] = useState(false);
  const [rule, setRule] = useState<RuleId | null>(null);
  const [reportStatus, setReportStatus] = useState<ReportStatus | null>(null);
  const [hint, setHint] = useState<RuleId | null>(null);
  const [rerunCount, setRerunCount] = useState(0);

  const { findings, testResults } = progress;
  const percent = new Intl.NumberFormat(language, { style: 'percent' });
  const { totals } = judgeSavedCart(cart).shown;
  const isEmpty = cart.productIds.length === 0;
  const isFound = (candidate: RuleId) => findings.some((finding) => finding.rule === candidate);
  const areAllFound = RULE_IDS.every(isFound);
  const questionRole = getQuestionRole(progress);

  const changeCart = (next: SavedCart) => {
    setCart(next);
    setReportStatus(null);
  };

  const toggleProduct = (productId: string) => {
    const productIds = cart.productIds.includes(productId)
      ? cart.productIds.filter((item) => item !== productId)
      : [...cart.productIds, productId];
    changeCart({ productIds, couponCode: productIds.length === 0 ? null : cart.couponCode });
  };

  const toggleRules = () => {
    if (!areRulesOpen) updateProgress({ openedRules: [...RULE_IDS] });
    setAreRulesOpen(!areRulesOpen);
  };

  // The same results do not change the list, so a rerun is announced on its own.
  const handleRunTests = () => {
    if (testResults) setRerunCount((count) => count + 1);
    updateProgress({ testResults: runStoreTests(store).results });
  };

  const handleReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rule) return;
    const result = reportBug(findings, cart, rule);
    if (result.status === 'added') updateProgress({ findings: result.findings });
    setReportStatus(result.status);
  };

  return (
    <div className="max-w-5xl mx-auto px-2 md:px-0 space-y-6">
      <SEO title={t.labSeoTitle} description={t.labSeoDesc} />

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ide-border pb-4">
        <div className="flex items-center gap-2">
          <FlaskConical className="text-blue-500" />
          <h2 className="text-xl font-bold">{t.labTitle}</h2>
        </div>
        <span className="text-xs bg-amber-500/10 text-amber-300 px-2 py-1 rounded border border-amber-500/30">
          {t.labNotice}
        </span>
      </div>

      {questionRole !== 'lead' && <p className="text-slate-300">{t.labIntro}</p>}

      {/* The Lead and HR do not need the store, so what they came for is at the top. */}
      {questionRole === 'lead' && (
        <>
          <LeadScenario />
          <ReleaseReport key="lead" />
        </>
      )}
      {questionRole === null && <ReleaseReport key="sample" isSample />}

      <section className={CARD}>
        <h3>
          <button
            type="button"
            onClick={toggleRules}
            aria-expanded={areRulesOpen}
            aria-controls={`${id}-rules`}
            className={`flex w-full items-center gap-2 rounded text-left ${CARD_TITLE} ${FOCUS}`}
          >
            {areRulesOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            {t.labRulesTitle}
          </button>
        </h3>
        <ol id={`${id}-rules`} hidden={!areRulesOpen} className="list-decimal space-y-1 pl-6 text-sm text-slate-300">
          {RULE_IDS.map((item) => (
            <li key={item}>{t.labRules[item]}</li>
          ))}
        </ol>
      </section>

      <section aria-labelledby={`${id}-products`} className="space-y-3">
        <h3 id={`${id}-products`} className={CARD_TITLE}>{t.labStoreTitle}</h3>
        <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {PRODUCTS.map((product) => {
            const isInCart = cart.productIds.includes(product.id);
            return (
              <li
                key={product.id}
                data-product={product.id}
                className="flex min-w-0 flex-col gap-3 rounded-lg border border-slate-700 bg-slate-900 p-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                  <span className="font-semibold text-white">{t.labProducts[product.id]}</span>
                  <span className="text-sm text-slate-300">{product.price} TL</span>
                </div>
                <span id={`${id}-${product.id}-stock`} className={`text-xs ${product.stock > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {product.stock > 0 ? t.labInStock : t.labSoldOut}
                </span>
                <button
                  type="button"
                  onClick={() => toggleProduct(product.id)}
                  aria-describedby={`${id}-${product.id}-stock`}
                  aria-label={`${isInCart ? t.labRemove : t.labAdd}: ${t.labProducts[product.id]}`}
                  className={`mt-auto ${isInCart ? SECONDARY : PRIMARY}`}
                >
                  {isInCart ? t.labRemove : t.labAdd}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <section aria-labelledby={`${id}-cart`} className={CARD}>
          <h3 id={`${id}-cart`} className={CARD_TITLE}>{t.labCartTitle}</h3>
          <p data-testid="lab-cart-items" className="text-sm text-slate-300">
            {isEmpty ? t.labCartEmpty : cart.productIds.map((item) => t.labProducts[item]).join(' + ')}
          </p>
          <fieldset disabled={isEmpty} className="min-w-0">
            <legend className="mb-2 text-xs text-slate-400">{t.labCoupon}</legend>
            <div className="flex flex-wrap gap-2">
              {COUPONS.map((coupon) => {
                const isApplied = cart.couponCode === coupon.code;
                return (
                  <button
                    key={coupon.code}
                    type="button"
                    aria-pressed={isApplied}
                    onClick={() => changeCart({ ...cart, couponCode: isApplied ? null : coupon.code })}
                    className={`rounded border px-3 py-2 text-left text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS} ${
                      isApplied
                        ? 'border-blue-400 bg-blue-600 text-white'
                        : 'border-slate-600 bg-slate-950 text-slate-300 enabled:hover:border-slate-400'
                    }`}
                  >
                    <span className="font-mono font-semibold">{coupon.code}</span>
                    {` ${percent.format(coupon.percent / 100)}, ${coupon.status === 'active' ? t.labCouponValid : t.labCouponExpired}`}
                  </button>
                );
              })}
            </div>
            {isEmpty && <p className="mt-2 text-xs text-slate-400">{t.labCouponDisabled}</p>}
          </fieldset>
          <dl data-testid="lab-totals" aria-live="polite" aria-atomic="true" className="grid grid-cols-[1fr_auto] gap-y-1 text-sm">
            {([
              [t.labSubtotal, totals.subtotal],
              [t.labShipping, totals.shipping],
              [t.labDiscount, -totals.discount],
            ] as const).map(([label, amount]) => (
              <React.Fragment key={label}>
                <dt className="text-slate-400">{label}</dt>
                <dd className="text-right text-slate-200">{amount || 0} TL</dd>
              </React.Fragment>
            ))}
            <dt className="border-t border-slate-700 pt-1 font-bold text-white">{t.labTotal}</dt>
            <dd data-testid="lab-total" className="border-t border-slate-700 pt-1 text-right font-bold text-white">
              {totals.total} TL
            </dd>
          </dl>
        </section>

        <section aria-labelledby={`${id}-report`} className={CARD}>
          <h3 id={`${id}-report`} className={CARD_TITLE}>{t.labReportTitle}</h3>
          <p className="text-sm text-slate-300">{t.labReportHelp}</p>
          <form onSubmit={handleReport} className="space-y-3">
            <fieldset className="min-w-0">
              <legend className="mb-2 text-xs text-slate-400">{t.labReportRule}</legend>
              <div className="space-y-2">
                {RULE_IDS.map((option) => (
                  <label key={option} className="flex cursor-pointer items-center gap-2 py-0.5 text-sm text-slate-200">
                    <input
                      type="radio"
                      name={`${id}-rule`}
                      value={option}
                      checked={rule === option}
                      onChange={() => {
                        setRule(option);
                        setReportStatus(null);
                      }}
                      className="h-4 w-4 shrink-0 accent-blue-500"
                    />
                    {t.testRules[option]}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="flex flex-wrap gap-2">
              <button type="submit" disabled={!rule} className={PRIMARY}>{t.labReport}</button>
              {!areAllFound && (
                <button type="button" onClick={() => setHint(nextHint(findings, hint))} className={`flex items-center gap-2 ${SECONDARY}`}>
                  <Lightbulb size={16} className="text-amber-300" />
                  {t.labHint}
                </button>
              )}
            </div>
          </form>
          <p role="status" data-testid="lab-report-status" className="min-h-5 text-sm font-semibold text-blue-300">
            {reportStatus !== null && rule !== null && describeReport(reportStatus, cart, rule, t)}
          </p>
          <p role="status" data-testid="lab-hint" className="text-sm text-amber-200">
            {areAllFound ? t.labAllFound : hint && !isFound(hint) && t.labHints[hint]}
          </p>
        </section>
      </div>

      <section aria-labelledby={`${id}-findings`} className={CARD}>
        <h3 id={`${id}-findings`} className={CARD_TITLE}>{t.labFindingsTitle}</h3>
        {findings.length === 0 && <p className="text-sm text-slate-400">{t.labFindingsEmpty}</p>}
        <ul className="space-y-3">
          {findings.map((finding) => {
            const evidence = finding.cart && describeCart(finding.cart, t);
            return (
              <li key={finding.rule} data-finding={finding.rule} className="border-l-2 border-red-400 pl-3 text-sm">
                <p className="font-semibold text-white">{t.labRules[finding.rule]}</p>
                {evidence && <FindingEvidence evidence={evidence} />}
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby={`${id}-tests`} className={CARD}>
        <h3 id={`${id}-tests`} className={CARD_TITLE}>{t.labTestsTitle}</h3>
        <p className="text-sm text-slate-300">{t.labTestsHelp}</p>
        <button
          type="button"
          onClick={handleRunTests}
          className={`flex items-center gap-2 ${PRIMARY}`}
        >
          <Play size={16} />
          {t.runTests}
        </button>
        <p role="status" data-testid="lab-test-rerun" className="min-h-5 text-sm font-semibold text-blue-300">
          {rerunCount > 0 && t.labTestsRerun.replace('{count}', String(rerunCount))}
        </p>
        <ul data-testid="lab-test-results" aria-live="polite" className="space-y-1 font-mono text-xs">
          {testResults &&
            formatTestRun(summarizeRun(testResults), t).map(({ message, level }) => (
              <li key={message} className={`flex items-start gap-2 ${LINE_COLORS[level] ?? 'text-slate-300'}`}>
                {level === 'SUCCESS' && <CheckCircle2 size={14} className="mt-px shrink-0" />}
                {level === 'ERROR' && <XCircle size={14} className="mt-px shrink-0" />}
                <span className="min-w-0 break-words">{message}</span>
              </li>
            ))}
        </ul>
      </section>

      {questionRole !== null && questionRole !== 'lead' && (
        <>
          <ReleaseDecision role={questionRole} />
          <ReleaseReport key="own" />
        </>
      )}
    </div>
  );
};

/** A reset also empties what is not saved: the cart, the open rules, the chosen rule and the hint. */
const QaLabPage: React.FC = () => <QaLab key={useGame().resetCount} />;

export default QaLabPage;
