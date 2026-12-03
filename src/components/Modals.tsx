import React from 'react';
import { RotateCcw, Trash2, X } from 'lucide-react';
import { AppSettings, MoodType, OperationMode, SessionLogEntry, ToolType } from '../types';
import {
  BreathingLotusSvg,
  FrogMascot,
  GiftRewardSvg,
  MoodCharacterSvg,
  TrophyCelebrationSvg,
} from './MathIllustrations';

/* ============ 1. 기분 체크인 모달 ============ */
interface MoodModalProps {
  open: boolean;
  moodMsg: string;
  onSelectMood: (mood: 'good' | 'soso' | 'bad') => void;
  onOpenTeacher?: () => void;
}

export const MoodModal: React.FC<MoodModalProps> = ({
  open,
  moodMsg,
  onSelectMood,
  onOpenTeacher,
}) => {
  if (!open) return null;

  const moods: Array<{ key: 'good' | 'soso' | 'bad'; label: string; sub: string }> = [
    { key: 'good', label: '아주 좋아요', sub: '신나게 해 볼래요' },
    { key: 'soso', label: '보통이에요', sub: '천천히 해 볼래요' },
    { key: 'bad', label: '조금 힘들어요', sub: '쉬어가며 할래요' },
  ];

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mood-title"
    >
      <div className="bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-xl text-center">
        <div className="flex justify-center mb-2">
          <FrogMascot className="w-20 h-20 animate-float" mood="happy" />
        </div>
        <h2 id="mood-title" className="text-2xl sm:text-3xl font-black text-[var(--text-primary)]">
          안녕! 지금 기분이 어때요?
        </h2>
        <p className="text-[var(--text-muted)] font-semibold mt-1">
          오늘의 기분을 꾹 눌러 알려 주세요.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6">
          {moods.map((m) => (
            <button
              key={m.key}
              type="button"
              onClick={() => onSelectMood(m.key)}
              className="tactile-key flex sm:flex-col items-center justify-center gap-3 sm:gap-2 p-4 rounded-2xl bg-[var(--surface-subtle)] hover:border-[var(--accent-plus)] border-2 border-[var(--border-hairline)] cursor-pointer"
            >
              <MoodCharacterSvg mood={m.key} className="w-16 h-16 sm:w-20 sm:h-20 shrink-0" />
              <div className="text-left sm:text-center">
                <div className="text-lg font-black text-[var(--text-primary)]">{m.label}</div>
                <div className="text-xs font-semibold text-[var(--text-muted)]">{m.sub}</div>
              </div>
            </button>
          ))}
        </div>

        {moodMsg && (
          <p className="mt-5 text-lg font-extrabold text-[var(--accent-plus)]">
            {moodMsg}
          </p>
        )}

        {onOpenTeacher && (
          <div className="mt-5 pt-4 border-t border-[var(--border-hairline)]">
            <button
              type="button"
              onClick={onOpenTeacher}
              className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
            >
              교사용 탭(문제지 만들기 · 인쇄 · 설정)으로 바로 가기
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* ============ 2. 쉬어가기 (호흡 조절) 모달 ============ */
interface BreakModalProps {
  open: boolean;
  secondsLeft: number;
  inhale: boolean;
  onClose: () => void;
}

export const BreakModal: React.FC<BreakModalProps> = ({
  open,
  secondsLeft,
  inhale,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="break-title"
    >
      <div className="bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-xl text-center">
        <h2 id="break-title" className="text-2xl sm:text-3xl font-black text-[var(--text-primary)]">
          잠깐 마음 쉼터
        </h2>
        <p className="text-[var(--text-muted)] font-semibold mt-2">
          원이 커지면 <strong className="text-[var(--accent-calm)]">숨을 들이쉬고</strong>, 작아지면{' '}
          <strong className="text-[var(--accent-calm)]">천천히 내쉬어요</strong>.
        </p>

        <BreathingLotusSvg inhale={inhale} />

        <div className="text-3xl font-black tabular-nums text-[var(--text-primary)] mb-5">
          {secondsLeft > 0 ? `${secondsLeft}초` : '충분히 쉬었어요'}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="tactile-key w-full py-4 px-6 rounded-2xl bg-[var(--accent-frog)] text-white text-xl font-black cursor-pointer"
        >
          준비되었어요, 다시 시작하기
        </button>
      </div>
    </div>
  );
};

/* ============ 3. 설정 모달 (교사용) ============ */
interface SettingsModalProps {
  open: boolean;
  draft: AppSettings;
  onChangeDraft: (next: AppSettings) => void;
  onApply: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  draft,
  onChangeDraft,
  onApply,
  onClose,
}) => {
  if (!open) return null;

  const ToggleRow: React.FC<{
    label: string;
    checked: boolean;
    onToggle: () => void;
  }> = ({ label, checked, onToggle }) => (
    <div className="flex items-center justify-between py-3 border-b border-[var(--border-hairline)] gap-3">
      <span className="font-bold text-[var(--text-primary)]">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className={`relative w-16 h-9 rounded-full transition-colors cursor-pointer ${
          checked ? 'bg-emerald-500' : 'bg-slate-300'
        }`}
      >
        <span
          className={`absolute top-1 left-1 w-7 h-7 rounded-full bg-white shadow-sm transition-transform ${
            checked ? 'translate-x-7' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <div className="bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-3xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--border-hairline)]">
          <h2 id="settings-title" className="text-2xl font-black text-[var(--text-primary)]">
            선생님 설정
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-[var(--surface-subtle)] text-[var(--text-primary)] cursor-pointer"
            aria-label="설정 닫기"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="mt-2 space-y-1">
          <div className="flex items-center justify-between py-3 border-b border-[var(--border-hairline)] gap-3">
            <label htmlFor="set-op" className="font-bold">연산 종류</label>
            <select
              id="set-op"
              value={draft.op}
              onChange={(e) => onChangeDraft({ ...draft, op: e.target.value as OperationMode })}
              className="px-3 py-2 rounded-xl border-2 border-[var(--border-hairline)] bg-[var(--surface-card)] font-bold min-h-[44px]"
            >
              <option value="plus">덧셈만 (+)</option>
              <option value="minus">뺄셈만 (−)</option>
              <option value="mix">덧셈 + 뺄셈 함께</option>
            </select>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-[var(--border-hairline)] gap-3">
            <label htmlFor="set-max" className="font-bold">가장 큰 수</label>
            <select
              id="set-max"
              value={draft.max}
              onChange={(e) => onChangeDraft({ ...draft, max: Number(e.target.value) as 5 | 10 })}
              className="px-3 py-2 rounded-xl border-2 border-[var(--border-hairline)] bg-[var(--surface-card)] font-bold min-h-[44px]"
            >
              <option value={5}>5까지</option>
              <option value={10}>10까지</option>
            </select>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-[var(--border-hairline)] gap-3">
            <label htmlFor="set-count" className="font-bold">전체 문제 개수</label>
            <input
              id="set-count"
              type="number"
              min={3}
              max={30}
              value={draft.count}
              onChange={(e) => {
                const nextCount = Math.max(3, Math.min(30, Number(e.target.value) || 10));
                onChangeDraft({
                  ...draft,
                  count: nextCount,
                  firstCount: Math.min(draft.firstCount, nextCount),
                });
              }}
              className="w-24 px-3 py-2 rounded-xl border-2 border-[var(--border-hairline)] bg-[var(--surface-card)] font-bold text-center min-h-[44px]"
            />
          </div>

          <div className="flex items-center justify-between py-3 border-b border-[var(--border-hairline)] gap-3">
            <div>
              <label htmlFor="set-first-count" className="font-bold block">
                먼저 · 다음 (&lsquo;먼저&rsquo; 문제 수)
              </label>
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                학생 화면 &lsquo;먼저&rsquo; 칸에 표시되는 목표 문제 수
              </span>
            </div>
            <input
              id="set-first-count"
              type="number"
              min={1}
              max={30}
              value={draft.firstCount}
              onChange={(e) =>
                onChangeDraft({
                  ...draft,
                  firstCount: Math.max(1, Math.min(30, Number(e.target.value) || 5)),
                })
              }
              className="w-24 px-3 py-2 rounded-xl border-2 border-[var(--border-hairline)] bg-[var(--surface-card)] font-bold text-center min-h-[44px]"
            />
          </div>

          <div className="flex items-center justify-between py-3 border-b border-[var(--border-hairline)] gap-3">
            <label htmlFor="set-tool" className="font-bold">기본 도구</label>
            <select
              id="set-tool"
              value={draft.tool}
              onChange={(e) => onChangeDraft({ ...draft, tool: e.target.value as ToolType })}
              className="px-3 py-2 rounded-xl border-2 border-[var(--border-hairline)] bg-[var(--surface-card)] font-bold min-h-[44px]"
            >
              <option value="line">수직선 연못</option>
              <option value="chart">수배열표</option>
            </select>
          </div>

          <ToggleRow
            label="음성 읽어주기"
            checked={draft.tts}
            onToggle={() => onChangeDraft({ ...draft, tts: !draft.tts })}
          />
          <ToggleRow
            label="효과음 및 음계 소리"
            checked={draft.sound}
            onToggle={() => onChangeDraft({ ...draft, sound: !draft.sound })}
          />
          <ToggleRow
            label="움직임 줄이기"
            checked={draft.motion}
            onToggle={() => onChangeDraft({ ...draft, motion: !draft.motion })}
          />
          <ToggleRow
            label="고대비 화면"
            checked={draft.contrast}
            onToggle={() => onChangeDraft({ ...draft, contrast: !draft.contrast })}
          />

          <div className="flex items-center justify-between py-3 border-b border-[var(--border-hairline)] gap-3">
            <label htmlFor="set-font" className="font-bold">글자 크기</label>
            <select
              id="set-font"
              value={draft.font}
              onChange={(e) => onChangeDraft({ ...draft, font: Number(e.target.value) })}
              className="px-3 py-2 rounded-xl border-2 border-[var(--border-hairline)] bg-[var(--surface-card)] font-bold min-h-[44px]"
            >
              <option value={1}>보통</option>
              <option value={1.18}>크게</option>
              <option value={1.38}>아주 크게</option>
            </select>
          </div>

          <div className="flex items-center justify-between py-3 gap-3">
            <label htmlFor="set-reward" className="font-bold">보상 내용</label>
            <select
              id="set-reward"
              value={draft.reward}
              onChange={(e) => onChangeDraft({ ...draft, reward: e.target.value })}
              className="px-3 py-2 rounded-xl border-2 border-[var(--border-hairline)] bg-[var(--surface-card)] font-bold min-h-[44px]"
            >
              <option value="보상 고르기">보상 고르기</option>
              <option value="자유 놀이 5분">자유 놀이 5분</option>
              <option value="좋아하는 영상">좋아하는 영상</option>
              <option value="스티커 붙이기">스티커 붙이기</option>
              <option value="태블릿 시간">태블릿 시간</option>
            </select>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            type="button"
            onClick={onApply}
            className="tactile-key flex-1 py-3.5 px-5 rounded-2xl bg-[var(--accent-plus)] text-white font-black text-lg cursor-pointer"
          >
            저장하고 새로 시작
          </button>
          <button
            type="button"
            onClick={onClose}
            className="tactile-key py-3.5 px-5 rounded-2xl bg-[var(--surface-subtle)] text-[var(--text-primary)] font-bold text-lg cursor-pointer"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============ 4. 완료 축하 모달 ============ */
interface DoneModalProps {
  open: boolean;
  tokens: number;
  correct: number;
  total: number;
  reward: string;
  onRestart: () => void;
}

export const DoneModal: React.FC<DoneModalProps> = ({
  open,
  tokens,
  correct,
  total,
  reward,
  onRestart,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="done-title"
    >
      <div className="bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-xl text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <TrophyCelebrationSvg className="w-32 h-32 animate-star-pop" />
          <FrogMascot className="w-24 h-24 animate-frog-hop" mood="cheering" />
        </div>

        <h2 id="done-title" className="text-2xl sm:text-3xl font-black text-[var(--text-primary)]">
          다 했어요! 정말 멋져요!
        </h2>
        <p className="mt-2 text-lg font-bold text-[var(--text-muted)] tabular-nums">
          반짝이는 별 {tokens}개를 모았어요 (한 번에 맞힌 문제 {correct}/{total})
        </p>

        <div className="mt-5 p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 flex items-center justify-center gap-3">
          <GiftRewardSvg className="w-11 h-11 shrink-0" />
          <div className="text-left">
            <div className="text-xs font-bold text-amber-800">약속한 보상</div>
            <div className="text-xl font-black text-amber-950">{reward}</div>
          </div>
        </div>

        <button
          type="button"
          onClick={onRestart}
          className="tactile-key mt-6 w-full py-4 px-6 rounded-2xl bg-[var(--accent-frog)] text-white text-xl font-black inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-6 h-6" />
          <span>한 번 더 하기</span>
        </button>
      </div>
    </div>
  );
};

/* ============ 5. 교사 기록 모달 ============ */
interface TeacherModalProps {
  open: boolean;
  logs: SessionLogEntry[];
  onClearLogs: () => void;
  onClose: () => void;
}

export const TeacherModal: React.FC<TeacherModalProps> = ({
  open,
  logs,
  onClearLogs,
  onClose,
}) => {
  if (!open) return null;

  const moodLabel = (m: MoodType) =>
    m === 'good' ? '좋아요' : m === 'soso' ? '보통' : m === 'bad' ? '힘들어요' : '미선택';

  const opLabel = (op: OperationMode) =>
    op === 'plus' ? '덧셈' : op === 'minus' ? '뺄셈' : '혼합';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacher-title"
    >
      <div className="bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-3xl p-6 max-w-2xl w-full max-h-[88vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--border-hairline)]">
          <h2 id="teacher-title" className="text-2xl font-black text-[var(--text-primary)]">
            학생 학습 기록
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-[var(--surface-subtle)] text-[var(--text-primary)] cursor-pointer"
            aria-label="기록 닫기"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="mt-4 space-y-5">
          {logs.length === 0 ? (
            <p className="py-8 text-center font-bold text-[var(--text-muted)]">
              아직 저장된 학습 기록이 없어요.
            </p>
          ) : (
            logs
              .slice()
              .reverse()
              .map((sess, sIdx) => (
                <div
                  key={`sess-${sIdx}`}
                  className="rounded-2xl border border-[var(--border-hairline)] p-4 bg-[var(--surface-subtle)]"
                >
                  <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-[var(--text-primary)] mb-3">
                    <span>{sess.date}</span>
                    <span aria-hidden="true">·</span>
                    <span>기분: {moodLabel(sess.mood)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{opLabel(sess.op)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums text-emerald-700">
                      1회 정답 {sess.correct}/{sess.count}
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-sm border-collapse bg-[var(--surface-card)] rounded-xl overflow-hidden">
                      <thead>
                        <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                          <th className="py-2 px-3 text-center font-bold">활동</th>
                          <th className="py-2 px-3 text-center font-bold">문제</th>
                          <th className="py-2 px-3 text-center font-bold">정답</th>
                          <th className="py-2 px-3 text-center font-bold">시도 횟수</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sess.items.map((item, iIdx) => (
                          <tr
                            key={`item-${iIdx}`}
                            className="border-b last:border-b-0 border-[var(--border-hairline)] tabular-nums"
                          >
                            <td className="py-2 px-3 text-center font-semibold">
                              {item.activity || (item.tool === 'line' ? '수직선' : '수배열표')}
                            </td>
                            <td className="py-2 px-3 text-center font-bold">{item.q}</td>
                            <td className="py-2 px-3 text-center font-black">{item.ans}</td>
                            <td className="py-2 px-3 text-center">{item.attempts}회</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))
          )}
        </div>

        <div className="flex gap-3 mt-6">
          <button
            type="button"
            onClick={onClearLogs}
            className="tactile-key inline-flex items-center gap-2 py-3 px-4 rounded-2xl bg-orange-600 text-white font-bold cursor-pointer"
          >
            <Trash2 className="w-5 h-5" />
            <span>기록 지우기</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="tactile-key flex-1 py-3 px-5 rounded-2xl bg-[var(--surface-subtle)] text-[var(--text-primary)] font-bold cursor-pointer"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
