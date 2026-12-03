import {
  OperationMode,
  SingleOperation,
  WorksheetCategory,
  WorksheetConfig,
  WorksheetQuestion,
} from '../../types';

export const WORKSHEET_CATEGORIES: Array<{
  id: WorksheetCategory;
  label: string;
  desc: string;
}> = [
  { id: 'line', label: '수직선 덧셈·뺄셈', desc: '수직선 위에서 뛰어 보며 풀기' },
  { id: 'chart', label: '수배열표 덧셈·뺄셈', desc: '수배열표 칸을 세어 보며 풀기' },
  { id: 'bond', label: '나뭇잎 가르기·모으기', desc: '부분과 전체 관계 빈칸 채우기' },
  { id: 'tenframe', label: '5칸·10칸 채우기', desc: '상자를 채우거나 덜어내며 풀기' },
  { id: 'missing', label: '몇 칸 뛰었을까?', desc: '출발에서 도착까지 변화량 찾기' },
  { id: 'story', label: '이야기 연못 문제', desc: '짧은 이야기를 읽고 식 세우기' },
  { id: 'balance', label: '똑똑 균형 저울', desc: '양쪽 크기가 같아지게 빈칸 채우기' },
];

function pickOp(opMode: OperationMode): SingleOperation {
  return opMode === 'mix' ? (Math.random() < 0.5 ? 'plus' : 'minus') : opMode;
}

function makeSingleQuestion(
  category: WorksheetCategory,
  opMode: OperationMode,
  maxNum: 5 | 10,
  index: number
): WorksheetQuestion {
  const id = `wq-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`;

  if (category === 'line' || category === 'chart') {
    const op = pickOp(opMode);
    let a = 1;
    let b = 1;
    let ans = 2;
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
    const sign = op === 'plus' ? '+' : '−';
    return {
      id,
      category,
      categoryLabel: category === 'line' ? '수직선 덧셈·뺄셈' : '수배열표 덧셈·뺄셈',
      prompt: `${a} ${sign} ${b} = □`,
      answer: ans,
      answerDetail: `${a} ${sign} ${b} = ${ans}`,
      a,
      b,
      op,
    };
  }

  if (category === 'bond') {
    const whole = 2 + Math.floor(Math.random() * (maxNum - 1));
    const leftPart = Math.floor(Math.random() * (whole + 1));
    const rightAns = whole - leftPart;
    return {
      id,
      category,
      categoryLabel: '가르기·모으기',
      prompt: `전체 ${whole}을 갈라 보세요. (${leftPart}과 □)`,
      answer: rightAns,
      answerDetail: `${whole} = ${leftPart} + ${rightAns}`,
      whole,
      leftPart,
    };
  }

  if (category === 'tenframe') {
    const op = pickOp(opMode);
    const frameSize = maxNum;
    const given = 1 + Math.floor(Math.random() * (frameSize - 1));
    const ans = frameSize - given;
    return {
      id,
      category,
      categoryLabel: `${frameSize}칸 채우기 상자`,
      prompt:
        op === 'plus'
          ? `${given} + □ = ${frameSize} (${frameSize}칸을 채워 보세요)`
          : `${frameSize} − ${given} = □ (${given}개에 X 표시를 해 보세요)`,
      answer: ans,
      answerDetail: op === 'plus' ? `${given} + ${ans} = ${frameSize}` : `${frameSize} − ${given} = ${ans}`,
      op,
      frameSize,
      given,
    };
  }

  if (category === 'missing') {
    const op = pickOp(opMode);
    let start = 0;
    let end = 1;
    let jumpAns = 1;
    if (op === 'plus') {
      end = 1 + Math.floor(Math.random() * maxNum);
      start = Math.floor(Math.random() * end);
      jumpAns = end - start;
    } else {
      start = 1 + Math.floor(Math.random() * maxNum);
      end = Math.floor(Math.random() * start);
      jumpAns = start - end;
    }
    const sign = op === 'plus' ? '+' : '−';
    return {
      id,
      category,
      categoryLabel: '몇 칸 뛰었을까?',
      prompt: `${start} ${sign} □ = ${end}`,
      answer: jumpAns,
      answerDetail: `${start} ${sign} ${jumpAns} = ${end} (${jumpAns}칸)`,
      op,
      start,
      end,
    };
  }

  if (category === 'story') {
    const op = pickOp(opMode);
    const themes: Array<'pond' | 'apple' | 'butterfly' | 'duck'> = ['pond', 'apple', 'butterfly', 'duck'];
    const storyTheme = themes[Math.floor(Math.random() * themes.length)];
    let a = 2;
    let b = 1;
    let ans = 3;
    if (op === 'plus') {
      ans = 2 + Math.floor(Math.random() * (maxNum - 1));
      a = 1 + Math.floor(Math.random() * (ans - 1));
      b = ans - a;
    } else {
      a = 2 + Math.floor(Math.random() * (maxNum - 1));
      b = 1 + Math.floor(Math.random() * (a - 1));
      ans = a - b;
    }

    let storyLine1 = '';
    let storyLine2 = '';
    if (storyTheme === 'pond') {
      storyLine1 = `연못에 개구리가 ${a}마리 있었어요.`;
      storyLine2 =
        op === 'plus'
          ? `친구 개구리 ${b}마리가 더 놀러 왔어요. 모두 몇 마리일까요?`
          : `그중 ${b}마리가 집으로 돌아갔어요. 남은 개구리는 몇 마리일까요?`;
    } else if (storyTheme === 'apple') {
      storyLine1 = `바구니에 사과가 ${a}개 있었어요.`;
      storyLine2 =
        op === 'plus'
          ? `사과 ${b}개를 더 넣었어요. 사과는 모두 몇 개일까요?`
          : `맛있게 ${b}개를 먹었어요. 남은 사과는 몇 개일까요?`;
    } else if (storyTheme === 'butterfly') {
      storyLine1 = `꽃밭에 나비가 ${a}마리 앉아 있었어요.`;
      storyLine2 =
        op === 'plus'
          ? `나비 ${b}마리가 더 날아왔어요. 모두 몇 마리일까요?`
          : `나비 ${b}마리가 하늘로 날아갔어요. 남은 나비는 몇 마리일까요?`;
    } else {
      storyLine1 = `물가에 아기 오리가 ${a}마리 있었어요.`;
      storyLine2 =
        op === 'plus'
          ? `아기 오리 ${b}마리가 더 왔어요. 모두 몇 마리일까요?`
          : `아기 오리 ${b}마리가 밖으로 나갔어요. 남은 오리는 몇 마리일까요?`;
    }

    const sign = op === 'plus' ? '+' : '−';
    return {
      id,
      category,
      categoryLabel: '이야기 연못 문제',
      prompt: `${storyLine1} ${storyLine2}`,
      answer: ans,
      answerDetail: `${a} ${sign} ${b} = ${ans}`,
      a,
      b,
      op,
      storyTheme,
      storyLine1,
      storyLine2,
    };
  }

  // balance
  const leftTotal = 2 + Math.floor(Math.random() * (maxNum - 1));
  const leftA = 1 + Math.floor(Math.random() * (leftTotal - 1));
  const leftB = leftTotal - leftA;
  let rightGiven = Math.floor(Math.random() * (leftTotal + 1));
  if (rightGiven === leftA && leftTotal >= 3) {
    rightGiven = (rightGiven + 1) % (leftTotal + 1);
  }
  const rightAns = leftTotal - rightGiven;

  return {
    id,
    category: 'balance',
    categoryLabel: '똑똑 균형 저울',
    prompt: `${leftA} + ${leftB} = ${rightGiven} + □`,
    answer: rightAns,
    answerDetail: `${leftA} + ${leftB} = ${rightGiven} + ${rightAns} (똑같이 ${leftTotal})`,
    leftA,
    leftB,
    rightGiven,
  };
}

export function generateWorksheet(config: WorksheetConfig): WorksheetQuestion[] {
  const activeCats: WorksheetCategory[] =
    config.categories.length > 0 ? config.categories : ['line'];
  const safeCount = Math.max(1, Math.min(20, Math.round(config.count) || 6));
  const items: WorksheetQuestion[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < safeCount; i++) {
    const cat = activeCats[i % activeCats.length];
    let candidate = makeSingleQuestion(cat, config.opMode, config.maxNum, i);
    for (let attempt = 0; attempt < 10; attempt++) {
      const key = `${candidate.category}:${candidate.answerDetail}`;
      if (!seen.has(key)) {
        seen.add(key);
        break;
      }
      candidate = makeSingleQuestion(cat, config.opMode, config.maxNum, i);
    }
    items.push(candidate);
  }
  return items;
}

export interface WorksheetPageItem {
  question: WorksheetQuestion;
  number: number;
}

export interface WorksheetPage {
  pageIndex: number;
  items: WorksheetPageItem[];
}

/**
 * Estimates the vertical height (in px at 96dpi A4 scale) of a single worksheet card
 * so we can automatically split onto Page 2, 3... before overflowing an A4 sheet.
 */
export function estimateQuestionHeight(
  q: WorksheetQuestion,
  columns: 1 | 2,
  includeVisuals: boolean
): number {
  if (columns === 1) {
    if (!includeVisuals) {
      if (q.category === 'bond') return 124;
      if (q.category === 'story') return 108;
      return 78;
    }
    switch (q.category) {
      case 'chart':
        return 112;
      case 'tenframe':
        return 122;
      case 'balance':
        return 124;
      case 'line':
      case 'missing':
        return 124;
      case 'bond':
        return 132;
      case 'story':
        return 134;
      default:
        return 128;
    }
  }

  // 2-column mode
  if (!includeVisuals) {
    if (q.category === 'bond') return 126;
    if (q.category === 'story') return 118;
    return 82;
  }
  switch (q.category) {
    case 'chart':
      return 124;
    case 'line':
    case 'missing':
      return 136;
    case 'tenframe':
      return 140;
    case 'balance':
      return 142;
    case 'bond':
      return 152;
    case 'story':
      return 154;
    default:
      return 142;
  }
}

export function paginateWorksheetQuestions(
  questions: WorksheetQuestion[],
  options: {
    columns: 1 | 2;
    includeVisuals: boolean;
    includeNameDate: boolean;
  }
): WorksheetPage[] {
  if (questions.length === 0) return [];

  const { columns, includeVisuals, includeNameDate } = options;
  // A4 printable height at 96dpi with 10mm margins is ~1046px.
  // Conservative budgets keep every page safely inside 1 physical A4 page:
  const page1Budget = includeNameDate ? 848 : 885;
  const nextPageBudget = 895;
  const rowGap = 10;

  // Group into visual rows (1 item per row in 1-col, 2 items per row in 2-col)
  const rows: Array<{ items: WorksheetPageItem[]; rowHeight: number }> = [];
  for (let i = 0; i < questions.length; i += columns) {
    const slice = questions.slice(i, i + columns).map((question, offset) => ({
      question,
      number: i + offset + 1,
    }));
    const rowHeight = Math.max(
      ...slice.map((item) => estimateQuestionHeight(item.question, columns, includeVisuals))
    );
    rows.push({ items: slice, rowHeight });
  }

  const pages: WorksheetPage[] = [];
  let currentItems: WorksheetPageItem[] = [];
  let usedHeight = 0;
  let pageIndex = 0;

  for (const row of rows) {
    const budget = pageIndex === 0 ? page1Budget : nextPageBudget;
    const needed = currentItems.length === 0 ? row.rowHeight : rowGap + row.rowHeight;

    if (currentItems.length > 0 && usedHeight + needed > budget) {
      pages.push({ pageIndex, items: currentItems });
      pageIndex += 1;
      currentItems = [...row.items];
      usedHeight = row.rowHeight;
    } else {
      currentItems.push(...row.items);
      usedHeight += needed;
    }
  }

  if (currentItems.length > 0) {
    pages.push({ pageIndex, items: currentItems });
  }

  return pages;
}

