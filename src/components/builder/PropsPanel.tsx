import React from 'react';
import { cn } from '@/lib/utils';
import { useBuilderStore, COMPONENT_META, type BlockProps, type ComponentType } from '../../store/builder';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Button } from '../ui/button';
import { Separator } from '../ui/separator';
import { ScrollArea } from '../ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';

// -----------------------------------------------
// 공통 필드 래퍼
// -----------------------------------------------
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

function SelectField({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label?: string }[] | string[];
}) {
  const normalized = (options as (string | { value: string; label?: string })[]).map((o) =>
    typeof o === 'string' ? { value: o, label: o } : o
  );
  return (
    <Select value={value} onValueChange={(v) => v !== null && onChange(v)}>
      <SelectTrigger className="h-8 text-xs">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {normalized.map((o) => (
          <SelectItem key={o.value} value={o.value} className="text-xs">
            {o.label ?? o.value}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className={cn(
        'flex items-center gap-2 text-xs px-3 py-2 rounded-md border transition-colors w-full',
        value
          ? 'border-primary/50 bg-primary/5 text-primary'
          : 'border-border bg-background text-muted-foreground hover:bg-accent',
      )}
    >
      <span className={cn(
        'w-3.5 h-3.5 rounded-sm border flex-shrink-0 transition-colors',
        value ? 'bg-primary border-primary' : 'border-muted-foreground/40',
      )} />
      {label}
    </button>
  );
}

// JSON 경로 힌트
function JsonPathHint({ onSelect }: { onSelect: (path: string) => void }) {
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
    <div className="flex flex-wrap gap-1 mt-1">
      {paths.slice(0, 12).map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onSelect(`{{${p}}}`)}
          className="text-xs px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 font-mono dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800"
        >
          {p}
        </button>
      ))}
    </div>
  );
}

// -----------------------------------------------
// 컴포넌트별 폼
// -----------------------------------------------
function HeadingForm({ props, update }: { props: BlockProps; update: (p: BlockProps) => void }) {
  return (
    <>
      <Field label="텍스트 (또는 {{json.path}})">
        <Input className="h-8 text-xs" value={String(props.children ?? '')} onChange={(e) => update({ children: e.target.value })} />
        <JsonPathHint onSelect={(p) => update({ children: p })} />
      </Field>
      <Field label="레벨">
        <SelectField value={String(props.level ?? 1)} onChange={(v) => update({ level: Number(v) })} options={['1','2','3','4','5','6']} />
      </Field>
      <Field label="정렬">
        <SelectField value={String(props.align ?? 'left')} onChange={(v) => update({ align: v })} options={['left','center','right']} />
      </Field>
      <Toggle value={Boolean(props.gutterBottom)} onChange={(v) => update({ gutterBottom: v })} label="하단 여백" />
    </>
  );
}

function TextForm({ props, update }: { props: BlockProps; update: (p: BlockProps) => void }) {
  return (
    <>
      <Field label="텍스트 (또는 {{json.path}})">
        <Input className="h-8 text-xs" value={String(props.children ?? '')} onChange={(e) => update({ children: e.target.value })} />
        <JsonPathHint onSelect={(p) => update({ children: p })} />
      </Field>
      <Field label="크기">
        <SelectField value={String(props.size ?? 'md')} onChange={(v) => update({ size: v })} options={['xs','sm','md','lg','xl']} />
      </Field>
      <Field label="굵기">
        <SelectField value={String(props.weight ?? 'normal')} onChange={(v) => update({ weight: v })} options={['normal','medium','semibold','bold']} />
      </Field>
      <Field label="정렬">
        <SelectField value={String(props.align ?? 'left')} onChange={(v) => update({ align: v })} options={['left','center','right','justify']} />
      </Field>
      <Toggle value={Boolean(props.italic)} onChange={(v) => update({ italic: v })} label="이탤릭" />
      <Toggle value={Boolean(props.muted)} onChange={(v) => update({ muted: v })} label="흐리게" />
    </>
  );
}

function BadgeForm({ props, update }: { props: BlockProps; update: (p: BlockProps) => void }) {
  return (
    <>
      <Field label="텍스트">
        <Input className="h-8 text-xs" value={String(props.label ?? '')} onChange={(e) => update({ label: e.target.value })} />
        <JsonPathHint onSelect={(p) => update({ label: p })} />
      </Field>
      <Field label="스타일">
        <SelectField value={String(props.variant ?? 'default')} onChange={(v) => update({ variant: v })} options={['default','success','warning','error','info','outline']} />
      </Field>
      <Field label="크기">
        <SelectField value={String(props.size ?? 'md')} onChange={(v) => update({ size: v })} options={['sm','md','lg']} />
      </Field>
    </>
  );
}

function DividerForm({ props, update }: { props: BlockProps; update: (p: BlockProps) => void }) {
  return (
    <>
      <Field label="두께 (pt)">
        <Input className="h-8 text-xs" type="number" value={String(props.thickness ?? 1)} onChange={(e) => update({ thickness: Number(e.target.value) })} />
      </Field>
      <Field label="여백">
        <SelectField value={String(props.spacing ?? 'md')} onChange={(v) => update({ spacing: v })} options={['sm','md','lg']} />
      </Field>
      <Field label="선 스타일">
        <SelectField value={String(props.style ?? 'solid')} onChange={(v) => update({ style: v })} options={['solid','dashed','dotted']} />
      </Field>
    </>
  );
}

function AlertForm({ props, update }: { props: BlockProps; update: (p: BlockProps) => void }) {
  return (
    <>
      <Field label="스타일">
        <SelectField value={String(props.variant ?? 'info')} onChange={(v) => update({ variant: v })} options={['info','success','warning','error']} />
      </Field>
      <Field label="제목">
        <Input className="h-8 text-xs" value={String(props.title ?? '')} onChange={(e) => update({ title: e.target.value })} />
      </Field>
      <Field label="내용">
        <Input className="h-8 text-xs" value={String(props.children ?? '')} onChange={(e) => update({ children: e.target.value })} />
        <JsonPathHint onSelect={(p) => update({ children: p })} />
      </Field>
    </>
  );
}

function PageHeaderForm({ props, update }: { props: BlockProps; update: (p: BlockProps) => void }) {
  return (
    <>
      <Field label="제목">
        <Input className="h-8 text-xs" value={String(props.title ?? '')} onChange={(e) => update({ title: e.target.value })} />
        <JsonPathHint onSelect={(p) => update({ title: p })} />
      </Field>
      <Field label="부제목">
        <Input className="h-8 text-xs" value={String(props.subtitle ?? '')} onChange={(e) => update({ subtitle: e.target.value })} />
        <JsonPathHint onSelect={(p) => update({ subtitle: p })} />
      </Field>
      <Toggle value={Boolean(props.bordered)} onChange={(v) => update({ bordered: v })} label="하단 테두리" />
    </>
  );
}

function PageFooterForm({ props, update }: { props: BlockProps; update: (p: BlockProps) => void }) {
  return (
    <>
      <Field label="왼쪽">
        <Input className="h-8 text-xs" value={String(props.left ?? '')} onChange={(e) => update({ left: e.target.value })} />
        <JsonPathHint onSelect={(p) => update({ left: p })} />
      </Field>
      <Field label="가운데">
        <Input className="h-8 text-xs" value={String(props.center ?? '')} onChange={(e) => update({ center: e.target.value })} />
      </Field>
      <Field label="오른쪽">
        <Input className="h-8 text-xs" value={String(props.right ?? '')} onChange={(e) => update({ right: e.target.value })} />
      </Field>
      <Toggle value={Boolean(props.bordered)} onChange={(v) => update({ bordered: v })} label="상단 테두리" />
    </>
  );
}

function SignatureForm({ props, update }: { props: BlockProps; update: (p: BlockProps) => void }) {
  return (
    <>
      <Field label="이름">
        <Input className="h-8 text-xs" value={String(props.name ?? '')} onChange={(e) => update({ name: e.target.value })} />
        <JsonPathHint onSelect={(p) => update({ name: p })} />
      </Field>
      <Field label="직책">
        <Input className="h-8 text-xs" value={String(props.title ?? '')} onChange={(e) => update({ title: e.target.value })} />
        <JsonPathHint onSelect={(p) => update({ title: p })} />
      </Field>
      <Field label="날짜">
        <Input className="h-8 text-xs" value={String(props.date ?? '')} onChange={(e) => update({ date: e.target.value })} placeholder="2026-03-29" />
        <JsonPathHint onSelect={(p) => update({ date: p })} />
      </Field>
      <Toggle value={Boolean(props.showDate)} onChange={(v) => update({ showDate: v })} label="날짜 표시" />
    </>
  );
}

function WatermarkForm({ props, update }: { props: BlockProps; update: (p: BlockProps) => void }) {
  return (
    <>
      <Field label="텍스트">
        <Input className="h-8 text-xs" value={String(props.text ?? '')} onChange={(e) => update({ text: e.target.value })} />
      </Field>
      <Field label="불투명도 (0~1)">
        <Input className="h-8 text-xs" type="number" value={String(props.opacity ?? 0.08)} onChange={(e) => update({ opacity: Number(e.target.value) })} />
      </Field>
      <Field label="각도">
        <Input className="h-8 text-xs" type="number" value={String(props.angle ?? -35)} onChange={(e) => update({ angle: Number(e.target.value) })} />
      </Field>
      <Field label="폰트 크기">
        <Input className="h-8 text-xs" type="number" value={String(props.fontSize ?? 72)} onChange={(e) => update({ fontSize: Number(e.target.value) })} />
      </Field>
    </>
  );
}

function ImageForm({ props, update }: { props: BlockProps; update: (p: BlockProps) => void }) {
  return (
    <>
      <Field label="이미지 URL">
        <Input className="h-8 text-xs" value={String(props.src ?? '')} onChange={(e) => update({ src: e.target.value })} placeholder="https://..." />
        <JsonPathHint onSelect={(p) => update({ src: p })} />
      </Field>
      <Field label="너비 (pt)">
        <Input className="h-8 text-xs" type="number" value={String(props.width ?? 200)} onChange={(e) => update({ width: Number(e.target.value) })} />
      </Field>
      <Field label="ObjectFit">
        <SelectField value={String(props.objectFit ?? 'contain')} onChange={(v) => update({ objectFit: v })} options={['contain','cover','fill']} />
      </Field>
    </>
  );
}

function QrCodeForm({ props, update }: { props: BlockProps; update: (p: BlockProps) => void }) {
  return (
    <>
      <Field label="URL / 값">
        <Input className="h-8 text-xs" value={String(props.value ?? '')} onChange={(e) => update({ value: e.target.value })} placeholder="https://..." />
        <JsonPathHint onSelect={(p) => update({ value: p })} />
      </Field>
      <Field label="크기 (pt)">
        <Input className="h-8 text-xs" type="number" value={String(props.size ?? 80)} onChange={(e) => update({ size: Number(e.target.value) })} />
      </Field>
    </>
  );
}

function LinkForm({ props, update }: { props: BlockProps; update: (p: BlockProps) => void }) {
  return (
    <>
      <Field label="링크 텍스트">
        <Input className="h-8 text-xs" value={String(props.children ?? '')} onChange={(e) => update({ children: e.target.value })} />
      </Field>
      <Field label="URL">
        <Input className="h-8 text-xs" value={String(props.href ?? '')} onChange={(e) => update({ href: e.target.value })} placeholder="https://..." />
        <JsonPathHint onSelect={(p) => update({ href: p })} />
      </Field>
      <Field label="크기">
        <SelectField value={String(props.size ?? 'md')} onChange={(v) => update({ size: v })} options={['xs','sm','md','lg','xl']} />
      </Field>
    </>
  );
}

function PageNumberForm({ props, update }: { props: BlockProps; update: (p: BlockProps) => void }) {
  return (
    <>
      <Field label="형식">
        <Input className="h-8 text-xs" value={String(props.format ?? 'Page {current} of {total}')} onChange={(e) => update({ format: e.target.value })} />
      </Field>
      <Field label="정렬">
        <SelectField value={String(props.align ?? 'right')} onChange={(v) => update({ align: v })} options={['left','center','right']} />
      </Field>
      <Field label="크기">
        <SelectField value={String(props.size ?? 'sm')} onChange={(v) => update({ size: v })} options={['xs','sm','md']} />
      </Field>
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
    <Field label="Props (JSON)">
      <textarea
        value={raw}
        onChange={(e) => handleChange(e.target.value)}
        rows={8}
        className="w-full px-3 py-2 text-xs font-mono border rounded-md bg-background resize-none focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-0"
      />
      {err && <p className="text-xs text-destructive mt-1">{err}</p>}
    </Field>
  );
}

// -----------------------------------------------
// 라우팅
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
      <aside className="w-64 shrink-0 bg-background border-l flex flex-col items-center justify-center h-full">
        <div className="text-center px-6">
          <p className="text-2xl mb-2 text-muted-foreground">←</p>
          <p className="text-sm text-muted-foreground">블록을 선택하면<br/>속성을 편집할 수 있어요</p>
        </div>
      </aside>
    );
  }

  const meta = COMPONENT_META[block.type];

  return (
    <aside className="w-64 shrink-0 bg-background border-l flex flex-col h-full">
      {/* 헤더 */}
      <div className="px-4 py-3 flex items-center justify-between shrink-0">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider">{meta.label}</p>
          <p className="text-xs text-muted-foreground font-mono mt-0.5">{block.id}</p>
        </div>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => selectBlock(null)}>
          <span className="text-base leading-none">×</span>
        </Button>
      </div>
      <Separator />

      {/* 폼 */}
      <ScrollArea className="flex-1">
        <div className="flex flex-col gap-3 p-4">
          <PropsForm
            type={block.type}
            props={block.props}
            update={(p) => updateBlock(block.id, p)}
          />
        </div>
      </ScrollArea>

      {/* 액션 */}
      <Separator />
      <div className="p-3 flex gap-2 shrink-0">
        <Button
          variant="outline"
          size="sm"
          className="flex-1 text-xs h-8"
          onClick={() => duplicateBlock(block.id)}
        >
          복제
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="flex-1 text-xs h-8 text-destructive hover:text-destructive border-destructive/30 hover:bg-destructive/5"
          onClick={() => removeBlock(block.id)}
        >
          삭제
        </Button>
      </div>
    </aside>
  );
}
