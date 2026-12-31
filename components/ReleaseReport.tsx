import React, { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronRight, Copy, FolderGit2, Mail } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { useLocaleContext } from '../context/LocaleContext';
import { useTerminalContext } from '../context/TerminalContext';
import { useStepDisclosure } from '../hooks/useStepDisclosure';
import { buildReport, buildReportMail, buildSampleReport, formatReport } from '../utils/releaseReport';
import FindingEvidence from './FindingEvidence';
import { CARD, CARD_TITLE, PRIMARY, SECONDARY } from './labStyles';

const ReleaseReport: React.FC<{ isSample?: boolean }> = ({ isSample = false }) => {
  const { t } = useLocaleContext();
  const { progress } = useGame();
  const { isReportRequested, clearReportRequest } = useTerminalContext();
  const { isOpen, open, toggle } = useStepDisclosure(
    isSample ? 'sample_report_seen' : progress.character === 'lead' ? 'lead_report_seen' : 'report_seen',
  );
  const [copy, setCopy] = useState<{ text: string; isCopied: boolean } | null>(null);
  const reportRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const id = useId();

  // The terminal's `report`. The page can only scroll to the report once it is open.
  useEffect(() => {
    if (!isReportRequested) return;
    if (!isOpen) {
      open();
      return;
    }
    toggleRef.current?.focus({ preventScroll: true });
    sectionRef.current?.scrollIntoView({ block: 'start' });
    clearReportRequest();
  }, [isReportRequested, isOpen]);

  const report = isSample ? buildSampleReport(t) : buildReport(progress, t);
  const text = formatReport(report, t);
  const mail = buildReportMail(report, t);
  // The message belongs to the text it was shown for; a changed report has not been copied.
  const copyMessage = copy?.text === text && (copy.isCopied ? t.reportCopied : t.reportCopyFailed);

  const copyReport = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopy({ text, isCopied: true });
    } catch {
      // No permission, or no clipboard at all on a page without HTTPS.
      if (reportRef.current) window.getSelection()?.selectAllChildren(reportRef.current);
      setCopy({ text, isCopied: false });
    }
  };

  return (
    <section ref={sectionRef} aria-labelledby={`${id}-title`} className={CARD}>
      <h3 id={`${id}-title`} className={CARD_TITLE}>{report.title}</h3>
      <p className="text-sm text-slate-300">{isSample ? t.reportSampleHelp : t.reportHelp}</p>
      <button
        ref={toggleRef}
        type="button"
        onClick={toggle}
        aria-expanded={isOpen}
        aria-controls={`${id}-report`}
        className={`flex items-center gap-2 ${SECONDARY}`}
      >
        {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        {isOpen ? t.reportHide : t.reportShow}
      </button>

      <div id={`${id}-report`} hidden={!isOpen} className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={copyReport} className={`flex items-center gap-2 ${PRIMARY}`}>
            <Copy size={16} />
            {t.reportCopy}
          </button>
          <a href={mail.href} aria-describedby={`${id}-send`} className={`flex items-center gap-2 ${SECONDARY}`}>
            <Mail size={16} />
            {t.reportSend}
          </a>
          <Link to="/projects" className={`flex items-center gap-2 ${SECONDARY}`}>
            <FolderGit2 size={16} />
            {t.reportProjects}
          </Link>
        </div>
        <p id={`${id}-send`} className="text-xs text-slate-400">
          {t.reportSendHelp}
          {mail.isShortened && ` ${t.reportSendShortened}`}
        </p>
        <p role="status" data-testid="lab-copy-status" className="text-sm font-semibold text-blue-300">{copyMessage}</p>

        <div
          ref={reportRef}
          data-testid="lab-report"
          className="select-text space-y-3 break-words rounded border border-slate-700 bg-slate-950 p-4 text-sm text-slate-200"
        >
          <p className="font-bold text-white">{report.title}</p>
          <p>{`${t.reportName}: ${report.name}`}</p>
          <p>{`${t.reportRole}: ${report.role}`}</p>
          <p className="font-semibold text-white">{t.labFindingsTitle}</p>
          {report.findings.length === 0 && <p>{t.reportNoFindings}</p>}
          <ul className="space-y-3">
            {report.findings.map(({ rule, evidence, severity }) => (
              <li key={rule} data-report-finding className="border-l-2 border-slate-600 pl-3">
                <p>{rule}</p>
                {evidence && <FindingEvidence evidence={evidence} />}
                <p>{`${t.severityLabel}: ${severity}`}</p>
              </li>
            ))}
          </ul>
          <p>{`${t.labTestsTitle}: ${report.tests.join('. ')}`}</p>
          <p>{`${t.profileDecision}: ${report.decision}`}</p>
          <p className="whitespace-pre-wrap">{`${t.reportReason}: ${report.reason}`}</p>
        </div>
      </div>
    </section>
  );
};

export default ReleaseReport;
