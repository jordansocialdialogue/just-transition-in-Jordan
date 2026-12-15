export function PartnerMarks({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`grid grid-cols-1 sm:grid-cols-3 gap-3 items-center ${
        compact ? 'max-w-2xl mx-auto' : ''
      }`}
    >
      <div className="flex items-center justify-center gap-2.5 px-3 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)]">
        <svg viewBox="0 0 110 125" className="w-8 h-9 shrink-0" aria-hidden="true">
          <path
            d="M12 16 Q55 5 98 16 L98 72 Q98 104 55 120 Q12 104 12 72 Z"
            fill="#ffffff"
            stroke="#18181b"
            strokeWidth="5"
          />
          <path d="M22 44 Q55 24 88 44 L83 53 Q55 36 27 53 Z" fill="#eab308" />
          <circle
            cx="55"
            cy="70"
            r="18"
            fill="none"
            stroke="#d97706"
            strokeWidth="4.5"
            strokeDasharray="5 3"
          />
          <text
            x="55"
            y="106"
            textAnchor="middle"
            fontFamily="serif"
            fontSize="11"
            fontWeight="bold"
            fill="#18181b"
          >
            1954
          </text>
        </svg>
        <div className="text-right leading-tight">
          <span className="block text-[11px] font-bold text-[var(--ink-primary)]" dir="ltr">
            GFJTU · ATUC
          </span>
          <span className="block text-[11px] text-[var(--ink-muted)]">اتحاد نقابات عمال الأردن</span>
        </div>
      </div>

      <div className="flex items-center justify-center gap-2.5 px-3 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)]">
        <svg viewBox="0 0 130 92" className="w-10 h-7 shrink-0" aria-hidden="true">
          <path
            d="M12 10 H36 C50 10 58 18 58 30 C58 42 50 50 36 50 H12 Z M25 20 V40 H35 C42 40 45 36 45 30 C45 24 42 20 35 20 Z"
            fill="#00855a"
          />
          <path d="M66 10 H116 V20 H97 V50 H85 V20 H66 Z" fill="#c82323" />
          <path
            d="M12 56 H36 C50 56 58 64 58 76 C58 88 50 96 36 96 H12 Z M25 66 V86 H35 C42 86 45 82 45 76 C45 70 42 66 35 66 Z"
            fill="#c82323"
            transform="scale(1, 0.85) translate(0, 9)"
          />
          <path
            d="M84 56 H98 L116 90 H102 L99 83 H83 L80 90 H66 Z M86 74 H96 L91 63 Z"
            fill="#c82323"
          />
        </svg>
        <div className="text-right leading-tight">
          <span className="block text-[11px] font-bold text-[var(--ink-primary)]" dir="ltr">
            DTDA
          </span>
          <span className="block text-[11px] text-[var(--ink-muted)]">الوكالة الدنماركية</span>
        </div>
      </div>

      <div className="flex items-center justify-center gap-2.5 px-3 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)]">
        <div className="text-center leading-tight">
          <span className="block text-[11px] font-bold text-[#0f766e] dark:text-[#5eead4]" dir="ltr">
            Ready For Tomorrow
          </span>
          <span className="block text-[11px] font-semibold text-[var(--ink-muted)]">جاهزون للغد · DAPP</span>
        </div>
      </div>
    </div>
  );
}
