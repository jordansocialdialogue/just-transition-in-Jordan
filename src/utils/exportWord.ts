import guideData from '../data/guideContent.json';
import { PUBLICATION_SECTIONS } from '../data/publicationMeta';
import {
  EMPLOYER_CHECKLIST_ITEMS,
  SELF_ASSESSMENT_ITEMS,
  STAKEHOLDER_LIST,
  TRAINING_AGENDA,
  WORKER_SURVEY_QUESTIONS,
  type ToolsState,
} from '../components/PracticalTools';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cleanProseForWord(html: string): string {
  // Replace inline diagram markers with clean Word-friendly HTML lists
  let out = html
    .replace(
      '<div data-diagram="pollution-types"></div>',
      '<table border="1" cellspacing="0" cellpadding="6" width="100%"><tr><th>تلوث الهواء</th><th>تلوث المياه</th><th>تلوث التربة</th><th>التلوث الضجيجي</th></tr><tr><td>انبعاثات المصانع وعوادم المركبات والغبار</td><td>تصريف المخلفات الصناعية والصرف الصحي غير المعالج</td><td>المواد الكيميائية والنفايات الصلبة والمبيدات</td><td>ضوضاء الآلات الثقيلة والنقل وأعمال البناء</td></tr></table>',
    )
    .replace(
      '<div data-diagram="six-sectors"></div>',
      '<table border="1" cellspacing="0" cellpadding="6" width="100%"><tr><th>الطاقة</th><th>المياه</th><th>الزراعة</th><th>النقل</th><th>السياحة</th><th>النفايات</th></tr><tr><td>الطاقة المتجددة وكفاءة الاستهلاك</td><td>الحد من الفاقد وإعادة الاستخدام</td><td>الزراعة الذكية مناخياً</td><td>النقل العام النظيف</td><td>السياحة البيئية المستدامة</td><td>الفرز وإعادة التدوير</td></tr></table>',
    )
    .replace(
      '<div data-diagram="five-roles"></div>',
      '<table border="1" cellspacing="0" cellpadding="6" width="100%"><tr><th>1. التوعية والتدريب</th><th>2. الحوار والتفاوض</th><th>3. صياغة أوراق الموقف</th><th>4. الرصد والمتابعة</th><th>5. بناء التحالفات</th></tr><tr><td>بناء معرفة العمال</td><td>المشاركة في السياسات</td><td>مطالب مبنية على الأدلة</td><td>السلامة وظروف العمل</td><td>شراكات مع المجتمع والجامعات</td></tr></table>',
    );
  // Strip SVG elements (Word legacy HTML importer drops inline SVG)
  out = out.replace(/<svg[\s\S]*?<\/svg>/g, '');
  // Strip empty figure wrappers left after SVG removal
  out = out.replace(/<figure[^>]*>\s*<\/figure>/g, '');
  return out;
}

async function fetchImageAsDataUrl(path: string): Promise<string | null> {
  try {
    const res = await fetch(path);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function exportGuideToWord(options: {
  toolsState: ToolsState;
  notes: string;
  includeNotes: boolean;
}): Promise<void> {
  const { toolsState, notes, includeNotes } = options;

  // Attempt to embed cover & chapter plates as base64 so the .doc works offline
  const imagePaths = [
    '/assets/guide/cover.jpg',
    '/assets/guide/ch1-banner.jpg',
    '/assets/guide/ch2-banner.jpg',
    '/assets/guide/ch3-banner.jpg',
    '/assets/guide/ch4-banner.jpg',
    '/assets/guide/back-cover.jpg',
  ];
  const dataUrls = await Promise.all(imagePaths.map(fetchImageAsDataUrl));
  const imgMap = new Map<string, string>();
  imagePaths.forEach((p, idx) => {
    if (dataUrls[idx]) imgMap.set(p, dataUrls[idx]!);
  });

  const sectionsHtml = guideData.sectionsHtml as Record<string, string>;

  const chapterHeader = (title: string, subtitle: string, colorHex: string, imgPath?: string) => {
    const src = imgPath ? imgMap.get(imgPath) : null;
    return `
      <div style="background:${colorHex}; color:#ffffff; padding:12pt 14pt; margin-bottom:12pt;">
        <h1 style="margin:0; font-size:20pt; color:#ffffff;">${escapeHtml(title)}</h1>
        ${subtitle ? `<p style="margin:4pt 0 0 0; font-size:10.5pt; color:#f1f5f9;">${escapeHtml(subtitle)}</p>` : ''}
      </div>
      ${
        src
          ? `<p style="text-align:center; margin:8pt 0 12pt 0;"><img src="${src}" alt="${escapeHtml(title)}" style="max-width:340pt; height:auto;" /></p>`
          : ''
      }
    `;
  };

  const coverSrc = imgMap.get('/assets/guide/cover.jpg');
  const backSrc = imgMap.get('/assets/guide/back-cover.jpg');

  const tocRows = PUBLICATION_SECTIONS.filter((s) => s.printPage)
    .map(
      (s) =>
        `<tr><td style="padding:5pt 8pt; border:1pt solid #cbd5e1;">${escapeHtml(s.shortTitle)}</td><td style="padding:5pt 8pt; border:1pt solid #cbd5e1; text-align:center; width:70pt;">${s.printPage}</td></tr>`,
    )
    .join('');

  const agendaRows = TRAINING_AGENDA.map(
    (r) =>
      `<tr><td style="padding:5pt; border:1pt solid #cbd5e1; font-weight:bold;">${escapeHtml(r.time)}</td><td style="padding:5pt; border:1pt solid #cbd5e1;">${escapeHtml(r.activity)}</td><td style="padding:5pt; border:1pt solid #cbd5e1;">${escapeHtml(r.method)}</td></tr>`,
  ).join('');

  const assessRows = SELF_ASSESSMENT_ITEMS.map((item, idx) => {
    const entry = toolsState.selfAssessment[idx];
    const score = entry?.score ? `${entry.score} / 5` : '☐';
    const note = entry?.note ? escapeHtml(entry.note) : '';
    return `<tr><td style="padding:5pt; border:1pt solid #cbd5e1;">${escapeHtml(item)}</td><td style="padding:5pt; border:1pt solid #cbd5e1; text-align:center;">${score}</td><td style="padding:5pt; border:1pt solid #cbd5e1;">${note}</td></tr>`;
  }).join('');

  const surveyItems = WORKER_SURVEY_QUESTIONS.map((q) => `<li>${escapeHtml(q)}</li>`).join('');

  const checklistRows = EMPLOYER_CHECKLIST_ITEMS.map((item, idx) => {
    const st = toolsState.employerChecklist[idx] || '';
    return `<tr>
      <td style="padding:5pt; border:1pt solid #cbd5e1;">${escapeHtml(item)}</td>
      <td style="padding:5pt; border:1pt solid #cbd5e1; text-align:center;">${st === 'done' ? '☑' : '☐'}</td>
      <td style="padding:5pt; border:1pt solid #cbd5e1; text-align:center;">${st === 'in_progress' ? '☑' : '☐'}</td>
      <td style="padding:5pt; border:1pt solid #cbd5e1; text-align:center;">${st === 'not_started' ? '☑' : '☐'}</td>
    </tr>`;
  }).join('');

  const stakeholderRows = STAKEHOLDER_LIST.map((org, idx) => {
    const row = toolsState.stakeholders[idx] || { influence: '', interest: '', ask: '' };
    return `<tr>
      <td style="padding:5pt; border:1pt solid #cbd5e1; font-weight:bold;">${escapeHtml(org)}</td>
      <td style="padding:5pt; border:1pt solid #cbd5e1;">${escapeHtml(row.influence)}</td>
      <td style="padding:5pt; border:1pt solid #cbd5e1;">${escapeHtml(row.interest)}</td>
      <td style="padding:5pt; border:1pt solid #cbd5e1;">${escapeHtml(row.ask)}</td>
    </tr>`;
  }).join('');

  const faqHtml = guideData.faqs
    .map(
      (f) =>
        `<div style="margin-bottom:10pt; padding:8pt; border:1pt solid #cbd5e1; background:#f8fafc;"><p style="margin:0 0 3pt 0; font-weight:bold; color:#065f46;">${escapeHtml(f.question)}</p><p style="margin:0;">${f.answerHtml}</p></div>`,
    )
    .join('');

  const glossaryRows = guideData.glossary
    .map(
      (g) =>
        `<tr><td style="padding:5pt; border:1pt solid #cbd5e1; font-weight:bold;">${escapeHtml(g.term)}</td><td style="padding:5pt; border:1pt solid #cbd5e1;">${escapeHtml(g.definition)}</td></tr>`,
    )
    .join('');

  const refItems = guideData.references
    .map(
      (r) =>
        `<p style="margin:0 0 5pt 0; ${r.ltr ? 'direction:ltr; text-align:left;' : ''}"><strong>[${r.id}]</strong> ${r.html}</p>`,
    )
    .join('');

  const notesBlock =
    includeNotes && notes.trim()
      ? `<br clear="all" style="page-break-before:always" />
         <h2 style="color:#065f46; border-bottom:2pt solid #065f46; padding-bottom:4pt;">ملاحظات القارئ والمدرب</h2>
         <p style="white-space:pre-wrap; border:1pt solid #cbd5e1; padding:10pt; background:#f8fafc;">${escapeHtml(notes)}</p>`
      : '';

  const docHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40" dir="rtl" lang="ar">
<head>
  <meta charset="utf-8" />
  <title>دليل الانتقال الأخضر العادل في الأردن</title>
  <style>
    @page { size: A4 portrait; margin: 18mm 16mm; }
    body { font-family: 'Cairo', 'Arial', sans-serif; font-size: 11pt; line-height: 1.65; color: #1e293b; direction: rtl; text-align: right; }
    h2 { color: #14532d; font-size: 16pt; margin-top: 14pt; }
    h3 { color: #065f46; font-size: 13pt; margin-top: 12pt; }
    table { border-collapse: collapse; width: 100%; margin: 10pt 0; font-size: 10pt; }
    th { background: #14532d; color: #ffffff; padding: 6pt; border: 1pt solid #14532d; text-align: right; }
    td { padding: 5pt 6pt; border: 1pt solid #cbd5e1; vertical-align: top; }
    a { color: #065f46; text-decoration: none; }
    sup { font-size: 8pt; }
  </style>
</head>
<body>
  ${
    coverSrc
      ? `<p style="text-align:center; margin:0;"><img src="${coverSrc}" alt="غلاف الدليل" style="max-width:460pt; height:auto;" /></p>`
      : `<div style="text-align:center; padding:60pt 20pt;"><h1>دليل الانتقال الأخضر العادل في الأردن</h1><p>الطبعة الأولى — 2026</p></div>`
  }

  <br clear="all" style="page-break-before:always" />
  <h2 style="border-bottom:2pt solid #14532d; padding-bottom:4pt;">بيانات النشر</h2>
  <p><strong>الجهة المُصدِرة:</strong> الاتحاد العام لنقابات عمال الأردن (GFJTU) — عضو الاتحاد العربي للنقابات (ATUC).</p>
  <p><strong>بدعم من:</strong> برنامج الشراكة العربية الدنماركية (DAPP — جاهزون للغد) والوكالة الدنماركية لتنمية النقابات العمالية (DTDA).</p>
  <p><strong>الطبعة:</strong> الأولى 2026.</p>
  <p><strong>حقوق النشر:</strong> جميع الحقوق محفوظة © الاتحاد العام لنقابات عمال الأردن. يجوز نشر أو طباعة مقتطفات قصيرة أو نسخها دون إذن بشرط الإشارة إلى المصدر.</p>
  <p><strong>المواد التدريبية:</strong> <a href="https://goo.gl/QN9ZdY">https://goo.gl/QN9ZdY</a></p>

  <h2 style="border-bottom:2pt solid #14532d; padding-bottom:4pt; margin-top:18pt;">فهرس المحتويات</h2>
  <table><thead><tr><th>القسم / الفصل</th><th style="text-align:center;">رقم الصفحة</th></tr></thead><tbody>${tocRows}</tbody></table>

  <br clear="all" style="page-break-before:always" />
  ${chapterHeader('مقدمة', 'دليل مبسّط لغير المتخصصين حول الانتقال الأخضر العادل في الأردن', '#14532d')}
  ${cleanProseForWord(sectionsHtml['sec-intro'])}

  <br clear="all" style="page-break-before:always" />
  ${chapterHeader('الفصل الأول: الاقتصاد البني', 'نمط النمو التقليدي وكلفته البيئية والصحية والاقتصادية', '#78350f', '/assets/guide/ch1-banner.jpg')}
  ${cleanProseForWord(sectionsHtml['sec-ch1'])}

  <br clear="all" style="page-break-before:always" />
  ${chapterHeader('الفصل الثاني: الانتقال إلى الاقتصاد الأخضر', 'مفهوم الاقتصاد الأخضر والوظائف الخضراء وخطط الأردن الوطنية', '#065f46', '/assets/guide/ch2-banner.jpg')}
  ${cleanProseForWord(sectionsHtml['sec-ch2'])}

  <br clear="all" style="page-break-before:always" />
  ${chapterHeader('الفصل الثالث: الانتقال الأخضر العادل', 'أبعاد العدالة الأربعة والاتفاقيات الدولية والسلامة المهنية', '#1e3a8a', '/assets/guide/ch3-banner.jpg')}
  ${cleanProseForWord(sectionsHtml['sec-ch3'])}

  <br clear="all" style="page-break-before:always" />
  ${chapterHeader('الفصل الرابع: دور النقابات العمالية في دعم الانتقال الأخضر العادل', 'خمسة أدوار رئيسية والتحديات العملية', '#115e59', '/assets/guide/ch4-banner.jpg')}
  ${cleanProseForWord(sectionsHtml['sec-ch4'])}

  <br clear="all" style="page-break-before:always" />
  ${chapterHeader('خاتمة', 'الرسائل الرئيسية والخطوات التالية المقترحة', '#14532d')}
  ${cleanProseForWord(sectionsHtml['sec-conclusion'])}

  <br clear="all" style="page-break-before:always" />
  ${chapterHeader('أدوات عملية', 'نماذج وقوائم تحقق وتقييم ذاتي (متضمنة مدخلات القارئ)', '#92400e')}
  <h3>الأداة 1: مخطط جلسة تدريبية (ساعتان)</h3>
  <table><thead><tr><th>الزمن</th><th>النشاط</th><th>الطريقة</th></tr></thead><tbody>${agendaRows}</tbody></table>
  <h3>الأداة 2: استمارة تقييم ذاتي للنقابة</h3>
  <table><thead><tr><th>البند</th><th style="text-align:center;">التقييم (1–5)</th><th>ملاحظات</th></tr></thead><tbody>${assessRows}</tbody></table>
  <h3>الأداة 3: أسئلة مقترحة لاستبيان العمال</h3>
  <ol>${surveyItems}</ol>
  <h3>الأداة 4: قائمة تحقق لأصحاب العمل والمنشآت</h3>
  <table><thead><tr><th>البند</th><th style="text-align:center;">تم</th><th style="text-align:center;">قيد التنفيذ</th><th style="text-align:center;">لم يبدأ</th></tr></thead><tbody>${checklistRows}</tbody></table>
  <h3>الأداة 5: نموذج مصفوفة أصحاب المصلحة</h3>
  <table><thead><tr><th>الجهة</th><th>قدرتها على التأثير</th><th>اهتمامها بالانتقال العادل</th><th>ماذا نطلب منها؟</th></tr></thead><tbody>${stakeholderRows}</tbody></table>

  <br clear="all" style="page-break-before:always" />
  ${chapterHeader('أسئلة شائعة', 'إجابات مختصرة عن أبرز التساؤلات', '#14532d')}
  ${faqHtml}

  <br clear="all" style="page-break-before:always" />
  ${chapterHeader('مسرد المصطلحات', 'تعريفات مبسّطة لـ 28 مصطلحاً أساسياً', '#115e59')}
  <table><thead><tr><th style="width:32%;">المصطلح</th><th>التعريف</th></tr></thead><tbody>${glossaryRows}</tbody></table>

  <br clear="all" style="page-break-before:always" />
  ${chapterHeader('المراجع', 'المصادر الرسمية الأردنية والدولية المشار إليها في الدليل', '#14532d')}
  ${refItems}

  ${notesBlock}

  ${
    backSrc
      ? `<br clear="all" style="page-break-before:always" /><p style="text-align:center;"><img src="${backSrc}" alt="الغلاف الخلفي" style="max-width:460pt; height:auto;" /></p>`
      : ''
  }
</body>
</html>`;

  const blob = new Blob(['\ufeff', docHtml], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'دليل-الانتقال-الأخضر-العادل-في-الأردن.doc';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
