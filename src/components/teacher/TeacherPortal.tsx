import React, { useState } from 'react';
import {
  CheckSquare,
  ClipboardList,
  FileText,
  RefreshCw,
  Settings,
  Square,
  Trash2,
} from 'lucide-react';
import {
  AppSettings,
  MoodType,
  OperationMode,
  SessionLogEntry,
  ToolType,
  WorksheetCategory,
  WorksheetConfig,
  WorksheetQuestion,
} from '../../types';
import {
  generateWorksheet,
  paginateWorksheetQuestions,
  WORKSHEET_CATEGORIES,
} from './WorksheetGenerator';
import { WorksheetPrintDiagram } from './WorksheetPrintSvg';
import { HoldToPrintButton } from './HoldToPrintButton';

interface TeacherPortalProps {
  settings: AppSettings;
  logs: SessionLogEntry[];
  onSaveSettings: (next: AppSettings) => void;
  onClearLogs: () => void;
  onBackToStudent: () => void;
}

type TeacherSubTab = 'worksheet' | 'settings' | 'logs';

export const TeacherPortal: React.FC<TeacherPortalProps> = ({
  settings,
  logs,
  onSaveSettings,
  onClearLogs,
  onBackToStudent,
}) => {
  const [subTab, setSubTab] = useState<TeacherSubTab>('worksheet');

  // Worksheet builder state
  const [wsConfig, setWsConfig] = useState<WorksheetConfig>({
    title: '웅쌤의 기초 수학 교실 — 덧셈·뺄셈 학습지',
    categories: ['line', 'bond', 'tenframe', 'story'],
    opMode: settings.op,
    maxNum: settings.max,
    count: 6,
    includeVisuals: true,
    includeNameDate: true,
    includeAnswerKey: true,
  });
  const [columns, setColumns] = useState<1 | 2>(1);
  const [questions, setQuestions] = useState<WorksheetQuestion[]>(() =>
    generateWorksheet({
      title: '웅쌤의 기초 수학 교실 — 덧셈·뺄셈 학습지',
      categories: ['line', 'bond', 'tenframe', 'story'],
      opMode: settings.op,
      maxNum: settings.max,
      count: 6,
      includeVisuals: true,
      includeNameDate: true,
      includeAnswerKey: true,
    })
  );

  // Settings draft state
  const [draft, setDraft] = useState<AppSettings>(settings);
  const [savedToast, setSavedToast] = useState<boolean>(false);

  const regenerate = (nextCfg: WorksheetConfig = wsConfig) => {
    setQuestions(generateWorksheet(nextCfg));
  };

  const updateQuestionCount = (nextCount: number) => {
    const clamped = Math.max(1, Math.min(20, nextCount));
    const nextCfg = { ...wsConfig, count: clamped };
    setWsConfig(nextCfg);
    regenerate(nextCfg);
  };

  const toggleCategory = (catId: WorksheetCategory) => {
    const exists = wsConfig.categories.includes(catId);
    let nextCats: WorksheetCategory[];
    if (exists) {
      if (wsConfig.categories.length === 1) return; // keep at least 1 selected
      nextCats = wsConfig.categories.filter((c) => c !== catId);
    } else {
      nextCats = [...wsConfig.categories, catId];
    }
    const nextCfg = { ...wsConfig, categories: nextCats };
    setWsConfig(nextCfg);
    regenerate(nextCfg);
  };

  const selectAllCategories = () => {
    const nextCfg: WorksheetConfig = {
      ...wsConfig,
      categories: WORKSHEET_CATEGORIES.map((c) => c.id),
    };
    setWsConfig(nextCfg);
    regenerate(nextCfg);
  };

  const handlePrint = () => {
    window.print();
  };

  const pages = paginateWorksheetQuestions(questions, {
    columns,
    includeVisuals: wsConfig.includeVisuals,
    includeNameDate: wsConfig.includeNameDate,
  });

  const moodLabel = (m: MoodType) =>
    m === 'good' ? '좋아요' : m === 'soso' ? '보통' : m === 'bad' ? '힘들어요' : '미선택';

  const opLabel = (op: OperationMode) =>
    op === 'plus' ? '덧셈' : op === 'minus' ? '뺄셈' : '혼합';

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

  // Split answer key into 2 columns if > 10 questions so 20 answers fit cleanly on 1 A4 page
  const useTwoColAnswerKey = questions.length > 10;
  const answerSplitIdx = Math.ceil(questions.length / 2);

  return (
    <div className="space-y-4">
      {/* Teacher Sub-Tab Navigation (Hidden when printing) */}
      <div className="no-print bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-2xl p-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('worksheet')}
            className={`tactile-key inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-black text-sm sm:text-base whitespace-nowrap cursor-pointer ${
              subTab === 'worksheet'
                ? 'bg-[var(--accent-plus)] text-white'
                : 'bg-[var(--surface-subtle)] text-[var(--text-primary)]'
            }`}
          >
            <FileText className="w-5 h-5" />
            <span>맞춤 문제지 만들기 · 인쇄</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setDraft(settings);
              setSubTab('settings');
            }}
            className={`tactile-key inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-black text-sm sm:text-base whitespace-nowrap cursor-pointer ${
              subTab === 'settings'
                ? 'bg-[var(--accent-plus)] text-white'
                : 'bg-[var(--surface-subtle)] text-[var(--text-primary)]'
            }`}
          >
            <Settings className="w-5 h-5" />
            <span>학습 설정</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('logs')}
            className={`tactile-key inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-black text-sm sm:text-base whitespace-nowrap cursor-pointer ${
              subTab === 'logs'
                ? 'bg-[var(--accent-plus)] text-white'
                : 'bg-[var(--surface-subtle)] text-[var(--text-primary)]'
            }`}
          >
            <ClipboardList className="w-5 h-5" />
            <span>학생 학습 기록 ({logs.length})</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onBackToStudent}
          className="tactile-key px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-black text-sm whitespace-nowrap cursor-pointer"
        >
          학생 학습 화면으로 돌아가기
        </button>
      </div>

      {/* TAB 1: WORKSHEET BUILDER & PRINT */}
      {subTab === 'worksheet' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 print:block gap-4 items-start">
          {/* Left: Builder Controls (Hidden in Print) */}
          <aside className="no-print lg:col-span-4 bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-3xl p-5 space-y-5 shadow-sm">
            <div>
              <h2 className="text-xl font-black text-[var(--text-primary)]">학습지 구성하기</h2>
              <p className="text-sm font-semibold text-[var(--text-muted)] mt-0.5">
                A4 크기에 맞춰 최대 20문제까지 자동 배치합니다
              </p>
            </div>

            {/* Title Input */}
            <div className="space-y-1.5">
              <label htmlFor="ws-title" className="block text-sm font-black text-[var(--text-primary)]">
                문제지 제목
              </label>
              <input
                id="ws-title"
                type="text"
                value={wsConfig.title}
                onChange={(e) => setWsConfig({ ...wsConfig, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[var(--border-hairline)] bg-[var(--surface-card)] font-bold text-sm"
              />
            </div>

            {/* Conceptual Activity Checkboxes */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-black text-[var(--text-primary)]">포함할 활동 유형</span>
                <button
                  type="button"
                  onClick={selectAllCategories}
                  className="text-xs font-extrabold text-[var(--accent-plus)] hover:underline cursor-pointer"
                >
                  모두 선택
                </button>
              </div>
              <div className="space-y-1.5">
                {WORKSHEET_CATEGORIES.map((cat) => {
                  const checked = wsConfig.categories.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleCategory(cat.id)}
                      className={`w-full text-left px-3 py-2 rounded-xl border-2 flex items-start gap-2.5 transition-colors cursor-pointer ${
                        checked
                          ? 'bg-blue-50 border-blue-400 text-slate-900'
                          : 'bg-[var(--surface-subtle)] border-transparent text-[var(--text-muted)]'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-5 h-5 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="text-sm font-black leading-tight">{cat.label}</div>
                        <div className="text-xs font-semibold opacity-80">{cat.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Math Range & Layout */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="ws-op" className="block text-xs font-black text-[var(--text-muted)]">
                  연산 종류
                </label>
                <select
                  id="ws-op"
                  value={wsConfig.opMode}
                  onChange={(e) => {
                    const next = { ...wsConfig, opMode: e.target.value as OperationMode };
                    setWsConfig(next);
                    regenerate(next);
                  }}
                  className="w-full px-3 py-2 rounded-xl border-2 border-[var(--border-hairline)] bg-[var(--surface-card)] font-bold text-sm"
                >
                  <option value="plus">덧셈만 (+)</option>
                  <option value="minus">뺄셈만 (−)</option>
                  <option value="mix">덧셈 + 뺄셈</option>
                </select>
              </div>

              <div className="space-y-1">
                <label htmlFor="ws-max" className="block text-xs font-black text-[var(--text-muted)]">
                  수 범위
                </label>
                <select
                  id="ws-max"
                  value={wsConfig.maxNum}
                  onChange={(e) => {
                    const next = { ...wsConfig, maxNum: Number(e.target.value) as 5 | 10 };
                    setWsConfig(next);
                    regenerate(next);
                  }}
                  className="w-full px-3 py-2 rounded-xl border-2 border-[var(--border-hairline)] bg-[var(--surface-card)] font-bold text-sm"
                >
                  <option value={5}>5까지</option>
                  <option value={10}>10까지</option>
                </select>
              </div>

              <div className="col-span-2 space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="ws-count" className="text-xs font-black text-[var(--text-muted)]">
                    문제 개수 (최대 20문제)
                  </label>
                  <span className="text-xs font-black text-[var(--accent-plus)] tabular-nums">
                    현재 {wsConfig.count}문제
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateQuestionCount(wsConfig.count - 1)}
                    disabled={wsConfig.count <= 1}
                    className="w-10 h-10 rounded-xl border-2 border-[var(--border-hairline)] bg-[var(--surface-subtle)] font-black text-lg cursor-pointer disabled:opacity-40"
                    aria-label="문제 1개 줄이기"
                  >
                    −
                  </button>
                  <input
                    id="ws-count"
                    type="number"
                    min={1}
                    max={20}
                    value={wsConfig.count}
                    onChange={(e) => updateQuestionCount(Number(e.target.value) || 1)}
                    className="flex-1 h-10 px-3 rounded-xl border-2 border-[var(--border-hairline)] bg-[var(--surface-card)] font-black text-center text-base tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => updateQuestionCount(wsConfig.count + 1)}
                    disabled={wsConfig.count >= 20}
                    className="w-10 h-10 rounded-xl border-2 border-[var(--border-hairline)] bg-[var(--surface-subtle)] font-black text-lg cursor-pointer disabled:opacity-40"
                    aria-label="문제 1개 늘리기"
                  >
                    +
                  </button>
                </div>
                <div className="grid grid-cols-5 gap-1.5 pt-0.5">
                  {[6, 10, 12, 16, 20].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => updateQuestionCount(preset)}
                      className={`py-1.5 rounded-lg text-xs font-black tabular-nums cursor-pointer transition-colors ${
                        wsConfig.count === preset
                          ? 'bg-[var(--accent-plus)] text-white'
                          : 'bg-[var(--surface-subtle)] text-[var(--text-primary)] hover:bg-slate-200'
                      }`}
                    >
                      {preset}문제
                    </button>
                  ))}
                </div>
              </div>

              <div className="col-span-2 space-y-1">
                <label htmlFor="ws-cols" className="block text-xs font-black text-[var(--text-muted)]">
                  인쇄 단 구성
                </label>
                <select
                  id="ws-cols"
                  value={columns}
                  onChange={(e) => setColumns(Number(e.target.value) as 1 | 2)}
                  className="w-full px-3 py-2 rounded-xl border-2 border-[var(--border-hairline)] bg-[var(--surface-card)] font-bold text-sm"
                >
                  <option value={1}>1열 (큰 글씨 · 1쪽 최대 6문제)</option>
                  <option value={2}>2열 (한 장에 많이 · 1쪽 최대 10문제)</option>
                </select>
              </div>
            </div>

            {/* Print Options */}
            <div className="space-y-2 pt-1 border-t border-[var(--border-hairline)]">
              <label className="flex items-center gap-2.5 text-sm font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={wsConfig.includeVisuals}
                  onChange={(e) =>
                    setWsConfig({ ...wsConfig, includeVisuals: e.target.checked })
                  }
                  className="w-5 h-5 accent-blue-600"
                />
                <span>시각 보조 그림(수직선·상자·저울) 포함</span>
              </label>
              <label className="flex items-center gap-2.5 text-sm font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={wsConfig.includeNameDate}
                  onChange={(e) =>
                    setWsConfig({ ...wsConfig, includeNameDate: e.target.checked })
                  }
                  className="w-5 h-5 accent-blue-600"
                />
                <span>상단에 이름 · 날짜 칸 넣기</span>
              </label>
              <label className="flex items-center gap-2.5 text-sm font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={wsConfig.includeAnswerKey}
                  onChange={(e) =>
                    setWsConfig({ ...wsConfig, includeAnswerKey: e.target.checked })
                  }
                  className="w-5 h-5 accent-blue-600"
                />
                <span>교사용 정답지(마지막 페이지) 함께 인쇄</span>
              </label>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={() => regenerate()}
                className="tactile-key w-full py-3.5 px-5 rounded-2xl bg-[var(--surface-subtle)] hover:bg-slate-200 text-[var(--text-primary)] font-black text-base inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-5 h-5" />
                <span>새 문제 뽑기</span>
              </button>
              <HoldToPrintButton
                totalPages={pages.length + (wsConfig.includeAnswerKey ? 1 : 0)}
                onConfirmPrint={handlePrint}
              />
            </div>
          </aside>

          {/* Right: Live Multi-Page A4 Printable Preview */}
          <div className="lg:col-span-8 print:w-full space-y-5 print:space-y-0 print-stack">
            {/* Live Page Split Summary (Screen Only) */}
            <div className="no-print bg-blue-50 border border-blue-200 text-slate-900 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-extrabold">
                A4 용지 <span className="text-blue-700">{pages.length}장</span>
                {wsConfig.includeAnswerKey ? ' (+ 교사용 정답지 1장)' : ''} 구성
              </div>
              <div className="text-xs font-bold text-slate-600">
                {pages.length === 1
                  ? `${questions.length}문제가 A4 1장에 알맞게 들어갑니다.`
                  : `1쪽(${pages[0].items.length}문제) 이후 나머지는 ${pages
                      .slice(1)
                      .map((p) => `${p.pageIndex + 1}쪽(${p.items.length}문제)`)
                      .join(', ')}으로 자동 배치됩니다.`}
              </div>
            </div>

            {/* Paginated Question A4 Sheets */}
            {pages.map((page, pIdx) => {
              const isFirst = pIdx === 0;
              const hasMorePages = pIdx < pages.length - 1 || wsConfig.includeAnswerKey;

              return (
                <div key={`sheet-${page.pageIndex}`} className="space-y-1.5 print:space-y-0">
                  <div className="no-print flex items-center justify-between px-1 text-xs font-extrabold text-[var(--text-muted)]">
                    <span>
                      A4 문제지 {page.pageIndex + 1}페이지 ({page.items[0]?.number}번 ~{' '}
                      {page.items[page.items.length - 1]?.number}번)
                    </span>
                    <span>A4 세로 (210 × 297mm)</span>
                  </div>

                  <section
                    className={`a4-page bg-white text-slate-900 border border-slate-300 rounded-2xl p-5 sm:p-6 shadow-sm max-w-[794px] mx-auto ${
                      hasMorePages ? 'a4-page-break-after' : ''
                    }`}
                  >
                    {/* Page Header */}
                    {isFirst ? (
                      <div className="border-b-2 border-slate-800 pb-2.5 mb-3">
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                          <div>
                            <div className="text-[11px] font-bold text-slate-500">
                              웅쌤의 기초 수학 교실 학습지
                            </div>
                            <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
                              {wsConfig.title || '덧셈·뺄셈 학습지'}
                            </h2>
                          </div>
                          <div className="text-xs font-bold text-slate-600 tabular-nums shrink-0">
                            범위: 0 ~ {wsConfig.maxNum} · 총 {questions.length}문제 ({page.pageIndex + 1}/{pages.length}쪽)
                          </div>
                        </div>

                        {wsConfig.includeNameDate && (
                          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-4 text-sm font-bold text-slate-800">
                            <div>
                              이름: <span className="inline-block w-36 border-b-2 border-slate-700" />
                            </div>
                            <div>
                              날짜: <span className="inline-block w-9 border-b-2 border-slate-700" />년{' '}
                              <span className="inline-block w-7 border-b-2 border-slate-700" />월{' '}
                              <span className="inline-block w-7 border-b-2 border-slate-700" />일
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="border-b-2 border-slate-700 pb-2 mb-3 flex items-center justify-between gap-3 flex-wrap">
                        <div className="font-black text-base text-slate-900">
                          {wsConfig.title || '덧셈·뺄셈 학습지'}{' '}
                          <span className="text-xs font-bold text-slate-500">
                            (계속 · {page.pageIndex + 1}/{pages.length}쪽)
                          </span>
                        </div>
                        {wsConfig.includeNameDate && (
                          <div className="text-xs font-bold text-slate-700">
                            이름: <span className="inline-block w-28 border-b-2 border-slate-600" />
                          </div>
                        )}
                      </div>
                    )}

                    {/* Questions Grid for this Page */}
                    <div
                      className={`grid gap-2.5 ${
                        columns === 2
                          ? 'grid-cols-1 md:grid-cols-2 print:grid-cols-2'
                          : 'grid-cols-1'
                      }`}
                    >
                      {page.items.map(({ question, number }) => (
                        <div
                          key={question.id}
                          className="print-question-card rounded-xl border-2 border-slate-300 p-2.5 bg-white"
                        >
                          <div className="flex items-center justify-between gap-2 mb-1.5 pb-1 border-b border-slate-200">
                            <span className="inline-flex items-center gap-1.5 font-black text-sm text-slate-900">
                              <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs inline-flex items-center justify-center tabular-nums">
                                {number}
                              </span>
                              <span>{question.categoryLabel}</span>
                            </span>
                          </div>

                          <WorksheetPrintDiagram
                            q={question}
                            maxNum={wsConfig.maxNum}
                            includeVisuals={wsConfig.includeVisuals}
                            compact={columns === 2}
                          />
                        </div>
                      ))}
                    </div>

                    {/* Page Footer */}
                    <div className="mt-3 pt-1.5 border-t border-slate-200 flex items-center justify-between text-[11px] font-bold text-slate-500">
                      <span>웅쌤의 기초 수학 교실 맞춤 학습지</span>
                      <span className="tabular-nums">
                        {page.pageIndex + 1} / {pages.length} 페이지
                      </span>
                    </div>
                  </section>
                </div>
              );
            })}

            {/* Printable Answer Key (Separate A4 Sheet at the End) */}
            {wsConfig.includeAnswerKey && (
              <div className="space-y-1.5 print:space-y-0">
                <div className="no-print flex items-center justify-between px-1 text-xs font-extrabold text-[var(--text-muted)]">
                  <span>교사용 정답지 페이지 (자동 분리)</span>
                  <span>A4 세로</span>
                </div>

                <section className="a4-page bg-white text-slate-900 border border-slate-300 rounded-2xl p-5 sm:p-6 shadow-sm max-w-[794px] mx-auto">
                  <div className="border-b-2 border-slate-800 pb-2.5 mb-4 flex items-center justify-between gap-3 flex-wrap">
                    <div>
                      <div className="text-[11px] font-bold text-slate-500">교사용 정답 및 풀이</div>
                      <h3 className="text-xl font-black text-slate-900">
                        {wsConfig.title || '덧셈·뺄셈 학습지'} — 정답지
                      </h3>
                    </div>
                    <span className="text-xs font-bold text-slate-600 tabular-nums">
                      총 {questions.length}문제
                    </span>
                  </div>

                  {useTwoColAnswerKey ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 print:grid-cols-2 gap-4 items-start">
                      {[questions.slice(0, answerSplitIdx), questions.slice(answerSplitIdx)].map(
                        (chunk, chunkIdx) => {
                          const offset = chunkIdx === 0 ? 0 : answerSplitIdx;
                          return (
                            <table
                              key={`ans-col-${chunkIdx}`}
                              className="w-full text-xs border-collapse border border-slate-400"
                            >
                              <thead>
                                <tr className="bg-slate-100">
                                  <th className="border border-slate-400 py-1.5 px-2 text-center font-bold">
                                    번호
                                  </th>
                                  <th className="border border-slate-400 py-1.5 px-2 text-center font-bold">
                                    활동
                                  </th>
                                  <th className="border border-slate-400 py-1.5 px-2 text-center font-bold">
                                    정답
                                  </th>
                                  <th className="border border-slate-400 py-1.5 px-2 text-left font-bold">
                                    풀이 식
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {chunk.map((q, idx) => (
                                  <tr key={`ans-${q.id}`} className="tabular-nums">
                                    <td className="border border-slate-400 py-1.5 px-2 text-center font-bold">
                                      {offset + idx + 1}
                                    </td>
                                    <td className="border border-slate-400 py-1.5 px-2 text-center">
                                      {q.categoryLabel}
                                    </td>
                                    <td className="border border-slate-400 py-1.5 px-2 text-center font-black text-blue-700">
                                      {q.answer}
                                    </td>
                                    <td className="border border-slate-400 py-1.5 px-2 font-semibold">
                                      {q.answerDetail}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          );
                        }
                      )}
                    </div>
                  ) : (
                    <table className="w-full text-sm border-collapse border border-slate-400">
                      <thead>
                        <tr className="bg-slate-100">
                          <th className="border border-slate-400 py-2 px-3 text-center font-bold">
                            번호
                          </th>
                          <th className="border border-slate-400 py-2 px-3 text-center font-bold">
                            활동 유형
                          </th>
                          <th className="border border-slate-400 py-2 px-3 text-center font-bold">
                            정답
                          </th>
                          <th className="border border-slate-400 py-2 px-3 text-left font-bold">
                            풀이 식
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {questions.map((q, idx) => (
                          <tr key={`ans-${q.id}`} className="tabular-nums">
                            <td className="border border-slate-400 py-2 px-3 text-center font-bold">
                              {idx + 1}
                            </td>
                            <td className="border border-slate-400 py-2 px-3 text-center">
                              {q.categoryLabel}
                            </td>
                            <td className="border border-slate-400 py-2 px-3 text-center font-black text-blue-700">
                              {q.answer}
                            </td>
                            <td className="border border-slate-400 py-2 px-3 font-semibold">
                              {q.answerDetail}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </section>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: TEACHER SETTINGS */}
      {subTab === 'settings' && (
        <div className="no-print max-w-2xl mx-auto bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-3xl p-6 shadow-sm">
          <h2 className="text-2xl font-black text-[var(--text-primary)] pb-3 border-b border-[var(--border-hairline)]">
            학생 학습 설정
          </h2>

          <div className="mt-2 space-y-1">
            <div className="flex items-center justify-between py-3 border-b border-[var(--border-hairline)] gap-3">
              <label htmlFor="t-op" className="font-bold">연산 종류</label>
              <select
                id="t-op"
                value={draft.op}
                onChange={(e) => setDraft({ ...draft, op: e.target.value as OperationMode })}
                className="px-3 py-2 rounded-xl border-2 border-[var(--border-hairline)] bg-[var(--surface-card)] font-bold min-h-[44px]"
              >
                <option value="plus">덧셈만 (+)</option>
                <option value="minus">뺄셈만 (−)</option>
                <option value="mix">덧셈 + 뺄셈 함께</option>
              </select>
            </div>

            <div className="flex items-center justify-between py-3 border-b border-[var(--border-hairline)] gap-3">
              <label htmlFor="t-max" className="font-bold">가장 큰 수</label>
              <select
                id="t-max"
                value={draft.max}
                onChange={(e) => setDraft({ ...draft, max: Number(e.target.value) as 5 | 10 })}
                className="px-3 py-2 rounded-xl border-2 border-[var(--border-hairline)] bg-[var(--surface-card)] font-bold min-h-[44px]"
              >
                <option value={5}>5까지</option>
                <option value={10}>10까지</option>
              </select>
            </div>

            <div className="flex items-center justify-between py-3 border-b border-[var(--border-hairline)] gap-3">
              <label htmlFor="t-count" className="font-bold">전체 문제 개수</label>
              <input
                id="t-count"
                type="number"
                min={3}
                max={30}
                value={draft.count}
                onChange={(e) => {
                  const nextCount = Math.max(3, Math.min(30, Number(e.target.value) || 10));
                  setDraft({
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
                <label htmlFor="t-first-count" className="font-bold block">
                  먼저 · 다음 (&lsquo;먼저&rsquo; 문제 수)
                </label>
                <span className="text-xs font-semibold text-[var(--text-muted)]">
                  학생 화면 &lsquo;먼저&rsquo; 보드에 표시할 문제 수를 설정해요
                </span>
              </div>
              <input
                id="t-first-count"
                type="number"
                min={1}
                max={30}
                value={draft.firstCount}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    firstCount: Math.max(1, Math.min(30, Number(e.target.value) || 5)),
                  })
                }
                className="w-24 px-3 py-2 rounded-xl border-2 border-[var(--border-hairline)] bg-[var(--surface-card)] font-bold text-center min-h-[44px]"
              />
            </div>

            <div className="flex items-center justify-between py-3 border-b border-[var(--border-hairline)] gap-3">
              <label htmlFor="t-tool" className="font-bold">기본 도구</label>
              <select
                id="t-tool"
                value={draft.tool}
                onChange={(e) => setDraft({ ...draft, tool: e.target.value as ToolType })}
                className="px-3 py-2 rounded-xl border-2 border-[var(--border-hairline)] bg-[var(--surface-card)] font-bold min-h-[44px]"
              >
                <option value="line">수직선 연못</option>
                <option value="chart">수배열표</option>
              </select>
            </div>

            <ToggleRow
              label="음성 읽어주기"
              checked={draft.tts}
              onToggle={() => setDraft({ ...draft, tts: !draft.tts })}
            />
            <ToggleRow
              label="효과음 및 음계 소리"
              checked={draft.sound}
              onToggle={() => setDraft({ ...draft, sound: !draft.sound })}
            />
            <ToggleRow
              label="움직임 줄이기"
              checked={draft.motion}
              onToggle={() => setDraft({ ...draft, motion: !draft.motion })}
            />
            <ToggleRow
              label="고대비 화면"
              checked={draft.contrast}
              onToggle={() => setDraft({ ...draft, contrast: !draft.contrast })}
            />

            <div className="flex items-center justify-between py-3 border-b border-[var(--border-hairline)] gap-3">
              <label htmlFor="t-font" className="font-bold">글자 크기</label>
              <select
                id="t-font"
                value={draft.font}
                onChange={(e) => setDraft({ ...draft, font: Number(e.target.value) })}
                className="px-3 py-2 rounded-xl border-2 border-[var(--border-hairline)] bg-[var(--surface-card)] font-bold min-h-[44px]"
              >
                <option value={1}>보통</option>
                <option value={1.18}>크게</option>
                <option value={1.38}>아주 크게</option>
              </select>
            </div>

            <div className="flex items-center justify-between py-3 gap-3">
              <label htmlFor="t-reward" className="font-bold">보상 내용</label>
              <select
                id="t-reward"
                value={draft.reward}
                onChange={(e) => setDraft({ ...draft, reward: e.target.value })}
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

          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                onSaveSettings(draft);
                setSavedToast(true);
                window.setTimeout(() => setSavedToast(false), 2500);
              }}
              className="tactile-key flex-1 py-3.5 px-5 rounded-2xl bg-[var(--accent-plus)] text-white font-black text-lg cursor-pointer"
            >
              설정 저장하고 적용하기
            </button>
          </div>
          {savedToast && (
            <p className="mt-3 text-center font-extrabold text-emerald-700">
              설정이 저장되었습니다!
            </p>
          )}
        </div>
      )}

      {/* TAB 3: TEACHER LOGS */}
      {subTab === 'logs' && (
        <div className="no-print max-w-3xl mx-auto bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-3xl p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--border-hairline)]">
            <h2 className="text-2xl font-black text-[var(--text-primary)]">학생 학습 기록</h2>
            {logs.length > 0 && (
              <button
                type="button"
                onClick={onClearLogs}
                className="tactile-key inline-flex items-center gap-2 py-2.5 px-4 rounded-xl bg-orange-600 text-white font-bold text-sm cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>기록 지우기</span>
              </button>
            )}
          </div>

          <div className="mt-4 space-y-5">
            {logs.length === 0 ? (
              <p className="py-10 text-center font-bold text-[var(--text-muted)]">
                아직 저장된 학습 기록이 없어요. 학생이 한 세트를 마치면 이곳에 자동으로 기록됩니다.
              </p>
            ) : (
              logs
                .slice()
                .reverse()
                .map((sess, sIdx) => (
                  <div
                    key={`t-sess-${sIdx}`}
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
                              key={`t-item-${iIdx}`}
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
        </div>
      )}
    </div>
  );
};
