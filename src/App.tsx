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
import { Button } from './components/ui/button';
import { Separator } from './components/ui/separator';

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
      <div className="h-screen flex flex-col bg-background overflow-hidden">
        {/* 상단 헤더 */}
        <header className="h-12 bg-background border-b flex items-center justify-between px-4 shrink-0 z-10">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-sm tracking-tight">NoCode PDF Builder</span>
            <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded font-mono">
              powered by pdfx
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground">
              {blocks.length}개 블록
            </span>
            <Separator orientation="vertical" className="h-4" />
            <PdfActions />
          </div>
        </header>

        {/* 메인 영역 */}
        <div className="flex flex-1 min-h-0">
          <ComponentPanel />

          <div className="flex-1 flex flex-col min-w-0">
            {/* 캔버스 */}
            <div className="flex-1 min-h-0 bg-muted/40">
              <Canvas activeId={activeId} />
            </div>

            {/* 하단 탭 */}
            <div className="h-56 shrink-0 bg-background border-t flex flex-col">
              <div className="flex border-b shrink-0">
                {(['json', 'blocks'] as BottomTab[]).map((tab) => (
                  <Button
                    key={tab}
                    variant="ghost"
                    size="sm"
                    onClick={() => setBottomTab(tab)}
                    className={[
                      'rounded-none border-b-2 h-9 px-4 text-xs font-medium',
                      bottomTab === tab
                        ? 'border-primary text-primary'
                        : 'border-transparent text-muted-foreground',
                    ].join(' ')}
                  >
                    {tab === 'json' ? 'JSON 데이터' : `블록 목록 (${blocks.length})`}
                  </Button>
                ))}
              </div>
              <div className="flex-1 overflow-hidden">
                {bottomTab === 'json' ? <JsonPanel /> : <BlockList />}
              </div>
            </div>
          </div>

          <PropsPanel />
        </div>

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
      <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
        아직 블록이 없어요. 왼쪽 패널에서 드래그해 추가하세요.
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto">
      {blocks.map((block, i) => (
        <div
          key={block.id}
          className={['border-b', selectedId === block.id ? 'bg-accent' : ''].join(' ')}
        >
          <button
            type="button"
            onClick={() => selectBlock(block.id)}
            className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-accent/50 transition-colors w-full text-left"
          >
            <span className="text-muted-foreground text-xs w-5 text-right shrink-0">{i + 1}</span>
            <span className="text-foreground font-mono text-xs bg-muted px-1.5 py-0.5 rounded">{block.type}</span>
            <span className="text-muted-foreground text-xs truncate flex-1 font-mono">{block.id}</span>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); removeBlock(block.id); }}
              className="text-muted-foreground/50 hover:text-destructive transition-colors shrink-0 text-xs"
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
