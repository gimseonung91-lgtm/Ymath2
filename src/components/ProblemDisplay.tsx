import React, { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { MathProblem } from '../types';
import { CounterBeadSvg } from './MathIllustrations';

interface ProblemDisplayProps {
  problem: MathProblem;
  selectedAnswer: number | null;
  done: boolean;
  demoHighlightPart?: 'a' | 'op' | 'b' | 'ans' | null;
  onSpeakProblem: () => void;
  onTapCounter: (countIndex: number) => void;
}

export const ProblemDisplay: React.FC<ProblemDisplayProps> = ({
  problem,
  selectedAnswer,
  done,
  demoHighlightPart = null,
  onSpeakProblem,
  onTapCounter,
}) => {
  const isPlus = problem.op === 'plus';
  const [countedIndices, setCountedIndices] = useState<number[]>([]);

  // Reset tapped counters whenever problem changes
  useEffect(() => {
    setCountedIndices([]);
  }, [problem]);

  const handleBeadTap = (idx: number) => {
    if (!countedIndices.includes(idx)) {
      const next = [...countedIndices, idx];
      setCountedIndices(next);
      onTapCounter(next.length);
    } else {
      const pos = countedIndices.indexOf(idx) + 1;
      onTapCounter(pos);
    }
  };

  return (
    <div className="bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-3xl p-5 sm:p-6 shadow-sm">
      {/* Main Math Equation */}
      <div className="flex items-center justify-center gap-2.5 sm:gap-4 lg:gap-5 flex-nowrap overflow-x-auto py-1">
        <span
          className={`px-3 py-1 rounded-full text-4xl sm:text-5xl lg:text-6xl font-black tabular-nums text-[var(--text-primary)] whitespace-nowrap ${
            demoHighlightPart === 'a' ? 'demo-circle-ring bg-yellow-100 text-slate-900' : ''
          }`}
        >
          {problem.a}
        </span>

        <span
          className={`inline-flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-2xl text-3xl sm:text-4xl lg:text-5xl font-black text-white shadow-sm shrink-0 ${
            isPlus ? 'bg-[var(--accent-plus)]' : 'bg-[var(--accent-minus)]'
          } ${demoHighlightPart === 'op' ? 'demo-circle-ring !rounded-full' : ''}`}
          aria-label={isPlus ? '더하기' : '빼기'}
        >
          {isPlus ? '+' : '−'}
        </span>

        <span
          className={`px-3 py-1 rounded-full text-4xl sm:text-5xl lg:text-6xl font-black tabular-nums text-[var(--text-primary)] whitespace-nowrap ${
            demoHighlightPart === 'b' ? 'demo-circle-ring bg-yellow-100 text-slate-900' : ''
          }`}
        >
          {problem.b}
        </span>

        <span className="text-3xl sm:text-4xl lg:text-5xl font-black text-[var(--text-muted)] shrink-0">
          =
        </span>

        <span
          className={`min-w-[68px] sm:min-w-[80px] lg:min-w-[92px] h-14 sm:h-16 lg:h-20 px-3 rounded-2xl border-4 border-dashed flex items-center justify-center text-4xl sm:text-5xl lg:text-6xl font-black tabular-nums transition-colors shrink-0 ${
            done
              ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
              : selectedAnswer !== null
              ? 'border-blue-600 bg-blue-50 text-blue-700'
              : 'border-slate-300 bg-[var(--surface-subtle)] text-[var(--text-muted)]'
          } ${demoHighlightPart === 'ans' ? 'demo-circle-ring' : ''}`}
        >
          {selectedAnswer !== null ? selectedAnswer : '?'}
        </span>
      </div>

      {/* Concrete Interactive Counters (1:1 correspondence) */}
      <div className="mt-5 pt-4 border-t border-[var(--border-hairline)] flex flex-col items-center gap-3">
        <div className="flex items-center justify-center gap-5 flex-wrap">
          {/* Group A */}
          <div className="flex flex-wrap justify-center gap-1.5 max-w-[260px]">
            {Array.from({ length: problem.a }).map((_, i) => {
              const isCrossedOut = !isPlus && i >= problem.a - problem.b;
              const orderIdx = countedIndices.indexOf(i);
              const isCounted = orderIdx !== -1;

              return (
                <button
                  key={`a-${i}`}
                  type="button"
                  onClick={() => !isCrossedOut && handleBeadTap(i)}
                  disabled={isCrossedOut}
                  className={`p-0.5 rounded-full transition-transform ${
                    isCrossedOut
                      ? 'opacity-70 cursor-default'
                      : 'cursor-pointer hover:scale-110 active:scale-95'
                  }`}
                  aria-label={
                    isCrossedOut
                      ? '지워진 구슬'
                      : `구슬 하나 세기`
                  }
                >
                  <CounterBeadSvg
                    variant={isCrossedOut ? 'minusCross' : 'plusA'}
                    counted={isCounted}
                    numberLabel={isCounted ? orderIdx + 1 : undefined}
                  />
                </button>
              );
            })}
          </div>

          {/* Group B for Addition */}
          {isPlus && problem.b > 0 && (
            <>
              <span className="text-2xl font-black text-[var(--text-muted)]">+</span>
              <div className="flex flex-wrap justify-center gap-1.5 max-w-[260px]">
                {Array.from({ length: problem.b }).map((_, i) => {
                  const globalIdx = problem.a + i;
                  const orderIdx = countedIndices.indexOf(globalIdx);
                  const isCounted = orderIdx !== -1;
                  return (
                    <button
                      key={`b-${i}`}
                      type="button"
                      onClick={() => handleBeadTap(globalIdx)}
                      className="p-0.5 rounded-full cursor-pointer transition-transform hover:scale-110 active:scale-95"
                      aria-label="주황 구슬 하나 세기"
                    >
                      <CounterBeadSvg
                        variant="plusB"
                        counted={isCounted}
                        numberLabel={isCounted ? orderIdx + 1 : undefined}
                      />
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        <div className="flex items-center justify-center gap-3 flex-wrap">
          <span className="text-sm font-semibold text-[var(--text-muted)]">
            {isPlus
              ? '구슬을 손가락으로 하나씩 눌러 세어 보세요'
              : `전체 ${problem.a}개에서 ${problem.b}개를 덜어내요`}
          </span>
          <button
            type="button"
            onClick={onSpeakProblem}
            className="tactile-key inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--surface-subtle)] hover:bg-slate-200 text-[var(--text-primary)] font-bold text-sm sm:text-base whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Volume2 className="w-5 h-5 text-[var(--accent-plus)]" />
            <span>문제 다시 듣기</span>
          </button>
        </div>
      </div>
    </div>
  );
};
