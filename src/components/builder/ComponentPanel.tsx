import { useDraggable } from '@dnd-kit/core';
import { COMPONENT_META, type ComponentType } from '../../store/builder';

// 좌측 패널에서 드래그 가능한 컴포넌트 칩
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
        'flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200',
        'bg-white text-sm text-gray-700 cursor-grab select-none',
        'hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 transition-colors',
        isDragging ? 'opacity-40' : '',
      ].join(' ')}
    >
      <span className="w-5 text-center text-gray-400 font-mono text-xs">{meta.icon}</span>
      <span>{meta.label}</span>
    </div>
  );
}

// 그룹 순서
const GROUP_ORDER = ['텍스트', '레이아웃', '데이터', '요소', '페이지'];

export function ComponentPanel() {
  // 그룹별로 분류
  const groups = GROUP_ORDER.map((group) => ({
    group,
    types: (Object.entries(COMPONENT_META) as [ComponentType, typeof COMPONENT_META[ComponentType]][])
      .filter(([, meta]) => meta.group === group)
      .map(([type]) => type),
  }));

  return (
    <aside className="w-56 shrink-0 bg-gray-50 border-r border-gray-200 flex flex-col h-full overflow-y-auto">
      <div className="px-4 py-3 border-b border-gray-200">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">컴포넌트</p>
        <p className="text-xs text-gray-400 mt-0.5">드래그해서 캔버스에 추가</p>
      </div>

      <div className="flex flex-col gap-4 p-3">
        {groups.map(({ group, types }) => (
          <div key={group}>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2 px-1">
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
    </aside>
  );
}
