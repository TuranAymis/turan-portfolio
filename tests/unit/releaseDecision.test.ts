import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ReleaseDecision from '../../components/ReleaseDecision';
import { CONTENT } from '../../data/content';
import * as release from '../../lab/release';
import { EMPTY_PROGRESS } from '../../lab/progress';
import type { Decision } from '../../lab/progress';

const state = vi.hoisted(() => ({ progress: {} as object }));

vi.mock('../../context/GameContext', () => ({ useGame: () => ({ progress: state.progress, updateProgress: vi.fn() }) }));
vi.mock('../../context/LocaleContext', () => ({
  useLocaleContext: () => ({ language: 'en', t: CONTENT.en!.translations }),
}));
vi.mock('../../lab/release', async (importOriginal) => {
  const original = await importOriginal<typeof release>();
  return { ...original, getNotLiveReason: vi.fn(original.getNotLiveReason) };
});

/** The opening tag of the decision button with this name. */
const buttonTag = (decision: Decision): string => {
  const html = renderToStaticMarkup(createElement(ReleaseDecision, { role: 'qa' }));
  const name = CONTENT.en!.translations.decisions[decision];
  return html.split('<button').find((part) => part.includes(`${name}</button>`))!.split('>')[0]!;
};
const show = (decision: Decision) => {
  state.progress = { ...EMPTY_PROGRESS, character: 'qa', decision };
};

// Braces: vitest would call a returned mock as the cleanup.
beforeEach(() => {
  vi.mocked(release.getNotLiveReason).mockClear();
});

describe('release decision buttons', () => {
  it('cannot hotfix a version that was rolled back', () => {
    show('rollback');
    expect(buttonTag('hotfix')).toContain('disabled=""');
    expect(buttonTag('publish')).toContain('aria-pressed="false"');
    expect(buttonTag('rollback')).not.toContain('disabled=""');
  });

  it('can hotfix a live version', () => {
    show('hotfix');
    expect(buttonTag('hotfix')).not.toContain('disabled=""');
    expect(buttonTag('publish')).toContain('aria-pressed="true"');
  });

  it('asks lab/release whether the version is live', () => {
    show('hotfix');
    vi.mocked(release.getNotLiveReason).mockReturnValueOnce('rolled_back');
    expect(buttonTag('hotfix')).toContain('disabled=""');
    expect(release.getNotLiveReason).toHaveBeenCalledWith(state.progress);
  });
});
