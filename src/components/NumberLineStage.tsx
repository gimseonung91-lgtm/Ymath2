import React from 'react';
import { MathProblem } from '../types';
import { FrogNumberLineGroup } from './MathIllustrations';

interface NumberLineStageProps {
  problem: MathProblem;
  hopPos: number;
  hopsDone: number;
  done: boolean;
  hintAnswer: number | null;
  demoCircleNum?: number | null;
  jumping: boolean;
  highContrast: boolean;
  onPickAnswer: (n: number) => void;
}

const NL = { x0: 62, x1: 938, y: 146 };
const nlX = (n: number) => NL.x0 + ((NL.x1 - NL.x0) * n) / 10;

export const NumberLineStage: React.FC<NumberLineStageProps> = ({
  problem,
  hopPos,
  hopsDone,
  done,
  hintAnswer,
  demoCircleNum = null,
  jumping,
  highContrast,
  onPickAnswer,
}) => {
  const isPlus = problem.op === 'plus';
  const arcColor = isPlus ? '#2563eb' : '#ea580c';

  return (
    <div className="w-full">
      {/* Direction cue banner */}
      <div className="flex items-center justify-between px-3 py-1.5 mb-2 text-sm font-bold rounded-xl bg-[var(--surface-subtle)] text-[var(--text-muted)]">
        <span className={!isPlus ? 'text-[var(--accent-minus)]' : ''}>
          ← 왼쪽으로 가면 작아져요 (−)
        </span>
        <span className={isPlus ? 'text-[var(--accent-plus)]' : ''}>
          오른쪽으로 가면 커져요 (+) →
        </span>
      </div>

      <div
        className={`rounded-2xl overflow-hidden border ${
          highContrast
            ? 'bg-slate-900 border-slate-600'
            : 'bg-gradient-to-b from-sky-50 via-cyan-50/70 to-emerald-50/60 border-[var(--border-hairline)]'
        }`}
      >
        <svg
          viewBox="0 0 1000 245"
          className="w-full h-auto block select-none touch-manipulation"
          role="img"
          aria-label="0부터 10까지의 연못 징검다리 수직선"
        >
          <defs>
            <marker
              id="nl-arrow-line"
              markerWidth="10"
              markerHeight="10"
              refX="6"
              refY="5"
              orient="auto"
            >
              <path d="M0,0 L10,5 L0,10 z" fill={highContrast ? '#e2e8f0' : '#334155'} />
            </marker>
            <marker
              id="nl-arrow-plus"
              markerWidth="8"
              markerHeight="8"
              refX="5"
              refY="4"
              orient="auto"
            >
              <path d="M0,0 L8,4 L0,8 z" fill="#2563eb" />
            </marker>
            <marker
              id="nl-arrow-minus"
              markerWidth="8"
              markerHeight="8"
              refX="5"
              refY="4"
              orient="auto"
            >
              <path d="M0,0 L8,4 L0,8 z" fill="#ea580c" />
            </marker>
          </defs>

          {/* Soft pond water ripples */}
          {!highContrast && (
            <g opacity="0.45">
              <path
                d="M40 198 Q140 190 240 198 T440 198 T640 198 T840 198 T970 198"
                fill="none"
                stroke="#bae6fd"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path
                d="M70 222 Q180 215 290 222 T510 222 T730 222 T940 222"
                fill="none"
                stroke="#cffafe"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </g>
          )}

          {/* Main number line track */}
          <line
            x1={NL.x0 - 32}
            y1={NL.y}
            x2={NL.x1 + 32}
            y2={NL.y}
            stroke={highContrast ? '#e2e8f0' : '#334155'}
            strokeWidth="5"
            strokeLinecap="round"
            markerEnd="url(#nl-arrow-line)"
          />

          {/* Hop arcs */}
          {Array.from({ length: hopsDone }).map((_, i) => {
            const from = isPlus ? problem.a + i : problem.a - i;
            const to = isPlus ? from + 1 : from - 1;
            if (to < 0 || to > 10) return null;
            const xFrom = nlX(from);
            const xTo = nlX(to);
            const mx = (xFrom + xTo) / 2;
            const isLatest = i === hopsDone - 1;
            return (
              <g key={`arc-${i}`}>
                <path
                  d={`M${xFrom},${NL.y - 12} Q${mx},${NL.y - 84} ${xTo},${NL.y - 14}`}
                  fill="none"
                  stroke={arcColor}
                  strokeWidth={isLatest ? '5.5' : '4'}
                  strokeDasharray={isLatest ? 'none' : '6 5'}
                  strokeLinecap="round"
                  markerEnd={`url(#nl-arrow-${problem.op})`}
                />
                <circle cx={mx} cy={NL.y - 54} r="13" fill={arcColor} />
                <text
                  x={mx}
                  y={NL.y - 49}
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="800"
                  fill="#ffffff"
                >
                  {isPlus ? '+1' : '−1'}
                </text>
              </g>
            );
          })}

          {/* Stepping stone / Lily pad numbers 0..10 */}
          {Array.from({ length: 11 }).map((_, n) => {
            const x = nlX(n);
            const isStart = n === problem.a;
            const isHere = n === hopPos;
            const isDemoCircle = demoCircleNum === n;
            const isGoalGlow = (done && n === problem.ans) || hintAnswer === n || isDemoCircle;

            let padFill = highContrast ? '#1e293b' : '#ffffff';
            let padStroke = highContrast ? '#94a3b8' : '#86efac';
            let numFill = highContrast ? '#ffffff' : '#162338';

            if (isStart) {
              padFill = '#16a34a';
              padStroke = '#14532d';
              numFill = '#ffffff';
            }
            if (isHere && hopsDone > 0 && !isStart) {
              padFill = isPlus ? '#dbeafe' : '#ffedd5';
              padStroke = arcColor;
            }
            if (isGoalGlow) {
              padFill = '#fef08a';
              padStroke = '#ca8a04';
              numFill = '#162338';
            }

            return (
              <g
                key={`pad-${n}`}
                className="cursor-pointer"
                onClick={() => onPickAnswer(n)}
                role="button"
                tabIndex={0}
                aria-label={`숫자 ${n} 선택`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onPickAnswer(n);
                  }
                }}
              >
                {/* Tick mark */}
                <line
                  x1={x}
                  y1={NL.y - 12}
                  x2={x}
                  y2={NL.y + 12}
                  stroke={highContrast ? '#e2e8f0' : '#334155'}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />

                {/* Golden outer glow ring for hint / solved / demo circle */}
                {isGoalGlow && (
                  <circle
                    cx={x}
                    cy={NL.y + 48}
                    r="35"
                    fill="#fde047"
                    opacity="0.72"
                  />
                )}
                {isDemoCircle && (
                  <circle
                    cx={x}
                    cy={NL.y + 48}
                    r="38"
                    fill="none"
                    stroke="#eab308"
                    strokeWidth="4.5"
                    strokeDasharray="7 5"
                  />
                )}

                {/* Lily pad notch / stone circle */}
                <circle
                  cx={x}
                  cy={NL.y + 48}
                  r="27"
                  fill={padFill}
                  stroke={padStroke}
                  strokeWidth={isHere || isGoalGlow ? '4' : '2.8'}
                />

                {/* Start label */}
                {isStart && (
                  <text
                    x={x}
                    y={NL.y + 88}
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="800"
                    fill={highContrast ? '#4ade80' : '#15803d'}
                  >
                    출발
                  </text>
                )}

                {/* Number label */}
                <text
                  x={x}
                  y={NL.y + 57}
                  textAnchor="middle"
                  fontSize="26"
                  fontWeight="900"
                  fill={numFill}
                  className="tabular-nums"
                >
                  {n}
                </text>

                {/* Invisible larger hit target */}
                <rect
                  x={x - 41}
                  y={NL.y + 12}
                  width="82"
                  height="80"
                  rx="14"
                  fill="transparent"
                />
              </g>
            );
          })}

          {/* Frog Mascot sitting on current hop position */}
          <FrogNumberLineGroup
            x={nlX(hopPos)}
            y={NL.y - 36}
            jumping={jumping}
          />
        </svg>
      </div>
    </div>
  );
};
