import React from 'react';
import { useLocaleContext } from '../context/LocaleContext';
import type { ReportFinding } from '../utils/releaseReport';

const FindingEvidence: React.FC<{ evidence: NonNullable<ReportFinding['evidence']> }> = ({ evidence }) => {
  const { t } = useLocaleContext();
  return (
    <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 text-slate-300">
      <dt className="text-slate-400">{t.labFindingCart}</dt>
      <dd>{evidence.cart}</dd>
      <dt className="text-slate-400">{t.labExpected}</dt>
      <dd>{evidence.expected}</dd>
      <dt className="text-slate-400">{t.labShown}</dt>
      <dd>{evidence.shown}</dd>
    </dl>
  );
};

export default FindingEvidence;
