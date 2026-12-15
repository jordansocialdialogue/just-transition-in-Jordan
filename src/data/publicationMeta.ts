import guideData from './guideContent.json';

export type ThemeMode = 'light' | 'sepia' | 'dark';
export type FontMode = 'font-cairo' | 'font-tajawal' | 'font-amiri';

export interface SectionMeta {
  id: string;
  shortTitle: string;
  title: string;
  kicker?: string;
  subtitle?: string;
  accent: 'forest' | 'earth' | 'emerald' | 'lapis' | 'teal' | 'amber';
  coverImage?: string;
  coverAlt?: string;
  coverCaption?: string;
  printPage?: number;
  readMinutes?: number;
}

const calcReadMin = (id: string): number => {
  const words = (guideData.wordCounts as Record<string, number>)[id] || 0;
  return Math.max(1, Math.round(words / 180));
};

export const PUBLICATION_SECTIONS: SectionMeta[] = [
  {
    id: 'sec-cover',
    shortTitle: 'الغلاف',
    title: 'دليل الانتقال الأخضر العادل في الأردن',
    accent: 'forest',
    coverImage: '/assets/guide/cover.jpg',
    coverAlt: 'غلاف دليل الانتقال الأخضر العادل في الأردن — لوحة مائية للتحول من الاقتصاد البني إلى الأخضر',
  },
  {
    id: 'sec-toc',
    shortTitle: 'بيانات النشر والفهرس',
    title: 'بيانات النشر وفهرس المحتويات',
    kicker: 'الطبعة الأولى · 2026',
    accent: 'forest',
    printPage: 2,
  },
  {
    id: 'sec-intro',
    shortTitle: 'مقدمة',
    title: 'مقدمة الدليل',
    kicker: 'تمهيد',
    subtitle: 'دليل مبسّط لغير المتخصصين: كيف نفهم التحوّل نحو اقتصاد أخضر، ونحرص على أن يكون عادلاً للعمال والمجتمع.',
    accent: 'emerald',
    printPage: 4,
    readMinutes: calcReadMin('sec-intro'),
  },
  {
    id: 'sec-ch1',
    shortTitle: 'الفصل الأول: الاقتصاد البني',
    title: 'الاقتصاد البني',
    kicker: 'الفصل الأول',
    subtitle: 'نمط النمو التقليدي القائم على الوقود الأحفوري والاستغلال المكثّف للموارد، وكلفته البيئية والصحية والاقتصادية في الأردن والعالم.',
    accent: 'earth',
    coverImage: '/assets/guide/ch1-banner.jpg',
    coverAlt: 'لوحة توضيحية للفصل الأول: الاقتصاد البني والصناعات التقليدية',
    coverCaption: 'الشكل 1 — مشهد توضيحي للاقتصاد البني القائم على الصناعات الكثيفة والموارد الأحفورية.',
    printPage: 7,
    readMinutes: calcReadMin('sec-ch1'),
  },
  {
    id: 'sec-ch2',
    shortTitle: 'الفصل الثاني: الاقتصاد الأخضر',
    title: 'الانتقال إلى الاقتصاد الأخضر',
    kicker: 'الفصل الثاني',
    subtitle: 'مفهوم الاقتصاد الأخضر والوظائف الخضراء، والخطة الوطنية للنمو الأخضر في الأردن، والفرص والمخاطر المحتملة على سوق العمل.',
    accent: 'emerald',
    coverImage: '/assets/guide/ch2-banner.jpg',
    coverAlt: 'لوحة توضيحية للفصل الثاني: الانتقال إلى الاقتصاد الأخضر والطاقة المتجددة في الأردن',
    coverCaption: 'الشكل 2 — التحول نحو الطاقة المتجددة والنقل المستدام والزراعة الموفرة للمياه.',
    printPage: 17,
    readMinutes: calcReadMin('sec-ch2'),
  },
  {
    id: 'sec-ch3',
    shortTitle: 'الفصل الثالث: الانتقال العادل',
    title: 'الانتقال الأخضر العادل',
    kicker: 'الفصل الثالث',
    subtitle: 'أبعاد العدالة الأربعة، والاتفاقيات الدولية، والتجارب المقارنة، والسلامة والصحة المهنية كركيزة أساسية للتحوّل المنصف في الأردن.',
    accent: 'lapis',
    coverImage: '/assets/guide/ch3-banner.jpg',
    coverAlt: 'لوحة توضيحية للفصل الثالث: جسر الانتقال الأخضر العادل الذي يعبر عليه العمال والمجتمع معاً',
    coverCaption: 'الشكل 3 — جسر الانتقال العادل: حماية العمال والمجتمع أثناء الانتقال نحو اقتصاد مستدام.',
    printPage: 27,
    readMinutes: calcReadMin('sec-ch3'),
  },
  {
    id: 'sec-ch4',
    shortTitle: 'الفصل الرابع: دور النقابات',
    title: 'دور النقابات العمالية في دعم الانتقال الأخضر العادل',
    kicker: 'الفصل الرابع',
    subtitle: 'خمسة أدوار رئيسية للنقابات العمالية من التوعية والتفاوض إلى التحالفات والمتابعة، وكيف نتعامل مع التحديات العملية.',
    accent: 'teal',
    coverImage: '/assets/guide/ch4-banner.jpg',
    coverAlt: 'لوحة توضيحية للفصل الرابع: جلسة حوار اجتماعي نقابي في الاتحاد العام لنقابات عمال الأردن',
    coverCaption: 'الشكل 4 — الحوار الاجتماعي والعمل النقابي الجماعي لصياغة سياسات انتقال عادل.',
    printPage: 35,
    readMinutes: calcReadMin('sec-ch4'),
  },
  {
    id: 'sec-conclusion',
    shortTitle: 'خاتمة',
    title: 'خاتمة ورسائل رئيسية',
    kicker: 'خلاصة الدليل',
    subtitle: 'نجاح الانتقال لا يُقاس بخفض الانبعاثات وحده، بل بقدرتنا على حماية العمال والفئات الأكثر تأثراً.',
    accent: 'emerald',
    printPage: 43,
    readMinutes: calcReadMin('sec-conclusion'),
  },
  {
    id: 'sec-tools',
    shortTitle: 'أدوات عملية',
    title: 'أدوات عملية تفاعلية',
    kicker: 'ملحق التدريب والتطبيق',
    subtitle: 'خمس أدوات قابلة للتعبئة والحفظ المباشر في متصفحك والطباعة والتصدير إلى Word لاستخدامها في الورشات والنقابات وأماكن العمل.',
    accent: 'amber',
    printPage: 45,
    readMinutes: calcReadMin('sec-tools'),
  },
  {
    id: 'sec-faq',
    shortTitle: 'أسئلة شائعة',
    title: 'أسئلة شائعة',
    kicker: 'إجابات مختصرة',
    subtitle: 'أبرز الأسئلة التي يطرحها العمال وأصحاب العمل والمهتمون حول التحول الأخضر والوظائف والحقوق.',
    accent: 'forest',
    printPage: 50,
    readMinutes: calcReadMin('sec-faq'),
  },
  {
    id: 'sec-glossary',
    shortTitle: 'مسرد المصطلحات',
    title: 'مسرد المصطلحات',
    kicker: 'دليل المفاهيم',
    subtitle: 'بحث سريع في 28 مصطلحاً أساسياً؛ كما يمكنك التمرير أو النقر على أي مصطلح مسطّر بخط منقط داخل النص لقراءة تعريفه الفوري.',
    accent: 'teal',
    printPage: 52,
    readMinutes: calcReadMin('sec-glossary'),
  },
  {
    id: 'sec-refs',
    shortTitle: 'المراجع',
    title: 'المراجع والمصادر',
    kicker: 'توثيق',
    subtitle: 'المصادر الرسمية الأردنية والدولية المشار إليها في متن الدليل.',
    accent: 'forest',
    printPage: 54,
    readMinutes: calcReadMin('sec-refs'),
  },
  {
    id: 'sec-back-cover',
    shortTitle: 'الغلاف الخلفي',
    title: 'نبذة عن الدليل',
    accent: 'forest',
    coverImage: '/assets/guide/back-cover.jpg',
    coverAlt: 'الغلاف الخلفي لدليل الانتقال الأخضر العادل في الأردن ونبذة عن الدليل وشعارات الشركاء',
  },
];

export const TOTAL_READING_MINUTES = PUBLICATION_SECTIONS.reduce(
  (sum, s) => sum + (s.readMinutes || 0),
  0,
);
