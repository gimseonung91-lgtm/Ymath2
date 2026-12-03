import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GraduationCap, Volume2 } from 'lucide-react';
import { ActivityCommonProps, SingleOperation } from '../../types';
import { StorySceneSvg, StoryTheme } from '../ActivityIllustrations';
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

interface StoryProblem {
  theme: StoryTheme;
  op: SingleOperation;
  a: number;
  b: number;
  ans: number;
  line1: string;
  line2: string;
  question: string;
}

function makeStoryProblem(maxNum: 5 | 10, opMode: ActivityCommonProps['opMode']): StoryProblem {
  const op: SingleOperation = opMode === 'mix' ? (Math.random() < 0.5 ? 'plus' : 'minus') : opMode;
  const themes: StoryTheme[] = ['pond', 'apple', 'butterfly', 'duck'];
  const theme = themes[Math.floor(Math.random() * themes.length)];

  let a = 1;
  let b = 1;
  let ans = 2;

  if (op === 'plus') {
    ans = 2 + Math.floor(Math.random() * (maxNum - 1));
    a = 1 + Math.floor(Math.random() * (ans - 1));
    b = ans - a;
  } else {
    a = 2 + Math.floor(Math.random() * (maxNum - 1));
    b = 1 + Math.floor(Math.random() * (a - 1));
    ans = a - b;
  }

  if (theme === 'pond') {
    return {
      theme,
      op,
      a,
      b,
      ans,
      line1: `연못 위에 초록 개구리가 ${a}마리 있었어요.`,
      line2:
        op === 'plus'
          ? `친구 개구리 ${b}마리가 폴짝 놀러 왔어요.`
          : `그중에서 ${b}마리가 집으로 돌아갔어요.`,
      question: '지금 연못에는 개구리가 모두 몇 마리일까요?',
    };
  }
  if (theme === 'apple') {
    return {
      theme,
      op,
      a,
      b,
      ans,
      line1: `바구니에 맛있는 사과가 ${a}개 있었어요.`,
      line2:
        op === 'plus'
          ? `선생님이 사과 ${b}개를 더 넣어 주셨어요.`
          : `맛있게 ${b}개를 냠냠 먹었어요.`,
      question: '바구니에 있는 사과는 모두 몇 개일까요?',
    };
  }
  if (theme === 'butterfly') {
    return {
      theme,
      op,
      a,
      b,
      ans,
      line1: `꽃밭에 예쁜 나비 ${a}마리가 앉아 있었어요.`,
      line2:
        op === 'plus'
          ? `나비 ${b}마리가 팔랑팔랑 더 날아왔어요.`
          : `나비 ${b}마리가 하늘로 날아갔어요.`,
      question: '꽃밭에 있는 나비는 모두 몇 마리일까요?',
    };
  }
  return {
    theme,
    op,
    a,
    b,
    ans,
    line1: `물가에 아기 오리 ${a}마리가 헤엄치고 있었어요.`,
    line2:
      op === 'plus'
        ? `아기 오리 ${b}마리가 뒤뚱뒤뚱 더 왔어요.`
        : `아기 오리 ${b}마리가 뭍으로 올라갔어요.`,
    question: '물가에 있는 아기 오리는 몇 마리일까요?',
  };
}

export const StoryMathActivity: React.FC<ActivityCommonProps> = ({
  maxNum,
  opMode,
  tts,
  sound,
  onSolved,
}) => {
  const [problem, setProblem] = useState<StoryProblem>(() => makeStoryProblem(maxNum, opMode));
  const [pickedOp, setPickedOp] = useState<SingleOperation | null>(null);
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
  const [demoCountPos, setDemoCountPos] = useState<number | null>(null);
  const [demoGroup, setDemoGroup] = useState<'a' | 'b' | null>(null);
  const [demoOpCircle, setDemoOpCircle] = useState<SingleOperation | null>(null);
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
    setDemoCountPos(null);
    setDemoGroup(null);
    setDemoOpCircle(null);
    setDemoKeyNum(null);
    setDemoCheckBtn(false);
  }, []);

  const fullStory = useCallback(
    (p: StoryProblem) => `${p.line1} ${p.line2} ${p.question}`,
    []
  );

  const resetProblem = useCallback(
    (speakOut = true) => {
      stopDemo();
      const p = makeStoryProblem(maxNum, opMode);
      setProblem(p);
      setPickedOp(null);
      setSelectedAns(null);
      setAttempts(0);
      setDone(false);
      setSolvedByDemo(false);
      setHintAns(null);
      setFeedback({ text: '', tone: 'neutral' });
      if (speakOut) speakText(fullStory(p), tts);
    },
    [fullStory, maxNum, opMode, stopDemo, tts]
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
    setPickedOp(null);
    setSelectedAns(null);

    // 1. Read story with scene group highlights
    setDemoGroup('a');
    setDemoCaption(problem.line1);
    await speakAndWait(problem.line1, signal, true, tts);
    if (signal.cancelled) return;

    setDemoGroup(problem.op === 'plus' ? 'b' : null);
    setDemoCaption(problem.line2);
    await speakAndWait(problem.line2, signal, true, tts);
    if (signal.cancelled) return;

    // 2. Circle + or - button
    setDemoGroup(null);
    setDemoOpCircle(problem.op);
    const opExplain =
      problem.op === 'plus'
        ? `더 많아지는 이야기니까 동그라미 친 더하기 기호를 눌러요!`
        : `줄어드는 이야기니까 동그라미 친 빼기 기호를 눌러요!`;
    setDemoCaption(opExplain);
    await speakAndWait(opExplain, signal, true, tts);
    if (signal.cancelled) return;

    setPickedOp(problem.op);
    playNumberTone(sound, problem.op === 'plus' ? 4 : 2);
    setDemoOpCircle(null);
    if (!(await waitDemo(280, signal))) return;

    // 3. Count remaining/total items in the picture one by one with circles!
    const countIntro = `이제 그림에 있는 친구들을 동그라미 치며 하나씩 세어 볼게요.`;
    setDemoCaption(countIntro);
    await speakAndWait(countIntro, signal, true, tts);
    if (signal.cancelled) return;

    for (let i = 1; i <= problem.ans; i++) {
      if (signal.cancelled) return;
      // For addition: 1..a then a+1..a+b matches StorySceneSvg indices!
      // For subtraction: remaining are 1..ans!
      setDemoCountPos(i);
      playCounterPop(sound, i);
      setDemoCaption(`하나씩 세기: ${i}`);
      await speakAndWait(String(i), signal, true, tts);
      if (!(await waitDemo(140, signal))) return;
    }
    setDemoCountPos(null);

    // 4. Circle keypad answer & enter it
    setDemoKeyNum(problem.ans);
    const mKey = `모두 ${problem.ans}이에요! 숫자판에서 동그라미 친 ${problem.ans}을 눌러 답을 입력해요.`;
    setDemoCaption(mKey);
    await speakAndWait(mKey, signal, true, tts);
    if (signal.cancelled) return;

    setSelectedAns(problem.ans);
    playNumberTone(sound, problem.ans);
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
      text: `시범 완료! ${problem.a} ${problem.op === 'plus' ? '+' : '−'} ${problem.b} = ${problem.ans}이에요.`,
      tone: 'ok',
    });
    speakText('이제 직접 다시 해 보거나 다음 이야기 문제로 가 보세요.', tts, true);
  };

  const handlePickOp = (opChoice: SingleOperation) => {
    if (done || demoRunning) return;
    setPickedOp(opChoice);
    playNumberTone(sound, opChoice === 'plus' ? 4 : 2);
    speakText(opChoice === 'plus' ? '더하기예요' : '빼기예요', tts);
  };

  const handlePickKey = (n: number) => {
    if (done || demoRunning) return;
    setSelectedAns(n);
    playNumberTone(sound, n);
    speakText(String(n), tts);
  };

  const checkAnswer = () => {
    if (done || demoRunning) return;
    if (pickedOp === null) {
      speakText('먼저 더하기인지 빼기인지 기호를 골라 주세요.', tts);
      setFeedback({ text: '먼저 1단계에서 더하기(+)인지 빼기(−)인지 골라 주세요', tone: 'retry' });
      return;
    }
    if (selectedAns === null) {
      speakText('숫자판에서 답을 눌러 주세요.', tts);
      setFeedback({ text: '숫자판에서 답을 골라 주세요', tone: 'retry' });
      return;
    }

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (pickedOp === problem.op && selectedAns === problem.ans) {
      setDone(true);
      setHintAns(null);
      playResultSound(sound, true);
      const msg = `${problem.a} ${problem.op === 'plus' ? '더하기' : '빼기'} ${problem.b}는 ${problem.ans}! 이야기를 정말 잘 이해했어요!`;
      setFeedback({ text: msg, tone: 'ok' });
      speakText(msg, tts);
      onSolved({
        q: `이야기(${problem.a}${problem.op === 'plus' ? '+' : '−'}${problem.b})`,
        ans: problem.ans,
        attempts: nextAttempts,
        tool: 'line',
        activity: '이야기 문제',
      });
    } else {
      playResultSound(sound, false);
      if (pickedOp !== problem.op) {
        const msg =
          problem.op === 'plus'
            ? '더 늘어난 이야기예요! 더하기(+)를 눌러 보세요.'
            : '줄어들거나 먹은 이야기예요! 빼기(−)를 눌러 보세요.';
        setFeedback({ text: msg, tone: 'retry' });
        speakText(msg, tts);
        if (nextAttempts >= 2) setPickedOp(problem.op);
      } else if (nextAttempts === 1) {
        const msg = '그림 속 친구들을 손가락으로 하나씩 세어 볼까요?';
        setFeedback({ text: msg, tone: 'retry' });
        speakText(msg, tts);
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
        {/* Left: Story Card + Scene Illustration + Equation Builder */}
        <div className="md:col-span-7 lg:col-span-8 bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-3xl p-4 sm:p-5 lg:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-[var(--text-primary)]">
                이야기 연못 문제
              </h2>
              <p className="text-sm font-bold text-[var(--text-muted)]">
                이야기를 듣고 덧셈(+)인지 뺄셈(−)인지 골라 식을 세워요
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
                onClick={() => speakText(fullStory(problem), tts, true)}
                className="tactile-key inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-50 text-blue-900 border border-blue-200 font-bold text-sm cursor-pointer"
              >
                <Volume2 className="w-5 h-5 text-blue-600" />
                <span>이야기 들려주세요</span>
              </button>
            </div>
          </div>

          <StorySceneSvg
            theme={problem.theme}
            a={problem.a}
            b={problem.b}
            op={problem.op}
            highlightGroup={demoGroup}
            highlightCountPos={demoCountPos}
          />

          <div className="rounded-2xl bg-[var(--surface-subtle)] p-4 space-y-1.5 text-lg sm:text-xl font-bold text-[var(--text-primary)]">
            <p>{problem.line1}</p>
            <p>{problem.line2}</p>
            <p className="text-[var(--accent-plus)] font-black pt-1">{problem.question}</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-black text-[var(--text-muted)] mr-1">1단계 기호:</span>
              <button
                type="button"
                onClick={() => handlePickOp('plus')}
                disabled={done || demoRunning}
                className={`tactile-key px-4 py-3 rounded-2xl font-black text-lg cursor-pointer ${
                  demoOpCircle === 'plus'
                    ? 'demo-circle-ring bg-yellow-300 text-slate-900 border-3 border-yellow-600'
                    : pickedOp === 'plus'
                    ? 'bg-blue-600 text-white ring-4 ring-blue-200'
                    : 'bg-blue-50 text-blue-900 border border-blue-300'
                }`}
              >
                + (더 많아져요)
              </button>
              <button
                type="button"
                onClick={() => handlePickOp('minus')}
                disabled={done || demoRunning}
                className={`tactile-key px-4 py-3 rounded-2xl font-black text-lg cursor-pointer ${
                  demoOpCircle === 'minus'
                    ? 'demo-circle-ring bg-yellow-300 text-slate-900 border-3 border-yellow-600'
                    : pickedOp === 'minus'
                    ? 'bg-orange-600 text-white ring-4 ring-orange-200'
                    : 'bg-orange-50 text-orange-900 border border-orange-300'
                }`}
              >
                − (줄어들어요)
              </button>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5 text-2xl sm:text-3xl font-black tabular-nums whitespace-nowrap shrink-0">
              <span>{problem.a}</span>
              <span
                className={`w-10 h-10 rounded-xl flex items-center justify-center text-2xl ${
                  pickedOp === 'plus'
                    ? 'bg-blue-600 text-white'
                    : pickedOp === 'minus'
                    ? 'bg-orange-600 text-white'
                    : 'bg-slate-200 text-slate-800 border-2 border-slate-400'
                }`}
              >
                {pickedOp === 'plus' ? '+' : pickedOp === 'minus' ? '−' : '?'}
              </span>
              <span>{problem.b}</span>
              <span>=</span>
              <span className="min-w-[44px] text-center text-[var(--accent-plus)]">
                {selectedAns !== null ? selectedAns : '?'}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Shared Tablet-Friendly Keypad */}
        <AnswerKeypadPanel
          title="2단계: 정답 고르기"
          maxNum={maxNum}
          selectedValue={selectedAns}
          done={done}
          solvedByDemo={solvedByDemo}
          hintValue={hintAns}
          demoKeyNum={demoKeyNum}
          demoCheckBtn={demoCheckBtn}
          nextLabel="다음 이야기 문제"
          feedback={feedback}
          defaultFeedbackText="먼저 + 또는 −를 고른 다음 알맞은 숫자를 눌러 보세요."
          onPickNumber={handlePickKey}
          onCheck={checkAnswer}
          onNext={() => resetProblem(true)}
          onRetryAfterDemo={() => {
            setDone(false);
            setSolvedByDemo(false);
            setPickedOp(null);
            setSelectedAns(null);
            setFeedback({ text: '방금 본 것처럼 직접 풀어 보세요!', tone: 'neutral' });
            speakText('방금 본 것처럼 직접 풀어 보세요!', tts, true);
          }}
        />
      </div>
    </div>
  );
};
