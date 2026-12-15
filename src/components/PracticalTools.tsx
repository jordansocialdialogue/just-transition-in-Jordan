import { useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';

export type ChecklistStatus = 'done' | 'in_progress' | 'not_started' | '';

export interface ToolsState {
  selfAssessment: Record<number, { score: number; note: string }>;
  employerChecklist: Record<number, ChecklistStatus>;
  stakeholders: Record<number, { influence: string; interest: string; ask: string }>;
}

export const TRAINING_AGENDA = [
  {
    time: '15 دقيقة',
    activity: 'الترحيب وكسر الجمود: «ما أول ما يخطر ببالك عند سماع عبارة الاقتصاد الأخضر؟»',
    method: 'عصف ذهني على لوح',
  },
  {
    time: '25 دقيقة',
    activity: 'عرض مبسط لفصل من فصول الدليل',
    method: 'عرض وحوار',
  },
  {
    time: '30 دقيقة',
    activity: 'نشاط جماعي من الأنشطة التفاعلية في نهاية الفصل (خريطة التأثير القطاعي أو أبعاد العدالة الأربعة)',
    method: 'عمل في مجموعات',
  },
  {
    time: '20 دقيقة',
    activity: 'عرض نتائج المجموعات',
    method: 'مناقشة عامة',
  },
  {
    time: '15 دقيقة',
    activity: 'صياغة ثلاثة مطالب أو توصيات عملية',
    method: 'عمل جماعي',
  },
  {
    time: '15 دقيقة',
    activity: 'الختام والتقييم وتحديد المتابعة',
    method: 'استمارة قصيرة',
  },
];

export const SELF_ASSESSMENT_ITEMS = [
  'لدى قيادات النقابة معرفة كافية بمفهوم الانتقال الأخضر العادل',
  'لدينا بيانات ميدانية عن أثر الانتقال على أعضائنا',
  'لدينا ورقة موقف مكتوبة حول الانتقال العادل',
  'لدينا قنوات حوار منتظمة مع الوزارات وأصحاب العمل',
  'لدينا تحالفات مع منظمات مجتمع مدني أو جامعات',
  'نمثل النساء والشباب والعاملين غير المنظمين في قراراتنا',
  'نتابع قضايا السلامة والصحة المهنية في الوظائف الجديدة',
];

export const WORKER_SURVEY_QUESTIONS = [
  'ما قطاع عملك ومسمّاك الوظيفي؟ وكم سنة لك في المهنة؟',
  'هل سمعت من قبل بمصطلح «الانتقال الأخضر»؟ وما فهمك له؟',
  'هل لاحظت تغيّراً في طبيعة عملك أو أدواته أو متطلباته خلال السنوات الأخيرة؟',
  'هل تعرضت في عملك لحرارة شديدة أو غبار أو أبخرة أو ضوضاء؟ وما الإجراءات المتوفرة للحماية؟',
  'هل حصلت على تدريب في السنتين الماضيتين؟ وما نوعه؟',
  'هل أنت مشمول بالضمان الاجتماعي؟',
  'ما المهارة الجديدة التي تتمنى تعلمها؟',
  'ما أكثر ما يقلقك في مستقبل عملك؟',
];

export const EMPLOYER_CHECKLIST_ITEMS = [
  'تقييم أثر الانتقال الأخضر على المنشأة وقوة العمل',
  'خطة تدريب وإعادة تأهيل للعاملين',
  'إجراءات خاصة للعمل في الحرارة العالية',
  'تقييم مخاطر الوظائف والأنشطة الجديدة',
  'قنوات حوار مع العمال أو ممثليهم',
  'ضمان الحقوق والضمان الاجتماعي لجميع العاملين بمن فيهم المؤقتون',
];

export const STAKEHOLDER_LIST = [
  'وزارة البيئة',
  'وزارة العمل',
  'المؤسسة العامة للضمان الاجتماعي',
  'ممثلو أصحاب العمل',
  'الاتحاد العام لنقابات عمال الأردن',
  'منظمات المجتمع المدني',
  'الجامعات ومراكز الأبحاث',
  'الجهات المانحة والشركاء الدوليون',
];

interface PracticalToolsProps {
  toolsState: ToolsState;
  onChange: (next: ToolsState) => void;
  onNotify: (msg: string) => void;
}

export function PracticalTools({ toolsState, onChange, onNotify }: PracticalToolsProps) {
  const [copiedSurvey, setCopiedSurvey] = useState(false);

  const scoredItems = SELF_ASSESSMENT_ITEMS.map((_, i) => toolsState.selfAssessment[i]?.score || 0);
  const answeredCount = scoredItems.filter((s) => s > 0).length;
  const totalScore = scoredItems.reduce((a, b) => a + b, 0);
  const averageScore = answeredCount > 0 ? (totalScore / answeredCount).toFixed(1) : '—';
  const priorityIndices = scoredItems
    .map((s, idx) => (s === 1 || s === 2 ? idx : -1))
    .filter((i) => i !== -1);

  const completedChecklist = EMPLOYER_CHECKLIST_ITEMS.filter(
    (_, i) => toolsState.employerChecklist[i] === 'done',
  ).length;
  const inProgressChecklist = EMPLOYER_CHECKLIST_ITEMS.filter(
    (_, i) => toolsState.employerChecklist[i] === 'in_progress',
  ).length;

  const setScore = (idx: number, score: number) => {
    const prev = toolsState.selfAssessment[idx] || { score: 0, note: '' };
    onChange({
      ...toolsState,
      selfAssessment: {
        ...toolsState.selfAssessment,
        [idx]: { ...prev, score: prev.score === score ? 0 : score },
      },
    });
  };

  const setNote = (idx: number, note: string) => {
    const prev = toolsState.selfAssessment[idx] || { score: 0, note: '' };
    onChange({
      ...toolsState,
      selfAssessment: {
        ...toolsState.selfAssessment,
        [idx]: { ...prev, note },
      },
    });
  };

  const setChecklist = (idx: number, status: ChecklistStatus) => {
    const prev = toolsState.employerChecklist[idx] || '';
    onChange({
      ...toolsState,
      employerChecklist: {
        ...toolsState.employerChecklist,
        [idx]: prev === status ? '' : status,
      },
    });
  };

  const setStakeholder = (idx: number, field: 'influence' | 'interest' | 'ask', val: string) => {
    const prev = toolsState.stakeholders[idx] || { influence: '', interest: '', ask: '' };
    onChange({
      ...toolsState,
      stakeholders: {
        ...toolsState.stakeholders,
        [idx]: { ...prev, [field]: val },
      },
    });
  };

  const handleCopySurvey = async () => {
    const text = WORKER_SURVEY_QUESTIONS.map((q, i) => `${i + 1}. ${q}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSurvey(true);
      onNotify('تم نسخ أسئلة استبيان العمال بنجاح');
      setTimeout(() => setCopiedSurvey(false), 2000);
    } catch {
      onNotify('تعذّر النسخ التلقائي — يمكنك تحديد الأسئلة ونسخها يدوياً');
    }
  };

  const resetAllTools = () => {
    onChange({ selfAssessment: {}, employerChecklist: {}, stakeholders: {} });
    onNotify('تم مسح جميع المدخلات في الأدوات العملية');
  };

  return (
    <div className="space-y-10 guide-prose">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] no-print">
        <p className="text-xs sm:text-sm text-[var(--ink-secondary)] !mb-0">
          تُحفظ إجاباتك وملاحظاتك تلقائياً في متصفحك، وتُرفق تلقائياً عند الطباعة أو تحميل نسخة Word.
        </p>
        <button
          type="button"
          onClick={resetAllTools}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[#78350f] transition cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          إعادة تعيين النماذج
        </button>
      </div>

      {/* الأداة 1 */}
      <div className="avoid-break">
        <div className="flex items-baseline justify-between gap-3 flex-wrap mb-2">
          <h3 className="!mt-0 !border-b-0 !pb-0 text-[var(--accent-forest)]">
            الأداة 1: مخطط جلسة تدريبية (ساعتان)
          </h3>
          <span className="text-xs text-[var(--ink-muted)] tabular-nums">المجموع: 120 دقيقة</span>
        </div>
        <div className="table-scroll">
          <table className="guide-table">
            <thead>
              <tr>
                <th className="w-28">الزمن</th>
                <th>النشاط</th>
                <th className="w-40">الطريقة</th>
              </tr>
            </thead>
            <tbody>
              {TRAINING_AGENDA.map((row, i) => (
                <tr key={i}>
                  <td className="font-bold text-[var(--ink-primary)] whitespace-nowrap">{row.time}</td>
                  <td>{row.activity}</td>
                  <td className="text-[var(--ink-muted)]">{row.method}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* الأداة 2 */}
      <div className="avoid-break">
        <div className="flex items-baseline justify-between gap-3 flex-wrap mb-2">
          <h3 className="!mt-0 !border-b-0 !pb-0 text-[var(--accent-forest)]">
            الأداة 2: استمارة تقييم ذاتي للنقابة
          </h3>
          <span className="text-xs text-[var(--ink-muted)] tabular-nums">
            تم تقييم {answeredCount} من {SELF_ASSESSMENT_ITEMS.length} · المعدّل: {averageScore} / 5
          </span>
        </div>
        <p className="text-sm text-[var(--ink-muted)] !mb-3">
          اختر درجة من 1 إلى 5 أمام كل بند (1 = ضعيف جداً، 5 = قوي جداً)، ويمكنك إضافة ملاحظة مختصرة.
        </p>

        <div className="table-scroll">
          <table className="guide-table">
            <thead>
              <tr>
                <th className="min-w-[210px]">البند</th>
                <th className="text-center w-52">التقييم (1–5)</th>
                <th className="min-w-[180px]">ملاحظات</th>
              </tr>
            </thead>
            <tbody>
              {SELF_ASSESSMENT_ITEMS.map((item, idx) => {
                const current = toolsState.selfAssessment[idx] || { score: 0, note: '' };
                const isPriority = current.score === 1 || current.score === 2;
                return (
                  <tr key={idx}>
                    <td className="font-semibold text-[var(--ink-primary)]">
                      <span>{item}</span>
                      {isPriority && (
                        <span className="block text-[11px] font-normal text-amber-800 dark:text-amber-300 mt-0.5">
                          أولوية مقترحة للخطة المقبلة
                        </span>
                      )}
                    </td>
                    <td>
                      <div className="flex items-center justify-center gap-1" role="group" aria-label={`تقييم البند ${idx + 1}`}>
                        {[1, 2, 3, 4, 5].map((val) => {
                          const active = current.score === val;
                          return (
                            <button
                              key={val}
                              type="button"
                              onClick={() => setScore(idx, val)}
                              className={`w-8 h-8 rounded-md text-xs font-bold tabular-nums border transition cursor-pointer ${
                                active
                                  ? val <= 2
                                    ? 'bg-amber-700 text-white border-amber-700'
                                    : 'bg-[#14532d] text-white border-[#14532d] dark:bg-emerald-600 dark:border-emerald-500'
                                  : 'bg-[var(--surface-card)] text-[var(--ink-secondary)] border-[var(--border-strong)] hover:border-[var(--accent-emerald)]'
                              }`}
                            >
                              {val}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                    <td>
                      <input
                        type="text"
                        value={current.note}
                        onChange={(e) => setNote(idx, e.target.value)}
                        placeholder="أضف ملاحظة..."
                        className="w-full px-2.5 py-1.5 text-xs rounded-md border border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-emerald)]"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-3 p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-sm">
          <strong className="text-[var(--ink-primary)]">قراءة النتيجة:</strong>{' '}
          {priorityIndices.length > 0 ? (
            <span>
              البنود التي حصلت على 1 أو 2 تمثّل أولويات الخطة المقبلة ({priorityIndices.length}{' '}
              {priorityIndices.length === 1 ? 'بند' : 'بنود'}):{' '}
              {priorityIndices.map((i) => SELF_ASSESSMENT_ITEMS[i]).join('، ')}.
            </span>
          ) : answeredCount > 0 ? (
            <span>لا توجد بنود حالياً بدرجة 1 أو 2 — حافظ على المتابعة والتطوير المستمر.</span>
          ) : (
            <span>البنود التي تحصل على 1 أو 2 هي أولويات الخطة المقبلة.</span>
          )}
        </div>
      </div>

      {/* الأداة 3 */}
      <div className="p-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] avoid-break">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <h3 className="!mt-0 !mb-0 !border-b-0 !pb-0 text-[var(--accent-forest)]">
            الأداة 3: أسئلة مقترحة لاستبيان العمال
          </h3>
          <button
            type="button"
            onClick={handleCopySurvey}
            className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-primary)] hover:border-[var(--accent-emerald)] transition cursor-pointer whitespace-nowrap shrink-0"
          >
            {copiedSurvey ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedSurvey ? 'تم النسخ' : 'نسخ الأسئلة'}
          </button>
        </div>
        <p className="text-xs text-[var(--ink-muted)] italic !mb-3">
          يمكن استخدام الأسئلة التالية في استبيان قصير مع الحفاظ على سرية الإجابات:
        </p>
        <ol className="list-decimal list-inside space-y-2 text-sm text-[var(--ink-secondary)] !pr-0">
          {WORKER_SURVEY_QUESTIONS.map((q, i) => (
            <li key={i} className="leading-relaxed">
              {q}
            </li>
          ))}
        </ol>
      </div>

      {/* الأداة 4 */}
      <div className="avoid-break">
        <div className="flex items-baseline justify-between gap-3 flex-wrap mb-2">
          <h3 className="!mt-0 !border-b-0 !pb-0 text-[var(--accent-forest)]">
            الأداة 4: قائمة تحقق لأصحاب العمل والمنشآت
          </h3>
          <span className="text-xs text-[var(--ink-muted)] tabular-nums">
            تم: {completedChecklist}/{EMPLOYER_CHECKLIST_ITEMS.length} · قيد التنفيذ: {inProgressChecklist}
          </span>
        </div>
        <div className="h-2 rounded-full bg-[var(--surface-subtle)] border border-[var(--border-hairline)] overflow-hidden mb-3 no-print">
          <div
            className="h-full bg-[#14532d] dark:bg-emerald-500 transition-transform duration-300 origin-right"
            style={{
              transform: `scaleX(${completedChecklist / EMPLOYER_CHECKLIST_ITEMS.length})`,
            }}
          />
        </div>
        <div className="table-scroll">
          <table className="guide-table">
            <thead>
              <tr>
                <th>البند</th>
                <th className="text-center w-24">تم</th>
                <th className="text-center w-28">قيد التنفيذ</th>
                <th className="text-center w-24">لم يبدأ</th>
              </tr>
            </thead>
            <tbody>
              {EMPLOYER_CHECKLIST_ITEMS.map((item, idx) => {
                const status = toolsState.employerChecklist[idx] || '';
                const cells: { key: ChecklistStatus; label: string; activeClass: string }[] = [
                  {
                    key: 'done',
                    label: 'تم',
                    activeClass: 'bg-[#14532d] text-white border-[#14532d] dark:bg-emerald-600',
                  },
                  {
                    key: 'in_progress',
                    label: 'قيد التنفيذ',
                    activeClass: 'bg-amber-700 text-white border-amber-700',
                  },
                  {
                    key: 'not_started',
                    label: 'لم يبدأ',
                    activeClass: 'bg-slate-600 text-white border-slate-600',
                  },
                ];
                return (
                  <tr key={idx}>
                    <td className="font-semibold text-[var(--ink-primary)]">{item}</td>
                    {cells.map((cell) => {
                      const active = status === cell.key;
                      return (
                        <td key={cell.key} className="text-center">
                          <button
                            type="button"
                            onClick={() => setChecklist(idx, cell.key)}
                            aria-pressed={active}
                            aria-label={`${item} — ${cell.label}`}
                            className={`w-7 h-7 rounded-md border inline-flex items-center justify-center transition cursor-pointer ${
                              active
                                ? cell.activeClass
                                : 'bg-[var(--surface-card)] border-[var(--border-strong)] hover:border-[var(--accent-emerald)]'
                            }`}
                          >
                            {active ? <Check className="w-4 h-4" /> : null}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* الأداة 5 */}
      <div className="avoid-break">
        <h3 className="!mt-0 !border-b-0 !pb-0 text-[var(--accent-forest)]">
          الأداة 5: نموذج مصفوفة أصحاب المصلحة
        </h3>
        <p className="text-sm text-[var(--ink-muted)] !mb-3">
          يمكنك تعبئة الخلايا مباشرة لتخطيط الحوار الاجتماعي والتحالفات، وحفظها ضمن نسخة Word المصدّرة.
        </p>
        <div className="table-scroll">
          <table className="guide-table">
            <thead>
              <tr>
                <th className="w-52">الجهة</th>
                <th>قدرتها على التأثير</th>
                <th>اهتمامها بالانتقال العادل</th>
                <th>ماذا نطلب منها؟</th>
              </tr>
            </thead>
            <tbody>
              {STAKEHOLDER_LIST.map((org, idx) => {
                const row = toolsState.stakeholders[idx] || { influence: '', interest: '', ask: '' };
                return (
                  <tr key={org}>
                    <td className="font-bold text-[var(--ink-primary)]">{org}</td>
                    <td>
                      <input
                        type="text"
                        value={row.influence}
                        onChange={(e) => setStakeholder(idx, 'influence', e.target.value)}
                        placeholder="مرتفع / متوسط / منخفض..."
                        className="w-full px-2 py-1.5 text-xs rounded-md border border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-emerald)]"
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        value={row.interest}
                        onChange={(e) => setStakeholder(idx, 'interest', e.target.value)}
                        placeholder="صف مستوى الاهتمام..."
                        className="w-full px-2 py-1.5 text-xs rounded-md border border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-emerald)]"
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        value={row.ask}
                        onChange={(e) => setStakeholder(idx, 'ask', e.target.value)}
                        placeholder="المطلب الرئيسي..."
                        className="w-full px-2 py-1.5 text-xs rounded-md border border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-emerald)]"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
