import {
  Wind,
  Droplets,
  Layers,
  Volume2,
  Zap,
  Sprout,
  Bus,
  Recycle,
  Mountain,
  Megaphone,
  Handshake,
  FileText,
  Search,
  Scale,
} from 'lucide-react';

export function PollutionTypesDiagram() {
  const items = [
    {
      icon: Wind,
      title: 'تلوث الهواء',
      detail: 'انبعاثات المصانع وعوادم المركبات والغبار',
      color: 'text-slate-700 dark:text-slate-200',
    },
    {
      icon: Droplets,
      title: 'تلوث المياه',
      detail: 'تصريف المخلفات الصناعية والصرف الصحي غير المعالج',
      color: 'text-blue-800 dark:text-blue-300',
    },
    {
      icon: Layers,
      title: 'تلوث التربة',
      detail: 'المواد الكيميائية والنفايات الصلبة والمبيدات',
      color: 'text-amber-900 dark:text-amber-300',
    },
    {
      icon: Volume2,
      title: 'التلوث الضجيجي',
      detail: 'ضوضاء الآلات الثقيلة والنقل وأعمال البناء',
      color: 'text-purple-800 dark:text-purple-300',
    },
  ];

  return (
    <figure className="my-6 p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] avoid-break">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="p-4 rounded-lg bg-[var(--surface-card)] border border-[var(--border-hairline)] flex flex-col gap-2"
            >
              <div className="w-9 h-9 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border-hairline)] flex items-center justify-center shrink-0">
                <Icon className={`w-4.5 h-4.5 ${item.color}`} />
              </div>
              <p className="font-bold text-sm text-[var(--ink-primary)] !mb-0">{item.title}</p>
              <p className="text-xs leading-relaxed text-[var(--ink-muted)] !mb-0">{item.detail}</p>
            </div>
          );
        })}
      </div>
      <figcaption className="text-xs text-[var(--ink-muted)] mt-3 text-center">
        الأشكال الأربعة الرئيسية للتلوث المرتبط بممارسات الاقتصاد البني.
      </figcaption>
    </figure>
  );
}

export function SixSectorsDiagram() {
  const sectors = [
    { icon: Zap, name: 'الطاقة', note: 'الطاقة المتجددة وكفاءة الاستهلاك' },
    { icon: Droplets, name: 'المياه', note: 'الحد من الفاقد وإعادة الاستخدام' },
    { icon: Sprout, name: 'الزراعة', note: 'الزراعة الذكية مناخياً والموفرة للمياه' },
    { icon: Bus, name: 'النقل', note: 'النقل العام النظيف والمركبات الكهربائية' },
    { icon: Mountain, name: 'السياحة', note: 'السياحة البيئية والمستدامة' },
    { icon: Recycle, name: 'النفايات', note: 'الفرز وإعادة التدوير والاقتصاد الدائري' },
  ];

  return (
    <figure className="my-6 p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] avoid-break">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5">
        {sectors.map((sector, idx) => {
          const Icon = sector.icon;
          return (
            <div
              key={sector.name}
              className="p-4 rounded-lg bg-[var(--surface-card)] border border-[var(--border-hairline)] flex items-start gap-3"
            >
              <div className="w-9 h-9 rounded-lg bg-[#eff7f2] dark:bg-[#16261f] border border-[#c2decb] dark:border-[#274a3a] flex items-center justify-center shrink-0">
                <Icon className="w-4.5 h-4.5 text-[#065f46] dark:text-[#6ee7b7]" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] text-[var(--ink-muted)] tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </div>
                <p className="font-bold text-sm text-[var(--ink-primary)] !mb-0.5">{sector.name}</p>
                <p className="text-xs leading-snug text-[var(--ink-muted)] !mb-0">{sector.note}</p>
              </div>
            </div>
          );
        })}
      </div>
      <figcaption className="text-xs text-[var(--ink-muted)] mt-3 text-center">
        القطاعات الستة المستهدفة في الخطة الوطنية للنمو الأخضر في الأردن.
      </figcaption>
    </figure>
  );
}

export function FiveRolesDiagram() {
  const roles = [
    { icon: Megaphone, num: '01', name: 'التوعية والتدريب', desc: 'بناء معرفة العمال بحقوقهم وفرصهم' },
    { icon: Handshake, num: '02', name: 'الحوار والتفاوض', desc: 'التمثيل في السياسات والمفاوضة الجماعية' },
    { icon: FileText, num: '03', name: 'صياغة أوراق الموقف', desc: 'تقديم مطالب نقابية مبنية على الأدلة' },
    { icon: Search, num: '04', name: 'الرصد والمتابعة', desc: 'متابعة ظروف العمل والسلامة المهنية' },
    { icon: Scale, num: '05', name: 'بناء التحالفات', desc: 'الشراكة مع المجتمع المدني والجامعات' },
  ];

  return (
    <figure className="my-6 p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] avoid-break">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {roles.map((role) => {
          const Icon = role.icon;
          return (
            <div
              key={role.num}
              className="p-3.5 rounded-lg bg-[var(--surface-card)] border border-[var(--border-hairline)] flex flex-col gap-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#115e59] dark:text-[#5eead4] tabular-nums">
                  {role.num}
                </span>
                <Icon className="w-4 h-4 text-[#115e59] dark:text-[#5eead4]" />
              </div>
              <p className="font-bold text-sm text-[var(--ink-primary)] !mb-0">{role.name}</p>
              <p className="text-xs leading-snug text-[var(--ink-muted)] !mb-0">{role.desc}</p>
            </div>
          );
        })}
      </div>
      <figcaption className="text-xs text-[var(--ink-muted)] mt-3 text-center">
        الأدوار الخمسة الرئيسية للنقابات العمالية في دعم الانتقال الأخضر العادل.
      </figcaption>
    </figure>
  );
}
