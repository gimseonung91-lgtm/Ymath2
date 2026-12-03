import React from 'react';
import { WorksheetQuestion } from '../../types';

interface PrintDiagramProps {
  q: WorksheetQuestion;
  maxNum: 5 | 10;
  includeVisuals: boolean;
  compact?: boolean;
}

export const WorksheetPrintDiagram: React.FC<PrintDiagramProps> = ({
  q,
  maxNum,
  includeVisuals,
  compact = false,
}) => {
  /* 1. 수직선 덧셈·뺄셈 & 몇 칸 뛰었을까? */
  if (q.category === 'line' || q.category === 'missing') {
    const startVal = q.category === 'line' ? q.a ?? 0 : q.start ?? 0;
    const endVal = q.category === 'missing' ? q.end ?? 0 : null;
    const isPlus = q.op !== 'minus';

    const eqBlock = (
      <div
        className={`flex items-center gap-2 font-black tabular-nums text-slate-900 shrink-0 ${
          compact ? 'text-xl' : 'text-2xl min-w-[148px]'
        }`}
      >
        {q.category === 'line' ? (
          <>
            <span>{q.a}</span>
            <span>{isPlus ? '+' : '−'}</span>
            <span>{q.b}</span>
            <span>=</span>
            <span
              className={`inline-block border-2 border-slate-800 rounded-lg bg-white ${
                compact ? 'w-10 h-8' : 'w-12 h-10'
              }`}
            />
          </>
        ) : (
          <>
            <span>{q.start}</span>
            <span>{isPlus ? '+' : '−'}</span>
            <span
              className={`inline-block border-2 border-slate-800 rounded-lg bg-white ${
                compact ? 'w-10 h-8' : 'w-12 h-10'
              }`}
            />
            <span>=</span>
            <span>{q.end}</span>
          </>
        )}
      </div>
    );

    const svgBlock = includeVisuals && (
      <svg
        viewBox="0 0 540 84"
        className={`w-full block ${compact ? 'h-[54px]' : 'h-[66px] flex-1'}`}
        aria-hidden="true"
      >
        <text x="12" y="14" fontSize="11.5" fontWeight="700" fill="#475569">
          {isPlus ? '→ 오른쪽으로 뛰어요 (+)' : '← 왼쪽으로 뛰어요 (−)'}
        </text>
        <line x1="22" y1="40" x2="518" y2="40" stroke="#1e293b" strokeWidth="2.5" />
        {Array.from({ length: maxNum + 1 }).map((_, n) => {
          const x = 32 + ((500 - 32) * n) / maxNum;
          const isStart = n === startVal;
          const isEnd = endVal !== null && n === endVal;
          return (
            <g key={n}>
              <line x1={x} y1="33" x2={x} y2="47" stroke="#1e293b" strokeWidth="2" />
              {isStart && (
                <circle cx={x} cy="62" r="13.5" fill="#dcfce7" stroke="#16a34a" strokeWidth="2.2" />
              )}
              {isEnd && (
                <circle cx={x} cy="62" r="13.5" fill="#fef08a" stroke="#ca8a04" strokeWidth="2.2" />
              )}
              <text
                x={x}
                y="67"
                textAnchor="middle"
                fontSize="14"
                fontWeight="800"
                fill="#0f172a"
              >
                {n}
              </text>
              {isStart && (
                <text x={x} y="82" textAnchor="middle" fontSize="9" fontWeight="800" fill="#15803d">
                  출발
                </text>
              )}
              {isEnd && (
                <text x={x} y="82" textAnchor="middle" fontSize="9" fontWeight="800" fill="#b45309">
                  도착★
                </text>
              )}
            </g>
          );
        })}
      </svg>
    );

    if (compact) {
      return (
        <div className="space-y-1.5">
          {eqBlock}
          {svgBlock}
        </div>
      );
    }

    return (
      <div className="flex flex-col sm:flex-row print:flex-row items-start sm:items-center print:items-center gap-3">
        {eqBlock}
        {svgBlock}
      </div>
    );
  }

  /* 2. 수배열표 덧셈·뺄셈 */
  if (q.category === 'chart') {
    const isPlus = q.op !== 'minus';

    const eqBlock = (
      <div
        className={`flex items-center gap-2 font-black tabular-nums text-slate-900 shrink-0 ${
          compact ? 'text-xl' : 'text-2xl min-w-[148px]'
        }`}
      >
        <span>{q.a}</span>
        <span>{isPlus ? '+' : '−'}</span>
        <span>{q.b}</span>
        <span>=</span>
        <span
          className={`inline-block border-2 border-slate-800 rounded-lg bg-white ${
            compact ? 'w-10 h-8' : 'w-12 h-10'
          }`}
        />
      </div>
    );

    const chartBlock = includeVisuals && (
      <div className="space-y-1 w-full flex-1">
        <div className="text-[11px] font-bold text-slate-600 leading-tight">
          {isPlus
            ? '색칠한 출발 칸에서 오른쪽으로 세어 보세요 →'
            : '← 색칠한 출발 칸에서 왼쪽으로 세어 보세요'}
        </div>
        <div className={`grid grid-cols-11 ${compact ? 'gap-0.5' : 'gap-1'}`}>
          {Array.from({ length: 11 }).map((_, n) => {
            const isStart = n === q.a;
            return (
              <div
                key={n}
                className={`border rounded-md flex items-center justify-center font-black tabular-nums ${
                  compact ? 'h-7 text-xs' : 'h-8 text-sm'
                } ${
                  isStart
                    ? 'bg-emerald-100 border-emerald-700 border-2 text-slate-900 underline'
                    : 'bg-white border-slate-400 text-slate-900'
                }`}
              >
                {n}
              </div>
            );
          })}
        </div>
      </div>
    );

    if (compact) {
      return (
        <div className="space-y-1.5">
          {eqBlock}
          {chartBlock}
        </div>
      );
    }

    return (
      <div className="flex flex-col sm:flex-row print:flex-row items-start sm:items-center print:items-center gap-3">
        {eqBlock}
        {chartBlock}
      </div>
    );
  }

  /* 3. 나뭇잎 가르기·모으기 */
  if (q.category === 'bond') {
    const whole = q.whole ?? 5;
    const leftPart = q.leftPart ?? 2;
    return (
      <div
        className={`flex items-center gap-3 ${
          compact ? 'flex-row justify-between' : 'flex-row'
        }`}
      >
        <svg
          viewBox="0 0 220 118"
          className={`${compact ? 'w-36 h-[74px]' : 'w-44 h-[84px]'} shrink-0`}
          aria-hidden="true"
        >
          <line x1="110" y1="32" x2="54" y2="82" stroke="#1e293b" strokeWidth="2.4" />
          <line x1="110" y1="32" x2="166" y2="82" stroke="#1e293b" strokeWidth="2.4" />

          <circle cx="110" cy="23" r="19" fill="#dcfce7" stroke="#15803d" strokeWidth="2.4" />
          <text x="110" y="30" textAnchor="middle" fontSize="18" fontWeight="900" fill="#0f172a">
            {whole}
          </text>

          <circle cx="54" cy="90" r="19" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2.4" />
          <text x="54" y="97" textAnchor="middle" fontSize="18" fontWeight="900" fill="#0f172a">
            {leftPart}
          </text>

          <rect
            x="147"
            y="71"
            width="38"
            height="38"
            rx="9"
            fill="#ffffff"
            stroke="#1e293b"
            strokeWidth="2.5"
          />
        </svg>

        <div className="space-y-1.5 flex-1 min-w-0">
          {includeVisuals && (
            <>
              <div className={`font-bold text-slate-700 leading-tight ${compact ? 'text-[11px]' : 'text-xs'}`}>
                전체 {whole}개 중 남은 개수를 써 보세요.
              </div>
              <div className="flex flex-wrap gap-1">
                {Array.from({ length: whole }).map((_, i) => (
                  <span
                    key={i}
                    className={`rounded-full border-2 inline-block ${
                      compact ? 'w-4 h-4' : 'w-5 h-5'
                    } ${
                      i < leftPart
                        ? 'bg-blue-500 border-blue-800'
                        : 'bg-white border-dashed border-slate-500'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
          <div className={`font-black text-slate-900 tabular-nums whitespace-nowrap ${compact ? 'text-base' : 'text-lg'}`}>
            {whole} = {leftPart} + □
          </div>
        </div>
      </div>
    );
  }

  /* 4. 5칸·10칸 채우기 상자 */
  if (q.category === 'tenframe') {
    const size = q.frameSize ?? 10;
    const given = q.given ?? 3;
    const isPlus = q.op !== 'minus';

    const eqBlock = (
      <div
        className={`flex items-center gap-2 font-black tabular-nums text-slate-900 shrink-0 ${
          compact ? 'text-xl' : 'text-2xl min-w-[148px]'
        }`}
      >
        {isPlus ? (
          <>
            <span>{given}</span>
            <span>+</span>
            <span
              className={`inline-block border-2 border-slate-800 rounded-lg bg-white ${
                compact ? 'w-10 h-8' : 'w-12 h-10'
              }`}
            />
            <span>=</span>
            <span>{size}</span>
          </>
        ) : (
          <>
            <span>{size}</span>
            <span>−</span>
            <span>{given}</span>
            <span>=</span>
            <span
              className={`inline-block border-2 border-slate-800 rounded-lg bg-white ${
                compact ? 'w-10 h-8' : 'w-12 h-10'
              }`}
            />
          </>
        )}
      </div>
    );

    const frameBlock = includeVisuals && (
      <div
        className={`grid grid-cols-5 gap-1 p-1.5 border-2 border-slate-700 rounded-xl bg-white ${
          compact ? 'max-w-[185px]' : 'w-[220px] shrink-0'
        }`}
      >
        {Array.from({ length: size }).map((_, idx) => {
          const showBead = isPlus ? idx < given : true;
          return (
            <div
              key={idx}
              className={`border border-slate-400 rounded flex items-center justify-center ${
                compact ? 'h-6' : 'h-7'
              }`}
            >
              {showBead && (
                <span
                  className={`rounded-full bg-slate-800 inline-block ${
                    compact ? 'w-3.5 h-3.5' : 'w-4 h-4'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    );

    if (compact) {
      return (
        <div className="space-y-1.5">
          {eqBlock}
          {frameBlock}
        </div>
      );
    }

    return (
      <div className="flex flex-col sm:flex-row print:flex-row items-start sm:items-center print:items-center justify-between gap-3">
        {eqBlock}
        {frameBlock}
      </div>
    );
  }

  /* 5. 이야기 연못 문제 */
  if (q.category === 'story') {
    const storyText = (
      <div className={`font-bold text-slate-900 leading-snug ${compact ? 'text-xs' : 'text-sm'}`}>
        <p>{q.storyLine1}</p>
        <p>{q.storyLine2}</p>
      </div>
    );

    const dotsBlock = includeVisuals && q.a !== undefined && (
      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex gap-1 flex-wrap">
          {Array.from({ length: q.a }).map((_, i) => (
            <span
              key={i}
              className={`rounded-full bg-slate-800 inline-block ${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'}`}
            />
          ))}
        </div>
        {q.op === 'plus' && q.b !== undefined && (
          <>
            <span className="text-[11px] font-black text-slate-600">+</span>
            <div className="flex gap-1 flex-wrap">
              {Array.from({ length: q.b }).map((_, i) => (
                <span
                  key={i}
                  className={`rounded-full border-2 border-slate-800 bg-white inline-block ${
                    compact ? 'w-3.5 h-3.5' : 'w-4 h-4'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    );

    const answerRow = (
      <div className="flex items-center gap-1.5 font-black text-slate-900 flex-nowrap whitespace-nowrap shrink-0">
        {!compact && (
          <span className="text-[11px] font-bold text-slate-600 mr-1">식 쓰기:</span>
        )}
        <span className="inline-block w-9 h-8 border-2 border-slate-700 rounded-md bg-white" />
        <span className="inline-flex items-center justify-center w-7 h-7 border-2 border-dashed border-slate-500 rounded-full text-[10px] text-slate-600">
          +−
        </span>
        <span className="inline-block w-9 h-8 border-2 border-slate-700 rounded-md bg-white" />
        <span className="text-base inline-flex items-center">=</span>
        <span className="inline-block w-10 h-8 border-2 border-slate-900 rounded-md bg-white" />
      </div>
    );

    if (compact) {
      return (
        <div className="space-y-1.5">
          {storyText}
          {dotsBlock}
          {answerRow}
        </div>
      );
    }

    return (
      <div className="flex flex-col sm:flex-row print:flex-row items-start sm:items-center print:items-center justify-between gap-3">
        <div className="space-y-1.5 flex-1 min-w-0">
          {storyText}
          {dotsBlock}
        </div>
        {answerRow}
      </div>
    );
  }

  /* 6. 똑똑 균형 저울 */
  const leftA = q.leftA ?? 2;
  const leftB = q.leftB ?? 2;
  const rightGiven = q.rightGiven ?? 1;

  const eqBlock = (
    <div
      className={`flex items-center gap-1.5 font-black tabular-nums text-slate-900 whitespace-nowrap shrink-0 ${
        compact ? 'text-xl' : 'text-2xl min-w-[164px]'
      }`}
    >
      <span>{leftA}</span>
      <span>+</span>
      <span>{leftB}</span>
      <span>=</span>
      <span>{rightGiven}</span>
      <span>+</span>
      <span
        className={`inline-block border-2 border-slate-800 rounded-lg bg-white ${
          compact ? 'w-10 h-8' : 'w-12 h-10'
        }`}
      />
    </div>
  );

  const scaleBlock = includeVisuals && (
    <svg
      viewBox="0 0 280 90"
      className={`${compact ? 'w-48 h-[58px]' : 'w-56 h-[68px] shrink-0'} block`}
      aria-hidden="true"
    >
      <path d="M110 84 H170 L160 72 H120 Z" fill="#cbd5e1" stroke="#334155" strokeWidth="1.8" />
      <line x1="140" y1="18" x2="140" y2="72" stroke="#334155" strokeWidth="4" />
      <line x1="46" y1="18" x2="234" y2="18" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />

      <line x1="54" y1="18" x2="34" y2="50" stroke="#475569" strokeWidth="1.8" />
      <line x1="54" y1="18" x2="74" y2="50" stroke="#475569" strokeWidth="1.8" />
      <rect x="20" y="38" width="68" height="25" rx="6" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="2" />
      <text x="54" y="55" textAnchor="middle" fontSize="14" fontWeight="900" fill="#0f172a">
        {leftA} + {leftB}
      </text>

      <line x1="226" y1="18" x2="206" y2="50" stroke="#475569" strokeWidth="1.8" />
      <line x1="226" y1="18" x2="246" y2="50" stroke="#475569" strokeWidth="1.8" />
      <rect x="192" y="38" width="68" height="25" rx="6" fill="#fff7ed" stroke="#c2410c" strokeWidth="2" />
      <text x="226" y="55" textAnchor="middle" fontSize="14" fontWeight="900" fill="#0f172a">
        {rightGiven} + □
      </text>
    </svg>
  );

  if (compact) {
    return (
      <div className="space-y-1.5">
        {eqBlock}
        {scaleBlock}
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row print:flex-row items-start sm:items-center print:items-center justify-between gap-3">
      {eqBlock}
      {scaleBlock}
    </div>
  );
};
