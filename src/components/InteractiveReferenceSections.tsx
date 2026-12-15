import { useMemo, useState } from 'react';
import { ChevronDown, Search, ArrowRight } from 'lucide-react';
import guideData from '../data/guideContent.json';
import { PartnerMarks } from './PartnerMarks';

interface FaqItem {
  question: string;
  answerHtml: string;
}

interface GlossaryItem {
  term: string;
  definition: string;
}

interface ReferenceItem {
  id: number;
  html: string;
  ltr: boolean;
}

export function InteractiveFaq({ onCiteClick }: { onCiteClick: (refNum: number) => void }) {
  const faqs = guideData.faqs as FaqItem[];
  const [openIndices, setOpenIndices] = useState<number[]>([0]);

  const toggle = (idx: number) => {
    setOpenIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx],
    );
  };

  const allOpen = openIndices.length === faqs.length;

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = (e.target as HTMLElement).closest('a.cite-link') as HTMLAnchorElement | null;
    if (target) {
      e.preventDefault();
      const refNum = Number(target.dataset.ref);
      if (!Number.isNaN(refNum)) onCiteClick(refNum);
    }
  };

  return (
    <div onClick={handleClick}>
      <div className="flex items-center justify-end mb-4 no-print">
        <button
          type="button"
          onClick={() => setOpenIndices(allOpen ? [] : faqs.map((_, i) => i))}
          className="text-xs font-semibold text-[var(--accent-emerald)] hover:underline cursor-pointer"
        >
          {allOpen ? 'طي جميع الإجابات' : 'فتح جميع الإجابات'}
        </button>
      </div>

      <div className="divide-y divide-[var(--border-hairline)] border border-[var(--border-hairline)] rounded-xl overflow-hidden bg-[var(--surface-card)]">
        {faqs.map((item, idx) => {
          const isOpen = openIndices.includes(idx);
          return (
            <div key={idx} className="avoid-break">
              <button
                type="button"
                onClick={() => toggle(idx)}
                aria-expanded={isOpen}
                className="w-full px-5 py-4 text-right flex items-center justify-between gap-4 hover:bg-[var(--surface-subtle)] transition cursor-pointer"
              >
                <span className="font-bold text-base text-[var(--ink-primary)] leading-snug">
                  {item.question}
                </span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <div
                className={`px-5 pb-4 text-sm sm:text-base leading-relaxed text-[var(--ink-secondary)] ${
                  isOpen ? 'block' : 'hidden print:block'
                }`}
                dangerouslySetInnerHTML={{ __html: item.answerHtml }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function InteractiveGlossary() {
  const glossary = guideData.glossary as GlossaryItem[];
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return glossary;
    return glossary.filter(
      (item) =>
        item.term.toLowerCase().includes(q) || item.definition.toLowerCase().includes(q),
    );
  }, [glossary, query]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 no-print">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-[var(--ink-muted)] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="صفِّ مصطلحات المسرد..."
            className="w-full pr-9 pl-3 py-2 text-sm rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent-emerald)]"
          />
        </div>
        <span className="text-xs text-[var(--ink-muted)] tabular-nums">
          عرض {filtered.length} من أصل {glossary.length} مصطلحاً
        </span>
      </div>

      <div className="table-scroll">
        <table className="guide-table teal-theme">
          <thead>
            <tr>
              <th className="w-1/3">المصطلح</th>
              <th>التعريف</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length > 0 ? (
              filtered.map((item) => (
                <tr key={item.term}>
                  <td className="font-bold text-[var(--ink-primary)]">{item.term}</td>
                  <td>{item.definition}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={2} className="text-center py-6 text-[var(--ink-muted)]">
                  لا توجد مصطلحات مطابقة لعبارة «{query}».
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ReferencesList({
  highlightedRef,
  returnSectionId,
  onReturn,
}: {
  highlightedRef: number | null;
  returnSectionId: string | null;
  onReturn: () => void;
}) {
  const refs = guideData.references as ReferenceItem[];

  return (
    <div>
      {returnSectionId && (
        <div className="mb-4 no-print">
          <button
            type="button"
            onClick={onReturn}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-emerald)] hover:underline cursor-pointer"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            العودة إلى موضع القراءة
          </button>
        </div>
      )}

      <ol className="space-y-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
        {refs.map((ref) => {
          const isHighlighted = highlightedRef === ref.id;
          return (
            <li
              key={ref.id}
              id={`ref-${ref.id}`}
              dir={ref.ltr ? 'ltr' : 'rtl'}
              className={`p-3 rounded-lg border transition-colors text-right tabular-nums ${
                isHighlighted
                  ? 'ref-highlight border-[var(--gloss-line)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-card)]'
              }`}
            >
              <strong className="text-[var(--ink-primary)] font-bold mx-1">[{ref.id}]</strong>
              <span dangerouslySetInnerHTML={{ __html: ref.html }} />
            </li>
          );
        })}
      </ol>

      <div className="mt-10 pt-6 border-t border-[var(--border-hairline)] text-center avoid-break">
        <PartnerMarks compact />
        <p className="text-xs text-[var(--ink-muted)] mt-5 leading-relaxed">
          جميع الحقوق محفوظة © 2026 الاتحاد العام لنقابات عمال الأردن (GFJTU). بدعم من برنامج
          الشراكة العربية الدنماركية (DAPP — جاهزون للغد) والوكالة الدنماركية لتنمية النقابات
          العمالية (DTDA).
        </p>
      </div>
    </div>
  );
}
