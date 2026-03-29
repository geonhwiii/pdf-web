import { useBuilderStore } from '../../store/builder';
import { Textarea } from '../ui/textarea';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { cn } from '@/lib/utils';

const EXAMPLE_JSON = JSON.stringify(
  {
    company: 'Acme Corp',
    invoice: {
      number: 'INV-2026-001',
      date: '2026-03-29',
      due: '2026-04-29',
    },
    client: {
      name: '김철수',
      email: 'kim@example.com',
    },
    items: [
      { name: '웹 개발', qty: '1', price: '₩4,800,000' },
      { name: 'UI 디자인', qty: '2', price: '₩1,200,000' },
    ],
    total: '₩7,200,000',
    status: 'PAID',
  },
  null,
  2
);

export function JsonPanel() {
  const { jsonInput, parsedJson, jsonError, setJsonInput } = useBuilderStore();

  return (
    <div className="flex flex-col h-full">
      {/* 헤더 */}
      <div className="px-4 py-2.5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <p className="text-xs font-semibold uppercase tracking-wider">API 응답 JSON</p>
          <span className="text-xs text-muted-foreground font-mono">{'{{json.path}}'}</span>
        </div>
        <div className="flex items-center gap-2">
          {parsedJson && (
            <Badge variant="outline" className="text-xs text-green-600 border-green-300 bg-green-50 dark:bg-green-950 dark:text-green-400">
              ✓ 파싱됨
            </Badge>
          )}
          {jsonError && (
            <Badge variant="destructive" className="text-xs">
              오류
            </Badge>
          )}
          <Button
            variant="ghost"
            size="sm"
            className="text-xs h-7 text-muted-foreground"
            onClick={() => setJsonInput(EXAMPLE_JSON)}
          >
            예시 불러오기
          </Button>
        </div>
      </div>
      <Separator />

      {/* 텍스트에어리어 */}
      <div className="flex-1 flex flex-col p-3 gap-2 min-h-0">
        <Textarea
          value={jsonInput}
          onChange={(e) => setJsonInput(e.target.value)}
          placeholder={`여기에 API 응답 JSON을 붙여넣으세요\n\n예시:\n${EXAMPLE_JSON}`}
          className={cn(
            'flex-1 min-h-0 text-xs font-mono resize-none',
            jsonError && 'border-destructive focus-visible:ring-destructive',
          )}
          spellCheck={false}
        />
        {jsonError && (
          <p className="text-xs text-destructive">{jsonError}</p>
        )}
      </div>

      {/* 파싱된 키 목록 */}
      {parsedJson && (
        <>
          <Separator />
          <div className="px-4 py-3 shrink-0">
            <p className="text-xs font-medium text-muted-foreground mb-2">사용 가능한 필드</p>
            <div className="flex flex-wrap gap-1 max-h-16 overflow-y-auto">
              <JsonKeyList obj={parsedJson} prefix="" />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function JsonKeyList({ obj, prefix }: { obj: Record<string, unknown>; prefix: string }) {
  const keys: string[] = [];

  function collect(o: unknown, p: string) {
    if (typeof o === 'object' && o !== null && !Array.isArray(o)) {
      for (const [k, v] of Object.entries(o as Record<string, unknown>)) {
        const path = p ? `${p}.${k}` : k;
        if (typeof v !== 'object' || v === null) {
          keys.push(path);
        } else {
          collect(v, path);
        }
      }
    }
  }
  collect(obj, prefix);

  return (
    <>
      {keys.map((k) => (
        <span
          key={k}
          className="text-xs px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-100 font-mono dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800"
          title={`{{${k}}}`}
        >
          {k}
        </span>
      ))}
    </>
  );
}
