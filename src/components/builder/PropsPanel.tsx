import { useBuilderStore, COMPONENT_META, type BlockProps, type ComponentType } from '../../store/builder';

// -----------------------------------------------
// 공통 입력 컴포넌트
// -----------------------------------------------
function Label({ children }: { children: React.ReactNode }) {
  return <p className="block text-xs text-gray-500 mb-1">{children}</p>;
}

function TextInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:outline-none focus:border-blue-400 bg-white"
    />
  );
}

function NumberInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <input
      type="number"
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:outline-none focus:border-blue-400 bg-white"
    />
  );
}

function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className={[
        'flex items-center gap-2 text-sm px-3 py-1.5 rounded border transition-colors w-full',
        value
          ? 'border-blue-400 bg-blue-50 text-blue-700'
          : 'border-gray-200 bg-white text-gray-600',
      ].join(' ')}
    >
      <span className={['w-3.5 h-3.5 rounded-sm border flex-shrink-0', value ? 'bg-blue-500 border-blue-500' : 'border-gray-300'].join(' ')} />
      {label}
    </button>
  );
}

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:outline-none focus:border-blue-400 bg-white"
    >
      {options.map((o) => (
        <option key={o} value={o}>{o}</option>
      ))}
    </select>
  );
}

// JSON 경로 힌트 (parsedJson의 키를 flat하게 나열)
function JsonPathHint({
  onSelect,
}: {
  onSelect: (path: string) => void;
}) {
  const parsedJson = useBuilderStore((s) => s.parsedJson);
  if (!parsedJson) return null;

  const paths: string[] = [];
  function walk(obj: unknown, prefix: string) {
    if (typeof obj === 'object' && obj !== null && !Array.isArray(obj)) {
      for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
        const p = prefix ? `${prefix}.${k}` : k;
        paths.push(p);
        if (typeof v === 'object' && v !== null) walk(v, p);
      }
    }
  }
  walk(parsedJson, '');

  if (paths.length === 0) return null;

  return (
    <div className="mt-1 flex flex-wrap gap-1">
      {paths.slice(0, 12).map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onSelect(`{{${p}}}`)}
          className="text-xs px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 font-mono"
        >
          {p}
        </button>
      ))}
    </div>
  );
}

// -----------------------------------------------
// 컴포넌트별 props 편집 폼
// -----------------------------------------------
function HeadingForm({ props, update }: { props: BlockProps; update: (p: BlockProps) => void }) {
  return (
    <>
      <div><Label>텍스트 (또는 {'{{json.path}}'})</Label>
        <TextInput value={String(props.children ?? '')} onChange={(v) => update({ children: v })} />
        <JsonPathHint onSelect={(p) => update({ children: p })} />
      </div>
      <div><Label>레벨</Label>
        <Select value={String(props.level ?? 1)} onChange={(v) => update({ level: Number(v) })} options={['1','2','3','4','5','6']} />
      </div>
      <div><Label>정렬</Label>
        <Select value={String(props.align ?? 'left')} onChange={(v) => update({ align: v })} options={['left','center','right']} />
      </div>
      <Toggle value={Boolean(props.gutterBottom)} onChange={(v) => update({ gutterBottom: v })} label="하단 여백" />
    </>
  );
}

function TextForm({ props, update }: { props: BlockProps; update: (p: BlockProps) => void }) {
  return (
    <>
      <div><Label>텍스트 (또는 {'{{json.path}}'})</Label>
        <TextInput value={String(props.children ?? '')} onChange={(v) => update({ children: v })} />
        <JsonPathHint onSelect={(p) => update({ children: p })} />
      </div>
      <div><Label>크기</Label>
        <Select value={String(props.size ?? 'md')} onChange={(v) => update({ size: v })} options={['xs','sm','md','lg','xl']} />
      </div>
      <div><Label>굵기</Label>
        <Select value={String(props.weight ?? 'normal')} onChange={(v) => update({ weight: v })} options={['normal','medium','semibold','bold']} />
      </div>
      <div><Label>정렬</Label>
        <Select value={String(props.align ?? 'left')} onChange={(v) => update({ align: v })} options={['left','center','right','justify']} />
      </div>
      <Toggle value={Boolean(props.italic)} onChange={(v) => update({ italic: v })} label="이탤릭" />
      <Toggle value={Boolean(props.muted)} onChange={(v) => update({ muted: v })} label="흐리게" />
    </>
  );
}

function BadgeForm({ props, update }: { props: BlockProps; update: (p: BlockProps) => void }) {
  return (
    <>
      <div><Label>텍스트</Label>
        <TextInput value={String(props.label ?? '')} onChange={(v) => update({ label: v })} />
        <JsonPathHint onSelect={(p) => update({ label: p })} />
      </div>
      <div><Label>스타일</Label>
        <Select value={String(props.variant ?? 'default')} onChange={(v) => update({ variant: v })} options={['default','success','warning','error','info','outline']} />
      </div>
      <div><Label>크기</Label>
        <Select value={String(props.size ?? 'md')} onChange={(v) => update({ size: v })} options={['sm','md','lg']} />
      </div>
    </>
  );
}

function DividerForm({ props, update }: { props: BlockProps; update: (p: BlockProps) => void }) {
  return (
    <>
      <div><Label>두께 (pt)</Label>
        <NumberInput value={Number(props.thickness ?? 1)} onChange={(v) => update({ thickness: v })} />
      </div>
      <div><Label>여백</Label>
        <Select value={String(props.spacing ?? 'md')} onChange={(v) => update({ spacing: v })} options={['sm','md','lg']} />
      </div>
      <div><Label>선 스타일</Label>
        <Select value={String(props.style ?? 'solid')} onChange={(v) => update({ style: v })} options={['solid','dashed','dotted']} />
      </div>
    </>
  );
}

function AlertForm({ props, update }: { props: BlockProps; update: (p: BlockProps) => void }) {
  return (
    <>
      <div><Label>스타일</Label>
        <Select value={String(props.variant ?? 'info')} onChange={(v) => update({ variant: v })} options={['info','success','warning','error']} />
      </div>
      <div><Label>제목</Label>
        <TextInput value={String(props.title ?? '')} onChange={(v) => update({ title: v })} />
      </div>
      <div><Label>내용</Label>
        <TextInput value={String(props.children ?? '')} onChange={(v) => update({ children: v })} />
        <JsonPathHint onSelect={(p) => update({ children: p })} />
      </div>
    </>
  );
}

function PageHeaderForm({ props, update }: { props: BlockProps; update: (p: BlockProps) => void }) {
  return (
    <>
      <div><Label>제목</Label>
        <TextInput value={String(props.title ?? '')} onChange={(v) => update({ title: v })} />
        <JsonPathHint onSelect={(p) => update({ title: p })} />
      </div>
      <div><Label>부제목</Label>
        <TextInput value={String(props.subtitle ?? '')} onChange={(v) => update({ subtitle: v })} />
        <JsonPathHint onSelect={(p) => update({ subtitle: p })} />
      </div>
      <Toggle value={Boolean(props.bordered)} onChange={(v) => update({ bordered: v })} label="하단 테두리" />
    </>
  );
}

function PageFooterForm({ props, update }: { props: BlockProps; update: (p: BlockProps) => void }) {
  return (
    <>
      <div><Label>왼쪽</Label>
        <TextInput value={String(props.left ?? '')} onChange={(v) => update({ left: v })} />
        <JsonPathHint onSelect={(p) => update({ left: p })} />
      </div>
      <div><Label>가운데</Label>
        <TextInput value={String(props.center ?? '')} onChange={(v) => update({ center: v })} />
      </div>
      <div><Label>오른쪽</Label>
        <TextInput value={String(props.right ?? '')} onChange={(v) => update({ right: v })} />
      </div>
      <Toggle value={Boolean(props.bordered)} onChange={(v) => update({ bordered: v })} label="상단 테두리" />
    </>
  );
}

function SignatureForm({ props, update }: { props: BlockProps; update: (p: BlockProps) => void }) {
  return (
    <>
      <div><Label>이름</Label>
        <TextInput value={String(props.name ?? '')} onChange={(v) => update({ name: v })} />
        <JsonPathHint onSelect={(p) => update({ name: p })} />
      </div>
      <div><Label>직책</Label>
        <TextInput value={String(props.title ?? '')} onChange={(v) => update({ title: v })} />
        <JsonPathHint onSelect={(p) => update({ title: p })} />
      </div>
      <div><Label>날짜</Label>
        <TextInput value={String(props.date ?? '')} onChange={(v) => update({ date: v })} placeholder="2026-03-29" />
        <JsonPathHint onSelect={(p) => update({ date: p })} />
      </div>
      <Toggle value={Boolean(props.showDate)} onChange={(v) => update({ showDate: v })} label="날짜 표시" />
    </>
  );
}

function WatermarkForm({ props, update }: { props: BlockProps; update: (p: BlockProps) => void }) {
  return (
    <>
      <div><Label>텍스트</Label>
        <TextInput value={String(props.text ?? '')} onChange={(v) => update({ text: v })} />
      </div>
      <div><Label>불투명도 (0~1)</Label>
        <NumberInput value={Number(props.opacity ?? 0.08)} onChange={(v) => update({ opacity: v })} />
      </div>
      <div><Label>각도</Label>
        <NumberInput value={Number(props.angle ?? -35)} onChange={(v) => update({ angle: v })} />
      </div>
      <div><Label>폰트 크기</Label>
        <NumberInput value={Number(props.fontSize ?? 72)} onChange={(v) => update({ fontSize: v })} />
      </div>
    </>
  );
}

function ImageForm({ props, update }: { props: BlockProps; update: (p: BlockProps) => void }) {
  return (
    <>
      <div><Label>이미지 URL</Label>
        <TextInput value={String(props.src ?? '')} onChange={(v) => update({ src: v })} placeholder="https://..." />
        <JsonPathHint onSelect={(p) => update({ src: p })} />
      </div>
      <div><Label>너비 (pt)</Label>
        <NumberInput value={Number(props.width ?? 200)} onChange={(v) => update({ width: v })} />
      </div>
      <div><Label>ObjectFit</Label>
        <Select value={String(props.objectFit ?? 'contain')} onChange={(v) => update({ objectFit: v })} options={['contain','cover','fill']} />
      </div>
    </>
  );
}

function QrCodeForm({ props, update }: { props: BlockProps; update: (p: BlockProps) => void }) {
  return (
    <>
      <div><Label>URL / 값</Label>
        <TextInput value={String(props.value ?? '')} onChange={(v) => update({ value: v })} placeholder="https://..." />
        <JsonPathHint onSelect={(p) => update({ value: p })} />
      </div>
      <div><Label>크기 (pt)</Label>
        <NumberInput value={Number(props.size ?? 80)} onChange={(v) => update({ size: v })} />
      </div>
    </>
  );
}

function LinkForm({ props, update }: { props: BlockProps; update: (p: BlockProps) => void }) {
  return (
    <>
      <div><Label>링크 텍스트</Label>
        <TextInput value={String(props.children ?? '')} onChange={(v) => update({ children: v })} />
      </div>
      <div><Label>URL</Label>
        <TextInput value={String(props.href ?? '')} onChange={(v) => update({ href: v })} placeholder="https://..." />
        <JsonPathHint onSelect={(p) => update({ href: p })} />
      </div>
      <div><Label>크기</Label>
        <Select value={String(props.size ?? 'md')} onChange={(v) => update({ size: v })} options={['xs','sm','md','lg','xl']} />
      </div>
    </>
  );
}

function PageNumberForm({ props, update }: { props: BlockProps; update: (p: BlockProps) => void }) {
  return (
    <>
      <div><Label>형식</Label>
        <TextInput value={String(props.format ?? 'Page {current} of {total}')} onChange={(v) => update({ format: v })} />
      </div>
      <div><Label>정렬</Label>
        <Select value={String(props.align ?? 'right')} onChange={(v) => update({ align: v })} options={['left','center','right']} />
      </div>
      <div><Label>크기</Label>
        <Select value={String(props.size ?? 'sm')} onChange={(v) => update({ size: v })} options={['xs','sm','md']} />
      </div>
    </>
  );
}

function GenericJsonForm({ props, update }: { props: BlockProps; update: (p: BlockProps) => void }) {
  const [raw, setRaw] = React.useState(JSON.stringify(props, null, 2));
  const [err, setErr] = React.useState('');

  const handleChange = (v: string) => {
    setRaw(v);
    try {
      const parsed = JSON.parse(v) as BlockProps;
      update(parsed);
      setErr('');
    } catch {
      setErr('유효하지 않은 JSON');
    }
  };

  return (
    <div>
      <Label>Props (JSON)</Label>
      <textarea
        value={raw}
        onChange={(e) => handleChange(e.target.value)}
        rows={8}
        className="w-full px-2 py-1.5 text-xs font-mono border border-gray-200 rounded focus:outline-none focus:border-blue-400 bg-white resize-none"
      />
      {err && <p className="text-xs text-red-500 mt-1">{err}</p>}
    </div>
  );
}

import React from 'react';

// -----------------------------------------------
// 컴포넌트 타입 → 편집 폼 라우팅
// -----------------------------------------------
function PropsForm({ type, props, update }: { type: ComponentType; props: BlockProps; update: (p: BlockProps) => void }) {
  switch (type) {
    case 'heading':      return <HeadingForm props={props} update={update} />;
    case 'text':         return <TextForm props={props} update={update} />;
    case 'badge':        return <BadgeForm props={props} update={update} />;
    case 'divider':      return <DividerForm props={props} update={update} />;
    case 'alert':        return <AlertForm props={props} update={update} />;
    case 'page-header':  return <PageHeaderForm props={props} update={update} />;
    case 'page-footer':  return <PageFooterForm props={props} update={update} />;
    case 'signature':    return <SignatureForm props={props} update={update} />;
    case 'watermark':    return <WatermarkForm props={props} update={update} />;
    case 'pdf-image':    return <ImageForm props={props} update={update} />;
    case 'qrcode':       return <QrCodeForm props={props} update={update} />;
    case 'link':         return <LinkForm props={props} update={update} />;
    case 'page-number':  return <PageNumberForm props={props} update={update} />;
    default:             return <GenericJsonForm props={props} update={update} />;
  }
}

// -----------------------------------------------
// 우측 패널 메인
// -----------------------------------------------
export function PropsPanel() {
  const { blocks, selectedId, updateBlock, removeBlock, duplicateBlock, selectBlock } = useBuilderStore();
  const block = blocks.find((b) => b.id === selectedId);

  if (!block) {
    return (
      <aside className="w-64 shrink-0 bg-gray-50 border-l border-gray-200 flex flex-col items-center justify-center h-full">
        <div className="text-center px-6">
          <p className="text-2xl mb-2">←</p>
          <p className="text-sm text-gray-500">블록을 선택하면<br/>속성을 편집할 수 있어요</p>
        </div>
      </aside>
    );
  }

  const meta = COMPONENT_META[block.type];

  return (
    <aside className="w-64 shrink-0 bg-gray-50 border-l border-gray-200 flex flex-col h-full overflow-y-auto">
      {/* 헤더 */}
      <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{meta.label}</p>
          <p className="text-xs text-gray-400 font-mono">{block.id}</p>
        </div>
        <button
          type="button"
          onClick={() => selectBlock(null)}
          className="text-gray-400 hover:text-gray-600 text-lg leading-none"
        >
          ×
        </button>
      </div>

      {/* 폼 */}
      <div className="flex flex-col gap-3 p-3">
        <PropsForm
          type={block.type}
          props={block.props}
          update={(p) => updateBlock(block.id, p)}
        />
      </div>

      {/* 액션 버튼 */}
      <div className="mt-auto p-3 border-t border-gray-200 flex gap-2">
        <button
          type="button"
          onClick={() => duplicateBlock(block.id)}
          className="flex-1 py-1.5 text-xs rounded border border-gray-300 bg-white hover:bg-gray-100 text-gray-600"
        >
          복제
        </button>
        <button
          type="button"
          onClick={() => removeBlock(block.id)}
          className="flex-1 py-1.5 text-xs rounded border border-red-200 bg-white hover:bg-red-50 text-red-600"
        >
          삭제
        </button>
      </div>
    </aside>
  );
}
