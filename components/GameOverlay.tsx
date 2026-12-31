import React from 'react';
import { useGame } from '../context/GameContext';
import { CheckCircle2, Info, X } from 'lucide-react';

const GameOverlay: React.FC = () => {
  const { floatingTexts, toasts, dismissToast } = useGame();
  return (
    <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">

      {/* Floating Text */}
      {floatingTexts.map((ft) => (
        // The spacer gives way near the right edge, so the text moves left instead of being cut off.
        // The right padding leaves room for the text growing while it floats.
        <div key={ft.id} className="absolute inset-x-0 flex pr-4" style={{ top: ft.y }}>
          <div className="min-w-0" style={{ flex: `0 1 ${ft.x}px` }} />
          <div
            className={`shrink-0 max-w-full font-bold text-lg animate-float-up game-text-shadow ${ft.color}`}
            style={{ textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}
          >
            {ft.text}
          </div>
        </div>
      ))}

      {/* Minimal Toasts (Top Center) */}
      <div role="status" className="absolute top-6 left-1/2 -translate-x-1/2 flex flex-col gap-2 items-center w-auto">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            onClick={() => dismissToast(toast.id)}
            className="animate-slide-down bg-slate-900/90 border border-slate-700 rounded-full py-2 pl-3 pr-4 shadow-lg flex items-center gap-3 backdrop-blur-md pointer-events-auto cursor-pointer hover:bg-slate-800 transition-all group min-w-[280px]"
          >
            <div className={`p-1.5 rounded-full ${toast.type === 'success' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-blue-500/20 text-blue-400'}`}>
              {toast.type === 'success' ? <CheckCircle2 size={14} /> : <Info size={14} />}
            </div>

            <div className="flex-1 flex flex-col">
              <span className="text-xs font-bold text-slate-200">{toast.title}</span>
              <span className="text-xs text-slate-400">{toast.subtitle}</span>
            </div>

            {/* Dismiss Hint Icon */}
            <X size={12} className="text-slate-600 group-hover:text-slate-400 transition-colors" />
          </div>
        ))}
      </div>

    </div>
  );
};

export default GameOverlay;
