import { useState } from 'react';
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { ComponentPanel } from './components/builder/ComponentPanel';
import { Canvas } from './components/builder/Canvas';
import { PropsPanel } from './components/builder/PropsPanel';
import { JsonPanel } from './components/builder/JsonPanel';
import { PdfActions, PdfPreviewModal } from './components/builder/PdfRenderer';
import { useBuilderStore, type ComponentType } from './store/builder';

type BottomTab = 'json' | 'blocks';

function App() {
  const [bottomTab, setBottomTab] = useState<BottomTab>('json');
  const [activeId, setActiveId] = useState<string | null>(null);
  const blocks = useBuilderStore((s) => s.blocks);
  const { addBlock, moveBlock } = useBuilderStore();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const handleDragStart = (e: DragStartEvent) => {
    setActiveId(String(e.active.id));
  };

  const handleDragEnd = (e: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = e;
    if (!over) return;

    const isFromPalette = active.data.current?.fromPalette === true;

    if (isFromPalette) {
      const type = active.data.current?.type as ComponentType;
      const overId = over.id === 'canvas-drop' ? null : String(over.id);
      addBlock(type, overId);
    } else {
      if (active.id !== over.id) {
        moveBlock(String(active.id), String(over.id));
      }
    }
  };

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="h-screen flex flex-col bg-gray-100 overflow-hidden">
        {/* 상단 헤더 */}
        <header className="h-12 bg-white border-b border-gray-200 flex items-center justify-between px-4 shrink-0 z-10">
          <div className="flex items-center gap-3">
            <span className="font-bold text-gray-900 text-sm tracking-tight">NoCode PDF Builder</span>
            <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded font-mono">
              powered by pdfx
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-gray-400">
              {blocks.length}개 블록
            </span>
            <PdfActions />
          </div>
        </header>

        {/* 메인 영역: 좌측 패널 + 중앙 캔버스 + 우측 패널 */}
        <div className="flex flex-1 min-h-0">
          {/* 좌측: 컴포넌트 팔레트 */}
          <ComponentPanel />

          {/* 중앙: 캔버스 + 하단 JSON 패널 */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* 캔버스 영역 */}
            <div className="flex-1 min-h-0 bg-gray-100">
              <Canvas activeId={activeId} />
            </div>

            {/* 하단 JSON / 블록 목록 탭 */}
            <div className="h-56 shrink-0 bg-white border-t border-gray-200 flex flex-col">
              {/* 탭 헤더 */}
              <div className="flex border-b border-gray-200 shrink-0">
                {(['json', 'blocks'] as BottomTab[]).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setBottomTab(tab)}
                    className={[
                      'px-4 py-2 text-xs font-medium border-b-2 transition-colors',
                      bottomTab === tab
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700',
                    ].join(' ')}
                  >
                    {tab === 'json' ? 'JSON 데이터' : `블록 목록 (${blocks.length})`}
                  </button>
                ))}
              </div>

              {/* 탭 콘텐츠 */}
              <div className="flex-1 overflow-hidden">
                {bottomTab === 'json' ? (
                  <JsonPanel />
                ) : (
                  <BlockList />
                )}
              </div>
            </div>
          </div>

          {/* 우측: 속성 패널 */}
          <PropsPanel />
        </div>

        {/* PDF 프리뷰 모달 */}
        <PdfPreviewModal />
      </div>
    </DndContext>
  );
}

// -----------------------------------------------
// 블록 목록 (하단 탭)
// -----------------------------------------------
function BlockList() {
  const { blocks, selectedId, selectBlock, removeBlock } = useBuilderStore();

  if (blocks.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-sm text-gray-400">
        아직 블록이 없어요. 왼쪽 패널에서 드래그해 추가하세요.
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto">
      {blocks.map((block, i) => (
        <div key={block.id} className={['border-b border-gray-100', selectedId === block.id ? 'bg-blue-50' : ''].join(' ')}>
          <button
            type="button"
            onClick={() => selectBlock(block.id)}
            className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-gray-50 transition-colors w-full text-left"
          >
            <span className="text-gray-400 text-xs w-5 text-right shrink-0">{i + 1}</span>
            <span className="text-gray-600 font-mono text-xs bg-gray-100 px-1.5 py-0.5 rounded">{block.type}</span>
            <span className="text-gray-500 text-xs truncate flex-1 font-mono">{block.id}</span>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); removeBlock(block.id); }}
              className="text-gray-300 hover:text-red-500 transition-colors shrink-0 text-xs"
            >
              ✕
            </button>
          </button>
        </div>
      ))}
    </div>
  );
}

export default App;
