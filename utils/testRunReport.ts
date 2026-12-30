import type { TestRun } from '../lab/testRunner';
import type { LogEntry, TranslationDictionary } from '../types';

type ReportLine = Pick<LogEntry, 'message' | 'level'>;

/** The lines `run-tests` prints in the terminal. */
export function formatTestRun(run: TestRun, t: TranslationDictionary): ReportLine[] {
  return [
    ...run.results.map(({ id, status }): ReportLine =>
      status === 'pass'
        ? { message: `PASS  ${t.testChecks[id]}`, level: 'SUCCESS' }
        : { message: `FAIL  ${t.testChecks[id]}`, level: 'ERROR' },
    ),
    { message: `${run.passed} ${t.testsPassed}, ${run.failed} ${t.testsFailed}`, level: 'INFO' },
    { message: `${t.testsOutOfScope}: ${run.outOfScope.map((rule) => t.testRules[rule]).join(', ')}`, level: 'INFO' },
  ];
}
