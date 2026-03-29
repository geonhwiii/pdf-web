import { create } from 'zustand';

// -----------------------------------------------
// 지원하는 pdfx 컴포넌트 타입
// -----------------------------------------------
export type ComponentType =
  | 'heading'
  | 'text'
  | 'divider'
  | 'table'
  | 'key-value'
  | 'badge'
  | 'list'
  | 'alert'
  | 'card'
  | 'section'
  | 'stack'
  | 'signature'
  | 'page-header'
  | 'page-footer'
  | 'page-break'
  | 'page-number'
  | 'watermark'
  | 'pdf-image'
  | 'qrcode'
  | 'link'
  | 'form'
  | 'data-table'
  | 'graph'
  | 'keep-together';

// -----------------------------------------------
// 각 컴포넌트의 props (JSON 필드 매핑 포함)
// value는 리터럴 문자열 또는 "{{json.path}}" 형식
// -----------------------------------------------
export type PropValue = string | number | boolean | null;

export interface BlockProps {
  [key: string]: PropValue | PropValue[] | PropValue[][] | BlockProps | BlockProps[];
}

// 캔버스에 올라간 블록 하나
export interface CanvasBlock {
  id: string;
  type: ComponentType;
  props: BlockProps;
}

// -----------------------------------------------
// Zustand 스토어 타입
// -----------------------------------------------
interface BuilderState {
  // 캔버스 블록 목록 (순서 = PDF 렌더링 순서)
  blocks: CanvasBlock[];

  // 선택된 블록 id
  selectedId: string | null;

  // JSON 데이터 (사용자가 붙여넣은 API 응답)
  jsonInput: string;
  parsedJson: Record<string, unknown> | null;
  jsonError: string | null;

  // 프리뷰 모드 (PDF 뷰어 열기/닫기)
  previewOpen: boolean;

  // 액션
  addBlock: (type: ComponentType, afterId?: string | null) => void;
  removeBlock: (id: string) => void;
  moveBlock: (activeId: string, overId: string) => void;
  updateBlock: (id: string, props: BlockProps) => void;
  selectBlock: (id: string | null) => void;
  setJsonInput: (raw: string) => void;
  setPreviewOpen: (open: boolean) => void;
  duplicateBlock: (id: string) => void;
}

// -----------------------------------------------
// 각 컴포넌트의 기본 props
// -----------------------------------------------
export const DEFAULT_PROPS: Record<ComponentType, BlockProps> = {
  heading: { level: 1, children: '제목을 입력하세요', align: 'left', weight: 'bold', gutterBottom: true },
  text: { children: '본문 내용을 입력하세요', size: 'md', weight: 'normal', gutterBottom: false },
  divider: { thickness: 1, spacing: 'md', style: 'solid' },
  table: {
    headers: ['컬럼 A', '컬럼 B', '컬럼 C'],
    rows: [['값 1', '값 2', '값 3']],
    striped: true,
    bordered: true,
  },
  'key-value': {
    items: [{ label: '항목', value: '값' }],
    columns: 2,
    colon: true,
  },
  badge: { label: 'LABEL', variant: 'default', size: 'md' },
  list: { items: ['항목 1', '항목 2', '항목 3'], ordered: false, spacing: 'sm' },
  alert: { variant: 'info', title: '안내', children: '내용을 입력하세요' },
  card: { padding: 16, bordered: true, children: '카드 내용' },
  section: { title: '섹션 제목', titleLevel: 2, padding: 0 },
  stack: { direction: 'column', gap: 8 },
  signature: { name: '홍길동', title: '직책', date: '', showDate: true, lineWidth: 120 },
  'page-header': { title: '문서 제목', subtitle: '부제목', bordered: true },
  'page-footer': { left: '© 2026', center: '', right: 'Page 1 of 1', bordered: true },
  'page-break': {},
  'page-number': { format: 'Page {current} of {total}', align: 'right', size: 'sm' },
  watermark: { text: 'DRAFT', opacity: 0.08, angle: -35, fontSize: 72 },
  'pdf-image': { src: '', width: 200, objectFit: 'contain' },
  qrcode: { value: 'https://example.com', size: 80, errorCorrectionLevel: 'M' },
  link: { href: 'https://example.com', children: '링크 텍스트', size: 'md' },
  form: { fields: [{ label: '이름', value: '홍길동' }], columns: 1, bordered: false },
  'data-table': {
    columns: [
      { key: 'name', header: '이름', width: 2 },
      { key: 'value', header: '값', width: 1 },
    ],
    data: [{ name: '항목 1', value: '값 1' }],
    striped: true,
    bordered: true,
  },
  graph: {
    type: 'bar',
    data: [
      { label: 'Q1', value: 100 },
      { label: 'Q2', value: 200 },
    ],
    width: 400,
    height: 200,
    title: '차트',
    showValues: true,
  },
  'keep-together': {},
};

// -----------------------------------------------
// 컴포넌트 표시 이름 & 아이콘 문자
// -----------------------------------------------
export const COMPONENT_META: Record<ComponentType, { label: string; icon: string; group: string }> = {
  heading:       { label: '제목',         icon: 'H',  group: '텍스트' },
  text:          { label: '본문',         icon: 'T',  group: '텍스트' },
  link:          { label: '링크',         icon: '↗',  group: '텍스트' },
  divider:       { label: '구분선',       icon: '―',  group: '레이아웃' },
  'page-break':  { label: '페이지 나누기', icon: '⏎', group: '레이아웃' },
  stack:         { label: '스택',         icon: '▤',  group: '레이아웃' },
  section:       { label: '섹션',         icon: '□',  group: '레이아웃' },
  card:          { label: '카드',         icon: '▣',  group: '레이아웃' },
  'keep-together': { label: '페이지 유지', icon: '⊞', group: '레이아웃' },
  table:         { label: '테이블',       icon: '⊞',  group: '데이터' },
  'data-table':  { label: '데이터테이블', icon: '⊟',  group: '데이터' },
  'key-value':   { label: '키-값',        icon: '≡',  group: '데이터' },
  list:          { label: '목록',         icon: '☰',  group: '데이터' },
  form:          { label: '폼',           icon: '▦',  group: '데이터' },
  graph:         { label: '그래프',       icon: '▦',  group: '데이터' },
  badge:         { label: '배지',         icon: '◉',  group: '요소' },
  alert:         { label: '알림',         icon: '⚠',  group: '요소' },
  'pdf-image':   { label: '이미지',       icon: '🖼', group: '요소' },
  qrcode:        { label: 'QR코드',       icon: '▩',  group: '요소' },
  'page-header': { label: '페이지 헤더',  icon: '⬆',  group: '페이지' },
  'page-footer': { label: '페이지 푸터',  icon: '⬇',  group: '페이지' },
  'page-number': { label: '페이지 번호',  icon: '#',  group: '페이지' },
  watermark:     { label: '워터마크',     icon: '◌',  group: '페이지' },
  signature:     { label: '서명',         icon: '✍',  group: '페이지' },
};

// -----------------------------------------------
// 유틸: JSON 경로 탐색 (점 표기법, e.g. "user.name")
// -----------------------------------------------
export function resolveJsonPath(obj: Record<string, unknown>, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && key in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

// "{{user.name}}" → 실제 값으로 치환
export function resolveTemplate(template: string, json: Record<string, unknown> | null): string {
  if (!json) return template;
  return template.replace(/\{\{([^}]+)\}\}/g, (_, path: string) => {
    const val = resolveJsonPath(json, path.trim());
    return val !== undefined ? String(val) : `{{${path}}}`;
  });
}

// -----------------------------------------------
// 스토어
// -----------------------------------------------
let nextId = 1;
function genId() {
  return `block-${nextId++}`;
}

export const useBuilderStore = create<BuilderState>((set, get) => ({
  blocks: [],
  selectedId: null,
  jsonInput: '',
  parsedJson: null,
  jsonError: null,
  previewOpen: false,

  addBlock: (type, afterId = null) => {
    const newBlock: CanvasBlock = {
      id: genId(),
      type,
      props: { ...DEFAULT_PROPS[type] },
    };
    set((state) => {
      if (!afterId) {
        return { blocks: [...state.blocks, newBlock], selectedId: newBlock.id };
      }
      const idx = state.blocks.findIndex((b) => b.id === afterId);
      const next = [...state.blocks];
      next.splice(idx + 1, 0, newBlock);
      return { blocks: next, selectedId: newBlock.id };
    });
  },

  removeBlock: (id) =>
    set((state) => ({
      blocks: state.blocks.filter((b) => b.id !== id),
      selectedId: state.selectedId === id ? null : state.selectedId,
    })),

  moveBlock: (activeId, overId) =>
    set((state) => {
      const blocks = [...state.blocks];
      const from = blocks.findIndex((b) => b.id === activeId);
      const to = blocks.findIndex((b) => b.id === overId);
      if (from === -1 || to === -1) return {};
      const [item] = blocks.splice(from, 1);
      blocks.splice(to, 0, item);
      return { blocks };
    }),

  updateBlock: (id, props) =>
    set((state) => ({
      blocks: state.blocks.map((b) =>
        b.id === id ? { ...b, props: { ...b.props, ...props } } : b
      ),
    })),

  selectBlock: (id) => set({ selectedId: id }),

  setJsonInput: (raw) => {
    if (!raw.trim()) {
      set({ jsonInput: raw, parsedJson: null, jsonError: null });
      return;
    }
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      set({ jsonInput: raw, parsedJson: parsed, jsonError: null });
    } catch {
      set({ jsonInput: raw, parsedJson: null, jsonError: '유효하지 않은 JSON입니다' });
    }
  },

  setPreviewOpen: (open) => set({ previewOpen: open }),

  duplicateBlock: (id) => {
    const block = get().blocks.find((b) => b.id === id);
    if (!block) return;
    const newBlock: CanvasBlock = {
      id: genId(),
      type: block.type,
      props: JSON.parse(JSON.stringify(block.props)) as BlockProps,
    };
    set((state) => {
      const idx = state.blocks.findIndex((b) => b.id === id);
      const next = [...state.blocks];
      next.splice(idx + 1, 0, newBlock);
      return { blocks: next, selectedId: newBlock.id };
    });
  },
}));
