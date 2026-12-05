const VARIANT_STYLES = {
  LOW: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  MODERATE: 'border-amber-200 bg-amber-50 text-amber-800',
  HIGH: 'border-rose-200 bg-rose-50 text-rose-800',
  DEMO: 'border-amber-300/80 bg-[#fcf6e3] text-amber-900',
  SUCCESS: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  NEUTRAL: 'border-stone-200 bg-stone-100 text-stone-700',
};

export default function Badge({ variant = 'NEUTRAL', children, icon: Icon, className = '' }) {
  const style = VARIANT_STYLES[variant] || VARIANT_STYLES.NEUTRAL;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide ${style} ${className}`}
    >
      {Icon && <Icon className="h-3.5 w-3.5 shrink-0" />}
      {children}
    </span>
  );
}
