import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GraduationCap, Minus, Plus, Volume2 } from 'lucide-react';
import { ActivityCommonProps } from '../../types';
import { CounterBeadSvg } from '../MathIllustrations';
import { DemoBanner } from '../DemoBanner';
import { AnswerKeypadPanel } from '../AnswerKeypadPanel';
import {
  DemoCancelSignal,
  playCounterPop,
  playNumberTone,
  playResultSound,
  speakAndWait,
  speakText,
  stopSpeaking,
  waitDemo,
} from '../../utils/audio';

interface BondProblem {
  whole: number;
  leftPart: number;
  rightAns: number;
}

function makeBondProblem(maxNum: 5 | 10): BondProblem {
  const whole = 2 + Math.floor(Math.random() * (maxNum - 1));
  const leftPart = Math.floor(Math.random() * (whole + 1));
  const rightAns = whole - leftPart;
  return { whole, leftPart, rightAns };
}

export const NumberBondActivity: React.FC<ActivityCommonProps> = ({
  maxNum,
  tts,
  sound,
  onSolved,
}) => {
  const [problem, setProblem] = useState<BondProblem>(() => makeBondProblem(maxNum));
  const [rightCount, setRightCount] = useState<number | null>(null);
  const [attempts, setAttempts] = useState<number>(0);
  const [done, setDone] = useState<boolean>(false);
  const [solvedByDemo, setSolvedByDemo] = useState<boolean>(false);
  const [hintAns, setHintAns] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'neutral' | 'ok' | 'retry' }>({
    text: '',
    tone: 'neutral',
  });

  // Guided demo states
  const [demoRunning, setDemoRunning] = useState<boolean>(false);
  const [demoCaption, setDemoCaption] = useState<string>('');
  const [demoZone, setDemoZone] = useState<'whole' | 'left' | 'right' | 'addBtn' | 'key' | 'check' | null>(null);
  const [demoShowGhosts, setDemoShowGhosts] = useState<boolean>(false);
  const [demoKeyNum, setDemoKeyNum] = useState<number | null>(null);
  const demoSignalRef = useRef<DemoCancelSignal | null>(null);

  const stopDemo = useCallback(() => {
    if (demoSignalRef.current) {
      demoSignalRef.current.cancelled = true;
      demoSignalRef.current = null;
    }
    stopSpeaking();
    setDemoRunning(false);
    setDemoCaption('');
    setDemoZone(null);
    setDemoShowGhosts(false);
    setDemoKeyNum(null);
  }, []);

  const resetProblem = useCallback(
    (speakOut = true) => {
      stopDemo();
      const p = makeBondProblem(maxNum);
      setProblem(p);
      setRightCount(null);
      setAttempts(0);
      setDone(false);
      setSolvedByDemo(false);
      setHintAns(null);
      setFeedback({ text: '', tone: 'neutral' });
      if (speakOut) {
        speakText(
          `전체 ${p.whole}을 두 나뭇잎으로 갈라 봐요. 파란 잎에 ${p.leftPart}개가 있어요. 주황 잎에는 몇 개가 들어가야 할까요?`,
          tts
        );
      }
    },
    [maxNum, stopDemo, tts]
  );

  useEffect(() => {
    resetProblem(false);
    return () => stopDemo();
  }, [maxNum, resetProblem, stopDemo]);

  const runGuidedDemo = async () => {
    stopDemo();
    const signal: DemoCancelSignal = { cancelled: false };
    demoSignalRef.current = signal;

    setDemoRunning(true);
    setDone(false);
    setSolvedByDemo(false);
    setRightCount(0);

    // 1. Whole circle
    setDemoZone('whole');
    const m1 = `먼저 위쪽 동그라미 친 전체 수 ${problem.whole}을 보아요.`;
    setDemoCaption(m1);
    await speakAndWait(m1, signal, true, tts);
    if (signal.cancelled) return;

    // 2. Left part circle
    setDemoZone('left');
    const m2 = `파란 나뭇잎에는 이미 ${problem.leftPart}개가 들어 있어요.`;
    setDemoCaption(m2);
    await speakAndWait(m2, signal, true, tts);
    if (signal.cancelled) return;

    // 3. Right part dashed circle targets
    setDemoZone('right');
    setDemoShowGhosts(true);
    const m3 =
      problem.rightAns === 0
        ? `이미 ${problem.whole}개가 다 모였으니까 주황 잎에는 0개가 들어가요.`
        : `주황 잎의 점선 동그라미 ${problem.rightAns}개를 하나씩 채워서 ${problem.whole}개를 만들어 볼게요.`;
    setDemoCaption(m3);
    await speakAndWait(m3, signal, true, tts);
    if (signal.cancelled) return;

    // 4. Add beads one by one
    setDemoZone('addBtn');
    for (let i = 1; i <= problem.rightAns; i++) {
      if (signal.cancelled) return;
      setRightCount(i);
      playCounterPop(sound, i);
      const stepMsg = `${i}개! 모아서 ${problem.leftPart + i}개.`;
      setDemoCaption(stepMsg);
      await speakAndWait(stepMsg, signal, true, tts);
      if (!(await waitDemo(200, signal))) return;
    }

    // 5. Circle answer on keypad
    setDemoShowGhosts(false);
    setDemoZone('key');
    setDemoKeyNum(problem.rightAns);
    const m4 = `주황 잎에 ${problem.rightAns}개를 채웠어요. 이제 숫자판에서 동그라미 친 ${problem.rightAns}을 눌러 입력해요.`;
    setDemoCaption(m4);
    await speakAndWait(m4, signal, true, tts);
    if (signal.cancelled) return;

    setRightCount(problem.rightAns);
    playNumberTone(sound, problem.rightAns);
    if (!(await waitDemo(400, signal))) return;

    // 6. Circle Check button
    setDemoKeyNum(null);
    setDemoZone('check');
    const m5 = `마지막으로 동그라미 표시된 정답 확인하기 버튼을 누르면 완성이에요!`;
    setDemoCaption(m5);
    await speakAndWait(m5, signal, true, tts);
    if (signal.cancelled) return;

    setDemoZone(null);
    setDemoRunning(false);
    setDemoCaption('');
    setDone(true);
    setSolvedByDemo(true);
    playResultSound(sound, true);
    setFeedback({
      text: `시범 완료! ${problem.leftPart}과 ${problem.rightAns}을 모으면 ${problem.whole}이에요.`,
      tone: 'ok',
    });
    speakText('이제 방금 본 것처럼 직접 해 보거나 다음 문제로 가 보세요.', tts, true);
  };

  const pickNumber = (n: number) => {
    if (done || demoRunning) return;
    setRightCount(n);
    playNumberTone(sound, n);
    speakText(String(n), tts);
  };

  const adjustBeads = (delta: number) => {
    if (done || demoRunning) return;
    const base = rightCount ?? 0;
    const next = Math.max(0, Math.min(maxNum, base + delta));
    setRightCount(next);
    playCounterPop(sound, next);
    speakText(String(next), tts);
  };

  const checkAnswer = () => {
    if (done || demoRunning) return;
    if (rightCount === null) {
      speakText('주황 잎에 구슬을 넣거나 숫자판에서 답을 골라 주세요.', tts);
      setFeedback({ text: '주황 잎에 구슬을 넣거나 숫자를 눌러 보세요', tone: 'retry' });
      return;
    }

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (rightCount === problem.rightAns) {
      setDone(true);
      setHintAns(null);
      playResultSound(sound, true);
      const msg = `${problem.leftPart}과 ${problem.rightAns}을 모으면 ${problem.whole}! 참 잘했어요!`;
      setFeedback({ text: msg, tone: 'ok' });
      speakText(msg, tts);
      onSolved({
        q: `가르기 ${problem.whole} = ${problem.leftPart} + ?`,
        ans: problem.rightAns,
        attempts: nextAttempts,
        tool: 'line',
        activity: '가르기·모으기',
      });
    } else {
      playResultSound(sound, false);
      if (nextAttempts === 1) {
        const msg = `지금 모두 ${problem.leftPart + rightCount}개예요. ${problem.whole}개가 되려면 몇 개일까요?`;
        setFeedback({ text: msg, tone: 'retry' });
        speakText(msg, tts);
      } else if (nextAttempts === 2) {
        setFeedback({ text: '점선 동그라미 개수를 세어 보세요!', tone: 'retry' });
        speakText('점선 동그라미 개수를 세어 보세요!', tts);
      } else {
        setHintAns(problem.rightAns);
        const msg = `노란색 숫자 ${problem.rightAns}을(를) 눌러 보세요!`;
        setFeedback({ text: msg, tone: 'retry' });
        speakText(`답은 ${problem.rightAns}이에요. 노란색 ${problem.rightAns}을 눌러 보세요.`, tts);
      }
      setRightCount(null);
    }
  };

  const currentTotal = problem.leftPart + (rightCount ?? 0);

  return (
    <div className="space-y-4">
      <DemoBanner active={demoRunning} caption={demoCaption} onStop={stopDemo} />
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
        {/* Left: Interactive Part-Part-Whole Leaf Diagram */}
        <div className="md:col-span-7 lg:col-span-8 bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-3xl p-4 sm:p-5 lg:p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-[var(--text-primary)]">
                나뭇잎 가르기·모으기
              </h2>
              <p className="text-sm font-bold text-[var(--text-muted)]">
                전체 수를 두 나뭇잎으로 나누고 다시 모아 봐요
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={runGuidedDemo}
                disabled={demoRunning}
                className="tactile-key inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 border-2 border-amber-300 font-black text-sm cursor-pointer disabled:opacity-50"
              >
                <GraduationCap className="w-5 h-5 text-amber-700" />
                <span>보여 주세요</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  speakText(
                    `전체 ${problem.whole}을 두 나뭇잎으로 갈라 봐요. 파란 잎에 ${problem.leftPart}개가 있어요. 주황 잎에는 몇 개가 필요할까요?`,
                    tts,
                    true
                  )
                }
                className="tactile-key inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--surface-subtle)] font-bold text-sm cursor-pointer"
              >
                <Volume2 className="w-5 h-5 text-[var(--accent-plus)]" />
                <span>문제 듣기</span>
              </button>
            </div>
          </div>

          {/* Whole Top Leaf */}
          <div className="flex flex-col items-center">
            <div
              className={`rounded-3xl bg-emerald-100 border-3 border-emerald-500 px-8 py-4 text-center min-w-[200px] ${
                demoZone === 'whole' ? 'demo-circle-ring' : ''
              }`}
            >
              <div className="text-xs font-extrabold text-emerald-800">전체 (모은 수)</div>
              <div className="text-4xl sm:text-5xl font-black tabular-nums text-emerald-950 mt-0.5">
                {problem.whole}
              </div>
              <div className="flex flex-wrap justify-center gap-1 mt-2 max-w-[240px]">
                {Array.from({ length: problem.whole }).map((_, i) => (
                  <span
                    key={`whole-${i}`}
                    className={`w-4 h-4 rounded-full ${
                      i < problem.leftPart
                        ? 'bg-blue-500'
                        : i < currentTotal
                        ? 'bg-orange-500'
                        : 'bg-emerald-200 border border-emerald-400'
                    }`}
                  />
                ))}
              </div>
            </div>

            <svg viewBox="0 0 320 46" className="w-64 h-10 block" aria-hidden="true">
              <path d="M160 2 L70 44" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" />
              <path d="M160 2 L250 44" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" />
            </svg>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
              {/* Left Given Leaf */}
              <div
                className={`rounded-3xl bg-blue-50 border-3 border-blue-400 p-4 text-center flex flex-col items-center justify-between min-h-[176px] ${
                  demoZone === 'left' ? 'demo-circle-ring' : ''
                }`}
              >
                <div>
                  <div className="text-xs font-extrabold text-blue-800">파란 나뭇잎 (주어진 수)</div>
                  <div className="text-4xl font-black tabular-nums text-blue-950 mt-1">
                    {problem.leftPart}
                  </div>
                </div>
                <div className="flex flex-wrap justify-center gap-1.5 mt-3">
                  {problem.leftPart === 0 ? (
                    <span className="text-sm font-bold text-blue-700">0개 (비어 있어요)</span>
                  ) : (
                    Array.from({ length: problem.leftPart }).map((_, i) => (
                      <CounterBeadSvg key={`lp-${i}`} variant="plusA" />
                    ))
                  )}
                </div>
              </div>

              {/* Right Interactive Leaf */}
              <div
                className={`rounded-3xl bg-orange-50 border-3 border-orange-400 p-4 text-center flex flex-col items-center justify-between min-h-[176px] ${
                  demoZone === 'right' ? 'demo-circle-ring' : ''
                }`}
              >
                <div>
                  <div className="text-xs font-extrabold text-orange-800">주황 나뭇잎 (내가 채울 수)</div>
                  <div className="text-4xl font-black tabular-nums text-orange-950 mt-1">
                    {rightCount !== null ? rightCount : '?'}
                  </div>
                </div>

                {/* Concrete beads + Ghost circle slots */}
                <div className="flex flex-wrap justify-center gap-1.5 my-2 min-h-[42px] items-center">
                  {demoShowGhosts ? (
                    Array.from({ length: problem.rightAns }).map((_, i) => {
                      const filled = (rightCount ?? 0) > i;
                      return filled ? (
                        <CounterBeadSvg key={`rp-demo-${i}`} variant="plusB" counted numberLabel={i + 1} />
                      ) : (
                        <span
                          key={`ghost-demo-${i}`}
                          className="w-10 h-10 rounded-full border-3 border-dashed border-orange-500 bg-yellow-100 inline-flex items-center justify-center text-xs font-black text-orange-700"
                        >
                          {i + 1}
                        </span>
                      );
                    })
                  ) : rightCount !== null && rightCount > 0 ? (
                    Array.from({ length: rightCount }).map((_, i) => (
                      <CounterBeadSvg key={`rp-${i}`} variant="plusB" />
                    ))
                  ) : attempts >= 2 ? (
                    Array.from({ length: problem.rightAns }).map((_, i) => (
                      <span
                        key={`ghost-${i}`}
                        className="w-9 h-9 rounded-full border-3 border-dashed border-orange-500 bg-yellow-100 inline-block"
                      />
                    ))
                  ) : (
                    <span className="text-sm font-bold text-orange-700">
                      아래 + / − 버튼으로 구슬을 채워요
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 mt-1">
                  <button
                    type="button"
                    disabled={done || demoRunning || (rightCount ?? 0) <= 0}
                    onClick={() => adjustBeads(-1)}
                    className="tactile-key px-4 py-2.5 rounded-xl bg-white border-2 border-orange-300 text-orange-900 font-black inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="w-5 h-5" />
                    <span>1개 빼기</span>
                  </button>
                  <button
                    type="button"
                    disabled={done || demoRunning || (rightCount ?? 0) >= maxNum}
                    onClick={() => adjustBeads(1)}
                    className={`tactile-key px-4 py-2.5 rounded-xl bg-orange-500 text-white font-black inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer ${
                      demoZone === 'addBtn' ? 'demo-circle-ring' : ''
                    }`}
                  >
                    <Plus className="w-5 h-5" />
                    <span>1개 넣기</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-4 px-5 py-2.5 rounded-2xl bg-[var(--surface-subtle)] font-black text-xl sm:text-2xl tabular-nums text-[var(--text-primary)] whitespace-nowrap">
              {problem.whole} = {problem.leftPart} + {rightCount !== null ? rightCount : '?'}
            </div>
          </div>
        </div>

        {/* Right: Shared Tablet-Friendly Keypad */}
        <AnswerKeypadPanel
          title="알맞은 숫자 고르기"
          maxNum={maxNum}
          selectedValue={rightCount}
          done={done}
          solvedByDemo={solvedByDemo}
          hintValue={hintAns}
          demoKeyNum={demoKeyNum}
          demoCheckBtn={demoZone === 'check'}
          nextLabel="다음 가르기 문제"
          selectedButtonClass="bg-orange-500 text-white ring-4 ring-orange-200"
          feedback={feedback}
          defaultFeedbackText="파란 잎과 주황 잎을 합쳐 전체 수를 맞춰 보세요."
          onPickNumber={pickNumber}
          onCheck={checkAnswer}
          onNext={() => resetProblem(true)}
          onRetryAfterDemo={() => {
            setDone(false);
            setSolvedByDemo(false);
            setRightCount(null);
            setFeedback({ text: '방금 본 것처럼 직접 채워 보세요!', tone: 'neutral' });
            speakText('방금 본 것처럼 직접 풀어 보세요!', tts, true);
          }}
        />
      </div>
    </div>
  );
};
