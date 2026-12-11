import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ClipboardList,
  Footprints,
  GraduationCap,
  Grid3X3,
  Printer,
  RotateCcw,
  Ruler,
  Settings,
  Wind,
} from 'lucide-react';
import {
  ActivityType,
  AppSettings,
  MathProblem,
  MoodType,
  ProblemLogItem,
  SessionLogEntry,
  ToolType,
} from './types';
import {
  DemoCancelSignal,
  playCounterPop,
  playHopSound,
  playNumberTone,
  playResultSound,
  speakAndWait,
  speakText,
  stopSpeaking,
  waitDemo,
} from './utils/audio';
import {
  FirstBookSvg,
  FrogMascot,
  GiftRewardSvg,
  ScheduleIconSvg,
  StarTokenSvg,
} from './components/MathIllustrations';
import { ActivityIconSvg } from './components/ActivityIllustrations';
import { DemoBanner } from './components/DemoBanner';
import { AnswerKeypadPanel } from './components/AnswerKeypadPanel';
import { ProblemDisplay } from './components/ProblemDisplay';
import { NumberLineStage } from './components/NumberLineStage';
import { NumberChartStage } from './components/NumberChartStage';
import { NumberBondActivity } from './components/activities/NumberBondActivity';
import { TenFrameActivity } from './components/activities/TenFrameActivity';
import { MissingJumpActivity } from './components/activities/MissingJumpActivity';
import { StoryMathActivity } from './components/activities/StoryMathActivity';
import { BalanceScaleActivity } from './components/activities/BalanceScaleActivity';
import {
  BreakModal,
  DoneModal,
  MoodModal,
  SettingsModal,
  TeacherModal,
} from './components/Modals';
import { TeacherPortal } from './components/teacher/TeacherPortal';

const DEFAULT_SETTINGS: AppSettings = {
  op: 'mix',
  max: 10,
  count: 10,
  firstCount: 5,
  tool: 'line',
  tts: true,
  sound: true,
  motion: false,
  contrast: false,
  font: 1,
  reward: '보상 고르기',
};

const ACTIVITIES: Array<{ id: ActivityType; label: string; desc: string }> = [
  { id: 'practice', label: '수직선·표 풀기', desc: '한 칸씩 뛰며 덧셈 뺄셈을 해요' },
  { id: 'bond', label: '가르기·모으기', desc: '수를 두 나뭇잎으로 나누고 모아요' },
  { id: 'tenframe', label: '10칸 채우기', desc: '5와 10 상자를 가득 채워요' },
  { id: 'missing', label: '몇 칸 뛰기', desc: '목표까지 몇 칸 뛰었는지 찾아요' },
  { id: 'story', label: '이야기 문제', desc: '이야기를 듣고 +와 −를 골라요' },
  { id: 'balance', label: '균형 저울', desc: '양쪽이 똑같아지게 맞춰요' },
];

function generateProblem(opMode: AppSettings['op'], maxNum: 5 | 10): MathProblem {
  const op = opMode === 'mix' ? (Math.random() < 0.5 ? 'plus' : 'minus') : opMode;
  let a = 0;
  let b = 0;
  let ans = 0;
  if (op === 'plus') {
    ans = 1 + Math.floor(Math.random() * maxNum);
    a = Math.floor(Math.random() * (ans + 1));
    b = ans - a;
    if (a === 0 && b === 0) {
      a = 1;
      b = 0;
      ans = 1;
    }
  } else {
    a = 1 + Math.floor(Math.random() * maxNum);
    b = Math.floor(Math.random() * (a + 1));
    ans = a - b;
  }
  return { a, b, op, ans };
}

function loadSavedSettings(): AppSettings {
  try {
    const raw = localStorage.getItem('mathSettings');
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        firstCount: Math.max(1, Number(parsed.firstCount) || Number(parsed.count) || DEFAULT_SETTINGS.firstCount),
      };
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_SETTINGS;
}

function loadSavedLogs(): SessionLogEntry[] {
  try {
    const raw = localStorage.getItem('mathLog');
    if (raw) return JSON.parse(raw);
  } catch {
    // Ignore
  }
  return [];
}

export default function App() {
  const [appTab, setAppTab] = useState<'student' | 'teacher'>('student');
  const [settings, setSettings] = useState<AppSettings>(loadSavedSettings);
  const [draftSettings, setDraftSettings] = useState<AppSettings>(settings);
  const [activity, setActivity] = useState<ActivityType>('practice');

  const [problem, setProblem] = useState<MathProblem>(() =>
    generateProblem(settings.op, settings.max)
  );
  const [hopPos, setHopPos] = useState<number>(problem.a);
  const [hopsDone, setHopsDone] = useState<number>(0);
  const [jumping, setJumping] = useState<boolean>(false);

  const [selected, setSelected] = useState<number | null>(null);
  const [attempts, setAttempts] = useState<number>(0);
  const [hintAnswer, setHintAnswer] = useState<number | null>(null);
  const [done, setDone] = useState<boolean>(false);
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);

  const [feedback, setFeedback] = useState<{
    text: string;
    tone: 'neutral' | 'ok' | 'retry';
  }>({ text: '', tone: 'neutral' });

  // Session progress
  const [sessionIdx, setSessionIdx] = useState<number>(0);
  const [correctFirstTry, setCorrectFirstTry] = useState<number>(0);
  const [tokens, setTokens] = useState<number>(0);
  const [sessionLog, setSessionLog] = useState<ProblemLogItem[]>([]);
  const [mood, setMood] = useState<MoodType>('');
  const [allLogs, setAllLogs] = useState<SessionLogEntry[]>(loadSavedLogs);

  // Modals
  const [moodOpen, setMoodOpen] = useState<boolean>(true);
  const [moodMsg, setMoodMsg] = useState<string>('');
  const [breakOpen, setBreakOpen] = useState<boolean>(false);
  const [breakSeconds, setBreakSeconds] = useState<number>(60);
  const [breakInhale, setBreakInhale] = useState<boolean>(true);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [doneOpen, setDoneOpen] = useState<boolean>(false);
  const [teacherOpen, setTeacherOpen] = useState<boolean>(false);

  const [demoRunning, setDemoRunning] = useState<boolean>(false);
  const [demoCaption, setDemoCaption] = useState<string>('');
  const [demoHighlightPart, setDemoHighlightPart] = useState<'a' | 'op' | 'b' | 'ans' | null>(null);
  const [demoCircleNum, setDemoCircleNum] = useState<number | null>(null);
  const [demoKeyNum, setDemoKeyNum] = useState<number | null>(null);
  const [demoCheckBtn, setDemoCheckBtn] = useState<boolean>(false);
  const [solvedByDemo, setSolvedByDemo] = useState<boolean>(false);

  const demoSignalRef = useRef<DemoCancelSignal | null>(null);
  const breakIntervalRef = useRef<number | null>(null);
  const jumpTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    document.body.classList.toggle('reduce-motion', settings.motion);
    document.body.classList.toggle('high-contrast', settings.contrast);
    document.documentElement.style.setProperty('--font-scale', String(settings.font));
  }, [settings.motion, settings.contrast, settings.font]);

  const clearDemoTimers = useCallback(() => {
    if (demoSignalRef.current) {
      demoSignalRef.current.cancelled = true;
      demoSignalRef.current = null;
    }
    stopSpeaking();
    setDemoRunning(false);
    setDemoCaption('');
    setDemoHighlightPart(null);
    setDemoCircleNum(null);
    setDemoKeyNum(null);
    setDemoCheckBtn(false);
  }, []);

  const triggerJumpAnim = useCallback(() => {
    setJumping(true);
    if (jumpTimeoutRef.current) window.clearTimeout(jumpTimeoutRef.current);
    jumpTimeoutRef.current = window.setTimeout(() => setJumping(false), 450);
  }, []);

  const problemSpeech = useCallback(
    (p: MathProblem) =>
      `${p.a} ${p.op === 'plus' ? '더하기' : '빼기'} ${p.b}는 얼마일까요?`,
    []
  );

  const hintSpeech = useCallback(
    (p: MathProblem) =>
      p.op === 'plus'
        ? `${p.a}에서 시작해서 오른쪽으로 ${p.b}칸 뛰어요.`
        : `${p.a}에서 시작해서 왼쪽으로 ${p.b}칸 뛰어요.`,
    []
  );

  const loadNewProblem = useCallback(
    (cfg: AppSettings, speakOut = true) => {
      clearDemoTimers();
      const nextP = generateProblem(cfg.op, cfg.max);
      setProblem(nextP);
      setHopPos(nextP.a);
      setHopsDone(0);
      setSelected(null);
      setAttempts(0);
      setHintAnswer(null);
      setDone(false);
      setSolvedByDemo(false);
      setStep(0);
      setFeedback({ text: '', tone: 'neutral' });
      if (speakOut) {
        speakText(`${problemSpeech(nextP)} ${hintSpeech(nextP)}`, cfg.tts);
      }
    },
    [clearDemoTimers, hintSpeech, problemSpeech]
  );

  const startNewSession = useCallback(
    (cfg: AppSettings, currentMood: MoodType) => {
      setSessionIdx(0);
      setCorrectFirstTry(0);
      setTokens(0);
      setSessionLog([]);
      setMood(currentMood);
      loadNewProblem(cfg, activity === 'practice');
    },
    [activity, loadNewProblem]
  );

  const openBreakModal = useCallback(
    (autoSuggested = false) => {
      setBreakOpen(true);
      setBreakSeconds(60);
      setBreakInhale(true);
      speakText(
        autoSuggested
          ? '조금 어려웠지요? 잠깐 쉬어요. 천천히 숨을 쉬어 보세요.'
          : '잠깐 쉬어가요. 천천히 숨을 쉬어 보세요.',
        settings.tts
      );

      if (breakIntervalRef.current) window.clearInterval(breakIntervalRef.current);
      breakIntervalRef.current = window.setInterval(() => {
        setBreakSeconds((prev) => {
          const next = prev - 1;
          if (next > 0 && next % 4 === 0) {
            setBreakInhale((inh) => !inh);
          }
          if (next <= 0 && breakIntervalRef.current) {
            window.clearInterval(breakIntervalRef.current);
            breakIntervalRef.current = null;
          }
          return Math.max(0, next);
        });
      }, 1000);
    },
    [settings.tts]
  );

  const closeBreakModal = useCallback(() => {
    if (breakIntervalRef.current) {
      window.clearInterval(breakIntervalRef.current);
      breakIntervalRef.current = null;
    }
    setBreakOpen(false);
    speakText('다시 해 볼까요? 차근차근 할 수 있어요!', settings.tts);
  }, [settings.tts]);

  const finishSession = useCallback(
    (finalLogs: ProblemLogItem[], finalCorrect: number) => {
      const entry: SessionLogEntry = {
        date: new Date().toLocaleString(),
        mood,
        op: settings.op,
        count: settings.count,
        correct: finalCorrect,
        tool: settings.tool,
        items: finalLogs,
      };
      const updated = [...allLogs, entry].slice(-30);
      setAllLogs(updated);
      try {
        localStorage.setItem('mathLog', JSON.stringify(updated));
      } catch {
        // Ignore
      }
      setDoneOpen(true);
      speakText(`다 했어요! 정말 잘했어요. 이제 ${settings.reward}`, settings.tts);
    },
    [allLogs, mood, settings.count, settings.op, settings.reward, settings.tool, settings.tts]
  );

  // Shared callback when any of the 5 new activities solves a problem
  const handleExternalActivitySolved = useCallback(
    (itemWithoutTime: Omit<ProblemLogItem, 'time'>) => {
      const item: ProblemLogItem = {
        ...itemWithoutTime,
        time: new Date().toLocaleTimeString(),
      };
      const nextLogs = [...sessionLog, item];
      const nextCorrect = correctFirstTry + (item.attempts === 1 ? 1 : 0);
      const nextIdx = sessionIdx + 1;

      setSessionLog(nextLogs);
      setCorrectFirstTry(nextCorrect);
      setTokens((t) => t + 1);
      setSessionIdx(nextIdx);

      if (nextIdx >= settings.count) {
        window.setTimeout(() => {
          finishSession(nextLogs, nextCorrect);
        }, 900);
        return;
      }

      const recent3 = nextLogs.slice(-3);
      if (recent3.length === 3 && recent3.every((r) => r.attempts >= 3)) {
        openBreakModal(true);
      }
    },
    [correctFirstTry, finishSession, openBreakModal, sessionIdx, sessionLog, settings.count]
  );

  const performSingleHop = useCallback(
    (currentHopsDone: number, p: MathProblem) => {
      if (currentHopsDone >= p.b) return;
      const nextDone = currentHopsDone + 1;
      const nextPos = p.op === 'plus' ? p.a + nextDone : p.a - nextDone;
      setHopsDone(nextDone);
      setHopPos(nextPos);
      setStep(1);
      triggerJumpAnim();
      playHopSound(settings.sound, nextPos);
      speakText(String(nextPos), settings.tts);
      if (nextDone === p.b) {
        window.setTimeout(() => {
          speakText(`도착! ${nextPos}이에요. 답을 눌러 보세요.`, settings.tts);
          setStep(2);
        }, 480);
      }
    },
    [settings.sound, settings.tts, triggerJumpAnim]
  );

  const handleHopClick = useCallback(() => {
    if (done || hopsDone >= problem.b) return;
    performSingleHop(hopsDone, problem);
  }, [done, hopsDone, performSingleHop, problem]);

  const handleResetTool = useCallback(() => {
    clearDemoTimers();
    setHopsDone(0);
    setHopPos(problem.a);
  }, [clearDemoTimers, problem.a]);

  const handleDemo = useCallback(
    async (pOverride?: MathProblem, fullModel = true) => {
      const targetP = pOverride || problem;
      clearDemoTimers();

      const signal: DemoCancelSignal = { cancelled: false };
      demoSignalRef.current = signal;

      setDemoRunning(true);
      setSelected(null);
      setHopsDone(0);
      setHopPos(targetP.a);
      setStep(0);

      // Step 1: 출발 숫자 동그라미 강조
      setDemoHighlightPart('a');
      setDemoCircleNum(targetP.a);
      const startMsg = `선생님이 어떻게 푸는지 보여 줄게요. 먼저 동그라미 친 ${targetP.a}에서 시작해요.`;
      setDemoCaption(startMsg);
      await speakAndWait(startMsg, signal, true, settings.tts);
      if (signal.cancelled) return;

      // Step 2: 연산 기호 및 뛰는 칸 수 동그라미 강조
      setDemoHighlightPart(targetP.op === 'plus' ? 'op' : 'b');
      const dirMsg =
        targetP.b === 0
          ? `0을 ${targetP.op === 'plus' ? '더하기' : '빼기'} 때문에 움직이지 않고 그대로 ${targetP.a}이에요.`
          : `${targetP.op === 'plus' ? '더하기니까 오른쪽으로' : '빼기니까 왼쪽으로'} ${targetP.b}칸 뛰어 볼게요.`;
      setDemoCaption(dirMsg);
      await speakAndWait(dirMsg, signal, true, settings.tts);
      if (signal.cancelled) return;

      // Step 3: 한 칸씩 뛰며 수 세기
      setDemoHighlightPart(null);
      setDemoCircleNum(null);
      setStep(1);
      for (let i = 0; i < targetP.b; i++) {
        if (signal.cancelled) return;
        const nextDone = i + 1;
        const nextPos = targetP.op === 'plus' ? targetP.a + nextDone : targetP.a - nextDone;
        setHopsDone(nextDone);
        setHopPos(nextPos);
        triggerJumpAnim();
        playHopSound(settings.sound, nextPos);
        const hopMsg = `${nextDone}칸! 숫자 ${nextPos}.`;
        setDemoCaption(hopMsg);
        await speakAndWait(hopMsg, signal, true, settings.tts);
        if (!(await waitDemo(220, signal))) return;
      }

      // Step 4: 도착 숫자에 황금 동그라미 힌트
      setDemoCircleNum(targetP.ans);
      const landMsg = `도착한 동그라미 안의 숫자는 ${targetP.ans}이에요.`;
      setDemoCaption(landMsg);
      await speakAndWait(landMsg, signal, true, settings.tts);
      if (signal.cancelled) return;

      if (!fullModel) {
        clearDemoTimers();
        setStep(2);
        return;
      }

      // Step 5: 숫자판 정답 동그라미 힌트 -> 직접 입력 시범
      setStep(2);
      setDemoKeyNum(targetP.ans);
      setDemoHighlightPart('ans');
      const keyMsg = `이제 숫자판에서 동그라미 친 ${targetP.ans}을 눌러 답을 입력해요.`;
      setDemoCaption(keyMsg);
      await speakAndWait(keyMsg, signal, true, settings.tts);
      if (signal.cancelled) return;

      setSelected(targetP.ans);
      playNumberTone(settings.sound, targetP.ans);
      if (!(await waitDemo(450, signal))) return;

      // Step 6: 정답 확인하기 버튼 동그라미 힌트 -> 확인 완료
      setDemoKeyNum(null);
      setDemoCheckBtn(true);
      const checkMsg = `마지막으로 동그라미 표시된 정답 확인하기 버튼을 누르면 완성이에요!`;
      setDemoCaption(checkMsg);
      await speakAndWait(checkMsg, signal, true, settings.tts);
      if (signal.cancelled) return;

      setDemoCheckBtn(false);
      setDemoHighlightPart(null);
      setDemoCircleNum(null);
      setDemoRunning(false);
      setDemoCaption('');
      setDone(true);
      setSolvedByDemo(true);
      setStep(3);
      playResultSound(settings.sound, true);
      setFeedback({
        text: `시범 완료! ${targetP.a} ${targetP.op === 'plus' ? '+' : '−'} ${targetP.b} = ${targetP.ans}이에요. 이제 직접 풀어 볼까요?`,
        tone: 'ok',
      });
      speakText(`이렇게 푸는 거예요! 이제 직접 다시 풀어 보거나 다음 문제로 가 보세요.`, settings.tts, true);
    },
    [clearDemoTimers, problem, settings.sound, settings.tts, triggerJumpAnim]
  );

  const handlePickAnswer = useCallback(
    (n: number) => {
      if (done) return;
      setSelected(n);
      setStep(2);
      playNumberTone(settings.sound, n);
      speakText(String(n), settings.tts);
    },
    [done, settings.sound, settings.tts]
  );

  const handleCheck = useCallback(() => {
    if (done) return;
    if (selected === null) {
      speakText('숫자판에서 답을 먼저 눌러 주세요.', settings.tts);
      setFeedback({ text: '숫자판에서 답을 먼저 눌러 주세요', tone: 'retry' });
      return;
    }

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (selected === problem.ans) {
      setDone(true);
      setHintAnswer(null);
      const isFirstTry = nextAttempts === 1;
      if (isFirstTry) setCorrectFirstTry((c) => c + 1);

      const praises = ['참 잘했어요!', '정답이에요! 정말 멋져요!', '맞았어요! 최고예요!'];
      const praise = praises[Math.floor(Math.random() * praises.length)];
      setFeedback({ text: praise, tone: 'ok' });
      playResultSound(settings.sound, true);
      speakText(
        `${problem.a} ${problem.op === 'plus' ? '더하기' : '빼기'} ${problem.b}는 ${problem.ans}. ${praise}`,
        settings.tts
      );

      setTokens((t) => t + 1);
      setHopsDone(problem.b);
      setHopPos(problem.ans);
      setStep(3);
      triggerJumpAnim();

      const item: ProblemLogItem = {
        q: `${problem.a} ${problem.op === 'plus' ? '+' : '−'} ${problem.b}`,
        ans: problem.ans,
        attempts: nextAttempts,
        tool: settings.tool,
        activity: settings.tool === 'line' ? '수직선 풀기' : '수배열표 풀기',
        time: new Date().toLocaleTimeString(),
      };
      setSessionLog((prev) => [...prev, item]);
    } else {
      playResultSound(settings.sound, false);
      if (nextAttempts === 1) {
        setFeedback({
          text: '괜찮아요! 개구리 초록이와 함께 한 칸씩 뛰어 볼까요?',
          tone: 'retry',
        });
        speakText(`괜찮아요. ${hintSpeech(problem)}`, settings.tts);
        handleResetTool();
      } else if (nextAttempts === 2) {
        setFeedback({
          text: '선생님이 푸는 모습을 보여 줄게요. 잘 보세요!',
          tone: 'retry',
        });
        handleDemo(problem, false);
      } else {
        setFeedback({
          text: `반짝이는 노란색 숫자 ${problem.ans}을(를) 눌러 보세요!`,
          tone: 'retry',
        });
        setHopsDone(problem.b);
        setHopPos(problem.ans);
        setHintAnswer(problem.ans);
        speakText(
          `답은 ${problem.ans}이에요. 반짝이는 노란색 ${problem.ans}을 눌러 보세요.`,
          settings.tts
        );
      }
      setSelected(null);
    }
  }, [
    attempts,
    done,
    handleDemo,
    handleResetTool,
    hintSpeech,
    problem,
    selected,
    settings.sound,
    settings.tool,
    settings.tts,
    triggerJumpAnim,
  ]);

  const handleNext = useCallback(() => {
    const nextIdx = sessionIdx + 1;
    setSessionIdx(nextIdx);

    if (nextIdx >= settings.count) {
      finishSession(sessionLog, correctFirstTry);
      return;
    }

    if (nextIdx === settings.firstCount && settings.firstCount < settings.count) {
      speakText(
        `약속한 먼저 문제 ${settings.firstCount}개를 다 풀었어요! 남은 문제도 힘내 보아요!`,
        settings.tts
      );
    }

    const recent3 = sessionLog.slice(-3);
    if (recent3.length === 3 && recent3.every((r) => r.attempts >= 3)) {
      openBreakModal(true);
    }

    loadNewProblem(settings, nextIdx !== settings.firstCount || settings.firstCount >= settings.count);
  }, [
    correctFirstTry,
    finishSession,
    loadNewProblem,
    openBreakModal,
    sessionIdx,
    sessionLog,
    settings,
  ]);

  const handleSelectMood = (selectedMood: 'good' | 'soso' | 'bad') => {
    const msgMap = {
      good: '좋아요! 초록이와 신나게 시작해요!',
      soso: '괜찮아요. 우리 천천히 함께 해 봐요.',
      bad: '힘들면 언제든지 위의 「잠깐 쉬어요」를 눌러요.',
    };
    const msg = msgMap[selectedMood];
    setMoodMsg(msg);
    speakText(msg, settings.tts, true);

    window.setTimeout(() => {
      setMoodOpen(false);
      setMoodMsg('');
      startNewSession(settings, selectedMood);
      if (selectedMood === 'bad') {
        openBreakModal(false);
      }
    }, 1350);
  };

  const handleApplySettings = () => {
    setSettings(draftSettings);
    try {
      localStorage.setItem('mathSettings', JSON.stringify(draftSettings));
    } catch {
      // Ignore
    }
    setSettingsOpen(false);
    startNewSession(draftSettings, mood);
  };

  const handleSwitchTool = (t: ToolType) => {
    setSettings((prev) => ({ ...prev, tool: t }));
  };

  const handleSelectActivity = (nextAct: ActivityType) => {
    clearDemoTimers();
    setActivity(nextAct);
    const meta = ACTIVITIES.find((a) => a.id === nextAct);
    if (meta) {
      speakText(`${meta.label}. ${meta.desc}`, settings.tts);
    }
  };

  const handleClearLogs = () => {
    setAllLogs([]);
    try {
      localStorage.removeItem('mathLog');
    } catch {
      // Ignore
    }
  };

  const handleSaveTeacherSettings = (next: AppSettings) => {
    setSettings(next);
    setDraftSettings(next);
    try {
      localStorage.setItem('mathSettings', JSON.stringify(next));
    } catch {
      // Ignore
    }
    startNewSession(next, mood);
  };

  const handleSwitchAppTab = useCallback(
    (nextTab: 'student' | 'teacher') => {
      clearDemoTimers();
      setAppTab(nextTab);
    },
    [clearDemoTimers]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (appTab !== 'student' || activity !== 'practice') return;
      if (moodOpen || breakOpen || settingsOpen || doneOpen || teacherOpen) return;
      if (/^[0-9]$/.test(e.key)) {
        const digit = Number(e.key);
        if (digit === 0 && selected === 1) {
          handlePickAnswer(10);
        } else {
          handlePickAnswer(digit);
        }
      } else if (e.key === 'Enter') {
        if (done) handleNext();
        else handleCheck();
      } else if (e.key === ' ') {
        e.preventDefault();
        handleHopClick();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activity,
    appTab,
    breakOpen,
    done,
    doneOpen,
    handleCheck,
    handleHopClick,
    handleNext,
    handlePickAnswer,
    moodOpen,
    selected,
    settingsOpen,
    teacherOpen,
  ]);

  useEffect(() => {
    return () => {
      clearDemoTimers();
      if (breakIntervalRef.current) window.clearInterval(breakIntervalRef.current);
      if (jumpTimeoutRef.current) window.clearTimeout(jumpTimeoutRef.current);
    };
  }, [clearDemoTimers]);

  const scheduleLabels = ['문제 보기', '뛰어 보기', '답 고르기', '확인하기'] as const;
  const maxStarsDisplay = Math.min(settings.count, 15);
  const progressPercent = Math.min(100, Math.round((sessionIdx / settings.count) * 100));

  return (
    <div className="min-h-screen flex flex-col print:min-h-0 print:block">
      {/* Top Bar */}
      <header className="no-print sticky top-0 z-20 bg-[var(--surface-card)]/95 backdrop-blur-xs border-b border-[var(--border-hairline)]">
        <div className="max-w-6xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <FrogMascot className="w-10 h-10 shrink-0" mood={done ? 'cheering' : 'happy'} />
            <h1 className="text-lg sm:text-xl font-black tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0">
              웅쌤의 기초 수학 교실
            </h1>
          </div>

          {/* Primary Student / Teacher Mode Tabs */}
          <div
            role="tablist"
            aria-label="화면 모드 선택"
            className="inline-flex items-center p-1 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={appTab === 'student'}
              onClick={() => handleSwitchAppTab('student')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm sm:text-base font-black whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                appTab === 'student'
                  ? 'bg-[var(--accent-frog)] text-white shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>학생 학습</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={appTab === 'teacher'}
              onClick={() => handleSwitchAppTab('teacher')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm sm:text-base font-black whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                appTab === 'teacher'
                  ? 'bg-[var(--accent-plus)] text-white shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Printer className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>교사용</span>
            </button>
          </div>

          {appTab === 'student' && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openBreakModal(false)}
                className="tactile-key inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-violet-600 text-white font-bold text-sm sm:text-base whitespace-nowrap shrink-0 cursor-pointer"
                aria-label="잠깐 쉬어요"
              >
                <Wind className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>잠깐 쉬어요</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraftSettings(settings);
                  setSettingsOpen(true);
                }}
                className="tactile-key inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[var(--surface-subtle)] text-[var(--text-primary)] font-bold text-sm sm:text-base whitespace-nowrap shrink-0 cursor-pointer"
                aria-label="선생님 설정"
              >
                <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">설정</span>
              </button>
              <button
                type="button"
                onClick={() => setTeacherOpen(true)}
                className="tactile-key inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[var(--surface-subtle)] text-[var(--text-primary)] font-bold text-sm sm:text-base whitespace-nowrap shrink-0 cursor-pointer"
                aria-label="학습 기록"
              >
                <ClipboardList className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">기록</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      {appTab === 'teacher' ? (
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-4 sm:py-5 print:max-w-none print:p-0 print:m-0">
          <TeacherPortal
            settings={settings}
            logs={allLogs}
            onSaveSettings={handleSaveTeacherSettings}
            onClearLogs={handleClearLogs}
            onBackToStudent={() => handleSwitchAppTab('student')}
          />
        </main>
      ) : (
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-4 sm:py-5 space-y-4">
        {/* 6-Activity Conceptual Learning Hub Bar */}
        <nav
          aria-label="수학 개념 놀이 활동 선택"
          className="bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-2xl p-2"
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {ACTIVITIES.map((act, index) => {
              const isActive = activity === act.id;
              const labelText =
                act.id === 'tenframe' && settings.max === 5 ? '5칸 채우기' : act.label;
              return (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => handleSelectActivity(act.id)}
                  className={`tactile-key flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl font-extrabold text-sm whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[var(--accent-plus)] text-white'
                      : 'bg-[var(--surface-subtle)] text-[var(--text-primary)] hover:bg-slate-200'
                  }`}
                >
                  <ActivityIconSvg type={act.id} active={isActive} />
                  <span>
                    {index + 1}. {labelText}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Visual Schedule (in practice) & First-Then / Star Progress Strip */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
          {activity === 'practice' ? (
            <div className="md:col-span-6 grid grid-cols-4 gap-2 bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-2xl p-2.5">
              {scheduleLabels.map((label, idx) => {
                const sIdx = idx as 0 | 1 | 2 | 3;
                const isActive = step === sIdx;
                const isDone = step > sIdx;
                return (
                  <div
                    key={label}
                    className={`rounded-xl py-2 px-1 text-center transition-colors ${
                      isActive
                        ? 'bg-yellow-200 text-slate-900 ring-2 ring-yellow-500'
                        : isDone
                        ? 'bg-emerald-100 text-emerald-900'
                        : 'bg-[var(--surface-subtle)] text-[var(--text-muted)]'
                    }`}
                  >
                    <ScheduleIconSvg step={sIdx} active={isActive} done={isDone} />
                    <div className="text-[11px] sm:text-xs lg:text-sm font-extrabold mt-1 whitespace-nowrap">
                      {idx + 1}. {label}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="md:col-span-6 bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-2xl p-3.5 flex items-center gap-3.5">
              <FrogMascot className="w-12 h-12 shrink-0" mood="happy" />
              <div>
                <div className="text-xs font-extrabold text-[var(--accent-plus)]">
                  오늘의 개념 놀이
                </div>
                <div className="text-lg font-black text-[var(--text-primary)]">
                  {ACTIVITIES.find((a) => a.id === activity)?.label}
                </div>
                <div className="text-sm font-semibold text-[var(--text-muted)]">
                  {ACTIVITIES.find((a) => a.id === activity)?.desc}
                </div>
              </div>
            </div>
          )}

          {/* First-Then Board */}
          <div className="md:col-span-3 grid grid-cols-2 gap-2 bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-2xl p-2.5">
            <div
              className={`rounded-xl p-2 flex flex-col items-center justify-center text-center transition-colors ${
                tokens >= settings.firstCount
                  ? 'bg-emerald-50 ring-2 ring-emerald-400'
                  : 'bg-blue-50'
              }`}
            >
              <FirstBookSvg className="w-8 h-8" />
              <span
                className={`text-[11px] font-bold mt-0.5 ${
                  tokens >= settings.firstCount ? 'text-emerald-700' : 'text-blue-700'
                }`}
              >
                먼저
              </span>
              <span className="text-xs sm:text-sm font-black text-slate-900 whitespace-nowrap">
                문제 {settings.firstCount}개
              </span>
              <span
                className={`text-[10px] font-extrabold tabular-nums mt-0.5 inline-flex items-center gap-0.5 ${
                  tokens >= settings.firstCount ? 'text-emerald-700' : 'text-blue-800'
                }`}
              >
                {tokens >= settings.firstCount && <Check className="w-3 h-3 stroke-[3]" />}
                {Math.min(tokens, settings.firstCount)}/{settings.firstCount}
              </span>
            </div>
            <div className="rounded-xl bg-amber-50 p-2 flex flex-col items-center justify-center text-center">
              <GiftRewardSvg className="w-8 h-8" />
              <span className="text-[11px] font-bold text-amber-700 mt-0.5">다음</span>
              <span className="text-xs sm:text-sm font-black text-slate-900 truncate max-w-full px-1">
                {settings.reward}
              </span>
            </div>
          </div>

          {/* Progress & Star Tokens */}
          <div className="md:col-span-3 bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-2xl p-3 flex flex-col justify-center">
            <div className="flex items-center justify-between text-sm font-black mb-1.5">
              <span className="text-[var(--text-muted)]">모은 별</span>
              <span className="tabular-nums text-[var(--text-primary)]">
                {sessionIdx} / {settings.count} 문제
              </span>
            </div>
            <div className="h-3.5 rounded-full bg-[var(--surface-subtle)] overflow-hidden">
              <div
                className="h-full bg-[var(--accent-frog)] transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-center gap-0.5 mt-2 flex-wrap" aria-label="모은 별 개수">
              {Array.from({ length: maxStarsDisplay }).map((_, i) => {
                const filled = i < tokens;
                return (
                  <span key={`star-${i}`} className={filled ? 'animate-star-pop' : 'opacity-60'}>
                    <StarTokenSvg filled={filled} className="w-5 h-5 sm:w-6 sm:h-6" />
                  </span>
                );
              })}
            </div>
          </div>
        </section>

        {/* Active Learning Activity View */}
        {activity === 'practice' && (
          <div className="space-y-4">
            <DemoBanner active={demoRunning} caption={demoCaption} onStop={clearDemoTimers} />
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
              {/* Left / Primary Interactive Stage */}
              <div className="md:col-span-7 lg:col-span-8 space-y-4">
                <ProblemDisplay
                  problem={problem}
                  selectedAnswer={selected}
                  done={done}
                  demoHighlightPart={demoHighlightPart}
                  onSpeakProblem={() =>
                    speakText(`${problemSpeech(problem)} ${hintSpeech(problem)}`, settings.tts, true)
                  }
                  onTapCounter={(countNum) => {
                    playCounterPop(settings.sound, countNum);
                    speakText(String(countNum), settings.tts);
                  }}
                />

                {/* Interactive Manipulative Card */}
                <div className="bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-3xl p-4 sm:p-5 shadow-sm">
                  <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[var(--surface-subtle)] mb-4">
                    <button
                      type="button"
                      onClick={() => handleSwitchTool('line')}
                      className={`py-3 px-4 rounded-xl font-black text-base sm:text-lg inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                        settings.tool === 'line'
                          ? 'bg-[var(--accent-plus)] text-white shadow-sm'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Ruler className="w-5 h-5" />
                      <span>수직선 연못</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSwitchTool('chart')}
                      className={`py-3 px-4 rounded-xl font-black text-base sm:text-lg inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                        settings.tool === 'chart'
                          ? 'bg-[var(--accent-plus)] text-white shadow-sm'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Grid3X3 className="w-5 h-5" />
                      <span>수배열표</span>
                    </button>
                  </div>

                  {settings.tool === 'line' ? (
                    <NumberLineStage
                      problem={problem}
                      hopPos={hopPos}
                      hopsDone={hopsDone}
                      done={done}
                      hintAnswer={hintAnswer}
                      demoCircleNum={demoCircleNum}
                      jumping={jumping}
                      highContrast={settings.contrast}
                      onPickAnswer={handlePickAnswer}
                    />
                  ) : (
                    <NumberChartStage
                      problem={problem}
                      hopPos={hopPos}
                      hopsDone={hopsDone}
                      done={done}
                      hintAnswer={hintAnswer}
                      demoCircleNum={demoCircleNum}
                      jumping={jumping}
                      onPickAnswer={handlePickAnswer}
                    />
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4">
                    <button
                      type="button"
                      onClick={handleHopClick}
                      disabled={done || demoRunning || hopsDone >= problem.b}
                      className={`tactile-key inline-flex items-center gap-2 py-3.5 px-5 rounded-2xl font-black text-base sm:text-lg whitespace-nowrap cursor-pointer ${
                        done || demoRunning || hopsDone >= problem.b
                          ? 'bg-slate-200 text-slate-500 cursor-not-allowed shadow-none'
                          : 'bg-[var(--accent-frog)] text-white'
                      }`}
                    >
                      <Footprints className="w-5 h-5" />
                      <span>한 칸씩 뛰기 ({Math.max(0, problem.b - hopsDone)}칸 남음)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDemo(problem, true)}
                      disabled={demoRunning}
                      className="tactile-key inline-flex items-center gap-2 py-3.5 px-4 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 border-2 border-amber-300 font-black text-base whitespace-nowrap cursor-pointer disabled:opacity-50"
                    >
                      <GraduationCap className="w-5 h-5 text-amber-700" />
                      <span>보여 주세요</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleResetTool}
                      disabled={done || demoRunning}
                      className="tactile-key inline-flex items-center gap-2 py-3.5 px-4 rounded-2xl bg-[var(--surface-subtle)] hover:bg-slate-200 text-[var(--text-primary)] font-bold text-base whitespace-nowrap cursor-pointer disabled:opacity-50"
                    >
                      <RotateCcw className="w-5 h-5" />
                      <span>처음으로</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Right / Shared Tablet-Friendly Keypad */}
              <AnswerKeypadPanel
                title="정답 숫자 고르기"
                subtitle="눌러서 선택해요"
                maxNum={10}
                selectedValue={selected}
                done={done}
                solvedByDemo={solvedByDemo}
                hintValue={hintAnswer}
                demoKeyNum={demoKeyNum}
                demoCheckBtn={demoCheckBtn}
                nextLabel="다음 문제로 가기"
                feedback={feedback}
                defaultFeedbackText="개구리와 함께 뛰어 본 뒤, 알맞은 숫자를 눌러 보세요."
                onPickNumber={handlePickAnswer}
                onCheck={handleCheck}
                onNext={handleNext}
                onRetryAfterDemo={() => {
                  setDone(false);
                  setSolvedByDemo(false);
                  setSelected(null);
                  setHopsDone(0);
                  setHopPos(problem.a);
                  setStep(0);
                  setFeedback({
                    text: '좋아요! 방금 본 것처럼 직접 풀어 보세요!',
                    tone: 'neutral',
                  });
                  speakText('방금 본 것처럼 직접 풀어 보세요!', settings.tts, true);
                }}
              />
            </div>
          </div>
        )}

        {activity === 'bond' && (
          <NumberBondActivity
            maxNum={settings.max}
            opMode={settings.op}
            tts={settings.tts}
            sound={settings.sound}
            highContrast={settings.contrast}
            onSolved={handleExternalActivitySolved}
          />
        )}

        {activity === 'tenframe' && (
          <TenFrameActivity
            maxNum={settings.max}
            opMode={settings.op}
            tts={settings.tts}
            sound={settings.sound}
            highContrast={settings.contrast}
            onSolved={handleExternalActivitySolved}
          />
        )}

        {activity === 'missing' && (
          <MissingJumpActivity
            maxNum={settings.max}
            opMode={settings.op}
            tts={settings.tts}
            sound={settings.sound}
            highContrast={settings.contrast}
            onSolved={handleExternalActivitySolved}
          />
        )}

        {activity === 'story' && (
          <StoryMathActivity
            maxNum={settings.max}
            opMode={settings.op}
            tts={settings.tts}
            sound={settings.sound}
            highContrast={settings.contrast}
            onSolved={handleExternalActivitySolved}
          />
        )}

        {activity === 'balance' && (
          <BalanceScaleActivity
            maxNum={settings.max}
            opMode={settings.op}
            tts={settings.tts}
            sound={settings.sound}
            highContrast={settings.contrast}
            onSolved={handleExternalActivitySolved}
          />
        )}
      </main>
      )}

      {/* Modals */}
      <MoodModal
        open={moodOpen && appTab === 'student'}
        moodMsg={moodMsg}
        onSelectMood={handleSelectMood}
        onOpenTeacher={() => {
          setMoodOpen(false);
          handleSwitchAppTab('teacher');
        }}
      />
      <BreakModal
        open={breakOpen && appTab === 'student'}
        secondsLeft={breakSeconds}
        inhale={breakInhale}
        onClose={closeBreakModal}
      />
      <SettingsModal
        open={settingsOpen && appTab === 'student'}
        draft={draftSettings}
        onChangeDraft={setDraftSettings}
        onApply={handleApplySettings}
        onClose={() => setSettingsOpen(false)}
      />
      <DoneModal
        open={doneOpen && appTab === 'student'}
        tokens={tokens}
        correct={correctFirstTry}
        total={settings.count}
        reward={settings.reward}
        onRestart={() => {
          setDoneOpen(false);
          setMoodOpen(true);
        }}
      />
      <TeacherModal
        open={teacherOpen && appTab === 'student'}
        logs={allLogs}
        onClearLogs={handleClearLogs}
        onClose={() => setTeacherOpen(false)}
      />
    </div>
  );
}
