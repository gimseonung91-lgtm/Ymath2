import React from 'react';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import { FrogMascot, StarTokenSvg } from './MathIllustrations';

interface AnswerKeypadPanelProps {
  title: string;
  subtitle?: string;
  maxNum: number;
  minNum?: number;
  unitSuffix?: string;
  selectedValue: number | null;
  done: boolean;
  solvedByDemo: boolean;
  hintValue: number | null;
  demoKeyNum: number | null;
  demoCheckBtn: boolean;
  checkLabel?: string;
  nextLabel: string;
  selectedButtonClass?: string;
  feedback: { text: string; tone: 'neutral' | 'ok' | 'retry' };
  defaultFeedbackText: string;
  onPickNumber: (n: number) => void;
  onCheck: () => void;
  onNext: () => void;
  onRetryAfterDemo: () => void;
}

export const AnswerKeypadPanel: React.FC<AnswerKeypadPanelProps> = ({
  title,
  subtitle,
  maxNum,
  minNum = 0,
  unitSuffix = '',
  selectedValue,
  done,
  solvedByDemo,
  hintValue,
  demoKeyNum,
  demoCheckBtn,
  checkLabel = '정답 확인하기',
  nextLabel,
  selectedButtonClass = 'bg-[var(--accent-plus)] text-white ring-4 ring-blue-300',
  feedback,
  defaultFeedbackText,
  onPickNumber,
  onCheck,
  onNext,
  onRetryAfterDemo,
}) => {
  const numbers = Array.from({ length: maxNum - minNum + 1 }, (_, i) => minNum + i);

  return (
    <div className="md:col-span-5 lg:col-span-4 bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-3xl p-4 sm:p-5 shadow-sm flex flex-col gap-3.5 sm:gap-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-lg font-black text-[var(--text-primary)]">{title}</h3>
        {subtitle && (
          <span className="text-xs font-bold text-[var(--text-muted)] whitespace-nowrap">
            {subtitle}
          </span>
        )}
      </div>

      <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-3 gap-2.5">
        {numbers.map((n) => {
          const isSelected = selectedValue === n;
          const isDemoCircle = demoKeyNum === n;
          const isHint = hintValue === n || isDemoCircle;

          return (
            <button
              key={`kp-${n}`}
              type="button"
              onClick={() => onPickNumber(n)}
              className={`tactile-key min-h-[58px] sm:min-h-[62px] rounded-2xl text-2xl sm:text-[26px] font-black tabular-nums cursor-pointer transition-colors select-none ${
                isDemoCircle
                  ? 'demo-circle-ring !rounded-full bg-yellow-300 text-slate-900 border-3 border-yellow-600'
                  : isHint
                  ? 'bg-yellow-300 text-slate-900 border-3 border-yellow-600 animate-hint-ring'
                  : isSelected
                  ? selectedButtonClass
                  : 'bg-sky-50 hover:bg-sky-100 text-slate-900 border border-sky-200'
              }`}
            >
              {n}
              {unitSuffix}
            </button>
          );
        })}
      </div>

      {!done ? (
        <button
          type="button"
          onClick={onCheck}
          className={`tactile-key w-full py-4 px-5 rounded-2xl bg-[var(--accent-plus)] text-white text-lg sm:text-xl font-black inline-flex items-center justify-center gap-2 cursor-pointer select-none ${
            demoCheckBtn ? 'demo-circle-ring' : ''
          }`}
        >
          <Check className="w-6 h-6 stroke-[3]" />
          <span>{checkLabel}</span>
        </button>
      ) : (
        <div className="space-y-2.5">
          {solvedByDemo && (
            <button
              type="button"
              onClick={onRetryAfterDemo}
              className="tactile-key w-full py-3.5 px-4 rounded-2xl bg-amber-100 border-2 border-amber-400 text-amber-950 text-base sm:text-lg font-black inline-flex items-center justify-center gap-2 cursor-pointer select-none"
            >
              <RotateCcw className="w-5 h-5" />
              <span>방금 문제 직접 해보기</span>
            </button>
          )}
          <button
            type="button"
            onClick={onNext}
            className="tactile-key w-full py-4 px-5 rounded-2xl bg-[var(--accent-frog)] text-white text-lg sm:text-xl font-black inline-flex items-center justify-center gap-2 cursor-pointer select-none"
          >
            <span>{nextLabel}</span>
            <ArrowRight className="w-6 h-6 stroke-[3]" />
          </button>
        </div>
      )}

      <div
        aria-live="polite"
        className={`min-h-[72px] rounded-2xl p-3.5 flex items-center justify-center gap-3 text-center font-extrabold text-sm sm:text-base ${
          feedback.tone === 'ok'
            ? 'bg-emerald-50 border-2 border-emerald-300 text-emerald-900'
            : feedback.tone === 'retry'
            ? 'bg-amber-50 border-2 border-amber-300 text-amber-900'
            : 'bg-[var(--surface-subtle)] text-[var(--text-muted)]'
        }`}
      >
        {feedback.tone === 'ok' && (
          <StarTokenSvg filled className="w-8 h-8 shrink-0 animate-star-pop" />
        )}
        {feedback.tone === 'retry' && (
          <FrogMascot className="w-10 h-10 shrink-0" mood="happy" />
        )}
        <span>{feedback.text || defaultFeedbackText}</span>
      </div>
    </div>
  );
};
