import { useEffect, useMemo, useRef } from 'react';
import guideData from '../data/guideContent.json';
import {
  FiveRolesDiagram,
  PollutionTypesDiagram,
  SixSectorsDiagram,
} from './EditorialDiagrams';

interface GlossaryEntry {
  term: string;
  def: string;
}

const buildGlossaryTerms = (): GlossaryEntry[] => {
  const items: GlossaryEntry[] = [];
  for (const row of guideData.glossary) {
    const raw = row.term.trim();
    const cleaned = raw.replace(/\s*\([^)]*\)\s*/g, '').trim();
    if (cleaned.length >= 3) items.push({ term: cleaned, def: row.definition });
    if (raw !== cleaned && raw.length >= 3) items.push({ term: raw, def: row.definition });
  }
  return items.sort((a, b) => b.term.length - a.term.length);
};

const GLOSSARY_TERMS = buildGlossaryTerms();

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function annotateGlossary(htmlChunk: string, enabled: boolean): string {
  if (!enabled || !GLOSSARY_TERMS.length) return htmlChunk;
  const regex = new RegExp(`(${GLOSSARY_TERMS.map((g) => escapeRegExp(g.term)).join('|')})`, 'g');
  const defMap = new Map(GLOSSARY_TERMS.map((g) => [g.term, g.def]));

  // Split around HTML tags, SVG blocks, and anchor/heading tags so we only annotate prose text nodes
  const tokens = htmlChunk.split(/(<svg[\s\S]*?<\/svg>|<h[1-6][\s\S]*?<\/h[1-6]>|<th[\s\S]*?<\/th>|<a[\s\S]*?<\/a>|<[^>]+>)/g);

  return tokens
    .map((tok) => {
      if (!tok || tok.startsWith('<')) return tok;
      if (!regex.test(tok)) return tok;
      regex.lastIndex = 0;
      return tok.replace(regex, (match) => {
        const def = defMap.get(match) || '';
        const safeDef = def.replace(/"/g, '&quot;');
        const safeTerm = match.replace(/"/g, '&quot;');
        return `<span class="glossary-term" tabindex="0" data-term="${safeTerm}" data-def="${safeDef}">${match}</span>`;
      });
    })
    .join('');
}

interface RichSectionBodyProps {
  sectionId: string;
  html: string;
  annotateTerms?: boolean;
  onCiteClick: (refNum: number) => void;
  onGlossaryShow: (term: string, def: string, rect: DOMRect) => void;
  onGlossaryHide: () => void;
}

export function RichSectionBody({
  sectionId,
  html,
  annotateTerms = false,
  onCiteClick,
  onGlossaryShow,
  onGlossaryHide,
}: RichSectionBodyProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const parts = useMemo(() => {
    const markerRegex = /<div data-diagram="(pollution-types|six-sectors|five-roles)"><\/div>/g;
    const chunks: Array<{ type: 'html'; content: string } | { type: 'diagram'; name: string }> = [];
    let lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = markerRegex.exec(html)) !== null) {
      if (m.index > lastIndex) {
        chunks.push({
          type: 'html',
          content: annotateGlossary(html.slice(lastIndex, m.index), annotateTerms),
        });
      }
      chunks.push({ type: 'diagram', name: m[1] });
      lastIndex = markerRegex.lastIndex;
    }
    if (lastIndex < html.length) {
      chunks.push({
        type: 'html',
        content: annotateGlossary(html.slice(lastIndex), annotateTerms),
      });
    }
    return chunks;
  }, [html, annotateTerms]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleOver = (e: Event) => {
      const target = (e.target as HTMLElement).closest('.glossary-term') as HTMLElement | null;
      if (target && target.dataset.term && target.dataset.def) {
        onGlossaryShow(target.dataset.term, target.dataset.def, target.getBoundingClientRect());
      }
    };
    const handleOut = (e: Event) => {
      const target = (e.target as HTMLElement).closest('.glossary-term');
      if (target) onGlossaryHide();
    };
    const handleClick = (e: MouseEvent) => {
      const cite = (e.target as HTMLElement).closest('a.cite-link') as HTMLAnchorElement | null;
      if (cite) {
        e.preventDefault();
        const refNum = Number(cite.dataset.ref);
        if (!Number.isNaN(refNum)) onCiteClick(refNum);
        return;
      }
      const term = (e.target as HTMLElement).closest('.glossary-term') as HTMLElement | null;
      if (term && term.dataset.term && term.dataset.def) {
        onGlossaryShow(term.dataset.term, term.dataset.def, term.getBoundingClientRect());
      }
    };

    el.addEventListener('mouseover', handleOver);
    el.addEventListener('mouseout', handleOut);
    el.addEventListener('focusin', handleOver);
    el.addEventListener('focusout', handleOut);
    el.addEventListener('click', handleClick);

    return () => {
      el.removeEventListener('mouseover', handleOver);
      el.removeEventListener('mouseout', handleOut);
      el.removeEventListener('focusin', handleOver);
      el.removeEventListener('focusout', handleOut);
      el.removeEventListener('click', handleClick);
    };
  }, [onCiteClick, onGlossaryHide, onGlossaryShow]);

  return (
    <div ref={containerRef} data-section-body={sectionId} className="guide-prose">
      {parts.map((part, idx) => {
        if (part.type === 'diagram') {
          if (part.name === 'pollution-types') return <PollutionTypesDiagram key={idx} />;
          if (part.name === 'six-sectors') return <SixSectorsDiagram key={idx} />;
          if (part.name === 'five-roles') return <FiveRolesDiagram key={idx} />;
          return null;
        }
        return <div key={idx} dangerouslySetInnerHTML={{ __html: part.content }} />;
      })}
    </div>
  );
}
