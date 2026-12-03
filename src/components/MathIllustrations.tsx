import React from 'react';

interface FrogProps {
  className?: string;
  mood?: 'happy' | 'jumping' | 'cheering' | 'calm';
}

export const FrogMascot: React.FC<FrogProps> = ({ className = 'w-14 h-14', mood = 'happy' }) => {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      {/* Soft shadow */}
      <ellipse cx="60" cy="106" rx="34" ry="8" fill="#166534" opacity="0.16" />

      {/* Back legs */}
      {mood === 'jumping' ? (
        <>
          <path d="M28 84 C16 96, 18 110, 32 108 C38 106, 40 94, 42 86 Z" fill="#15803d" />
          <path d="M92 84 C104 96, 102 110, 88 108 C82 106, 80 94, 78 86 Z" fill="#15803d" />
        </>
      ) : (
        <>
          <ellipse cx="29" cy="92" rx="14" ry="10" fill="#15803d" />
          <ellipse cx="91" cy="92" rx="14" ry="10" fill="#15803d" />
          <ellipse cx="24" cy="99" rx="9" ry="5" fill="#22c55e" />
          <ellipse cx="96" cy="99" rx="9" ry="5" fill="#22c55e" />
        </>
      )}

      {/* Body */}
      <ellipse cx="60" cy="76" rx="36" ry="27" fill="#22c55e" />
      {/* Cream belly */}
      <ellipse cx="60" cy="81" rx="24" ry="18" fill="#dcfce7" />

      {/* Front arms */}
      {mood === 'cheering' ? (
        <>
          <path d="M30 68 C16 52, 16 38, 25 36 C31 35, 34 49, 38 64 Z" fill="#22c55e" />
          <path d="M90 68 C104 52, 104 38, 95 36 C89 35, 86 49, 82 64 Z" fill="#22c55e" />
        </>
      ) : (
        <>
          <path d="M36 74 L31 97" stroke="#16a34a" strokeWidth="9" strokeLinecap="round" />
          <path d="M84 74 L89 97" stroke="#16a34a" strokeWidth="9" strokeLinecap="round" />
          <circle cx="31" cy="99" r="5" fill="#4ade80" />
          <circle cx="89" cy="99" r="5" fill="#4ade80" />
        </>
      )}

      {/* Head */}
      <ellipse cx="60" cy="48" rx="34" ry="24" fill="#4ade80" />

      {/* Eye bumps */}
      <circle cx="40" cy="29" r="14" fill="#4ade80" />
      <circle cx="80" cy="29" r="14" fill="#4ade80" />

      {/* Eye whites */}
      <circle cx="40" cy="29" r="10.5" fill="#ffffff" />
      <circle cx="80" cy="29" r="10.5" fill="#ffffff" />

      {/* Pupils */}
      {mood === 'calm' ? (
        <>
          <path d="M33 30 Q40 35 47 30" fill="none" stroke="#1e293b" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M73 30 Q80 35 87 30" fill="none" stroke="#1e293b" strokeWidth="3.2" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="41.5" cy="29" r="5.5" fill="#0f172a" />
          <circle cx="81.5" cy="29" r="5.5" fill="#0f172a" />
          <circle cx="43.5" cy="26.8" r="2.2" fill="#ffffff" />
          <circle cx="83.5" cy="26.8" r="2.2" fill="#ffffff" />
        </>
      )}

      {/* Rosy cheeks */}
      <ellipse cx="32" cy="49" rx="6.5" ry="4" fill="#fb7185" opacity="0.55" />
      <ellipse cx="88" cy="49" rx="6.5" ry="4" fill="#fb7185" opacity="0.55" />

      {/* Smile */}
      {mood === 'cheering' ? (
        <path d="M45 48 Q60 63 75 48 Z" fill="#ef4444" stroke="#14532d" strokeWidth="2.5" strokeLinejoin="round" />
      ) : (
        <path d="M44 48 Q60 60 76 48" fill="none" stroke="#14532d" strokeWidth="3.5" strokeLinecap="round" />
      )}
    </svg>
  );
};

// Reusable SVG <g> frog for rendering directly inside the SVG Number Line
export const FrogNumberLineGroup: React.FC<{ x: number; y: number; jumping: boolean }> = ({ x, y, jumping }) => {
  return (
    <g
      transform={`translate(${x}, ${y})`}
      style={{ transition: 'transform 0.42s cubic-bezier(0.16, 1, 0.3, 1)' }}
    >
      <g className={jumping ? 'animate-frog-hop' : ''}>
        {/* Shadow on lily pad */}
        <ellipse cx="0" cy="24" rx="22" ry="5" fill="#14532d" opacity="0.22" />
        {/* Hind legs */}
        <ellipse cx="-18" cy="14" rx="9" ry="7" fill="#15803d" />
        <ellipse cx="18" cy="14" rx="9" ry="7" fill="#15803d" />
        {/* Body */}
        <ellipse cx="0" cy="6" rx="22" ry="17" fill="#22c55e" stroke="#14532d" strokeWidth="2" />
        <ellipse cx="0" cy="10" rx="14" ry="11" fill="#dcfce7" />
        {/* Head */}
        <ellipse cx="0" cy="-11" rx="21" ry="14" fill="#4ade80" stroke="#14532d" strokeWidth="2" />
        {/* Eye bumps */}
        <circle cx="-12" cy="-22" r="9" fill="#4ade80" stroke="#14532d" strokeWidth="2" />
        <circle cx="12" cy="-22" r="9" fill="#4ade80" stroke="#14532d" strokeWidth="2" />
        <circle cx="-12" cy="-22" r="6.2" fill="#ffffff" />
        <circle cx="12" cy="-22" r="6.2" fill="#ffffff" />
        <circle cx="-11" cy="-22" r="3.4" fill="#0f172a" />
        <circle cx="13" cy="-22" r="3.4" fill="#0f172a" />
        <circle cx="-9.8" cy="-23.3" r="1.3" fill="#ffffff" />
        <circle cx="14.2" cy="-23.3" r="1.3" fill="#ffffff" />
        {/* Cheeks & Smile */}
        <ellipse cx="-15" cy="-9" rx="4" ry="2.5" fill="#fb7185" opacity="0.65" />
        <ellipse cx="15" cy="-9" rx="4" ry="2.5" fill="#fb7185" opacity="0.65" />
        <path d="M-9 -9 Q0 -2 9 -9" fill="none" stroke="#14532d" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </g>
  );
};

export const StarTokenSvg: React.FC<{ filled: boolean; className?: string }> = ({
  filled,
  className = 'w-7 h-7',
}) => (
  <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
    <path
      d="M20 3.5 L24.9 13.4 L35.8 15 L27.9 22.7 L29.8 33.6 L20 28.4 L10.2 33.6 L12.1 22.7 L4.2 15 L15.1 13.4 Z"
      fill={filled ? '#facc15' : '#e2e8f0'}
      stroke={filled ? '#ca8a04' : '#cbd5e1'}
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    {filled && (
      <path
        d="M20 7.5 L22.5 13 L20 18 L17.5 13 Z"
        fill="#fef08a"
        opacity="0.7"
      />
    )}
  </svg>
);

export const ScheduleIconSvg: React.FC<{ step: 0 | 1 | 2 | 3; active: boolean; done: boolean }> = ({
  step,
  active,
  done,
}) => {
  const stroke = done ? '#15803d' : active ? '#1e293b' : '#64748b';
  if (step === 0) {
    // 문제 보기 (Magnifier + number card)
    return (
      <svg viewBox="0 0 40 40" className="w-8 h-8 mx-auto" aria-hidden="true">
        <rect x="6" y="7" width="20" height="24" rx="4" fill="#fff" stroke={stroke} strokeWidth="2.5" />
        <path d="M11 15 H21 M11 21 H17" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="26" cy="24" r="7.5" fill="#bae6fd" stroke={stroke} strokeWidth="2.5" />
        <path d="M31.5 29.5 L36 34" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }
  if (step === 1) {
    // 뛰어 보기 (Jumping frog arc)
    return (
      <svg viewBox="0 0 40 40" className="w-8 h-8 mx-auto" aria-hidden="true">
        <path d="M7 29 Q20 8 33 27" fill="none" stroke="#2563eb" strokeWidth="2.8" strokeDasharray="4 3" strokeLinecap="round" />
        <circle cx="20" cy="14" r="7" fill="#4ade80" stroke={stroke} strokeWidth="2.2" />
        <circle cx="17.5" cy="12.5" r="1.5" fill="#0f172a" />
        <circle cx="22.5" cy="12.5" r="1.5" fill="#0f172a" />
        <ellipse cx="9" cy="31" rx="6" ry="3" fill="#86efac" stroke={stroke} strokeWidth="1.8" />
        <ellipse cx="31" cy="31" rx="6" ry="3" fill="#86efac" stroke={stroke} strokeWidth="1.8" />
      </svg>
    );
  }
  if (step === 2) {
    // 답 고르기 (Number tile + pointer)
    return (
      <svg viewBox="0 0 40 40" className="w-8 h-8 mx-auto" aria-hidden="true">
        <rect x="7" y="7" width="26" height="26" rx="6" fill="#fef08a" stroke={stroke} strokeWidth="2.5" />
        <text x="20" y="25" textAnchor="middle" fontSize="16" fontWeight="900" fill={stroke}>
          5
        </text>
      </svg>
    );
  }
  // 확인하기 (Sparkle Check)
  return (
    <svg viewBox="0 0 40 40" className="w-8 h-8 mx-auto" aria-hidden="true">
      <circle cx="20" cy="20" r="14" fill={done ? '#22c55e' : '#dcfce7'} stroke={stroke} strokeWidth="2.5" />
      <path
        d="M13 20.5 L18 25.5 L28 14.5"
        fill="none"
        stroke={done ? '#ffffff' : stroke}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export const MoodCharacterSvg: React.FC<{ mood: 'good' | 'soso' | 'bad'; className?: string }> = ({
  mood,
  className = 'w-20 h-20',
}) => {
  const palette = {
    good: { bg: '#dcfce7', face: '#4ade80', cheek: '#fb7185', ring: '#22c55e' },
    soso: { bg: '#fef9c3', face: '#fde047', cheek: '#fb923c', ring: '#eab308' },
    bad: { bg: '#ede9fe', face: '#c4b5fd', cheek: '#818cf8', ring: '#7c3aed' },
  }[mood];

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <circle cx="50" cy="50" r="44" fill={palette.bg} stroke={palette.ring} strokeWidth="3" />
      {/* Cute frog/buddy ears */}
      <circle cx="32" cy="26" r="12" fill={palette.face} />
      <circle cx="68" cy="26" r="12" fill={palette.face} />
      {/* Main face */}
      <circle cx="50" cy="54" r="30" fill={palette.face} />
      {/* Eyes */}
      <circle cx="33" cy="28" r="7" fill="#ffffff" />
      <circle cx="67" cy="28" r="7" fill="#ffffff" />
      {mood === 'bad' ? (
        <>
          <path d="M29 29 Q33 25 37 29" fill="none" stroke="#1e293b" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M63 29 Q67 25 71 29" fill="none" stroke="#1e293b" strokeWidth="2.6" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="33.5" cy="28" r="3.8" fill="#0f172a" />
          <circle cx="67.5" cy="28" r="3.8" fill="#0f172a" />
          <circle cx="35" cy="26.5" r="1.4" fill="#ffffff" />
          <circle cx="69" cy="26.5" r="1.4" fill="#ffffff" />
        </>
      )}
      {/* Cheeks */}
      <ellipse cx="32" cy="55" rx="5.5" ry="3.2" fill={palette.cheek} opacity="0.55" />
      <ellipse cx="68" cy="55" rx="5.5" ry="3.2" fill={palette.cheek} opacity="0.55" />
      {/* Mouth */}
      {mood === 'good' && (
        <path d="M36 55 Q50 69 64 55" fill="none" stroke="#14532d" strokeWidth="3.5" strokeLinecap="round" />
      )}
      {mood === 'soso' && (
        <path d="M39 58 L61 58" fill="none" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
      )}
      {mood === 'bad' && (
        <path d="M38 62 Q50 53 62 62" fill="none" stroke="#312e81" strokeWidth="3.5" strokeLinecap="round" />
      )}
    </svg>
  );
};

export const FirstBookSvg: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 44 44" className={className} aria-hidden="true">
    <rect x="6" y="8" width="16" height="28" rx="3" fill="#dbeafe" stroke="#2563eb" strokeWidth="2.4" />
    <rect x="22" y="8" width="16" height="28" rx="3" fill="#eff6ff" stroke="#2563eb" strokeWidth="2.4" />
    <path d="M10 15 H18 M10 21 H18 M26 15 H34 M26 21 H34" stroke="#3b82f6" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

export const GiftRewardSvg: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 44 44" className={className} aria-hidden="true">
    <rect x="8" y="18" width="28" height="20" rx="4" fill="#fef08a" stroke="#ca8a04" strokeWidth="2.4" />
    <rect x="6" y="12" width="32" height="8" rx="3" fill="#fde047" stroke="#ca8a04" strokeWidth="2.4" />
    <rect x="19" y="12" width="6" height="26" fill="#f97316" />
    <path d="M22 12 C16 4, 10 8, 16 12 M22 12 C28 4, 34 8, 28 12" fill="none" stroke="#ea580c" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);

export const CounterBeadSvg: React.FC<{
  variant: 'plusA' | 'plusB' | 'minusCross';
  numberLabel?: number;
  counted?: boolean;
}> = ({ variant, numberLabel, counted }) => {
  const fill =
    variant === 'plusA'
      ? '#3b82f6'
      : variant === 'plusB'
      ? '#f97316'
      : '#cbd5e1';
  const rim =
    variant === 'plusA'
      ? '#1d4ed8'
      : variant === 'plusB'
      ? '#c2410c'
      : '#94a3b8';

  return (
    <svg viewBox="0 0 44 44" className="w-10 h-10" aria-hidden="true">
      <circle
        cx="22"
        cy="22"
        r="17"
        fill={fill}
        stroke={counted ? '#facc15' : rim}
        strokeWidth={counted ? '4' : '2.4'}
      />
      {/* Gloss highlight */}
      {variant !== 'minusCross' && (
        <ellipse cx="16" cy="14" rx="5.5" ry="3" fill="#ffffff" opacity="0.45" transform="rotate(-25 16 14)" />
      )}
      {variant === 'minusCross' && (
        <path
          d="M14 14 L30 30 M30 14 L14 30"
          stroke="#ef4444"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
      )}
      {counted && numberLabel !== undefined && variant !== 'minusCross' && (
        <text
          x="22"
          y="27"
          textAnchor="middle"
          fontSize="15"
          fontWeight="900"
          fill="#ffffff"
        >
          {numberLabel}
        </text>
      )}
    </svg>
  );
};

export const TrophyCelebrationSvg: React.FC<{ className?: string }> = ({ className = 'w-32 h-32 mx-auto' }) => (
  <svg viewBox="0 0 140 140" className={className} aria-hidden="true">
    {/* Sparkles */}
    <path d="M25 32 L28 24 L31 32 L39 35 L31 38 L28 46 L25 38 L17 35 Z" fill="#facc15" />
    <path d="M112 28 L114 22 L116 28 L122 30 L116 32 L114 38 L112 32 L106 30 Z" fill="#38bdf8" />
    <circle cx="22" cy="82" r="4" fill="#4ade80" />
    <circle cx="118" cy="76" r="4.5" fill="#fb923c" />
    {/* Trophy handles */}
    <path d="M40 42 C22 42, 22 68, 43 68" fill="none" stroke="#eab308" strokeWidth="7" strokeLinecap="round" />
    <path d="M100 42 C118 42, 118 68, 97 68" fill="none" stroke="#eab308" strokeWidth="7" strokeLinecap="round" />
    {/* Trophy cup */}
    <path
      d="M40 34 H100 V58 C100 79, 86 92, 70 92 C54 92, 40 79, 40 58 Z"
      fill="#facc15"
      stroke="#ca8a04"
      strokeWidth="3.5"
    />
    {/* Stem & Base */}
    <rect x="63" y="92" width="14" height="18" fill="#eab308" />
    <rect x="44" y="108" width="52" height="14" rx="5" fill="#ca8a04" />
    {/* Star in center */}
    <path
      d="M70 46 L74.2 54.6 L83.6 56 L76.8 62.6 L78.4 72 L70 67.5 L61.6 72 L63.2 62.6 L56.4 56 L65.8 54.6 Z"
      fill="#ffffff"
    />
  </svg>
);

export const BreathingLotusSvg: React.FC<{ inhale: boolean }> = ({ inhale }) => (
  <div className="relative flex items-center justify-center w-52 h-52 mx-auto my-4">
    <div
      className={`absolute inset-4 rounded-full bg-violet-200/60 transition-transform duration-[4000ms] ease-in-out ${
        inhale ? 'scale-110' : 'scale-75'
      }`}
    />
    <div
      className={`relative w-36 h-36 rounded-full flex flex-col items-center justify-center shadow-lg transition-transform duration-[4000ms] ease-in-out ${
        inhale ? 'scale-110 bg-violet-500' : 'scale-75 bg-indigo-400'
      }`}
    >
      <FrogMascot className="w-16 h-16" mood="calm" />
      <span className="text-white font-extrabold text-lg mt-1">
        {inhale ? '들이쉬어요' : '내쉬어요'}
      </span>
    </div>
  </div>
);
