import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Footprints, GraduationCap, RotateCcw, Volume2 } from 'lucide-react';
import { ActivityCommonProps, SingleOperation } from '../../types';
import { FrogNumberLineGroup } from '../MathIllustrations';
import { DemoBanner } from '../DemoBanner';
import { AnswerKeypadPanel } from '../AnswerKeypadPanel';
import {
  DemoCancelSignal,
  playHopSound,
  playNumberTone,
  playResultSound,
  speakAndWait,
  speakText,
  stopSpeaking,
  waitDemo,
} from '../../utils/audio';

interface MissingJumpProblem {
  start: number;
  end: number;
  op: SingleOperation;
  jumpAns: number;
}

function makeMissingProblem(maxNum: 5 | 10, opMode: ActivityCommonProps['opMode']): MissingJumpProblem {
  const op: SingleOperation = opMode === 'mix' ? (Math.random() < 0.5 ? 'plus' : 'minus') : opMode;
  if (op === 'plus') {
    const end = 1 + Math.floor(Math.random() * maxNum);
    const start = Math.floor(Math.random() * end);
    return { start, end, op, jumpAns: end - start };
  }
  const start = 1 + Math.floor(Math.random() * maxNum);
  const end = Math.floor(Math.random() * start);
  return { start, end, op, jumpAns: start - end };
}

const NL = { x0: 62, x1: 938, y: 146 };
const nlX = (n: number) => NL.x0 + ((NL.x1 - NL.x0) * n) / 10;

export const MissingJumpActivity: React.FC<ActivityCommonProps> = ({
  maxNum,
  opMode,
  tts,
  sound,
  highContrast,
  onSolved,
}) => {
  const [problem, setProblem] = useState<MissingJumpProblem>(() =>
    makeMissingProblem(maxNum, opMode)
  );
  const [hopPos, setHopPos] = useState<number>(problem.start);
  const [hopsDone, setHopsDone] = useState<number>(0);
  const [jumping, setJumping] = useState<boolean>(false);
  const [selectedAns, setSelectedAns] = useState<number | null>(null);
  const [attempts, setAttempts] = useState<number>(0);
  const [done, setDone] = useState<boolean>(false);
  const [solvedByDemo, setSolvedByDemo] = useState<boolean>(false);
  const [hintAns, setHintAns] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'neutral' | 'ok' | 'retry' }>({
    text: '',
    tone: 'neutral',
  });

  // Guided demo state
  const [demoRunning, setDemoRunning] = useState<boolean>(false);
  const [demoCaption, setDemoCaption] = useState<string>('');
  const [demoCircleNum, setDemoCircleNum] = useState<number | null>(null);
  const [demoKeyNum, setDemoKeyNum] = useState<number | null>(null);
  const [demoCheckBtn, setDemoCheckBtn] = useState<boolean>(false);

  const demoSignalRef = useRef<DemoCancelSignal | null>(null);
  const jumpTimerRef = useRef<number | null>(null);

  const stopDemo = useCallback(() => {
    if (demoSignalRef.current) {
      demoSignalRef.current.cancelled = true;
      demoSignalRef.current = null;
    }
    stopSpeaking();
    setDemoRunning(false);
    setDemoCaption('');
    setDemoCircleNum(null);
    setDemoKeyNum(null);
    setDemoCheckBtn(false);
  }, []);

  const triggerJump = useCallback(() => {
    setJumping(true);
    if (jumpTimerRef.current) window.clearTimeout(jumpTimerRef.current);
    jumpTimerRef.current = window.setTimeout(() => setJumping(false), 450);
  }, []);

  const promptSpeech = useCallback(
    (p: MissingJumpProblem) =>
      p.op === 'plus'
        ? `${p.start}에서 ${p.end}까지 가려면 오른쪽으로 몇 칸 뛰어야 할까요?`
        : `${p.start}에서 ${p.end}까지 가려면 왼쪽으로 몇 칸 뛰어야 할까요?`,
    []
  );

  const resetProblem = useCallback(
    (speakOut = true) => {
      stopDemo();
      const p = makeMissingProblem(maxNum, opMode);
      setProblem(p);
      setHopPos(p.start);
      setHopsDone(0);
      setSelectedAns(null);
      setAttempts(0);
      setDone(false);
      setSolvedByDemo(false);
      setHintAns(null);
      setFeedback({ text: '', tone: 'neutral' });
      if (speakOut) speakText(promptSpeech(p), tts);
    },
    [maxNum, opMode, promptSpeech, stopDemo, tts]
  );

  useEffect(() => {
    resetProblem(false);
    return () => {
      stopDemo();
      if (jumpTimerRef.current) window.clearTimeout(jumpTimerRef.current);
    };
  }, [maxNum, opMode, resetProblem, stopDemo]);

  const runGuidedDemo = async (fullModel = true) => {
    stopDemo();
    const signal: DemoCancelSignal = { cancelled: false };
    demoSignalRef.current = signal;

    setDemoRunning(true);
    setDone(false);
    setSolvedByDemo(false);
    setHopPos(problem.start);
    setHopsDone(0);
    setSelectedAns(null);

    // 1. Circle start
    setDemoCircleNum(problem.start);
    const m1 = `출발 숫자 ${problem.start}에서 시작해요.`;
    setDemoCaption(m1);
    await speakAndWait(m1, signal, true, tts);
    if (signal.cancelled) return;

    // 2. Circle goal
    setDemoCircleNum(problem.end);
    const m2 = `동그라미 친 별표 ${problem.end}까지 몇 칸 뛰는지 세어 볼게요!`;
    setDemoCaption(m2);
    await speakAndWait(m2, signal, true, tts);
    if (signal.cancelled) return;

    // 3. Step-by-step hops
    setDemoCircleNum(null);
    for (let i = 1; i <= problem.jumpAns; i++) {
      if (signal.cancelled) return;
      const pos = problem.op === 'plus' ? problem.start + i : problem.start - i;
      setHopsDone(i);
      setHopPos(pos);
      triggerJump();
      playHopSound(sound, pos);
      const hopMsg = `${i}칸!`;
      setDemoCaption(`${i}칸 뛰었어요 (현재 위치 ${pos})`);
      await speakAndWait(hopMsg, signal, true, tts);
      if (!(await waitDemo(180, signal))) return;
    }

    setDemoCircleNum(problem.end);
    const mArrive = `별에 도착! 모두 ${problem.jumpAns}칸 뛰었네요.`;
    setDemoCaption(mArrive);
    await speakAndWait(mArrive, signal, true, tts);
    if (signal.cancelled) return;

    if (!fullModel) {
      stopDemo();
      return;
    }

    // 4. Circle keypad button & enter
    setDemoCircleNum(null);
    setDemoKeyNum(problem.jumpAns);
    const mKey = `이제 숫자판에서 동그라미 친 ${problem.jumpAns}칸을 눌러 답을 입력해요.`;
    setDemoCaption(mKey);
    await speakAndWait(mKey, signal, true, tts);
    if (signal.cancelled) return;

    setSelectedAns(problem.jumpAns);
    playNumberTone(sound, problem.jumpAns);
    if (!(await waitDemo(400, signal))) return;

    // 5. Circle check button
    setDemoKeyNum(null);
    setDemoCheckBtn(true);
    const mCheck = `마지막으로 동그라미 표시된 정답 확인하기 버튼을 누르면 완성이에요!`;
    setDemoCaption(mCheck);
    await speakAndWait(mCheck, signal, true, tts);
    if (signal.cancelled) return;

    setDemoCheckBtn(false);
    setDemoRunning(false);
    setDemoCaption('');
    setDone(true);
    setSolvedByDemo(true);
    playResultSound(sound, true);
    setFeedback({
      text: `시범 완료! ${problem.start}에서 ${problem.end}까지는 ${problem.jumpAns}칸이에요.`,
      tone: 'ok',
    });
    speakText('이제 직접 다시 해 보거나 다음 문제로 가 보세요.', tts, true);
  };

  const hopTowardTarget = () => {
    if (done || demoRunning || hopPos === problem.end) return;
    const nextDone = hopsDone + 1;
    const nextPos = problem.op === 'plus' ? problem.start + nextDone : problem.start - nextDone;
    setHopsDone(nextDone);
    setHopPos(nextPos);
    triggerJump();
    playHopSound(sound, nextPos);
    speakText(`${nextDone}칸`, tts);

    if (nextPos === problem.end) {
      setSelectedAns(nextDone);
      window.setTimeout(() => {
        speakText(`별에 도착했어요! 모두 ${nextDone}칸 뛰었어요.`, tts);
      }, 450);
    }
  };

  const pickKey = (n: number) => {
    if (done || demoRunning) return;
    setSelectedAns(n);
    playNumberTone(sound, n);
    speakText(String(n), tts);
  };

  const checkAnswer = () => {
    if (done || demoRunning) return;
    if (selectedAns === null) {
      speakText('한 칸씩 뛰기 버튼을 눌러 몇 칸 뛰었는지 세어 보세요.', tts);
      setFeedback({ text: '한 칸씩 뛰어서 몇 칸인지 알아보고 숫자를 눌러 주세요', tone: 'retry' });
      return;
    }

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (selectedAns === problem.jumpAns) {
      setDone(true);
      setHintAns(null);
      setHopsDone(problem.jumpAns);
      setHopPos(problem.end);
      playResultSound(sound, true);
      const msg = `${problem.start}에서 ${problem.end}까지는 ${problem.jumpAns}칸이에요! 잘했어요!`;
      setFeedback({ text: msg, tone: 'ok' });
      speakText(msg, tts);
      onSolved({
        q: `${problem.start} ${problem.op === 'plus' ? '+' : '−'} ? = ${problem.end}`,
        ans: problem.jumpAns,
        attempts: nextAttempts,
        tool: 'line',
        activity: '몇 칸 뛰기',
      });
    } else {
      playResultSound(sound, false);
      if (nextAttempts === 1) {
        setHopPos(problem.start);
        setHopsDone(0);
        const msg = `출발 ${problem.start}에서 별(${problem.end})까지 '한 칸씩 뛰기'를 눌러 세어 볼까요?`;
        setFeedback({ text: msg, tone: 'retry' });
        speakText(msg, tts);
      } else if (nextAttempts === 2) {
        setFeedback({ text: '선생님이 뛰어 볼게요! 몇 칸 뛰었는지 세어 보세요!', tone: 'retry' });
        runGuidedDemo(false);
      } else {
        setHopsDone(problem.jumpAns);
        setHopPos(problem.end);
        setHintAns(problem.jumpAns);
        setFeedback({
          text: `노란색 숫자 ${problem.jumpAns}을(를) 눌러 보세요!`,
          tone: 'retry',
        });
        speakText(`답은 ${problem.jumpAns}칸이에요. 노란색 ${problem.jumpAns}을 눌러 보세요.`, tts);
      }
      setSelectedAns(null);
    }
  };

  const isPlus = problem.op === 'plus';
  const arcColor = isPlus ? '#2563eb' : '#ea580c';

  return (
    <div className="space-y-4">
      <DemoBanner active={demoRunning} caption={demoCaption} onStop={stopDemo} />
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
        {/* Left: Target Pond Number Line */}
        <div className="md:col-span-7 lg:col-span-8 bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-3xl p-4 sm:p-5 lg:p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-[var(--text-primary)]">
                몇 칸 뛰었을까?
              </h2>
              <p className="text-sm font-bold text-[var(--text-muted)]">
                출발 숫자에서 별표 숫자까지 몇 칸 뛰어야 하는지 찾아요
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => runGuidedDemo(true)}
                disabled={demoRunning}
                className="tactile-key inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 border-2 border-amber-300 font-black text-sm cursor-pointer disabled:opacity-50"
              >
                <GraduationCap className="w-5 h-5 text-amber-700" />
                <span>보여 주세요</span>
              </button>
              <button
                type="button"
                onClick={() => speakText(promptSpeech(problem), tts, true)}
                className="tactile-key inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--surface-subtle)] font-bold text-sm cursor-pointer"
              >
                <Volume2 className="w-5 h-5 text-[var(--accent-plus)]" />
                <span>문제 듣기</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2.5 sm:gap-4 text-3xl sm:text-4xl lg:text-5xl font-black tabular-nums whitespace-nowrap mb-5">
            <span className="text-emerald-600">{problem.start}</span>
            <span
              className={`inline-flex items-center justify-center w-12 h-12 rounded-2xl text-white text-3xl ${
                isPlus ? 'bg-[var(--accent-plus)]' : 'bg-[var(--accent-minus)]'
              }`}
            >
              {isPlus ? '+' : '−'}
            </span>
            <span className="min-w-[68px] h-14 px-3 rounded-2xl border-4 border-dashed border-amber-500 bg-amber-50 text-amber-800 flex items-center justify-center">
              {selectedAns !== null ? selectedAns : '?'}
            </span>
            <span className="text-[var(--text-muted)]">=</span>
            <span className="text-amber-600">{problem.end}</span>
          </div>

          <div
            className={`rounded-2xl overflow-hidden border ${
              highContrast
                ? 'bg-slate-900 border-slate-600'
                : 'bg-gradient-to-b from-sky-50 to-emerald-50/70 border-[var(--border-hairline)]'
            }`}
          >
            <svg viewBox="0 0 1000 245" className="w-full h-auto block select-none" role="img" aria-label="목표 지점까지 뛰는 수직선">
              <line
                x1={NL.x0 - 32}
                y1={NL.y}
                x2={NL.x1 + 32}
                y2={NL.y}
                stroke={highContrast ? '#e2e8f0' : '#334155'}
                strokeWidth="5"
                strokeLinecap="round"
              />

              {Array.from({ length: hopsDone }).map((_, i) => {
                const from = isPlus ? problem.start + i : problem.start - i;
                const to = isPlus ? from + 1 : from - 1;
                const xFrom = nlX(from);
                const xTo = nlX(to);
                const mx = (xFrom + xTo) / 2;
                return (
                  <g key={`mj-arc-${i}`}>
                    <path
                      d={`M${xFrom},${NL.y - 12} Q${mx},${NL.y - 84} ${xTo},${NL.y - 14}`}
                      fill="none"
                      stroke={arcColor}
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />
                    <circle cx={mx} cy={NL.y - 54} r="13" fill={arcColor} />
                    <text x={mx} y={NL.y - 49} textAnchor="middle" fontSize="13" fontWeight="900" fill="#ffffff">
                      {i + 1}칸
                    </text>
                  </g>
                );
              })}

              {Array.from({ length: 11 }).map((_, n) => {
                const x = nlX(n);
                const isStart = n === problem.start;
                const isEnd = n === problem.end;
                const isDemoCircle = demoCircleNum === n;
                let fill = highContrast ? '#1e293b' : '#ffffff';
                let stroke = highContrast ? '#94a3b8' : '#86efac';
                let numFill = highContrast ? '#ffffff' : '#162338';

                if (isStart) {
                  fill = '#16a34a';
                  stroke = '#14532d';
                  numFill = '#ffffff';
                } else if (isEnd) {
                  fill = '#fde047';
                  stroke = '#ca8a04';
                  numFill = '#162338';
                }

                return (
                  <g key={`mj-pad-${n}`}>
                    <line
                      x1={x}
                      y1={NL.y - 12}
                      x2={x}
                      y2={NL.y + 12}
                      stroke={highContrast ? '#e2e8f0' : '#334155'}
                      strokeWidth="3.5"
                    />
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
                    <circle cx={x} cy={NL.y + 48} r="27" fill={fill} stroke={stroke} strokeWidth="3" />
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
                    {isStart && (
                      <text x={x} y={NL.y + 89} textAnchor="middle" fontSize="13" fontWeight="900" fill={highContrast ? '#4ade80' : '#15803d'}>
                        출발
                      </text>
                    )}
                    {isEnd && (
                      <text x={x} y={NL.y + 89} textAnchor="middle" fontSize="13" fontWeight="900" fill={highContrast ? '#fde047' : '#b45309'}>
                        도착 ★
                      </text>
                    )}
                  </g>
                );
              })}

              <FrogNumberLineGroup x={nlX(hopPos)} y={NL.y - 36} jumping={jumping} />
            </svg>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
            <button
              type="button"
              onClick={hopTowardTarget}
              disabled={done || demoRunning || hopPos === problem.end}
              className={`tactile-key inline-flex items-center gap-2 py-3.5 px-6 rounded-2xl font-black text-base sm:text-lg cursor-pointer ${
                done || demoRunning || hopPos === problem.end
                  ? 'bg-slate-200 text-slate-500 cursor-not-allowed shadow-none'
                  : 'bg-[var(--accent-frog)] text-white'
              }`}
            >
              <Footprints className="w-5 h-5" />
              <span>
                {hopPos === problem.end
                  ? `도착 완료! (${hopsDone}칸 뛰었어요)`
                  : `한 칸씩 뛰기 (지금 ${hopsDone}칸)`}
              </span>
            </button>

            <button
              type="button"
              disabled={done || demoRunning}
              onClick={() => {
                setHopPos(problem.start);
                setHopsDone(0);
              }}
              className="tactile-key inline-flex items-center gap-2 py-3.5 px-4 rounded-2xl bg-[var(--surface-subtle)] font-bold text-base cursor-pointer disabled:opacity-40"
            >
              <RotateCcw className="w-5 h-5" />
              <span>다시 뛰기</span>
            </button>
          </div>
        </div>

        {/* Right: Shared Tablet-Friendly Keypad */}
        <AnswerKeypadPanel
          title="몇 칸 뛰었나요?"
          minNum={1}
          maxNum={maxNum}
          unitSuffix="칸"
          selectedValue={selectedAns}
          done={done}
          solvedByDemo={solvedByDemo}
          hintValue={hintAns}
          demoKeyNum={demoKeyNum}
          demoCheckBtn={demoCheckBtn}
          nextLabel="다음 문제 풀기"
          feedback={feedback}
          defaultFeedbackText="한 칸씩 뛰기를 눌러 별까지 몇 칸인지 세어 보세요."
          onPickNumber={pickKey}
          onCheck={checkAnswer}
          onNext={() => resetProblem(true)}
          onRetryAfterDemo={() => {
            setDone(false);
            setSolvedByDemo(false);
            setHopPos(problem.start);
            setHopsDone(0);
            setSelectedAns(null);
            setFeedback({ text: '방금 본 것처럼 직접 뛰어서 풀어 보세요!', tone: 'neutral' });
            speakText('방금 본 것처럼 직접 풀어 보세요!', tts, true);
          }}
        />
      </div>
    </div>
  );
};
