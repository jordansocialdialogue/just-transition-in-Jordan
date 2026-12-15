import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bookmark,
  BookOpen,
  Check,
  ExternalLink,
  FileDown,
  Link2,
  Maximize2,
  Menu,
  Minimize2,
  Moon,
  Printer,
  ScrollText,
  Search,
  Sun,
  X,
  ZoomIn,
} from 'lucide-react';
import guideData from './data/guideContent.json';
import {
  PUBLICATION_SECTIONS,
  TOTAL_READING_MINUTES,
  type FontMode,
  type SectionMeta,
  type ThemeMode,
} from './data/publicationMeta';
import { PartnerMarks } from './components/PartnerMarks';
import { RichSectionBody } from './components/RichSectionBody';
import { PracticalTools, type ToolsState } from './components/PracticalTools';
import {
  InteractiveFaq,
  InteractiveGlossary,
  ReferencesList,
} from './components/InteractiveReferenceSections';
import { exportGuideToWord } from './utils/exportWord';

interface BookmarkItem {
  id: string;
  title: string;
}

interface SearchHit {
  sectionId: string;
  sectionTitle: string;
  snippet: string;
}

interface TooltipState {
  term: string;
  def: string;
  x: number;
  y: number;
}

const STORAGE_KEYS = {
  theme: 'gfjt_theme_v2',
  font: 'gfjt_font_v2',
  fontSize: 'gfjt_font_size_v2',
  bookmarks: 'gfjt_ebook_bookmarks',
  notes: 'gfjt_ebook_notes',
  tools: 'gfjt_tools_state_v2',
  lastSection: 'gfjt_last_section_v2',
};

const ACCENT_CLASSES: Record<
  SectionMeta['accent'],
  { kicker: string; btn: string; plateBorder: string }
> = {
  forest: {
    kicker: 'text-[#14532d] dark:text-[#6ee7b7]',
    btn: 'bg-[#14532d] hover:bg-[#166534] text-white',
    plateBorder: 'border-[#c2decb] dark:border-[#274a3a]',
  },
  earth: {
    kicker: 'text-[#78350f] dark:text-[#fcd34d]',
    btn: 'bg-[#78350f] hover:bg-[#92400e] text-white',
    plateBorder: 'border-[#e6cfb3] dark:border-[#4f3e24]',
  },
  emerald: {
    kicker: 'text-[#065f46] dark:text-[#6ee7b7]',
    btn: 'bg-[#065f46] hover:bg-[#047857] text-white',
    plateBorder: 'border-[#c2decb] dark:border-[#274a3a]',
  },
  lapis: {
    kicker: 'text-[#1e3a8a] dark:text-[#93c5fd]',
    btn: 'bg-[#1e3a8a] hover:bg-[#1d4ed8] text-white',
    plateBorder: 'border-[#c6d7f0] dark:border-[#2b3f63]',
  },
  teal: {
    kicker: 'text-[#115e59] dark:text-[#5eead4]',
    btn: 'bg-[#115e59] hover:bg-[#0f766e] text-white',
    plateBorder: 'border-[#b7ded9] dark:border-[#284b4b]',
  },
  amber: {
    kicker: 'text-[#92400e] dark:text-[#fcd34d]',
    btn: 'bg-[#92400e] hover:bg-[#b45309] text-white',
    plateBorder: 'border-[#e8d5a8] dark:border-[#4f3e24]',
  },
};

function stripHtml(html: string): string {
  return html
    .replace(/<svg[\s\S]*?<\/svg>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    return saved === 'dark' || saved === 'sepia' || saved === 'light' ? saved : 'light';
  });
  const [fontMode, setFontMode] = useState<FontMode>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.font);
    return saved === 'font-tajawal' || saved === 'font-amiri' || saved === 'font-cairo'
      ? saved
      : 'font-cairo';
  });
  const [fontScale, setFontScale] = useState<number>(() => {
    const saved = Number(localStorage.getItem(STORAGE_KEYS.fontSize));
    return saved >= 14 && saved <= 22 ? saved : 16;
  });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'toc' | 'bookmarks' | 'notes'>('toc');
  const [activeSectionId, setActiveSectionId] = useState('sec-cover');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);

  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.bookmarks) || '[]');
    } catch {
      return [];
    }
  });
  const [notes, setNotes] = useState<string>(() => localStorage.getItem(STORAGE_KEYS.notes) || '');
  const [includeNotesInWord, setIncludeNotesInWord] = useState(true);
  const [toolsState, setToolsState] = useState<ToolsState>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.tools) || '{}');
      return {
        selfAssessment: parsed.selfAssessment || {},
        employerChecklist: parsed.employerChecklist || {},
        stakeholders: parsed.stakeholders || {},
      };
    } catch {
      return { selfAssessment: {}, employerChecklist: {}, stakeholders: {} };
    }
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string; caption?: string } | null>(
    null,
  );
  const [highlightedRef, setHighlightedRef] = useState<number | null>(null);
  const [returnSectionId, setReturnSectionId] = useState<string | null>(null);
  const [resumeSectionId, setResumeSectionId] = useState<string | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.lastSection);
    return saved && saved !== 'sec-cover' && saved !== 'sec-toc' ? saved : null;
  });
  const [exportingWord, setExportingWord] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  // Apply theme & font classes on body/documentElement
  useEffect(() => {
    const html = document.documentElement;
    html.classList.remove('theme-dark', 'theme-sepia');
    document.body.classList.remove('theme-dark', 'theme-sepia');
    if (theme === 'dark') {
      html.classList.add('theme-dark');
      document.body.classList.add('theme-dark');
    } else if (theme === 'sepia') {
      html.classList.add('theme-sepia');
      document.body.classList.add('theme-sepia');
    }
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  }, [theme]);

  useEffect(() => {
    document.body.classList.remove('font-cairo', 'font-tajawal', 'font-amiri');
    document.body.classList.add(fontMode);
    localStorage.setItem(STORAGE_KEYS.font, fontMode);
  }, [fontMode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.fontSize, String(fontScale));
  }, [fontScale]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.notes, notes);
  }, [notes]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.tools, JSON.stringify(toolsState));
  }, [toolsState]);

  // Build search index once
  const searchIndex = useMemo(() => {
    const entries: Array<{ sectionId: string; sectionTitle: string; text: string }> = [];
    const sectionsHtml = guideData.sectionsHtml as Record<string, string>;
    for (const sec of PUBLICATION_SECTIONS) {
      if (sectionsHtml[sec.id]) {
        entries.push({
          sectionId: sec.id,
          sectionTitle: sec.shortTitle,
          text: stripHtml(sectionsHtml[sec.id]),
        });
      }
    }
    for (const faq of guideData.faqs) {
      entries.push({
        sectionId: 'sec-faq',
        sectionTitle: 'أسئلة شائعة',
        text: `${faq.question} ${stripHtml(faq.answerHtml)}`,
      });
    }
    for (const g of guideData.glossary) {
      entries.push({
        sectionId: 'sec-glossary',
        sectionTitle: 'مسرد المصطلحات',
        text: `${g.term}: ${g.definition}`,
      });
    }
    return entries;
  }, []);

  const searchHits = useMemo<SearchHit[]>(() => {
    const q = searchQuery.trim();
    if (q.length < 2) return [];
    const lowerQ = q.toLowerCase();
    const hits: SearchHit[] = [];
    for (const entry of searchIndex) {
      const idx = entry.text.toLowerCase().indexOf(lowerQ);
      if (idx !== -1) {
        const start = Math.max(0, idx - 36);
        const end = Math.min(entry.text.length, idx + q.length + 58);
        const prefix = start > 0 ? '…' : '';
        const suffix = end < entry.text.length ? '…' : '';
        hits.push({
          sectionId: entry.sectionId,
          sectionTitle: entry.sectionTitle,
          snippet: `${prefix}${entry.text.slice(start, end)}${suffix}`,
        });
      }
      if (hits.length >= 12) break;
    }
    return hits;
  }, [searchIndex, searchQuery]);

  // Track scroll progress & active section
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      setScrollProgress(pct);
      setShowBackToTop(scrollTop > 480);

      let current = 'sec-cover';
      for (const sec of PUBLICATION_SECTIONS) {
        const el = document.getElementById(sec.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 160) current = sec.id;
        }
      }
      setActiveSectionId(current);
      if (current !== 'sec-cover') {
        localStorage.setItem(STORAGE_KEYS.lastSection, current);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setLightbox(null);
        setTooltip(null);
        setSearchOpen(false);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setDrawerOpen(true);
        setDrawerTab('toc');
        setTimeout(() => searchInputRef.current?.focus(), 100);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  // Fullscreen sync
  useEffect(() => {
    const syncFS = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', syncFS);
    return () => document.removeEventListener('fullscreenchange', syncFS);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        showToast('تم تفعيل وضع ملء الشاشة');
      } else {
        await document.exitFullscreen();
        showToast('تم الخروج من وضع ملء الشاشة');
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setDrawerOpen(false);
    setSearchOpen(false);
    setResumeSectionId(null);
  }, []);

  const handleCiteClick = useCallback(
    (refNum: number) => {
      setReturnSectionId(activeSectionId);
      setHighlightedRef(refNum);
      const el = document.getElementById(`ref-${refNum}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        scrollToSection('sec-refs');
      }
      window.setTimeout(() => setHighlightedRef((cur) => (cur === refNum ? null : cur)), 4500);
    },
    [activeSectionId, scrollToSection],
  );

  const handleReturnFromRef = () => {
    if (returnSectionId) {
      scrollToSection(returnSectionId);
      setReturnSectionId(null);
    }
  };

  const handleGlossaryShow = useCallback((term: string, def: string, rect: DOMRect) => {
    const cardW = 300;
    const left = Math.min(window.innerWidth - cardW - 16, Math.max(16, rect.left + rect.width / 2 - cardW / 2));
    const above = rect.top > 130;
    const top = above ? rect.top - 12 : rect.bottom + 12;
    setTooltip({ term, def, x: left, y: above ? -top : top });
  }, []);

  const handleGlossaryHide = useCallback(() => setTooltip(null), []);

  const toggleBookmark = (secId: string) => {
    const meta = PUBLICATION_SECTIONS.find((s) => s.id === secId);
    if (!meta) return;
    setBookmarks((prev) => {
      if (prev.some((b) => b.id === secId)) {
        showToast('أُزيلت العلامة المرجعية');
        return prev.filter((b) => b.id !== secId);
      }
      showToast(`حُفظت علامة مرجعية: ${meta.shortTitle}`);
      return [...prev, { id: secId, title: meta.shortTitle }];
    });
  };

  const handleCopyLink = async (secId: string) => {
    const url = `${window.location.origin}${window.location.pathname}#${secId}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast('تم نسخ رابط هذا القسم');
    } catch {
      showToast('تعذّر نسخ الرابط تلقائياً');
    }
  };

  const handleExportWord = async () => {
    setExportingWord(true);
    showToast('جاري تجهيز ملف Word للطباعة A4…');
    try {
      await exportGuideToWord({
        toolsState,
        notes,
        includeNotes: includeNotesInWord,
      });
      showToast('تم تحميل نسخة Word بنجاح');
    } catch {
      showToast('حدث خطأ أثناء إنشاء ملف Word');
    } finally {
      setExportingWord(false);
    }
  };

  const handlePrintPdf = () => {
    showToast('اختر «حفظ بتنسيق PDF» وحجم الورق A4');
    window.setTimeout(() => window.print(), 250);
  };

  const activeMeta = PUBLICATION_SECTIONS.find((s) => s.id === activeSectionId) || PUBLICATION_SECTIONS[0];
  const isCurrentBookmarked = bookmarks.some((b) => b.id === activeSectionId);

  const renderSectionNavFooter = (index: number) => {
    const prev = PUBLICATION_SECTIONS[index - 1];
    const next = PUBLICATION_SECTIONS[index + 1];
    return (
      <div className="no-print mt-12 pt-5 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
        {prev ? (
          <button
            type="button"
            onClick={() => scrollToSection(prev.id)}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[var(--ink-secondary)] hover:text-[var(--accent-emerald)] transition cursor-pointer"
          >
            <ArrowRight className="w-4 h-4 shrink-0" />
            <span>السابق: {prev.shortTitle}</span>
          </button>
        ) : (
          <span />
        )}
        {next && (
          <button
            type="button"
            onClick={() => scrollToSection(next.id)}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[var(--accent-emerald)] hover:underline transition cursor-pointer"
          >
            <span>التالي: {next.shortTitle}</span>
            <ArrowLeft className="w-4 h-4 shrink-0" />
          </button>
        )}
      </div>
    );
  };

  const renderChapterHeader = (meta: SectionMeta) => {
    const accent = ACCENT_CLASSES[meta.accent];
    return (
      <header className="mb-10">
        {meta.coverImage ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-7 items-stretch">
            <div className="md:col-span-5 flex flex-col">
              <button
                type="button"
                onClick={() =>
                  setLightbox({
                    src: meta.coverImage!,
                    alt: meta.coverAlt || meta.title,
                    caption: meta.coverCaption,
                  })
                }
                className={`group relative rounded-xl overflow-hidden border ${accent.plateBorder} bg-[#f6efe0] cursor-zoom-in text-right focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-emerald)]`}
              >
                <img
                  src={meta.coverImage}
                  alt={meta.coverAlt || meta.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto object-contain block"
                />
                <span className="no-print absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-black/65 text-white text-[11px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                  <ZoomIn className="w-3.5 h-3.5" />
                  تكبير اللوحة
                </span>
              </button>
              {meta.coverCaption && (
                <p className="text-xs text-[var(--ink-muted)] mt-2.5 leading-relaxed font-amiri italic">
                  {meta.coverCaption}
                </p>
              )}
            </div>

            <div className="md:col-span-7 flex flex-col justify-center py-2">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)] mb-3 tabular-nums">
                <span className={`font-bold ${accent.kicker}`}>{meta.kicker}</span>
                {meta.readMinutes && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{meta.readMinutes} دقائق للقراءة</span>
                  </>
                )}
                {meta.printPage && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>ص {meta.printPage} في النسخة المطبوعة</span>
                  </>
                )}
              </div>

              <h2
                className="font-amiri font-bold text-3xl sm:text-4xl lg:text-[2.6rem] leading-[1.3] text-[var(--ink-primary)] mb-4"
                style={{ textWrap: 'balance' }}
              >
                {meta.title}
              </h2>

              {meta.subtitle && (
                <p className="text-base leading-relaxed text-[var(--ink-secondary)] max-w-xl mb-6">
                  {meta.subtitle}
                </p>
              )}

              <div className="no-print flex flex-wrap items-center gap-3 pt-4 border-t border-[var(--border-hairline)]">
                <button
                  type="button"
                  onClick={() => handleCopyLink(meta.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--accent-emerald)] transition cursor-pointer"
                >
                  <Link2 className="w-3.5 h-3.5" />
                  نسخ رابط الفصل
                </button>
                <span aria-hidden="true" className="text-[var(--border-strong)]">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => toggleBookmark(meta.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--accent-emerald)] transition cursor-pointer"
                >
                  <Bookmark
                    className={`w-3.5 h-3.5 ${
                      bookmarks.some((b) => b.id === meta.id) ? 'fill-current text-amber-600' : ''
                    }`}
                  />
                  {bookmarks.some((b) => b.id === meta.id) ? 'محفوظ في العلامات' : 'إضافة علامة مرجعية'}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="pb-6 border-b border-[var(--border-hairline)]">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)] mb-2 tabular-nums">
              {meta.kicker && <span className={`font-bold ${accent.kicker}`}>{meta.kicker}</span>}
              {meta.readMinutes && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{meta.readMinutes} دقائق للقراءة</span>
                </>
              )}
              {meta.printPage && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>ص {meta.printPage}</span>
                </>
              )}
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2
                className="font-amiri font-bold text-3xl sm:text-4xl text-[var(--ink-primary)] leading-tight"
                style={{ textWrap: 'balance' }}
              >
                {meta.title}
              </h2>
              <button
                type="button"
                onClick={() => handleCopyLink(meta.id)}
                className="no-print inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--accent-emerald)] transition cursor-pointer whitespace-nowrap shrink-0"
              >
                <Link2 className="w-3.5 h-3.5" />
                نسخ الرابط
              </button>
            </div>
            {meta.subtitle && (
              <p className="mt-3 text-base leading-relaxed text-[var(--ink-secondary)] max-w-2xl">
                {meta.subtitle}
              </p>
            )}
          </div>
        )}
      </header>
    );
  };

  return (
    <div className="min-h-screen guide-reading-font">
      {/* ==================== Clean 3-Zone Top Bar ==================== */}
      <header
        className="no-print sticky top-0 z-40 border-b border-[var(--border-hairline)] backdrop-blur-md"
        style={{ backgroundColor: 'var(--header-bg)', color: 'var(--header-ink)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Single-line Publication Title */}
          <a
            href="#sec-cover"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('sec-cover');
            }}
            className="font-amiri font-bold text-lg sm:text-xl text-[var(--ink-primary)] whitespace-nowrap shrink-0"
          >
            الانتقال الأخضر العادل في الأردن
          </a>

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-[var(--ink-secondary)]">
            <a
              href="#sec-intro"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('sec-intro');
              }}
              className="hover:text-[var(--accent-emerald)] transition-colors whitespace-nowrap shrink-0"
            >
              مقدمة
            </a>
            <a
              href="#sec-ch1"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('sec-ch1');
              }}
              className="hover:text-[var(--accent-emerald)] transition-colors whitespace-nowrap shrink-0"
            >
              الفصول
            </a>
            <a
              href="#sec-tools"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('sec-tools');
              }}
              className="hover:text-[var(--accent-emerald)] transition-colors whitespace-nowrap shrink-0"
            >
              أدوات عملية
            </a>
            <a
              href="#sec-glossary"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('sec-glossary');
              }}
              className="hover:text-[var(--accent-emerald)] transition-colors whitespace-nowrap shrink-0"
            >
              المسرد
            </a>
            <a
              href="#sec-refs"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('sec-refs');
              }}
              className="hover:text-[var(--accent-emerald)] transition-colors whitespace-nowrap shrink-0"
            >
              المراجع
            </a>
          </nav>

          {/* Zone 3: Primary action + Drawer toggle */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setDrawerOpen(true);
                setDrawerTab('toc');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-primary)] hover:border-[var(--accent-emerald)] transition cursor-pointer whitespace-nowrap shrink-0"
              aria-label="فتح الفهرس وأدوات القراءة"
            >
              <Menu className="w-4 h-4" />
              <span className="hidden sm:inline">الفهرس وأدوات القارئ</span>
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg bg-[#14532d] hover:bg-[#166534] text-white transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">حفظ PDF</span>
            </button>
          </div>
        </div>

        {/* Hairline Reading Progress Bar */}
        <div className="w-full h-[2px] bg-transparent overflow-hidden" aria-hidden="true">
          <div
            className="h-full bg-[#14532d] dark:bg-emerald-400 origin-right transition-transform duration-150"
            style={{ transform: `scaleX(${scrollProgress / 100})` }}
          />
        </div>
      </header>

      {/* ==================== Slide-over Reader Drawer ==================== */}
      {drawerOpen && (
        <div
          className="no-print fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px]"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside
        aria-label="الفهرس وأدوات القارئ"
        className={`no-print fixed inset-y-0 right-0 z-50 w-full max-w-sm bg-[var(--sheet-bg)] border-l border-[var(--border-hairline)] shadow-2xl flex flex-col transform transition-transform duration-200 ${
          drawerOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="p-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <div>
            <p className="font-amiri font-bold text-lg text-[var(--ink-primary)]">أدوات القارئ والفهرس</p>
            <p className="text-[11px] text-[var(--ink-muted)] tabular-nums">
              {activeMeta.shortTitle} · {Math.round(scrollProgress)}% من الدليل
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="p-2 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer"
            aria-label="إغلاق القائمة"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input inside drawer */}
        <div className="p-3.5 border-b border-[var(--border-hairline)] relative">
          <Search className="w-4 h-4 text-[var(--ink-muted)] absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            onFocus={() => setSearchOpen(true)}
            placeholder="ابحث داخل الدليل (Ctrl+K)..."
            className="w-full pr-9 pl-3 py-2 text-xs rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent-emerald)]"
          />
          {searchOpen && searchQuery.trim().length >= 2 && (
            <div className="absolute right-3.5 left-3.5 top-full mt-1 max-h-64 overflow-y-auto rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] shadow-xl z-10 divide-y divide-[var(--border-hairline)]">
              {searchHits.length > 0 ? (
                searchHits.map((hit, i) => (
                  <button
                    key={`${hit.sectionId}-${i}`}
                    type="button"
                    onClick={() => scrollToSection(hit.sectionId)}
                    className="w-full p-2.5 text-right hover:bg-[var(--surface-subtle)] cursor-pointer"
                  >
                    <span className="block text-[11px] font-bold text-[var(--accent-emerald)] mb-0.5">
                      {hit.sectionTitle}
                    </span>
                    <span className="block text-xs text-[var(--ink-secondary)] line-clamp-2">
                      {hit.snippet}
                    </span>
                  </button>
                ))
              ) : (
                <p className="p-3 text-xs text-[var(--ink-muted)] text-center">لا توجد نتائج مطابقة.</p>
              )}
            </div>
          )}
        </div>

        {/* Drawer Tabs */}
        <div className="grid grid-cols-3 border-b border-[var(--border-hairline)] text-xs font-bold bg-[var(--surface-subtle)]">
          {[
            { id: 'toc' as const, label: 'الفهرس' },
            { id: 'bookmarks' as const, label: `العلامات (${bookmarks.length})` },
            { id: 'notes' as const, label: 'ملاحظاتي' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setDrawerTab(tab.id)}
              className={`py-2.5 transition cursor-pointer tabular-nums ${
                drawerTab === tab.id
                  ? 'bg-[var(--sheet-bg)] text-[var(--accent-emerald)] border-b-2 border-[var(--accent-emerald)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-3.5">
          {drawerTab === 'toc' && (
            <nav className="space-y-0.5">
              {PUBLICATION_SECTIONS.map((sec) => {
                const isActive = activeSectionId === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => scrollToSection(sec.id)}
                    className={`w-full px-3 py-2 rounded-lg text-right flex items-center justify-between gap-2 text-sm transition cursor-pointer ${
                      isActive
                        ? 'bg-[var(--surface-subtle)] font-bold text-[var(--accent-emerald)]'
                        : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)]'
                    }`}
                  >
                    <span className="truncate">{sec.shortTitle}</span>
                    {sec.printPage && (
                      <span className="text-[11px] text-[var(--ink-muted)] tabular-nums shrink-0">
                        ص {sec.printPage}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          )}

          {drawerTab === 'bookmarks' && (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => toggleBookmark(activeSectionId)}
                className="w-full py-2 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] text-xs font-bold text-[var(--ink-primary)] hover:border-[var(--accent-emerald)] cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Bookmark className={`w-3.5 h-3.5 ${isCurrentBookmarked ? 'fill-current text-amber-600' : ''}`} />
                {isCurrentBookmarked ? 'إزالة علامة القسم الحالي' : 'حفظ علامة للقسم الحالي'}
              </button>
              {bookmarks.length > 0 ? (
                bookmarks.map((bm) => (
                  <div
                    key={bm.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)]"
                  >
                    <button
                      type="button"
                      onClick={() => scrollToSection(bm.id)}
                      className="text-xs font-bold text-[var(--ink-primary)] hover:text-[var(--accent-emerald)] text-right truncate flex-1 cursor-pointer"
                    >
                      {bm.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(bm.id)}
                      className="text-xs text-[var(--ink-muted)] hover:text-red-600 px-1 cursor-pointer"
                      aria-label={`حذف ${bm.title}`}
                    >
                      ✕
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[var(--ink-muted)] text-center py-8">
                  لا توجد علامات مرجعية محفوظة بعد.
                </p>
              )}
            </div>
          )}

          {drawerTab === 'notes' && (
            <div className="flex flex-col h-full gap-3">
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                دوّن ملاحظاتك التدريبية أو النقابية هنا؛ تُحفظ تلقائياً في متصفحك.
              </p>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={12}
                placeholder="اكتب ملاحظاتك هنا..."
                className="w-full flex-1 p-3 text-xs rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-emerald)] resize-none"
              />
              <label className="flex items-center gap-2 text-xs text-[var(--ink-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeNotesInWord}
                  onChange={(e) => setIncludeNotesInWord(e.target.checked)}
                  className="rounded accent-[#14532d]"
                />
                <span>تضمين ملاحظاتي في ملف Word المصدّر</span>
              </label>
            </div>
          )}
        </div>

        {/* Reader Preferences Footer */}
        <div className="p-3.5 border-t border-[var(--border-hairline)] bg-[var(--surface-subtle)] space-y-3">
          {/* Theme switch */}
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--ink-muted)] font-semibold">وضع القراءة</span>
            <div className="flex items-center gap-1 p-0.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)]">
              {[
                { id: 'light' as const, label: 'نهاري', icon: Sun },
                { id: 'sepia' as const, label: 'ورقي', icon: ScrollText },
                { id: 'dark' as const, label: 'ليلي', icon: Moon },
              ].map((t) => {
                const Icon = t.icon;
                const active = theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTheme(t.id)}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition ${
                      active
                        ? 'bg-[#14532d] text-white dark:bg-emerald-600'
                        : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)]'
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Font family & size */}
          <div className="flex items-center justify-between gap-2 text-xs">
            <select
              value={fontMode}
              onChange={(e) => setFontMode(e.target.value as FontMode)}
              aria-label="نوع الخط"
              className="flex-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-primary)] text-xs cursor-pointer"
            >
              <option value="font-cairo">خط Cairo (واضح)</option>
              <option value="font-tajawal">خط Tajawal (عصري)</option>
              <option value="font-amiri">خط Amiri (نسخ كتابي)</option>
            </select>
            <div className="flex items-center rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] overflow-hidden">
              <button
                type="button"
                onClick={() => setFontScale((s) => Math.max(14, s - 1))}
                className="px-2 py-1.5 text-xs font-bold hover:bg-[var(--surface-subtle)] cursor-pointer"
                aria-label="تصغير الخط"
              >
                A-
              </button>
              <button
                type="button"
                onClick={() => setFontScale(16)}
                className="px-2 py-1.5 text-xs font-bold border-x border-[var(--border-hairline)] hover:bg-[var(--surface-subtle)] cursor-pointer tabular-nums"
                aria-label="حجم الخط الافتراضي"
              >
                {fontScale}
              </button>
              <button
                type="button"
                onClick={() => setFontScale((s) => Math.min(22, s + 1))}
                className="px-2 py-1.5 text-xs font-bold hover:bg-[var(--surface-subtle)] cursor-pointer"
                aria-label="تكبير الخط"
              >
                A+
              </button>
            </div>
          </div>

          {/* Export actions */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleExportWord}
              disabled={exportingWord}
              className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg bg-[#1e3a8a] hover:bg-[#1d4ed8] disabled:opacity-60 text-white text-xs font-bold cursor-pointer transition whitespace-nowrap"
            >
              <FileDown className="w-3.5 h-3.5 shrink-0" />
              {exportingWord ? 'جاري التصدير…' : 'تحميل Word'}
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-primary)] text-xs font-bold cursor-pointer hover:border-[var(--accent-emerald)] transition whitespace-nowrap"
            >
              {isFullscreen ? (
                <Minimize2 className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5 shrink-0" />
              )}
              {isFullscreen ? 'إنهاء التكبير' : 'ملء الشاشة'}
            </button>
          </div>
        </div>
      </aside>

      {/* ==================== Resume Reading Banner ==================== */}
      {resumeSectionId && (
        <div className="no-print max-w-5xl mx-auto px-4 sm:px-6 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--sheet-bg)] text-xs sm:text-sm">
            <span className="inline-flex items-center gap-2 text-[var(--ink-secondary)]">
              <BookOpen className="w-4 h-4 text-[var(--accent-emerald)] shrink-0" />
              هل ترغب في متابعة القراءة من «
              <strong className="text-[var(--ink-primary)]">
                {PUBLICATION_SECTIONS.find((s) => s.id === resumeSectionId)?.shortTitle}
              </strong>
              »؟
            </span>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => scrollToSection(resumeSectionId)}
                className="font-bold text-[var(--accent-emerald)] hover:underline cursor-pointer"
              >
                متابعة القراءة
              </button>
              <button
                type="button"
                onClick={() => setResumeSectionId(null)}
                className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                aria-label="إخفاء"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== Main Archival Publication Sheet ==================== */}
      <main
        className={`mx-auto px-3 sm:px-6 py-6 sm:py-10 ${
          isFullscreen ? 'max-w-7xl' : 'max-w-[960px]'
        }`}
      >
        <article
          className="publication-sheet rounded-2xl overflow-hidden"
          style={{ fontSize: `${fontScale}px` }}
        >
          {/* ---------- 01. Cover Plate ---------- */}
          <section
            id="sec-cover"
            className="publication-section bg-[#f6efe0] p-4 sm:p-8 flex flex-col items-center justify-center"
          >
            <button
              type="button"
              onClick={() =>
                setLightbox({
                  src: '/assets/guide/cover.jpg',
                  alt: 'غلاف دليل الانتقال الأخضر العادل في الأردن',
                  caption: 'غلاف دليل الانتقال الأخضر العادل في الأردن — الطبعة الأولى 2026.',
                })
              }
              className="group relative w-full max-w-[680px] rounded-xl overflow-hidden border border-[#dfd4ba] cursor-zoom-in block"
            >
              <img
                src="/assets/guide/cover.jpg"
                alt="غلاف دليل الانتقال الأخضر العادل في الأردن — الاتحاد العام لنقابات عمال الأردن والوكالة الدنماركية DTDA"
                referrerPolicy="no-referrer"
                className="w-full h-auto block"
              />
              <span className="no-print absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/65 text-white text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                <ZoomIn className="w-3.5 h-3.5" />
                تكبير الغلاف
              </span>
            </button>

            <div className="no-print mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => scrollToSection('sec-intro')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#14532d] hover:bg-[#166534] text-white text-sm font-bold transition cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                ابدأ القراءة
              </button>
              <button
                type="button"
                onClick={handleExportWord}
                disabled={exportingWord}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#b9ab8f] bg-[#fbf9f5] hover:bg-white text-[#1f2421] text-sm font-semibold transition cursor-pointer"
              >
                <FileDown className="w-4 h-4 text-[#1e3a8a]" />
                {exportingWord ? 'جاري التصدير…' : 'تحميل نسخة Word'}
              </button>
            </div>
            <p className="no-print mt-4 text-xs text-[#5d513e] text-center tabular-nums">
              الطبعة الأولى · 2026 · قراءة تقديرية {TOTAL_READING_MINUTES} دقيقة · 4 فصول · 5 أدوات عملية · 28 مصطلحاً
            </p>
          </section>

          {/* ---------- 02. Colophon & Table of Contents ---------- */}
          <section id="sec-toc" className="publication-section px-6 sm:px-12 lg:px-14 py-12 sm:py-16">
            {renderChapterHeader(PUBLICATION_SECTIONS[1])}

            <div className="p-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] mb-10 space-y-5 avoid-break">
              <PartnerMarks />
              <div className="pt-4 border-t border-[var(--border-hairline)] text-sm leading-relaxed text-[var(--ink-secondary)] space-y-2">
                <p>
                  <strong className="text-[var(--ink-primary)]">الجهة المُصدِرة:</strong> الاتحاد
                  العام لنقابات عمال الأردن (
                  <span dir="ltr">General Federation of Jordanian Trade Unions - GFJTU</span>) —
                  عضو الاتحاد العربي للنقابات (<span dir="ltr">ATUC</span>).
                </p>
                <p>
                  <strong className="text-[var(--ink-primary)]">بدعم من:</strong> برنامج الشراكة
                  العربية الدنماركية (<span dir="ltr">DAPP</span>) — جاهزون للغد.
                </p>
                <p>
                  <strong className="text-[var(--ink-primary)]">الطبعة:</strong> الأولى 2026.
                </p>
                <p>
                  <strong className="text-[var(--ink-primary)]">حقوق النشر:</strong> جميع الحقوق
                  محفوظة © الاتحاد العام لنقابات عمال الأردن. يجوز نشر أو طباعة مقتطفات قصيرة أو
                  نسخها دون إذن، بشرط الإشارة إلى المصدر. المسؤولية عن الآراء الواردة في العمل تقع
                  على عاتق مؤلفيها.
                </p>
                <p className="flex flex-wrap items-center gap-2">
                  <strong className="text-[var(--ink-primary)]">المواد التدريبية:</strong>
                  <span>يمكنك أن تجد كافة المواد التدريبية ومواد أخرى عبر الرابط:</span>
                  <a
                    href="https://drive.google.com/drive/folders/1PmHa7ek1XwnraM7YlYBsn88OD7kPaqif?usp=sharing"
                    target="_blank"
                    rel="noopener noreferrer"
                    dir="ltr"
                    className="inline-flex items-center gap-1 font-semibold text-[var(--accent-emerald)] hover:underline"
                  >
                    https://drive.google.com/drive/folders/1PmHa7ek1XwnraM7YlYBsn88OD7kPaqif?usp=sharing
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </p>
              </div>
            </div>

            <div className="avoid-break">
              <div className="flex items-baseline justify-between gap-2 mb-3">
                <h3 className="font-amiri font-bold text-2xl text-[var(--ink-primary)]">
                  فهرس المحتويات
                </h3>
                <span className="text-xs text-[var(--ink-muted)]">انقر على أي فصل للانتقال المباشر</span>
              </div>

              <div className="border border-[var(--border-hairline)] rounded-xl overflow-hidden bg-[var(--surface-card)] divide-y divide-[var(--border-hairline)]">
                {PUBLICATION_SECTIONS.filter((s) => s.printPage && s.id !== 'sec-toc').map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => scrollToSection(sec.id)}
                    className="w-full px-5 py-3.5 flex items-center justify-between gap-4 text-right hover:bg-[var(--surface-subtle)] transition cursor-pointer"
                  >
                    <div className="min-w-0">
                      <span className="block font-bold text-sm sm:text-base text-[var(--ink-primary)] truncate">
                        {sec.title}
                      </span>
                      {sec.kicker && (
                        <span className="text-xs text-[var(--ink-muted)]">
                          {sec.kicker}
                          {sec.readMinutes ? ` · ${sec.readMinutes} دقائق` : ''}
                        </span>
                      )}
                    </div>
                    <span className="text-sm font-bold text-[var(--accent-emerald)] tabular-nums shrink-0">
                      ص {sec.printPage}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {renderSectionNavFooter(1)}
          </section>

          {/* ---------- 03–08. Narrative Sections (Intro, Ch 1–4, Conclusion) ---------- */}
          {(['sec-intro', 'sec-ch1', 'sec-ch2', 'sec-ch3', 'sec-ch4', 'sec-conclusion'] as const).map(
            (sid) => {
              const idx = PUBLICATION_SECTIONS.findIndex((s) => s.id === sid);
              const meta = PUBLICATION_SECTIONS[idx];
              const html = (guideData.sectionsHtml as Record<string, string>)[sid] || '';
              return (
                <section
                  key={sid}
                  id={sid}
                  className="publication-section px-6 sm:px-12 lg:px-14 py-12 sm:py-16"
                >
                  {renderChapterHeader(meta)}
                  <RichSectionBody
                    sectionId={sid}
                    html={html}
                    annotateTerms={sid !== 'sec-intro'}
                    onCiteClick={handleCiteClick}
                    onGlossaryShow={handleGlossaryShow}
                    onGlossaryHide={handleGlossaryHide}
                  />
                  {renderSectionNavFooter(idx)}
                </section>
              );
            },
          )}

          {/* ---------- 09. Interactive Practical Tools ---------- */}
          <section id="sec-tools" className="publication-section px-6 sm:px-12 lg:px-14 py-12 sm:py-16">
            {renderChapterHeader(PUBLICATION_SECTIONS[8])}
            <PracticalTools
              toolsState={toolsState}
              onChange={setToolsState}
              onNotify={showToast}
            />
            {renderSectionNavFooter(8)}
          </section>

          {/* ---------- 10. Interactive FAQ ---------- */}
          <section id="sec-faq" className="publication-section px-6 sm:px-12 lg:px-14 py-12 sm:py-16">
            {renderChapterHeader(PUBLICATION_SECTIONS[9])}
            <InteractiveFaq onCiteClick={handleCiteClick} />
            {renderSectionNavFooter(9)}
          </section>

          {/* ---------- 11. Searchable Glossary ---------- */}
          <section id="sec-glossary" className="publication-section px-6 sm:px-12 lg:px-14 py-12 sm:py-16">
            {renderChapterHeader(PUBLICATION_SECTIONS[10])}
            <InteractiveGlossary />
            {renderSectionNavFooter(10)}
          </section>

          {/* ---------- 12. References ---------- */}
          <section id="sec-refs" className="publication-section px-6 sm:px-12 lg:px-14 py-12 sm:py-16">
            {renderChapterHeader(PUBLICATION_SECTIONS[11])}
            <ReferencesList
              highlightedRef={highlightedRef}
              returnSectionId={returnSectionId}
              onReturn={handleReturnFromRef}
            />
            {renderSectionNavFooter(11)}
          </section>

          {/* ---------- 13. Back Cover Plate ---------- */}
          <section
            id="sec-back-cover"
            className="publication-section bg-[#f6efe0] p-4 sm:p-8 flex flex-col items-center justify-center"
          >
            <button
              type="button"
              onClick={() =>
                setLightbox({
                  src: '/assets/guide/back-cover.jpg',
                  alt: 'الغلاف الخلفي لدليل الانتقال الأخضر العادل في الأردن',
                  caption: 'الغلاف الخلفي: نبذة عن الدليل وشعارات الشركاء.',
                })
              }
              className="group relative w-full max-w-[660px] rounded-xl overflow-hidden border border-[#dfd4ba] cursor-zoom-in block"
            >
              <img
                src="/assets/guide/back-cover.jpg"
                alt="الغلاف الخلفي لدليل الانتقال الأخضر العادل في الأردن ونبذة عن الدليل"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-auto block"
              />
              <span className="no-print absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/65 text-white text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                <ZoomIn className="w-3.5 h-3.5" />
                تكبير الغلاف الخلفي
              </span>
            </button>
          </section>
        </article>
      </main>

      {/* ==================== Floating Glossary Tooltip ==================== */}
      {tooltip && (
        <div
          className="no-print fixed z-50 w-[300px] p-3.5 rounded-xl border border-[var(--gloss-line)] bg-[var(--surface-card)] shadow-2xl pointer-events-none"
          style={{
            left: `${tooltip.x}px`,
            ...(tooltip.y < 0
              ? { bottom: `${window.innerHeight + tooltip.y}px` }
              : { top: `${tooltip.y}px` }),
          }}
        >
          <div className="flex items-baseline justify-between gap-2 mb-1">
            <span className="font-bold text-sm text-[var(--accent-teal)]">{tooltip.term}</span>
            <span className="text-[11px] text-[var(--ink-muted)]">من المسرد</span>
          </div>
          <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">{tooltip.def}</p>
        </div>
      )}

      {/* ==================== Image Lightbox Viewer ==================== */}
      {lightbox && (
        <div
          className="no-print fixed inset-0 z-[60] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightbox(null)}
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.alt}
        >
          <button
            type="button"
            onClick={() => setLightbox(null)}
            className="absolute top-4 left-4 p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
            aria-label="إغلاق العرض المكبّر"
          >
            <X className="w-5 h-5" />
          </button>
          <div
            className="max-w-3xl max-h-full flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={lightbox.src}
              alt={lightbox.alt}
              className="max-h-[82vh] w-auto rounded-lg object-contain bg-[#f6efe0]"
            />
            {lightbox.caption && (
              <p className="text-xs sm:text-sm text-white/85 text-center font-amiri">
                {lightbox.caption}
              </p>
            )}
          </div>
        </div>
      )}

      {/* ==================== Back to Top Button ==================== */}
      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="no-print fixed bottom-5 left-5 z-30 w-11 h-11 rounded-full border border-[var(--border-strong)] bg-[var(--sheet-bg)] text-[var(--ink-primary)] shadow-lg flex items-center justify-center hover:border-[var(--accent-emerald)] transition cursor-pointer"
          aria-label="العودة إلى الأعلى"
        >
          <ArrowUp className="w-4.5 h-4.5" />
        </button>
      )}

      {/* ==================== Quiet Toast Notification ==================== */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#14532d] text-white text-xs sm:text-sm font-semibold shadow-xl"
        >
          <Check className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
