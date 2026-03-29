import { useDraggable } from '@dnd-kit/core';
import { COMPONENT_META, type ComponentType } from '../../store/builder';
import { Separator } from '../ui/separator';
import { ScrollArea } from '../ui/scroll-area';

function DraggableChip({ type }: { type: ComponentType }) {
  const meta = COMPONENT_META[type];
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette-${type}`,
    data: { fromPalette: true, type },
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={[
        'flex items-center gap-2 px-3 py-2 rounded-md border bg-background',
        'text-sm text-foreground cursor-grab select-none transition-colors',
        'hover:border-primary/50 hover:bg-accent hover:text-accent-foreground',
        isDragging ? 'opacity-40' : '',
      ].join(' ')}
    >
      <span className="w-4 text-center text-muted-foreground font-mono text-xs shrink-0">{meta.icon}</span>
      <span className="text-xs">{meta.label}</span>
    </div>
  );
}

const GROUP_ORDER = ['텍스트', '레이아웃', '데이터', '요소', '페이지'];

export function ComponentPanel() {
  const groups = GROUP_ORDER.map((group) => ({
    group,
    types: (Object.entries(COMPONENT_META) as [ComponentType, typeof COMPONENT_META[ComponentType]][])
      .filter(([, meta]) => meta.group === group)
      .map(([type]) => type),
  }));

  return (
    <aside className="w-52 shrink-0 bg-background border-r flex flex-col h-full">
      <div className="px-4 py-3 shrink-0">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">컴포넌트</p>
        <p className="text-xs text-muted-foreground/60 mt-0.5">드래그해서 캔버스에 추가</p>
      </div>
      <Separator />
      <ScrollArea className="flex-1">
        <div className="flex flex-col gap-4 p-3">
          {groups.map(({ group, types }) => (
            <div key={group}>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 px-1">
                {group}
              </p>
              <div className="flex flex-col gap-1">
                {types.map((type) => (
                  <DraggableChip key={type} type={type} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </aside>
  );
}
