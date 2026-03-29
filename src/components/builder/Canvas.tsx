import { DragOverlay } from '@dnd-kit/core';
import { cn } from '@/lib/utils';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  useBuilderStore,
  COMPONENT_META,
  type CanvasBlock,
  type ComponentType,
} from '../../store/builder';

// -----------------------------------------------
// 블록 프리뷰 (캔버스 위에서 보이는 모습)
// -----------------------------------------------
function BlockPreview({ block }: { block: CanvasBlock }) {
  const meta = COMPONENT_META[block.type];
  const { props } = block;

  // 타입별 간단한 시각적 표현
  switch (block.type) {
    case 'heading': {
      const sizes: Record<number, string> = { 1: 'text-2xl font-bold', 2: 'text-xl font-bold', 3: 'text-lg font-semibold', 4: 'text-base font-semibold', 5: 'text-sm font-medium', 6: 'text-xs font-medium' };
      const cls = sizes[Number(props.level) || 1] ?? 'text-2xl font-bold';
      return <p className={`${cls} text-gray-800`}>{String(props.children ?? '제목')}</p>;
    }
    case 'text':
      return <p className="text-sm text-gray-700 leading-relaxed">{String(props.children ?? '본문')}</p>;
    case 'link':
      return <p className="text-sm text-blue-600 underline">{String(props.children ?? '링크')}</p>;
    case 'divider':
      return (
        <div className="py-1">
          <hr className={cn(
            'border-gray-300',
            props.style === 'dashed' ? 'border-dashed' : props.style === 'dotted' ? 'border-dotted' : '',
          )} style={{ borderTopWidth: `${Number(props.thickness ?? 1)}px` }} />
        </div>
      );
    case 'badge': {
      const variantCls: Record<string, string> = {
        default: 'bg-gray-100 text-gray-700 border-gray-300',
        success: 'bg-green-100 text-green-700 border-green-300',
        warning: 'bg-amber-100 text-amber-700 border-amber-300',
        error:   'bg-red-100 text-red-700 border-red-300',
        info:    'bg-blue-100 text-blue-700 border-blue-300',
        outline: 'bg-white text-gray-700 border-gray-400',
      };
      const cls = variantCls[String(props.variant ?? 'default')] ?? variantCls.default;
      return <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded border ${cls}`}>{String(props.label ?? 'LABEL')}</span>;
    }
    case 'alert': {
      const variantCls: Record<string, string> = {
        info:    'bg-blue-50 border-blue-300 text-blue-800',
        success: 'bg-green-50 border-green-300 text-green-800',
        warning: 'bg-amber-50 border-amber-300 text-amber-800',
        error:   'bg-red-50 border-red-300 text-red-800',
      };
      const cls = variantCls[String(props.variant ?? 'info')] ?? variantCls.info;
      return (
        <div className={`border rounded px-3 py-2 text-sm ${cls}`}>
          {props.title && <p className="font-semibold mb-0.5">{String(props.title)}</p>}
          <p>{String(props.children ?? '')}</p>
        </div>
      );
    }
    case 'table': {
      const headers = (props.headers as string[]) ?? [];
      const rows = (props.rows as string[][]) ?? [];
      return (
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="bg-gray-800 text-white">
              {headers.map((h) => <th key={h} className="px-2 py-1 text-left font-medium">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={row.join('-')} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                {row.map((cell) => <td key={cell} className="px-2 py-1 border-t border-gray-100">{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      );
    }
    case 'key-value': {
      const items = (props.items as { label: string; value: string }[]) ?? [];
      return (
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
          {items.map((item) => (
            <div key={item.label} className="flex gap-1">
              <span className="text-gray-500 shrink-0">{item.label}{props.colon ? ':' : ''}</span>
              <span className="text-gray-800">{item.value}</span>
            </div>
          ))}
        </div>
      );
    }
    case 'list': {
      const items = (props.items as string[]) ?? [];
      return (
        <ul className="text-sm text-gray-700 space-y-0.5">
          {items.map((item, i) => (
            <li key={item} className="flex gap-2">
              <span className="text-gray-400">{props.ordered ? `${i + 1}.` : '•'}</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      );
    }
    case 'page-header':
      return (
        <div className={`pb-2 ${props.bordered ? 'border-b-2 border-gray-800' : ''}`}>
          <p className="text-lg font-bold text-gray-800">{String(props.title ?? '')}</p>
          {props.subtitle && <p className="text-sm text-gray-500">{String(props.subtitle)}</p>}
        </div>
      );
    case 'page-footer':
      return (
        <div className={`flex justify-between text-xs text-gray-500 pt-2 ${props.bordered ? 'border-t border-gray-300' : ''}`}>
          <span>{String(props.left ?? '')}</span>
          <span>{String(props.center ?? '')}</span>
          <span>{String(props.right ?? '')}</span>
        </div>
      );
    case 'signature':
      return (
        <div className="text-sm">
          <div className="border-b border-gray-400 w-32 mb-1" />
          <p className="text-gray-700 font-medium">{String(props.name ?? '')}</p>
          <p className="text-gray-500 text-xs">{String(props.title ?? '')}</p>
          {props.showDate && props.date && <p className="text-gray-400 text-xs">{String(props.date)}</p>}
        </div>
      );
    case 'page-break':
      return (
        <div className="flex items-center gap-2 text-gray-400 text-xs py-1">
          <div className="flex-1 border-t border-dashed border-gray-300" />
          <span>페이지 나누기</span>
          <div className="flex-1 border-t border-dashed border-gray-300" />
        </div>
      );
    case 'page-number':
      return <p className={`text-xs text-gray-500 text-${String(props.align ?? 'right')}`}>{String(props.format ?? 'Page 1 of 1')}</p>;
    case 'watermark':
      return (
        <div className="relative h-12 flex items-center justify-center overflow-hidden rounded bg-gray-50 border border-dashed border-gray-200">
          <p className="text-2xl font-bold text-gray-200 select-none rotate-[-20deg]">{String(props.text ?? 'DRAFT')}</p>
          <p className="absolute bottom-1 right-2 text-xs text-gray-400">워터마크</p>
        </div>
      );
    case 'pdf-image':
      return (
        <div className="flex items-center justify-center bg-gray-100 rounded border border-dashed border-gray-300 text-gray-400 text-sm" style={{ height: 80, width: Number(props.width ?? 200) }}>
          {props.src ? <img src={String(props.src)} alt="" className="max-h-full max-w-full object-contain" /> : '이미지'}
        </div>
      );
    case 'qrcode':
      return (
        <div className="inline-flex flex-col items-center gap-1">
          <div className="bg-gray-100 rounded flex items-center justify-center text-xs text-gray-400 font-mono border" style={{ width: Number(props.size ?? 80), height: Number(props.size ?? 80) }}>QR</div>
          <p className="text-xs text-gray-400 max-w-[80px] truncate">{String(props.value ?? '')}</p>
        </div>
      );
    case 'form': {
      const fields = (props.fields as { label: string; value: string }[]) ?? [];
      return (
        <div className="grid gap-2 text-sm" style={{ gridTemplateColumns: `repeat(${Number(props.columns ?? 1)}, 1fr)` }}>
          {fields.map((f) => (
            <div key={f.label} className={`flex flex-col gap-0.5 ${props.bordered ? 'border border-gray-200 rounded p-1.5' : ''}`}>
              <span className="text-xs text-gray-500">{f.label}</span>
              <span className="text-gray-800">{f.value}</span>
            </div>
          ))}
        </div>
      );
    }
    case 'graph':
      return (
        <div className="bg-gray-50 rounded border border-gray-200 p-2 text-center text-xs text-gray-400" style={{ height: 80 }}>
          [{String(props.type ?? 'bar')} 차트] {String(props.title ?? '')}
        </div>
      );
    default:
      return (
        <div className="text-xs text-gray-400 italic">
          {meta.icon} {meta.label}
        </div>
      );
  }
}

// -----------------------------------------------
// 정렬 가능한 블록 행
// -----------------------------------------------
function SortableBlock({ block }: { block: CanvasBlock }) {
  const { selectedId, selectBlock } = useBuilderStore();
  const isSelected = selectedId === block.id;
  const meta = COMPONENT_META[block.type];

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: block.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'group relative rounded-lg border-2 transition-all',
        isSelected
          ? 'border-blue-500 bg-white shadow-sm'
          : 'border-transparent hover:border-gray-300 bg-white hover:shadow-sm',
      )}
    >
      {/* 선택 오버레이 버튼 (접근성) */}
      <button
        type="button"
        aria-label={`${meta.label} 블록 선택`}
        onClick={() => selectBlock(block.id)}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-0"
      />
      {/* 드래그 핸들 */}
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label="드래그 핸들"
        className="absolute left-0 top-0 bottom-0 w-6 flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-grab text-gray-300 hover:text-gray-500 transition-opacity z-10"
        onClick={(e) => e.stopPropagation()}
      >
        <svg width="10" height="16" viewBox="0 0 10 16" fill="currentColor" aria-hidden="true">
          <circle cx="2" cy="2" r="1.5" /><circle cx="8" cy="2" r="1.5" />
          <circle cx="2" cy="8" r="1.5" /><circle cx="8" cy="8" r="1.5" />
          <circle cx="2" cy="14" r="1.5" /><circle cx="8" cy="14" r="1.5" />
        </svg>
      </button>

      {/* 타입 라벨 */}
      <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded font-mono">{meta.label}</span>
      </div>

      {/* 실제 프리뷰 */}
      <div className="pl-7 pr-3 py-3">
        <BlockPreview block={block} />
      </div>
    </div>
  );
}

// -----------------------------------------------
// 드롭 존 (빈 캔버스)
// -----------------------------------------------
function EmptyCanvas({ isOver }: { isOver: boolean }) {
  return (
    <div className={cn(
      'flex flex-col items-center justify-center h-full text-center transition-colors rounded-xl border-2 border-dashed',
      isOver ? 'border-blue-400 bg-blue-50' : 'border-gray-200 bg-gray-50',
    )}>
      <p className="text-4xl mb-3 text-gray-300">+</p>
      <p className="text-sm text-gray-400 font-medium">왼쪽에서 컴포넌트를</p>
      <p className="text-sm text-gray-400">드래그해서 추가하세요</p>
    </div>
  );
}

// -----------------------------------------------
// 캔버스 드롭 영역 (useDroppable 직접 사용)
// -----------------------------------------------
import { useDroppable } from '@dnd-kit/core';

function CanvasDropArea({ children, isEmpty }: { children: React.ReactNode; isEmpty: boolean }) {
  const { setNodeRef, isOver } = useDroppable({ id: 'canvas-drop' });

  return (
    <div ref={setNodeRef} className="flex-1 overflow-y-auto px-6 py-4">
      {isEmpty ? (
        <div className="h-full min-h-60">
          <EmptyCanvas isOver={isOver} />
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {children}
          {/* 하단 드롭 힌트 */}
          <div className={cn(
            'h-12 rounded-lg border-2 border-dashed flex items-center justify-center text-xs text-gray-400 transition-colors',
            isOver ? 'border-blue-400 bg-blue-50 text-blue-500' : 'border-gray-200',
          )}>
            여기로 드롭
          </div>
        </div>
      )}
    </div>
  );
}

// -----------------------------------------------
// 메인 캔버스 (DndContext는 App.tsx에서 감쌈)
// -----------------------------------------------
export function Canvas({ activeId }: { activeId: string | null }) {
  const { blocks } = useBuilderStore();

  const activeBlock = blocks.find((b) => b.id === activeId);
  const activePaletteType = activeId?.startsWith('palette-')
    ? (activeId.replace('palette-', '') as ComponentType)
    : null;

  return (
    <>
      <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
        <CanvasDropArea isEmpty={blocks.length === 0}>
          {blocks.map((block) => (
            <SortableBlock key={block.id} block={block} />
          ))}
        </CanvasDropArea>
      </SortableContext>

      {/* 드래그 중 유령 */}
      <DragOverlay>
        {activeBlock && (
          <div className="bg-white border-2 border-blue-400 rounded-lg shadow-lg px-3 py-2 opacity-90">
            <BlockPreview block={activeBlock} />
          </div>
        )}
        {activePaletteType && (
          <div className="bg-blue-50 border-2 border-blue-400 rounded-lg shadow-lg px-3 py-2 text-sm text-blue-700 font-medium">
            {COMPONENT_META[activePaletteType].icon} {COMPONENT_META[activePaletteType].label}
          </div>
        )}
      </DragOverlay>
    </>
  );
}
