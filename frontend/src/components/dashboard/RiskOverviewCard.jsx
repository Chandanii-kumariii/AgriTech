import { ShieldAlert, ShieldCheck, AlertTriangle, RefreshCw } from 'lucide-react';
import SectionCard from '../common/SectionCard.jsx';
import Badge from '../common/Badge.jsx';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

const RISK_META = {
  LOW: {
    ringBg: 'bg-emerald-50/70 border-emerald-200/80 text-emerald-900',
    scoreText: 'text-emerald-700',
    icon: ShieldCheck,
  },
  MODERATE: {
    ringBg: 'bg-amber-50/70 border-amber-200/80 text-amber-900',
    scoreText: 'text-amber-700',
    icon: ShieldAlert,
  },
  HIGH: {
    ringBg: 'bg-rose-50/70 border-rose-200/80 text-rose-900',
    scoreText: 'text-rose-700',
    icon: AlertTriangle,
  },
};

const DRIVER_KEYS = ['rain', 'temp', 'wind'];

export default function RiskOverviewCard({ district, weatherRiskState, onRetry }) {
  const { t } = useLanguage();
  const { status, data, error } = weatherRiskState;
  const districtName = t(`districts.${district.id}.name`);

  if (status === 'loading') {
    return (
      <SectionCard
        id="risk-overview"
        title={t('riskOverview.title')}
        subtitle={districtName}
        icon={ShieldAlert}
      >
        <div className="h-32 animate-pulse rounded-xl bg-stone-100" />
      </SectionCard>
    );
  }

  if (status === 'error' || !data) {
    return (
      <SectionCard
        id="risk-overview"
        title={t('riskOverview.title')}
        subtitle={districtName}
        icon={ShieldAlert}
      >
        <div className="rounded-xl bg-rose-50 p-4 text-sm text-rose-900">
          <p className="font-medium">{error || t('riskOverview.unableToLoad')}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {t('riskOverview.retry')}
          </button>
        </div>
      </SectionCard>
    );
  }

  const { risk } = data;
  const meta = RISK_META[risk.riskLevel] || RISK_META.MODERATE;
  const RiskIcon = meta.icon;

  return (
    <SectionCard
      id="risk-overview"
      title={t('riskOverview.title')}
      subtitle={districtName}
      icon={ShieldAlert}
      headerRight={
        <Badge variant={risk.riskLevel}>{t(`riskLevels.${risk.riskLevel}`)}</Badge>
      }
    >
      <div className="space-y-4">
        <div className={`rounded-xl border p-4 ${meta.ringBg}`}>
          <div className="flex items-center gap-3">
            <RiskIcon className={`h-6 w-6 shrink-0 ${meta.scoreText}`} />
            <div>
              <p className="text-lg font-bold">
                {t(`riskLevels.${risk.riskLevel}`)} ({risk.riskScore}/100)
              </p>
              <p className="text-xs opacity-90">{t(`riskOverview.guidance.${risk.riskLevel}`)}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-center">
          {risk.drivers.map((driver, idx) => (
            <div key={driver.label} className="rounded-xl bg-[#faf8f3] p-3">
              <p className="truncate text-[11px] text-stone-500">
                {t(`riskOverview.drivers.${DRIVER_KEYS[idx] || 'rain'}`)}
              </p>
              <p className="mt-1 text-xs font-bold text-stone-800">
                {t(`riskLevels.${driver.level}`)}
              </p>
            </div>
          ))}
        </div>

        <p className="text-[11px] text-stone-500">{t('riskOverview.disclaimer')}</p>
      </div>
    </SectionCard>
  );
}
