import React from 'react';
import { ActivityType } from '../types';

export const ActivityIconSvg: React.FC<{ type: ActivityType; active?: boolean }> = ({
  type,
  active = false,
}) => {
  const stroke = active ? '#ffffff' : '#334155';
  if (type === 'practice') {
    return (
      <svg viewBox="0 0 32 32" className="w-5 h-5 shrink-0" aria-hidden="true">
        <path d="M4 20 H28" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M8 18 Q16 7 24 18" fill="none" stroke={active ? '#fde047' : '#2563eb'} strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="8" cy="20" r="2.5" fill={active ? '#fde047' : '#16a34a'} />
        <circle cx="24" cy="20" r="2.5" fill={active ? '#fde047' : '#2563eb'} />
      </svg>
    );
  }
  if (type === 'bond') {
    return (
      <svg viewBox="0 0 32 32" className="w-5 h-5 shrink-0" aria-hidden="true">
        <circle cx="16" cy="7" r="4.5" fill={active ? '#fde047' : '#16a34a'} />
        <circle cx="8" cy="24" r="4.5" fill={active ? '#93c5fd' : '#3b82f6'} />
        <circle cx="24" cy="24" r="4.5" fill={active ? '#fdba74' : '#f97316'} />
        <path d="M14 11 L10 20 M18 11 L22 20" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'tenframe') {
    return (
      <svg viewBox="0 0 32 32" className="w-5 h-5 shrink-0" aria-hidden="true">
        <rect x="4" y="8" width="24" height="16" rx="3" fill="none" stroke={stroke} strokeWidth="2.2" />
        <path d="M16 8 V24 M4 16 H28" stroke={stroke} strokeWidth="1.8" />
        <circle cx="10" cy="12" r="2.2" fill={active ? '#fde047' : '#2563eb'} />
        <circle cx="22" cy="12" r="2.2" fill={active ? '#fde047' : '#2563eb'} />
        <circle cx="10" cy="20" r="2.2" fill={active ? '#fdba74' : '#f97316'} />
      </svg>
    );
  }
  if (type === 'missing') {
    return (
      <svg viewBox="0 0 32 32" className="w-5 h-5 shrink-0" aria-hidden="true">
        <path d="M5 23 Q16 6 27 21" fill="none" stroke={stroke} strokeWidth="2.5" strokeDasharray="3 2.5" strokeLinecap="round" />
        <text x="16" y="19" textAnchor="middle" fontSize="12" fontWeight="900" fill={active ? '#fde047' : '#ea580c'}>
          ?
        </text>
      </svg>
    );
  }
  if (type === 'story') {
    return (
      <svg viewBox="0 0 32 32" className="w-5 h-5 shrink-0" aria-hidden="true">
        <rect x="5" y="6" width="11" height="20" rx="2" fill={active ? '#bfdbfe' : '#dbeafe'} stroke={stroke} strokeWidth="2" />
        <rect x="16" y="6" width="11" height="20" rx="2" fill={active ? '#fef08a' : '#eff6ff'} stroke={stroke} strokeWidth="2" />
        <path d="M8 12 H13 M8 17 H13 M19 12 H24" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  // balance
  return (
    <svg viewBox="0 0 32 32" className="w-5 h-5 shrink-0" aria-hidden="true">
      <path d="M16 7 V26 M10 26 H22 M6 12 H26" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M6 12 L4 18 H10 Z M26 12 L22 18 H28 Z" fill={active ? '#fde047' : '#3b82f6'} />
    </svg>
  );
};

/* ============ 이야기 장면 일러스트 (Story Scenes) ============ */
export type StoryTheme = 'pond' | 'apple' | 'butterfly' | 'duck';

export const StorySceneSvg: React.FC<{
  theme: StoryTheme;
  a: number;
  b: number;
  op: 'plus' | 'minus';
  highlightGroup?: 'a' | 'b' | null;
  highlightCountPos?: number | null;
}> = ({ theme, a, b, op, highlightGroup = null, highlightCountPos = null }) => {
  const renderItem = (
    idx: number,
    x: number,
    y: number,
    dimmed: boolean,
    isSecondGroup: boolean,
    isCircled: boolean
  ) => {
    const opacity = dimmed ? 0.32 : 1;
    const circleRing = isCircled ? (
      <circle
        cx="0"
        cy="1"
        r="17"
        fill="none"
        stroke="#eab308"
        strokeWidth="3.5"
        strokeDasharray="4 3"
      />
    ) : null;

    if (theme === 'apple') {
      const color = isSecondGroup ? '#f97316' : '#ef4444';
      return (
        <g key={idx} transform={`translate(${x}, ${y})`} opacity={opacity}>
          {circleRing}
          <path d="M0 -11 Q4 -18 9 -14 Q5 -9 0 -11 Z" fill="#22c55e" />
          <circle cx="0" cy="0" r="12" fill={color} stroke="#991b1b" strokeWidth="1.5" />
          <ellipse cx="-4" cy="-4" rx="3" ry="1.8" fill="#ffffff" opacity="0.45" />
          {dimmed && <path d="M-9 -9 L9 9 M9 -9 L-9 9" stroke="#dc2626" strokeWidth="3" strokeLinecap="round" />}
        </g>
      );
    }
    if (theme === 'butterfly') {
      const wing = isSecondGroup ? '#fb923c' : '#38bdf8';
      return (
        <g key={idx} transform={`translate(${x}, ${y})`} opacity={opacity}>
          {circleRing}
          <ellipse cx="-7" cy="-3" rx="7" ry="6" fill={wing} stroke="#1e293b" strokeWidth="1.4" />
          <ellipse cx="7" cy="-3" rx="7" ry="6" fill={wing} stroke="#1e293b" strokeWidth="1.4" />
          <ellipse cx="-5" cy="5" rx="5" ry="4" fill={wing} stroke="#1e293b" strokeWidth="1.4" />
          <ellipse cx="5" cy="5" rx="5" ry="4" fill={wing} stroke="#1e293b" strokeWidth="1.4" />
          <rect x="-1.8" y="-8" width="3.6" height="17" rx="1.8" fill="#334155" />
          {dimmed && <path d="M-9 -9 L9 9 M9 -9 L-9 9" stroke="#dc2626" strokeWidth="3" strokeLinecap="round" />}
        </g>
      );
    }
    if (theme === 'duck') {
      const body = isSecondGroup ? '#fb923c' : '#facc15';
      return (
        <g key={idx} transform={`translate(${x}, ${y})`} opacity={opacity}>
          {circleRing}
          <ellipse cx="0" cy="4" rx="11" ry="8" fill={body} stroke="#a16207" strokeWidth="1.4" />
          <circle cx="7" cy="-5" r="6.5" fill={body} stroke="#a16207" strokeWidth="1.4" />
          <path d="M12 -5 L17 -3 L12 -1 Z" fill="#ea580c" />
          <circle cx="9" cy="-6.5" r="1.4" fill="#0f172a" />
          {dimmed && <path d="M-9 -9 L9 9 M9 -9 L-9 9" stroke="#dc2626" strokeWidth="3" strokeLinecap="round" />}
        </g>
      );
    }
    // pond frogs
    const frogColor = isSecondGroup ? '#38bdf8' : '#4ade80';
    return (
      <g key={idx} transform={`translate(${x}, ${y})`} opacity={opacity}>
        {circleRing}
        <ellipse cx="0" cy="9" rx="14" ry="5" fill="#86efac" stroke="#16a34a" strokeWidth="1.4" />
        <ellipse cx="0" cy="2" rx="10" ry="8" fill={frogColor} stroke="#14532d" strokeWidth="1.5" />
        <circle cx="-5" cy="-6" r="3.5" fill={frogColor} stroke="#14532d" strokeWidth="1.3" />
        <circle cx="5" cy="-6" r="3.5" fill={frogColor} stroke="#14532d" strokeWidth="1.3" />
        <circle cx="-5" cy="-6" r="1.5" fill="#0f172a" />
        <circle cx="5" cy="-6" r="1.5" fill="#0f172a" />
        {dimmed && <path d="M-9 -9 L9 9 M9 -9 L-9 9" stroke="#dc2626" strokeWidth="3" strokeLinecap="round" />}
      </g>
    );
  };

  const bgGradient =
    theme === 'apple'
      ? 'from-amber-50 to-orange-50'
      : theme === 'butterfly'
      ? 'from-pink-50 to-sky-50'
      : 'from-sky-50 to-emerald-50';

  return (
    <div className={`rounded-2xl border border-[var(--border-hairline)] bg-gradient-to-b ${bgGradient} p-2 overflow-hidden`}>
      <svg viewBox="0 0 420 120" className="w-full h-auto block" aria-hidden="true">
        {/* Decorative backdrop */}
        {theme === 'pond' || theme === 'duck' ? (
          <path d="M10 102 Q105 94 210 102 T410 102" fill="none" stroke="#bae6fd" strokeWidth="5" strokeLinecap="round" />
        ) : (
          <path d="M10 102 H410" fill="none" stroke="#bbf7d0" strokeWidth="5" strokeLinecap="round" />
        )}

        {/* Group A */}
        {Array.from({ length: a }).map((_, i) => {
          const col = i % 5;
          const row = Math.floor(i / 5);
          const x = 38 + col * 36;
          const y = a > 5 ? 36 + row * 40 : 58;
          const dimmed = op === 'minus' && i >= a - b;
          const isCircled =
            highlightGroup === 'a' ||
            (!dimmed && highlightCountPos !== null && highlightCountPos === i + 1);
          return renderItem(i, x, y, dimmed, false, isCircled);
        })}

        {/* Divider arrow for plus */}
        {op === 'plus' && b > 0 && (
          <>
            <path d="M212 60 H232" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
            <path d="M226 52 L236 60 L226 68" fill="none" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            {Array.from({ length: b }).map((_, i) => {
              const col = i % 5;
              const row = Math.floor(i / 5);
              const x = 258 + col * 34;
              const y = b > 5 ? 36 + row * 40 : 58;
              const isCircled =
                highlightGroup === 'b' ||
                (highlightCountPos !== null && highlightCountPos === a + i + 1);
              return renderItem(100 + i, x, y, false, true, isCircled);
            })}
          </>
        )}
      </svg>
    </div>
  );
};

/* ============ 양팔 저울 일러스트 (Balance Scale) ============ */
export const BalanceScaleSvg: React.FC<{
  leftValue: number;
  rightValue: number | null;
  leftLabel: string;
  rightLabel: string;
  highContrast: boolean;
}> = ({ leftValue, rightValue, leftLabel, rightLabel, highContrast }) => {
  const diff = rightValue === null ? -leftValue : rightValue - leftValue;
  // Positive diff -> right heavier -> tilt clockwise (+10deg). Zero diff -> 0deg (balanced!)
  const tiltDeg = diff === 0 ? 0 : diff > 0 ? Math.min(11, diff * 2.4 + 3) : Math.max(-11, diff * 2.4 - 3);
  const isBalanced = rightValue !== null && rightValue === leftValue;

  const beamColor = isBalanced ? '#16a34a' : highContrast ? '#e2e8f0' : '#475569';

  return (
    <svg viewBox="0 0 460 225" className="w-full max-w-[460px] mx-auto h-auto block select-none" aria-hidden="true">
      {/* Pedestal Base */}
      <path d="M165 206 H295 L280 188 H180 Z" fill={highContrast ? '#334155' : '#cbd5e1'} stroke={beamColor} strokeWidth="2.5" />
      <rect x="222" y="64" width="16" height="126" rx="6" fill={highContrast ? '#475569' : '#94a3b8'} />

      {/* Balanced indicator halo */}
      {isBalanced && (
        <circle cx="230" cy="64" r="24" fill="#bbf7d0" opacity="0.8" />
      )}

      {/* Tilting Beam Group */}
      <g
        transform={`rotate(${tiltDeg} 230 64)`}
        style={{ transition: 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)' }}
      >
        {/* Main horizontal bar */}
        <rect x="70" y="58" width="320" height="12" rx="6" fill={beamColor} />
        <circle cx="230" cy="64" r="10" fill={isBalanced ? '#22c55e' : '#eab308'} stroke="#ffffff" strokeWidth="2.5" />

        {/* Left Pan (counter-rotated so it hangs straight!) */}
        <g transform={`translate(90, 64) rotate(${-tiltDeg})`}>
          <line x1="0" y1="0" x2="-34" y2="56" stroke={beamColor} strokeWidth="2.5" />
          <line x1="0" y1="0" x2="34" y2="56" stroke={beamColor} strokeWidth="2.5" />
          <path d="M-46 56 H46 C42 78, -42 78, -46 56 Z" fill="#dbeafe" stroke="#2563eb" strokeWidth="3" />
          <rect x="-44" y="18" width="88" height="36" rx="12" fill="#ffffff" stroke="#2563eb" strokeWidth="2.5" />
          <text x="0" y="42" textAnchor="middle" fontSize="19" fontWeight="900" fill="#1e3a8a">
            {leftLabel}
          </text>
        </g>

        {/* Right Pan (counter-rotated so it hangs straight!) */}
        <g transform={`translate(370, 64) rotate(${-tiltDeg})`}>
          <line x1="0" y1="0" x2="-34" y2="56" stroke={beamColor} strokeWidth="2.5" />
          <line x1="0" y1="0" x2="34" y2="56" stroke={beamColor} strokeWidth="2.5" />
          <path
            d="M-46 56 H46 C42 78, -42 78, -46 56 Z"
            fill={isBalanced ? '#dcfce7' : '#ffedd5'}
            stroke={isBalanced ? '#16a34a' : '#ea580c'}
            strokeWidth="3"
          />
          <rect
            x="-44"
            y="18"
            width="88"
            height="36"
            rx="12"
            fill={isBalanced ? '#f0fdf4' : '#ffffff'}
            stroke={isBalanced ? '#16a34a' : '#ea580c'}
            strokeWidth="2.5"
          />
          <text
            x="0"
            y="42"
            textAnchor="middle"
            fontSize="19"
            fontWeight="900"
            fill={isBalanced ? '#15803d' : '#9a3412'}
          >
            {rightLabel}
          </text>
        </g>
      </g>

      {/* Center equals badge */}
      <text
        x="230"
        y="152"
        textAnchor="middle"
        fontSize="26"
        fontWeight="900"
        fill={isBalanced ? '#16a34a' : highContrast ? '#fde047' : '#64748b'}
      >
        {isBalanced ? '= 똑같아요!' : diff < 0 ? '>' : '<'}
      </text>
    </svg>
  );
};
