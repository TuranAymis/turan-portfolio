import React from 'react';
import { useGame } from '../context/GameContext';
import { useAppContext } from '../context/AppContext';
import { useLocaleContext } from '../context/LocaleContext';
import { Code, Activity } from 'lucide-react';
import { SKILLS } from '../constants';

import SEO from '../components/SEO';

const SkillsPage: React.FC = () => {
  const { t } = useLocaleContext();
  const { spawnFloatText } = useGame();

  if (!t) return null;

  const nameOf = (skill: { id: string; name: string }) => t.skillNames[skill.id] ?? skill.name;

  const handleSkillClick = (e: React.MouseEvent, skillName: string) => {
    spawnFloatText(t.runningSkill.replace('{value}', skillName), e.clientX, e.clientY, 'text-emerald-300');
  };
  return (
    <div className="max-w-5xl mx-auto px-2 md:px-0">
      <SEO
        title={t.skillsSeoTitle}
        description={t.skillsSeoDesc}
      />
      <div className="flex items-center justify-between mb-8 border-b border-ide-border pb-4">
        <div className="flex items-center gap-2">
          <Code className="text-blue-500" />
          <h2 className="text-xl font-bold">{t.skillsTitle}</h2>
        </div>
        <span className="text-xs font-mono bg-emerald-500/10 text-emerald-500 px-2 py-1 rounded border border-emerald-500/20 animate-pulse">
          {t.testsPassingLabel}: {SKILLS.length}/{SKILLS.length}
        </span>
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,max(15rem,calc((100%_-_2rem)/3))),1fr))] gap-4">
        {SKILLS.map((skill) => (
          <div
            key={skill.id}
            className="group bg-[#0f172a] border border-slate-700 rounded-lg overflow-hidden hover:border-blue-500 transition-all duration-300 cursor-pointer relative flex flex-col shadow-md hover:scale-[1.02] hover:shadow-[0_0_15px_rgba(59,130,246,0.4)]"
            onClick={(e) => handleSkillClick(e, nameOf(skill))}
          >
            {/* Test Card Header */}
            <div className="bg-slate-800 px-4 py-2 flex items-center justify-between border-b border-slate-700">
              <span className="font-mono text-xs font-bold text-slate-300 flex items-center gap-2">
                <Activity size={12} className="text-blue-400" />
                {skill.id}.spec.ts
              </span>
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-slate-600"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-slate-600"></div>
              </div>
            </div>

            {/* Test Content (Mock Console): grows with wrapped lines, the stamp takes its own space */}
            <div data-testid="skill-console" className="p-4 font-mono text-xs bg-[#0a0f18] min-h-[8rem] flex-1">
              <div className="space-y-1 text-slate-400">
                <div data-testid="skill-line"><span className="text-emerald-500">➜</span> exec <span className="text-yellow-400">{nameOf(skill)}</span>_suite</div>
                <div data-testid="skill-line"><span className="text-blue-500">INFO:</span> {t.consoleInit}</div>
                <div data-testid="skill-line"><span className="text-blue-500">INFO:</span> {t.consoleMocks}</div>
                <div data-testid="skill-line"><span className="text-emerald-500">SUCCESS:</span> {t.consoleDeps}</div>
              </div>

              {/* Last line and stamp share a row; the stamp moves below when they do not fit */}
              <div className="flex flex-wrap items-center gap-x-2 mt-2">
                <div data-testid="skill-line" className="text-emerald-400 font-bold opacity-80 group-hover:opacity-100 transition-opacity">
                  ✓ {t.lastRun}
                </div>
                {skill.isMastered && (
                  <div data-testid="skill-stamp" className="ml-auto my-1.5 rotate-[-6deg] opacity-20 group-hover:opacity-50 transition-opacity border-2 border-emerald-500 text-emerald-500 px-2 py-0.5 rounded font-black text-xs uppercase tracking-widest pointer-events-none">
                    {t.passedStamp}
                  </div>
                )}
              </div>
            </div>

            {/* Footer / Metrics */}
            <div className="bg-slate-900 border-t border-slate-800 px-4 py-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${skill.level > 85 ? 'bg-emerald-500' : 'bg-yellow-500'} animate-pulse`}></div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">{t.suiteStability}</span>
              </div>
              <span className={`font-mono font-bold ${skill.level > 85 ? 'text-emerald-400' : 'text-yellow-400'}`}>
                {skill.level}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SkillsPage;

