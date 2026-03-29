import {
  Document,
  Font,
  Page,
  PDFDownloadLink,
  PDFViewer,
} from '@react-pdf/renderer';
import { Button } from '@/components/ui/button';

// 한글 폰트 등록 (Pretendard)
Font.register({
  family: 'Pretendard',
  fonts: [
    { src: '/fonts/Pretendard-Regular.otf', fontWeight: 400 },
    { src: '/fonts/Pretendard-Bold.otf', fontWeight: 700 },
  ],
});
import { PdfxThemeProvider } from '../../lib/pdfx-theme-context';
import {
  useBuilderStore,
  resolveTemplate,
  type CanvasBlock,
  type BlockProps,
} from '../../store/builder';

// pdfx 컴포넌트들 (실제 export 이름 사용)
import { Heading } from '../pdfx/heading/pdfx-heading';
import { Text } from '../pdfx/text/pdfx-text';
import { Link } from '../pdfx/link/pdfx-link';
import { Divider } from '../pdfx/divider/pdfx-divider';
import { Badge } from '../pdfx/badge/pdfx-badge';
import { PdfAlert } from '../pdfx/alert/pdfx-alert';
import { PdfList } from '../pdfx/list/pdfx-list';
import { KeyValue } from '../pdfx/key-value/pdfx-key-value';
import { PageHeader } from '../pdfx/page-header/pdfx-page-header';
import { PageFooter } from '../pdfx/page-footer/pdfx-page-footer';
import { PageBreak } from '../pdfx/page-break/pdfx-page-break';
import { PdfPageNumber } from '../pdfx/page-number/pdfx-page-number';
import { PdfWatermark } from '../pdfx/watermark/pdfx-watermark';
import { PdfImage } from '../pdfx/pdf-image/pdfx-pdf-image';
import { PdfQRCode } from '../pdfx/qrcode/pdfx-qrcode';
import { PdfSignatureBlock } from '../pdfx/signature/pdfx-signature';
import { DataTable } from '../pdfx/data-table/pdfx-data-table';
import { PdfGraph } from '../pdfx/graph/pdfx-graph';
import { Section } from '../pdfx/section/pdfx-section';
import { PdfCard } from '../pdfx/card/pdfx-card';
import { Stack } from '../pdfx/stack/pdfx-stack';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
} from '../pdfx/table/pdfx-table';

// -----------------------------------------------
// 문자열 템플릿 치환 헬퍼
// -----------------------------------------------
function resolve(val: unknown, json: Record<string, unknown> | null): string {
  if (typeof val === 'string') return resolveTemplate(val, json);
  return String(val ?? '');
}

// -----------------------------------------------
// 블록 → pdfx 컴포넌트 매핑
// -----------------------------------------------
function renderBlock(block: CanvasBlock, json: Record<string, unknown> | null) {
  const p = block.props as BlockProps;

  switch (block.type) {
    case 'heading':
      return (
        <Heading
          key={block.id}
          level={(Number(p.level) || 1) as 1 | 2 | 3 | 4 | 5 | 6}
          align={p.align as 'left' | 'center' | 'right' | undefined}
          weight={p.weight as 'normal' | 'bold' | undefined}
        >
          {resolve(p.children, json)}
        </Heading>
      );

    case 'text':
      return (
        <Text
          key={block.id}
          variant={
            p.size === 'xs'
              ? 'xs'
              : p.size === 'sm'
                ? 'sm'
                : p.size === 'lg'
                  ? 'lg'
                  : p.size === 'xl'
                    ? 'xl'
                    : 'base'
          }
          weight={
            p.weight as 'normal' | 'medium' | 'semibold' | 'bold' | undefined
          }
          align={p.align as 'left' | 'center' | 'right' | 'justify' | undefined}
          italic={Boolean(p.italic)}
        >
          {resolve(p.children, json)}
        </Text>
      );

    case 'link':
      return (
        <Link key={block.id} href={resolve(p.href, json)}>
          {resolve(p.children, json)}
        </Link>
      );

    case 'divider':
      return (
        <Divider
          key={block.id}
          thickness={
            p.thickness === 2 || p.thickness === '2'
              ? 'medium'
              : p.thickness === 3 || p.thickness === '3'
                ? 'thick'
                : 'thin'
          }
          spacing={p.spacing as 'none' | 'sm' | 'md' | 'lg' | undefined}
          variant={p.style as 'solid' | 'dashed' | 'dotted' | undefined}
        />
      );

    case 'badge':
      return (
        <Badge
          key={block.id}
          label={resolve(p.label, json)}
          variant={
            p.variant as
              | 'default'
              | 'success'
              | 'warning'
              | 'destructive'
              | 'info'
              | 'outline'
              | undefined
          }
          size={p.size as 'sm' | 'md' | 'lg' | undefined}
        />
      );

    case 'alert':
      return (
        <PdfAlert
          key={block.id}
          variant={
            p.variant as 'info' | 'success' | 'warning' | 'error' | undefined
          }
          title={p.title ? resolve(p.title, json) : undefined}
        >
          {resolve(p.children, json)}
        </PdfAlert>
      );

    case 'list': {
      const rawItems = (p.items as string[]) ?? [];
      const items = rawItems.map((item) => ({ text: resolve(item, json) }));
      return (
        <PdfList
          key={block.id}
          items={items}
          variant={Boolean(p.ordered) ? 'numbered' : 'bullet'}
          gap={p.spacing as 'xs' | 'sm' | 'md' | undefined}
        />
      );
    }

    case 'key-value': {
      type KVItem = { label: string; value: string };
      const rawItems = (p.items as KVItem[]) ?? [];
      const items = rawItems.map((item) => ({
        key: resolve(item.label, json),
        value: resolve(item.value, json),
      }));
      return <KeyValue key={block.id} items={items} />;
    }

    case 'page-header':
      return (
        <PageHeader
          key={block.id}
          title={resolve(p.title, json)}
          subtitle={p.subtitle ? resolve(p.subtitle, json) : undefined}
        />
      );

    case 'page-footer':
      return (
        <PageFooter
          key={block.id}
          leftText={p.left ? resolve(p.left, json) : undefined}
          centerText={p.center ? resolve(p.center, json) : undefined}
          rightText={p.right ? resolve(p.right, json) : undefined}
        />
      );

    case 'page-break':
      return <PageBreak key={block.id} />;

    case 'page-number':
      return (
        <PdfPageNumber
          key={block.id}
          align={p.align as 'left' | 'center' | 'right' | undefined}
          size={p.size as 'xs' | 'sm' | 'md' | undefined}
        />
      );

    case 'watermark':
      return (
        <PdfWatermark
          key={block.id}
          text={resolve(p.text, json)}
          opacity={p.opacity !== undefined ? Number(p.opacity) : undefined}
          angle={p.angle !== undefined ? Number(p.angle) : undefined}
          fontSize={p.fontSize !== undefined ? Number(p.fontSize) : undefined}
          color={p.color ? String(p.color) : undefined}
        />
      );

    case 'pdf-image':
      return (
        <PdfImage
          key={block.id}
          src={resolve(p.src, json)}
          width={p.width ? Number(p.width) : undefined}
          height={p.height ? Number(p.height) : undefined}
          fit={p.objectFit as 'cover' | 'contain' | 'fill' | 'none' | undefined}
          borderRadius={p.borderRadius ? Number(p.borderRadius) : undefined}
        />
      );

    case 'qrcode':
      return (
        <PdfQRCode
          key={block.id}
          value={resolve(p.value, json)}
          size={p.size ? Number(p.size) : undefined}
          errorLevel={
            p.errorCorrectionLevel as 'L' | 'M' | 'Q' | 'H' | undefined
          }
        />
      );

    case 'signature':
      return (
        <PdfSignatureBlock
          key={block.id}
          name={p.name ? resolve(p.name, json) : undefined}
          title={p.title ? resolve(p.title, json) : undefined}
          date={p.date ? resolve(p.date, json) : undefined}
        />
      );

    case 'data-table': {
      type DTColumn = {
        key: string;
        header: string;
        width?: number;
        align?: string;
      };
      type DTRow = Record<string, string>;
      const columns = ((p.columns as DTColumn[]) ?? []).map((col) => ({
        key: col.key,
        header: col.header,
        width: col.width,
        align: col.align as 'left' | 'center' | 'right' | undefined,
      }));
      const data = ((p.data as DTRow[]) ?? []).map((row) => {
        const resolved: Record<string, string> = {};
        for (const [k, v] of Object.entries(row)) {
          resolved[k] = resolve(v, json);
        }
        return resolved;
      });
      return (
        <DataTable
          key={block.id}
          columns={columns}
          data={data}
          stripe={Boolean(p.striped)}
          variant={p.bordered ? 'bordered' : p.compact ? 'grid' : 'line'}
          size={p.compact ? 'compact' : 'default'}
        />
      );
    }

    case 'table': {
      const headers = (p.headers as string[]) ?? [];
      const rows = (p.rows as string[][]) ?? [];
      return (
        <Table
          key={block.id}
          variant={p.striped ? 'striped' : p.bordered ? 'bordered' : 'line'}
        >
          <TableHeader>
            <TableRow header>
              {headers.map((h) => (
                <TableCell key={h} header>
                  {h}
                </TableCell>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.join('|')}>
                {row.map((cell) => (
                  <TableCell key={cell}>{resolve(cell, json)}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      );
    }

    case 'graph': {
      type GraphPoint = { label: string; value: number };
      const data = (p.data as GraphPoint[]) ?? [];
      return (
        <PdfGraph
          key={block.id}
          variant={
            p.type as
              | 'bar'
              | 'line'
              | 'pie'
              | 'donut'
              | 'area'
              | 'horizontal-bar'
              | undefined
          }
          data={data}
          width={p.width ? Number(p.width) : 400}
          height={p.height ? Number(p.height) : 200}
          title={p.title ? String(p.title) : undefined}
          showValues={Boolean(p.showValues)}
        />
      );
    }

    case 'section':
      return (
        <Section
          key={block.id}
          padding={p.padding ? 'md' : 'none'}
          border={Boolean(p.bordered)}
        >
          {p.children ? (
            <Text>{resolve(p.children as string, json)}</Text>
          ) : null}
        </Section>
      );

    case 'card':
      return (
        <PdfCard
          key={block.id}
          padding={
            p.padding === 'sm' || p.padding === 'lg'
              ? (p.padding as 'sm' | 'lg')
              : 'md'
          }
          variant={p.bordered ? 'bordered' : 'default'}
          title={p.title ? resolve(p.title as string, json) : undefined}
        >
          {p.children ? (
            <Text>{resolve(p.children as string, json)}</Text>
          ) : null}
        </PdfCard>
      );

    case 'stack':
      return (
        <Stack
          key={block.id}
          direction={p.direction === 'row' ? 'horizontal' : 'vertical'}
          gap={p.gap !== undefined ? 'md' : 'none'}
        >
          {null}
        </Stack>
      );

    default:
      return null;
  }
}

// -----------------------------------------------
// PDF Document 컴포넌트
// -----------------------------------------------
function PdfDocument({
  blocks,
  json,
}: {
  blocks: CanvasBlock[];
  json: Record<string, unknown> | null;
}) {
  return (
    <PdfxThemeProvider>
      <Document>
        <Page
          size="A4"
          style={{
            paddingTop: 48,
            paddingBottom: 48,
            paddingLeft: 48,
            paddingRight: 48,
            fontFamily: 'Pretendard',
          }}
        >
          {blocks.map((block) => renderBlock(block, json))}
        </Page>
      </Document>
    </PdfxThemeProvider>
  );
}

// -----------------------------------------------
// PDF 프리뷰 모달
// -----------------------------------------------
export function PdfPreviewModal() {
  const { blocks, parsedJson, previewOpen, setPreviewOpen } = useBuilderStore();

  if (!previewOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-gray-900/80 backdrop-blur-sm">
      {/* 상단 바 */}
      <div className="flex items-center justify-between px-6 py-3 bg-gray-900 border-b border-gray-700">
        <p className="text-white font-semibold text-sm">PDF 프리뷰</p>
        <div className="flex items-center gap-3">
          <PDFDownloadLink
            document={<PdfDocument blocks={blocks} json={parsedJson} />}
            fileName="document.pdf"
          >
            {({ loading }) => (
              <Button size="sm" disabled={loading}>
                {loading ? '생성 중...' : 'PDF 다운로드'}
              </Button>
            )}
          </PDFDownloadLink>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setPreviewOpen(false)}
            className="text-gray-400 hover:text-white hover:bg-gray-700"
          >
            ✕
          </Button>
        </div>
      </div>

      {/* 프리뷰 */}
      <div className="flex-1 overflow-hidden">
        {blocks.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-400">
            캔버스에 블록을 추가해주세요
          </div>
        ) : (
          <PDFViewer width="100%" height="100%" showToolbar={false}>
            <PdfDocument blocks={blocks} json={parsedJson} />
          </PDFViewer>
        )}
      </div>
    </div>
  );
}

// -----------------------------------------------
// 상단 바 PDF 버튼들
// -----------------------------------------------
export function PdfActions() {
  const { blocks, parsedJson, setPreviewOpen } = useBuilderStore();
  const isEmpty = blocks.length === 0;

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        disabled={isEmpty}
        onClick={() => setPreviewOpen(true)}
      >
        프리뷰
      </Button>
      <PDFDownloadLink
        document={<PdfDocument blocks={blocks} json={parsedJson} />}
        fileName="document.pdf"
      >
        {({ loading }) => (
          <Button size="sm" disabled={isEmpty || loading}>
            {loading ? '생성 중...' : 'PDF 저장'}
          </Button>
        )}
      </PDFDownloadLink>
    </div>
  );
}
