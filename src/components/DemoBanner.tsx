import React from 'react';
import { Square } from 'lucide-react';
import { FrogMascot } from './MathIllustrations';

interface DemoBannerProps {
  active: boolean;
  caption: string;
  onStop: () => void;
}

export const DemoBanner: React.FC<DemoBannerProps> = ({ active, caption, onStop }) => {
  if (!active) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-2xl border-2 border-amber-400 bg-amber-50 px-4 py-3 flex items-center justify-between gap-3 shadow-sm"
    >
      <div className="flex items-center gap-3 min-w-0">
        <FrogMascot className="w-10 h-10 shrink-0" mood="happy" />
        <div className="min-w-0">
          <div className="text-xs font-black text-amber-800">선생님 시범 보이기</div>
          <div className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
            {caption}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onStop}
        className="tactile-key inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border-2 border-amber-400 text-amber-950 font-black text-sm whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Square className="w-4 h-4 fill-current" />
        <span>그만 보기</span>
      </button>
    </div>
  );
};
