import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GraduationCap, Volume2 } from 'lucide-react';
import { ActivityCommonProps } from '../../types';
import { BalanceScaleSvg } from '../ActivityIllustrations';
import { DemoBanner } from '../DemoBanner';
import { AnswerKeypadPanel } from '../AnswerKeypadPanel';
import {
  DemoCancelSignal,
  playNumberTone,
  playResultSound,
  speakAndWait,
  speakText,
  stopSpeaking,
  waitDemo,
} from '../../utils/audio';

interface BalanceProblem {
  leftA: number;
  leftB: number;
  leftTotal: number;
  rightGiven: number;
  rightAns: number;
}

function makeBalanceProblem(maxNum: 5 | 10): BalanceProblem {
  const leftTotal = 2 + Math.floor(Math.random() * (maxNum - 1));
  const leftA = 1 + Math.floor(Math.random() * (leftTotal - 1));
  const leftB = leftTotal - leftA;

  let rightGiven = Math.floor(Math.random() * (leftTotal + 1));
  if (rightGiven === leftA && leftTotal >= 3) {
    rightGiven = (rightGiven + 1) % (leftTotal + 1);
  }
  const rightAns = leftTotal - rightGiven;
  return { leftA, leftB, leftTotal, rightGiven, rightAns };
}

export const BalanceScaleActivity: React.FC<ActivityCommonProps> = ({
  maxNum,
  tts,
  sound,
  highContrast,
  onSolved,
}) => {
  const [problem, setProblem] = useState<BalanceProblem>(() => makeBalanceProblem(maxNum));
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
  const [demoSide, setDemoSide] = useState<'left' | 'right' | null>(null);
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
    setDemoSide(null);
    setDemoKeyNum(null);
    setDemoCheckBtn(false);
  }, []);

  const promptSpeech = useCallback(
    (p: BalanceProblem) =>
      `왼쪽 접시는 ${p.leftA} 더하기 ${p.leftB}이에요. 오른쪽 ${p.rightGiven}에 얼마를 더하면 저울이 똑같이 수평이 될까요?`,
    []
  );

  const resetProblem = useCallback(
    (speakOut = true) => {
      stopDemo();
      const p = makeBalanceProblem(maxNum);
      setProblem(p);
      setSelectedAns(null);
      setAttempts(0);
      setDone(false);
      setSolvedByDemo(false);
      setHintAns(null);
      setFeedback({ text: '', tone: 'neutral' });
      if (speakOut) speakText(promptSpeech(p), tts);
    },
    [maxNum, promptSpeech, stopDemo, tts]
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
    setSelectedAns(null);

    // 1. Circle left side
    setDemoSide('left');
    const m1 = `먼저 동그라미 친 왼쪽을 계산해 봐요. ${problem.leftA} 더하기 ${problem.leftB}는 모두 ${problem.leftTotal}이에요.`;
    setDemoCaption(m1);
    await speakAndWait(m1, signal, true, tts);
    if (signal.cancelled) return;

    // 2. Circle right side
    setDemoSide('right');
    const m2 = `저울이 반듯해지려면 오른쪽도 똑같이 ${problem.leftTotal}이 되어야 해요. 지금 ${problem.rightGiven}이 있으니까 ${problem.rightAns}이 더 필요해요.`;
    setDemoCaption(m2);
    await speakAndWait(m2, signal, true, tts);
    if (signal.cancelled) return;

    // 3. Circle answer on keypad & watch scale balance
    setDemoSide(null);
    setDemoKeyNum(problem.rightAns);
    const m3 = `숫자판에서 동그라미 친 ${problem.rightAns}을 눌러 볼게요!`;
    setDemoCaption(m3);
    await speakAndWait(m3, signal, true, tts);
    if (signal.cancelled) return;

    setSelectedAns(problem.rightAns);
    playNumberTone(sound, problem.rightAns);
    const m4 = `우와! 양쪽이 ${problem.leftTotal}로 같아져서 저울이 반듯하게 수평이 되었어요!`;
    setDemoCaption(m4);
    await speakAndWait(m4, signal, true, tts);
    if (signal.cancelled) return;

    // 4. Circle Check button
    setDemoKeyNum(null);
    setDemoCheckBtn(true);
    const m5 = `이제 동그라미 표시된 저울 확인하기 버튼을 누르면 완성이에요!`;
    setDemoCaption(m5);
    await speakAndWait(m5, signal, true, tts);
    if (signal.cancelled) return;

    setDemoCheckBtn(false);
    setDemoRunning(false);
    setDemoCaption('');
    setDone(true);
    setSolvedByDemo(true);
    playResultSound(sound, true);
    setFeedback({
      text: `시범 완료! ${problem.leftA} + ${problem.leftB} = ${problem.rightGiven} + ${problem.rightAns} (똑같이 ${problem.leftTotal})이에요.`,
      tone: 'ok',
    });
    speakText('이제 직접 다시 해 보거나 다음 저울 문제로 가 보세요.', tts, true);
  };

  const pickKey = (n: number) => {
    if (done || demoRunning) return;
    setSelectedAns(n);
    playNumberTone(sound, n);
    const rightTotal = problem.rightGiven + n;
    if (rightTotal === problem.leftTotal) {
      speakText(`${n}! 양쪽이 모두 ${problem.leftTotal}로 똑같아졌어요!`, tts);
    } else if (rightTotal > problem.leftTotal) {
      speakText(`${n}, 오른쪽이 더 무거워졌어요`, tts);
    } else {
      speakText(`${n}, 아직 왼쪽이 더 무거워요`, tts);
    }
  };

  const checkAnswer = () => {
    if (done || demoRunning) return;
    if (selectedAns === null) {
      speakText('숫자를 눌러 저울을 수평으로 맞춰 보세요.', tts);
      setFeedback({ text: '오른쪽 빈칸에 들어갈 숫자를 골라 주세요', tone: 'retry' });
      return;
    }

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (selectedAns === problem.rightAns) {
      setDone(true);
      setHintAns(null);
      playResultSound(sound, true);
      const msg = `${problem.leftA} + ${problem.leftB}와 ${problem.rightGiven} + ${problem.rightAns}은 똑같이 ${problem.leftTotal}! 저울이 반듯해졌어요!`;
      setFeedback({ text: msg, tone: 'ok' });
      speakText(msg, tts);
      onSolved({
        q: `${problem.leftA}+${problem.leftB} = ${problem.rightGiven}+?`,
        ans: problem.rightAns,
        attempts: nextAttempts,
        tool: 'line',
        activity: '균형 저울',
      });
    } else {
      playResultSound(sound, false);
      const currentRight = problem.rightGiven + selectedAns;
      if (nextAttempts === 1) {
        const msg =
          currentRight < problem.leftTotal
            ? `지금 오른쪽은 ${currentRight}이라서 조금 가벼워요. 더 큰 수를 골라 볼까요?`
            : `지금 오른쪽은 ${currentRight}이라서 너무 무거워요. 더 작은 수를 골라 볼까요?`;
        setFeedback({ text: msg, tone: 'retry' });
        speakText(msg, tts);
      } else if (nextAttempts === 2) {
        const msg = `왼쪽 ${problem.leftA} + ${problem.leftB}는 모두 ${problem.leftTotal}이에요. 오른쪽도 ${problem.leftTotal}이 되게 해 보세요!`;
        setFeedback({ text: msg, tone: 'retry' });
        speakText(msg, tts);
      } else {
        setHintAns(problem.rightAns);
        setFeedback({
          text: `노란색 숫자 ${problem.rightAns}을(를) 눌러 저울을 맞춰 보세요!`,
          tone: 'retry',
        });
        speakText(`답은 ${problem.rightAns}이에요. 노란색 ${problem.rightAns}을 눌러 보세요.`, tts);
      }
      setSelectedAns(null);
    }
  };

  const rightCurrentValue =
    selectedAns !== null ? problem.rightGiven + selectedAns : problem.rightGiven;

  return (
    <div className="space-y-4">
      <DemoBanner active={demoRunning} caption={demoCaption} onStop={stopDemo} />
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
        {/* Left: Dynamic Balance Scale */}
        <div className="md:col-span-7 lg:col-span-8 bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-3xl p-4 sm:p-5 lg:p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-[var(--text-primary)]">
                똑똑 균형 저울 (= 같음 배우기)
              </h2>
              <p className="text-sm font-bold text-[var(--text-muted)]">
                등호(=)는 왼쪽과 오른쪽이 똑같다는 뜻이에요. 저울을 반듯하게 맞춰요!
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
                onClick={() => speakText(promptSpeech(problem), tts, true)}
                className="tactile-key inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--surface-subtle)] font-bold text-sm cursor-pointer"
              >
                <Volume2 className="w-5 h-5 text-[var(--accent-plus)]" />
                <span>문제 듣기</span>
              </button>
            </div>
          </div>

          <BalanceScaleSvg
            leftValue={problem.leftTotal}
            rightValue={selectedAns !== null ? rightCurrentValue : problem.rightGiven}
            leftLabel={`${problem.leftA} + ${problem.leftB}`}
            rightLabel={`${problem.rightGiven} + ${selectedAns !== null ? selectedAns : '?'}`}
            highContrast={highContrast}
          />

          <div className="mt-2 flex items-center justify-center gap-2.5 sm:gap-3 flex-wrap text-xl sm:text-2xl lg:text-3xl font-black tabular-nums">
            <div
              className={`px-4 py-2 rounded-2xl bg-blue-50 border-2 border-blue-300 text-blue-950 whitespace-nowrap ${
                demoSide === 'left' ? 'demo-circle-ring !rounded-full' : ''
              }`}
            >
              {problem.leftA} + {problem.leftB}
              {(attempts >= 2 || demoSide === 'left' || demoSide === 'right') && (
                <span className="text-base font-bold text-blue-700 ml-2">(= {problem.leftTotal})</span>
              )}
            </div>
            <span className="text-3xl text-emerald-600">=</span>
            <div
              className={`px-4 py-2 rounded-2xl bg-orange-50 border-2 border-orange-300 text-orange-950 whitespace-nowrap ${
                demoSide === 'right' ? 'demo-circle-ring !rounded-full' : ''
              }`}
            >
              {problem.rightGiven} +{' '}
              <span className="inline-block min-w-[32px] text-center underline decoration-dashed">
                {selectedAns !== null ? selectedAns : '?'}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Shared Tablet-Friendly Keypad */}
        <AnswerKeypadPanel
          title="빈칸에 들어갈 수"
          maxNum={maxNum}
          selectedValue={selectedAns}
          done={done}
          solvedByDemo={solvedByDemo}
          hintValue={hintAns}
          demoKeyNum={demoKeyNum}
          demoCheckBtn={demoCheckBtn}
          checkLabel="저울 확인하기"
          nextLabel="다음 저울 문제"
          feedback={feedback}
          defaultFeedbackText="숫자를 눌러 저울이 양쪽 똑같이 수평이 되게 만들어 보세요."
          onPickNumber={pickKey}
          onCheck={checkAnswer}
          onNext={() => resetProblem(true)}
          onRetryAfterDemo={() => {
            setDone(false);
            setSolvedByDemo(false);
            setSelectedAns(null);
            setFeedback({ text: '방금 본 것처럼 직접 저울을 맞춰 보세요!', tone: 'neutral' });
            speakText('방금 본 것처럼 직접 풀어 보세요!', tts, true);
          }}
        />
      </div>
    </div>
  );
};
