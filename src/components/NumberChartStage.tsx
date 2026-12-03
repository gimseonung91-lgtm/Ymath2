import React from 'react';
import { MathProblem } from '../types';
import { FrogMascot } from './MathIllustrations';

interface NumberChartStageProps {
  problem: MathProblem;
  hopPos: number;
  hopsDone: number;
  done: boolean;
  hintAnswer: number | null;
  demoCircleNum?: number | null;
  jumping: boolean;
  onPickAnswer: (n: number) => void;
}

export const NumberChartStage: React.FC<NumberChartStageProps> = ({
  problem,
  hopPos,
  hopsDone,
  done,
  hintAnswer,
  demoCircleNum = null,
  jumping,
  onPickAnswer,
}) => {
  const isPlus = problem.op === 'plus';
  const showZeroDock = true; // Always show 0 dock so 0+a and a-a=0 are always tangible

  const renderTile = (n: number, extraClass = '') => {
    const isStart = n === problem.a;
    const inPath = isPlus
      ? n > problem.a && n <= problem.a + hopsDone
      : n < problem.a && n >= problem.a - hopsDone;
    const isHere = n === hopPos;
    const isDemoCircle = demoCircleNum === n;
    const isGlow = (done && n === problem.ans) || hintAnswer === n || isDemoCircle;
    const hopStepNumber = Math.abs(n - problem.a);

    let tileStyle =
      'bg-[var(--surface-card)] border-[var(--border-hairline)] text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]';
    if (inPath) {
      tileStyle = isPlus
        ? 'bg-blue-100 border-blue-400 text-blue-950'
        : 'bg-orange-100 border-orange-400 text-orange-950';
    }
    if (isStart) {
      tileStyle = 'bg-emerald-600 border-emerald-800 text-white';
    }
    if (isGlow) {
      tileStyle = 'bg-yellow-300 border-yellow-600 text-slate-900 animate-hint-ring';
    }

    return (
      <button
        key={n}
        type="button"
        onClick={() => onPickAnswer(n)}
        className={`relative tactile-key rounded-xl border-2 flex flex-col items-center justify-center font-black tabular-nums min-h-[58px] sm:min-h-[64px] text-xl sm:text-2xl cursor-pointer select-none ${tileStyle} ${
          isHere ? 'ring-4 ring-slate-900/80 scale-[1.04] z-10' : ''
        } ${isDemoCircle ? 'demo-circle-ring !rounded-full' : ''} ${extraClass}`}
        aria-label={`수배열표 숫자 ${n}${isStart ? ' (출발)' : ''}`}
      >
        {/* Step hop counter badge */}
        {inPath && hopStepNumber > 0 && (
          <span
            className={`absolute -top-2 -right-1.5 text-[11px] font-extrabold px-1.5 py-0.5 rounded-full text-white shadow-sm ${
              isPlus ? 'bg-blue-600' : 'bg-orange-600'
            }`}
          >
            {isPlus ? `+${hopStepNumber}` : `-${hopStepNumber}`}
          </span>
        )}

        {/* Start badge */}
        {isStart && (
          <span className="text-[10px] font-bold leading-none mb-0.5 opacity-95">
            출발
          </span>
        )}

        <span>{n}</span>

        {/* Mini frog mascot on current position */}
        {isHere && (
          <span
            className={`absolute -top-5 -left-2 pointer-events-none ${
              jumping ? 'animate-frog-hop' : ''
            }`}
          >
            <FrogMascot className="w-8 h-8 drop-shadow-sm" mood={jumping ? 'jumping' : 'happy'} />
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="w-full space-y-3">
      {/* Zero start dock + direction reminder */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        {showZeroDock && (
          <div className="flex items-center gap-2">
            {renderTile(0, 'px-5 min-w-[78px]')}
            <span className="text-sm font-bold text-[var(--text-muted)]">
              0 (아무것도 없는 자리)
            </span>
          </div>
        )}
        <span className="text-sm font-bold text-[var(--text-muted)]">
          {isPlus ? '오른쪽으로 한 칸씩 커져요 →' : '← 왼쪽으로 한 칸씩 작아져요'}
        </span>
      </div>

      {/* 1 to 20 standard 10-column grid */}
      <div className="grid grid-cols-5 lg:grid-cols-10 gap-2 pt-2">
        {Array.from({ length: 20 }).map((_, idx) => renderTile(idx + 1))}
      </div>
    </div>
  );
};
