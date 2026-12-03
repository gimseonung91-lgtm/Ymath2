import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GraduationCap, RotateCcw, Volume2 } from 'lucide-react';
import { ActivityCommonProps, SingleOperation } from '../../types';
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

interface TenFrameProblem {
  op: SingleOperation;
  frameSize: 5 | 10;
  given: number;
  ans: number;
}

function makeTenFrameProblem(maxNum: 5 | 10, opMode: ActivityCommonProps['opMode']): TenFrameProblem {
  const frameSize = maxNum;
  const op: SingleOperation = opMode === 'mix' ? (Math.random() < 0.5 ? 'plus' : 'minus') : opMode;
  const given = 1 + Math.floor(Math.random() * (frameSize - 1));
  return { op, frameSize, given, ans: frameSize - given };
}

export const TenFrameActivity: React.FC<ActivityCommonProps> = ({
  maxNum,
  opMode,
  tts,
  sound,
  onSolved,
}) => {
  const [problem, setProblem] = useState<TenFrameProblem>(() =>
    makeTenFrameProblem(maxNum, opMode)
  );
  const [filledSlots, setFilledSlots] = useState<number[]>([]);
  const [selectedAns, setSelectedAns] = useState<number | null>(null);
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
  const [demoCircleCell, setDemoCircleCell] = useState<number | null>(null);
  const [demoKeyNum, setDemoKeyNum] = useState<number | null>(null);
  const [demoCheckBtn, setDemoCheckBtn] = useState<boolean>(false);
  const demoSignalRef = useRef<DemoCancelSignal | null>(null);

  const stopDemo = useCallback(() => {
    if (demoSignalRef.current) {
      demoSignalRef.current.cancelled = true;
      demoSignalRef.current = null;
    }
    stopSpeaking();
    setDemoRunning(false);
    setDemoCaption('');
    setDemoCircleCell(null);
    setDemoKeyNum(null);
    setDemoCheckBtn(false);
  }, []);

  const promptText = useCallback((p: TenFrameProblem) => {
    if (p.op === 'plus') {
      return `${p.frameSize}칸 상자에 파란 구슬이 ${p.given}개 있어요. ${p.frameSize}을 가득 채우려면 주황 구슬을 몇 개 더 넣어야 할까요?`;
    }
    return `${p.frameSize}칸 상자에 구슬이 ${p.frameSize}개 가득 있어요. ${p.given}개를 빼면 몇 개가 남을까요?`;
  }, []);

  const resetProblem = useCallback(
    (speakOut = true) => {
      stopDemo();
      const p = makeTenFrameProblem(maxNum, opMode);
      setProblem(p);
      setFilledSlots([]);
      setSelectedAns(null);
      setAttempts(0);
      setDone(false);
      setSolvedByDemo(false);
      setHintAns(null);
      setFeedback({ text: '', tone: 'neutral' });
      if (speakOut) speakText(promptText(p), tts);
    },
    [maxNum, opMode, promptText, stopDemo, tts]
  );

  useEffect(() => {
    resetProblem(false);
    return () => stopDemo();
  }, [maxNum, opMode, resetProblem, stopDemo]);

  const runGuidedDemo = async () => {
    stopDemo();
    const signal: DemoCancelSignal = { cancelled: false };
    demoSignalRef.current = signal;

    setDemoRunning(true);
    setDone(false);
    setSolvedByDemo(false);
    setFilledSlots([]);
    setSelectedAns(null);

    if (problem.op === 'plus') {
      const m1 = `${problem.frameSize}칸 상자에 파란 구슬이 ${problem.given}개 있어요. 빈 칸에 동그라미를 따라 주황 구슬을 하나씩 채워 볼게요.`;
      setDemoCaption(m1);
      await speakAndWait(m1, signal, true, tts);
      if (signal.cancelled) return;

      const slots: number[] = [];
      for (let i = problem.given; i < problem.frameSize; i++) {
        if (signal.cancelled) return;
        setDemoCircleCell(i);
        slots.push(i);
        setFilledSlots([...slots]);
        playCounterPop(sound, slots.length);
        const stepMsg = `${slots.length}개!`;
        setDemoCaption(`주황 구슬 ${stepMsg}`);
        await speakAndWait(stepMsg, signal, true, tts);
        if (!(await waitDemo(180, signal))) return;
      }
      setDemoCircleCell(null);
    } else {
      const m1 = `${problem.frameSize}칸 상자에서 동그라미 친 구슬 ${problem.given}개를 하나씩 빼 볼게요.`;
      setDemoCaption(m1);
      await speakAndWait(m1, signal, true, tts);
      if (signal.cancelled) return;

      const removed: number[] = [];
      for (let i = 0; i < problem.given; i++) {
        if (signal.cancelled) return;
        const cellIdx = problem.frameSize - 1 - i;
        setDemoCircleCell(cellIdx);
        removed.push(cellIdx);
        setFilledSlots([...removed]);
        playCounterPop(sound, i + 1);
        const stepMsg = `${i + 1}개 빼기.`;
        setDemoCaption(stepMsg);
        await speakAndWait(stepMsg, signal, true, tts);
        if (!(await waitDemo(180, signal))) return;
      }

      // Count remaining blue beads with circles!
      const mRemain = `이제 남은 파란 구슬을 동그라미 치며 세어 볼까요?`;
      setDemoCaption(mRemain);
      await speakAndWait(mRemain, signal, true, tts);
      if (signal.cancelled) return;

      for (let i = 0; i < problem.ans; i++) {
        if (signal.cancelled) return;
        setDemoCircleCell(i);
        playCounterPop(sound, i + 1);
        const cntMsg = `${i + 1}`;
        setDemoCaption(`남은 구슬: ${i + 1}개`);
        await speakAndWait(cntMsg, signal, true, tts);
      }
      setDemoCircleCell(null);
    }

    // Circle keypad answer & enter it
    setDemoKeyNum(problem.ans);
    const keyMsg = `모두 ${problem.ans}개예요! 숫자판에서 동그라미 친 ${problem.ans}을 눌러 입력해요.`;
    setDemoCaption(keyMsg);
    await speakAndWait(keyMsg, signal, true, tts);
    if (signal.cancelled) return;

    setSelectedAns(problem.ans);
    playNumberTone(sound, problem.ans);
    if (!(await waitDemo(400, signal))) return;

    // Circle Check button
    setDemoKeyNum(null);
    setDemoCheckBtn(true);
    const checkMsg = `이제 동그라미 표시된 정답 확인하기 버튼을 누르면 완성이에요!`;
    setDemoCaption(checkMsg);
    await speakAndWait(checkMsg, signal, true, tts);
    if (signal.cancelled) return;

    setDemoCheckBtn(false);
    setDemoRunning(false);
    setDemoCaption('');
    setDone(true);
    setSolvedByDemo(true);
    playResultSound(sound, true);
    setFeedback({
      text: `시범 완료! 정답은 ${problem.ans}이에요. 이제 직접 풀어 볼까요?`,
      tone: 'ok',
    });
    speakText('방금 본 것처럼 직접 해 보거나 다음 문제로 가 보세요.', tts, true);
  };

  const handleCellClick = (idx: number) => {
    if (done || demoRunning) return;
    if (problem.op === 'plus') {
      if (idx < problem.given) return;
      const exists = filledSlots.includes(idx);
      const next = exists ? filledSlots.filter((i) => i !== idx) : [...filledSlots, idx];
      setFilledSlots(next);
      setSelectedAns(next.length);
      playCounterPop(sound, next.length);
      speakText(String(next.length), tts);
    } else {
      const exists = filledSlots.includes(idx);
      const next = exists ? filledSlots.filter((i) => i !== idx) : [...filledSlots, idx];
      setFilledSlots(next);
      const remaining = problem.frameSize - next.length;
      setSelectedAns(remaining);
      playCounterPop(sound, remaining);
      speakText(`${remaining}개 남았어요`, tts);
    }
  };

  const handlePickKey = (n: number) => {
    if (done || demoRunning) return;
    setSelectedAns(n);
    playNumberTone(sound, n);
    speakText(String(n), tts);
  };

  const checkAnswer = () => {
    if (done || demoRunning) return;
    if (selectedAns === null) {
      speakText('상자 빈칸을 눌러 구슬을 채우거나 숫자판에서 답을 골라 주세요.', tts);
      setFeedback({ text: '상자 칸을 누르거나 숫자판에서 답을 골라 주세요', tone: 'retry' });
      return;
    }

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (selectedAns === problem.ans) {
      setDone(true);
      setHintAns(null);
      playResultSound(sound, true);
      const msg =
        problem.op === 'plus'
          ? `${problem.given} 더하기 ${problem.ans}은 ${problem.frameSize}! 완벽해요!`
          : `${problem.frameSize} 빼기 ${problem.given}은 ${problem.ans}! 참 잘했어요!`;
      setFeedback({ text: msg, tone: 'ok' });
      speakText(msg, tts);
      onSolved({
        q:
          problem.op === 'plus'
            ? `${problem.given} + ? = ${problem.frameSize}`
            : `${problem.frameSize} − ${problem.given}`,
        ans: problem.ans,
        attempts: nextAttempts,
        tool: 'chart',
        activity: `${problem.frameSize}칸 상자`,
      });
    } else {
      playResultSound(sound, false);
      if (nextAttempts === 1) {
        const msg =
          problem.op === 'plus'
            ? `빈 칸을 손가락으로 하나씩 눌러 주황 구슬로 채워 보세요!`
            : `구슬을 ${problem.given}개만 눌러 뺀 다음, 남은 파란 구슬을 세어 보세요!`;
        setFeedback({ text: msg, tone: 'retry' });
        speakText(msg, tts);
      } else if (nextAttempts === 2) {
        if (problem.op === 'plus') {
          const allEmpty = Array.from({ length: problem.ans }, (_, i) => problem.given + i);
          setFilledSlots(allEmpty);
          setFeedback({ text: `주황 구슬이 몇 개인지 하나씩 세어 보세요!`, tone: 'retry' });
          speakText(`상자에 채워진 주황 구슬 개수를 세어 보세요.`, tts);
        } else {
          const crossed = Array.from({ length: problem.given }, (_, i) => problem.frameSize - 1 - i);
          setFilledSlots(crossed);
          setFeedback({ text: `지워지지 않은 파란 구슬이 몇 개인지 세어 보세요!`, tone: 'retry' });
          speakText(`남은 파란 구슬이 몇 개인지 세어 보세요.`, tts);
        }
      } else {
        setHintAns(problem.ans);
        setFeedback({
          text: `노란색 숫자 ${problem.ans}을(를) 눌러 보세요!`,
          tone: 'retry',
        });
        speakText(`답은 ${problem.ans}이에요. 노란색 ${problem.ans}을 눌러 보세요.`, tts);
      }
      setSelectedAns(null);
    }
  };

  return (
    <div className="space-y-4">
      <DemoBanner active={demoRunning} caption={demoCaption} onStop={stopDemo} />
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
        {/* Left: Interactive 5-Frame / 10-Frame */}
        <div className="md:col-span-7 lg:col-span-8 bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-3xl p-4 sm:p-5 lg:p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-[var(--text-primary)]">
                {problem.frameSize}칸 채우기 상자
              </h2>
              <p className="text-sm font-bold text-[var(--text-muted)]">
                {problem.op === 'plus'
                  ? `빈 칸을 눌러 ${problem.frameSize}을 가득 채워 보세요`
                  : `구슬 ${problem.given}개를 눌러 빼고 남은 개수를 세어 보세요`}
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
                onClick={() => speakText(promptText(problem), tts, true)}
                className="tactile-key inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--surface-subtle)] font-bold text-sm cursor-pointer"
              >
                <Volume2 className="w-5 h-5 text-[var(--accent-plus)]" />
                <span>문제 듣기</span>
              </button>
            </div>
          </div>

          {/* Equation Header */}
          <div className="flex items-center justify-center gap-2.5 sm:gap-4 text-3xl sm:text-4xl lg:text-5xl font-black tabular-nums whitespace-nowrap mb-5">
            {problem.op === 'plus' ? (
              <>
                <span className="text-blue-600">{problem.given}</span>
                <span className="text-[var(--text-muted)]">+</span>
                <span className="min-w-[64px] h-14 px-3 rounded-2xl border-4 border-dashed border-orange-400 bg-orange-50 text-orange-700 flex items-center justify-center">
                  {selectedAns !== null ? selectedAns : '?'}
                </span>
                <span className="text-[var(--text-muted)]">=</span>
                <span className="text-emerald-600">{problem.frameSize}</span>
              </>
            ) : (
              <>
                <span className="text-blue-600">{problem.frameSize}</span>
                <span className="text-orange-600">−</span>
                <span className="text-orange-600">{problem.given}</span>
                <span className="text-[var(--text-muted)]">=</span>
                <span className="min-w-[64px] h-14 px-3 rounded-2xl border-4 border-dashed border-blue-400 bg-blue-50 text-blue-700 flex items-center justify-center">
                  {selectedAns !== null ? selectedAns : '?'}
                </span>
              </>
            )}
          </div>

          {/* Ten-Frame Grid */}
          <div className="max-w-lg mx-auto bg-amber-50/70 border-4 border-amber-400 rounded-3xl p-3 sm:p-4">
            <div className="grid grid-cols-5 gap-2.5 sm:gap-3">
              {Array.from({ length: problem.frameSize }).map((_, idx) => {
                const isBlueFixed = problem.op === 'plus' && idx < problem.given;
                const isUserToggled = filledSlots.includes(idx);
                const isDemoCell = demoCircleCell === idx;

                return (
                  <button
                    key={`tf-${idx}`}
                    type="button"
                    onClick={() => handleCellClick(idx)}
                    disabled={done || demoRunning || isBlueFixed}
                    className={`aspect-square rounded-2xl border-2 flex items-center justify-center transition-transform ${
                      isDemoCell
                        ? 'demo-circle-ring !rounded-full bg-yellow-100 border-yellow-500'
                        : isBlueFixed
                        ? 'bg-white border-blue-200 cursor-default'
                        : 'bg-white border-amber-300 hover:scale-105 active:scale-95 cursor-pointer'
                    }`}
                    aria-label={`${idx + 1}번 칸`}
                  >
                    {problem.op === 'plus' ? (
                      isBlueFixed ? (
                        <CounterBeadSvg variant="plusA" />
                      ) : isUserToggled ? (
                        <CounterBeadSvg
                          variant="plusB"
                          counted
                          numberLabel={filledSlots.indexOf(idx) + 1}
                        />
                      ) : (
                        <span className="w-4 h-4 rounded-full bg-amber-100 border border-amber-300" />
                      )
                    ) : isUserToggled ? (
                      <CounterBeadSvg variant="minusCross" />
                    ) : (
                      <CounterBeadSvg variant="plusA" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-center mt-4">
            <button
              type="button"
              disabled={done || demoRunning}
              onClick={() => {
                setFilledSlots([]);
                setSelectedAns(null);
              }}
              className="tactile-key inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--surface-subtle)] font-bold text-sm cursor-pointer disabled:opacity-40"
            >
              <RotateCcw className="w-4 h-4" />
              <span>상자 비우기</span>
            </button>
          </div>
        </div>

        {/* Right: Shared Tablet-Friendly Keypad */}
        <AnswerKeypadPanel
          title="정답 숫자 고르기"
          maxNum={maxNum}
          selectedValue={selectedAns}
          done={done}
          solvedByDemo={solvedByDemo}
          hintValue={hintAns}
          demoKeyNum={demoKeyNum}
          demoCheckBtn={demoCheckBtn}
          nextLabel="다음 상자 문제"
          feedback={feedback}
          defaultFeedbackText="빈칸을 채우거나 남은 개수를 세어 숫자를 골라 보세요."
          onPickNumber={handlePickKey}
          onCheck={checkAnswer}
          onNext={() => resetProblem(true)}
          onRetryAfterDemo={() => {
            setDone(false);
            setSolvedByDemo(false);
            setFilledSlots([]);
            setSelectedAns(null);
            setFeedback({ text: '방금 본 것처럼 직접 풀어 보세요!', tone: 'neutral' });
            speakText('방금 본 것처럼 직접 풀어 보세요!', tts, true);
          }}
        />
      </div>
    </div>
  );
};
