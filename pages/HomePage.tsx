import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FlaskConical } from 'lucide-react';
import { ViewState } from '../types';
import { useTerminalContext } from '../context/TerminalContext';
import { useAppContext } from '../context/AppContext';
import { useLocaleContext } from '../context/LocaleContext';
import SystemHeader from '../components/ui/SystemHeader';
import MissionBriefing from '../components/ui/MissionBriefing';
import StatsDeck from '../components/ui/StatsDeck';

import SEO from '../components/SEO';
import { useMediaQuery } from '../hooks/useMediaQuery';

const HomePage: React.FC = () => {
  const { onNavigate } = useTerminalContext();
  const { t } = useLocaleContext();
  const isDesktop = useMediaQuery('(min-width: 768px)');

  if (!t) return null;

  // One card in one place: on desktop it must be on the first screen, on phones the name comes first.
  const labCard = (spacing: string) => (
    <Link
      to="/qa-lab"
      className={`${spacing} flex items-center gap-4 bg-slate-900 border border-emerald-500/40 hover:border-emerald-400 rounded-lg p-4 transition-colors group`}
    >
      <FlaskConical size={24} className="shrink-0 text-emerald-400" />
      <span className="min-w-0 flex-1">
        <span className="block font-bold text-white">{t.labCardTitle}</span>
        <span className="block text-sm text-slate-400">{t.labCardDesc}</span>
      </span>
      <ArrowRight size={20} className="shrink-0 text-slate-500 group-hover:text-emerald-400 transition-colors" />
    </Link>
  );

  return (
    <div className="max-w-5xl mx-auto pt-2 md:pt-4 lg:pt-10 animate-in fade-in duration-700 w-full px-2 md:px-0">
      <SEO
        title="Turan Aymis - Senior Software QA Engineer | Portfolio"
        description="Senior Software QA Engineer with 8+ years in banking, e-commerce, web, mobile and API testing. Test automation with Playwright, Selenium and Appium; AI-assisted testing with LLM-as-a-Judge."
      />
      <SystemHeader />
      {isDesktop && labCard('mb-6')}
      <MissionBriefing
        onNavigateToSkills={() => onNavigate(ViewState.SKILLS)}
        onNavigateToProjects={() => onNavigate(ViewState.PROJECTS)}
      />
      {!isDesktop && labCard('mt-6')}
      <StatsDeck />
    </div>
  );
};

export default HomePage;
