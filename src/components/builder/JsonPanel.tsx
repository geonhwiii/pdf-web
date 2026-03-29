import { useBuilderStore } from '../../store/builder';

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
      <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">API 응답 JSON</p>
          <p className="text-xs text-gray-400 mt-0.5">{'{{json.path}}'} 형식으로 필드 매핑</p>
        </div>
        {parsedJson && (
          <span className="text-xs text-green-600 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full font-medium">
            ✓ 파싱됨
          </span>
        )}
        {jsonError && (
          <span className="text-xs text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full font-medium">
            오류
          </span>
        )}
      </div>

      {/* 텍스트에어리어 */}
      <div className="flex-1 flex flex-col p-3 gap-2 min-h-0">
        <textarea
          value={jsonInput}
          onChange={(e) => setJsonInput(e.target.value)}
          placeholder={`여기에 API 응답 JSON을 붙여넣으세요\n\n예시:\n${EXAMPLE_JSON}`}
          className={[
            'flex-1 w-full px-3 py-2 text-xs font-mono rounded border resize-none',
            'focus:outline-none focus:ring-1 bg-white',
            jsonError
              ? 'border-red-300 focus:ring-red-400 focus:border-red-400'
              : 'border-gray-200 focus:ring-blue-400 focus:border-blue-400',
          ].join(' ')}
          spellCheck={false}
        />
        {jsonError && (
          <p className="text-xs text-red-500">{jsonError}</p>
        )}
        <button
          type="button"
          onClick={() => setJsonInput(EXAMPLE_JSON)}
          className="text-xs text-gray-400 hover:text-gray-600 underline text-left"
        >
          예시 데이터 불러오기
        </button>
      </div>

      {/* 파싱된 키 목록 */}
      {parsedJson && (
        <div className="border-t border-gray-200 px-4 py-3">
          <p className="text-xs font-medium text-gray-400 mb-2">사용 가능한 필드</p>
          <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
            <JsonKeyList obj={parsedJson} prefix="" />
          </div>
        </div>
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
          className="text-xs px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-100 font-mono"
          title={`{{${k}}}`}
        >
          {k}
        </span>
      ))}
    </>
  );
}
