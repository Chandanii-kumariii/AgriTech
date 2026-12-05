import Badge from './Badge.jsx';

export default function SectionCard({
  id,
  title,
  subtitle,
  icon: Icon,
  badgeText,
  badgeVariant = 'DEMO',
  headerRight,
  children,
  className = '',
}) {
  return (
    <section
      id={id}
      className={`scroll-mt-24 rounded-2xl border border-stone-200/80 bg-white p-6 shadow-xs sm:p-7 ${className}`}
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-stone-100 pb-4">
        <div className="flex items-center gap-3.5">
          {Icon && (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Icon className="h-5 w-5" />
            </div>
          )}
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-lg font-semibold tracking-tight text-stone-900">{title}</h2>
              {badgeText && <Badge variant={badgeVariant}>{badgeText}</Badge>}
            </div>
            {subtitle && <p className="mt-0.5 text-sm text-stone-500">{subtitle}</p>}
          </div>
        </div>
        {headerRight && <div className="shrink-0">{headerRight}</div>}
      </div>

      {children}
    </section>
  );
}
