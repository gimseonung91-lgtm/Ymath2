import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Printer, ShieldCheck } from 'lucide-react';

interface HoldToPrintButtonProps {
  totalPages: number;
  holdDurationMs?: number;
  onConfirmPrint: () => void;
}

export const HoldToPrintButton: React.FC<HoldToPrintButtonProps> = ({
  totalPages,
  holdDurationMs = 2000,
  onConfirmPrint,
}) => {
  const [holding, setHolding] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0); // 0..100
  const [releasedEarlyMsg, setReleasedEarlyMsg] = useState<boolean>(false);
  const [justTriggered, setJustTriggered] = useState<boolean>(false);

  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const completedRef = useRef<boolean>(false);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const beginHold = useCallback(() => {
    if (holding) return;
    stopLoop();
    completedRef.current = false;
    setReleasedEarlyMsg(false);
    setJustTriggered(false);
    setHolding(true);
    setProgress(0);
    startTimeRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const pct = Math.min(100, (elapsed / holdDurationMs) * 100);
      setProgress(pct);

      if (pct >= 100) {
        completedRef.current = true;
        stopLoop();
        setHolding(false);
        setProgress(0);
        setJustTriggered(true);
        window.setTimeout(() => setJustTriggered(false), 1800);
        onConfirmPrint();
        return;
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [holdDurationMs, holding, onConfirmPrint, stopLoop]);

  const cancelHold = useCallback(
    (showHint = true) => {
      if (!holding && progress === 0) return;
      stopLoop();
      const wasIncomplete = !completedRef.current;
      setHolding(false);
      setProgress(0);
      if (wasIncomplete && showHint) {
        setReleasedEarlyMsg(true);
      }
    },
    [holding, progress, stopLoop]
  );

  useEffect(() => {
    return () => stopLoop();
  }, [stopLoop]);

  const remainingSec = Math.max(
    0,
    ((holdDurationMs * (1 - progress / 100)) / 1000)
  ).toFixed(1);

  return (
    <div className="space-y-2">
      <button
        type="button"
        onPointerDown={(e) => {
          if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
          e.currentTarget.setPointerCapture?.(e.pointerId);
          beginHold();
        }}
        onPointerUp={() => cancelHold(true)}
        onPointerCancel={() => cancelHold(false)}
        onPointerLeave={() => {
          if (holding) cancelHold(true);
        }}
        onKeyDown={(e) => {
          if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
            e.preventDefault();
            beginHold();
          }
        }}
        onKeyUp={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            cancelHold(true);
          }
        }}
        onContextMenu={(e) => e.preventDefault()}
        aria-label={`실수 방지 안전 인쇄 버튼: ${holdDurationMs / 1000}초 동안 꾹 누르면 총 ${totalPages}쪽 인쇄 창이 열립니다`}
        className={`relative overflow-hidden tactile-key w-full py-4 px-5 rounded-2xl text-white font-black text-base sm:text-lg inline-flex items-center justify-center gap-2 cursor-pointer touch-none select-none transition-colors ${
          justTriggered
            ? 'bg-emerald-600'
            : holding
            ? 'bg-blue-700 ring-4 ring-amber-300'
            : 'bg-[var(--accent-plus)]'
        }`}
      >
        {/* Live Progress Fill Layer */}
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 bg-emerald-500/85 transition-none pointer-events-none"
          style={{ width: `${progress}%` }}
        />

        <span className="relative z-10 inline-flex items-center justify-center gap-2">
          {justTriggered ? (
            <ShieldCheck className="w-5 h-5 shrink-0" />
          ) : (
            <Printer className="w-5 h-5 shrink-0" />
          )}
          <span>
            {justTriggered
              ? '인쇄 창을 여는 중...'
              : holding
              ? `계속 누르고 계세요 (${remainingSec}초)`
              : `2초간 꾹 눌러 인쇄하기 (총 ${totalPages}쪽)`}
          </span>
        </span>
      </button>

      <p
        className={`text-xs font-bold text-center leading-snug ${
          releasedEarlyMsg ? 'text-orange-700' : 'text-[var(--text-muted)]'
        }`}
        aria-live="polite"
      >
        {releasedEarlyMsg
          ? '앗, 중간에 손을 떼셨어요! 안전을 위해 2초 동안 끝까지 꾹 눌러 주세요.'
          : '안전 장치: 실수로 인쇄되지 않도록 버튼을 2초간 꾹 누르고 있으면 출력됩니다.'}
      </p>
    </div>
  );
};
