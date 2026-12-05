import { SunMedium } from 'lucide-react';
import Badge from '../common/Badge.jsx';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

export default function WelcomeBanner({ district, weatherRiskState }) {
  const { t } = useLanguage();
  const liveData = weatherRiskState?.status === 'success' ? weatherRiskState.data : null;
  const riskLevel = liveData?.risk?.riskLevel;
  const districtName = t(`districts.${district.id}.name`);

  return (
    <section
      id="welcome"
      className="scroll-mt-24 rounded-2xl bg-gradient-to-r from-[#14532d] to-[#15803d] p-6 text-white shadow-sm sm:p-7"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-100">
            <SunMedium className="h-3.5 w-3.5 text-amber-300" />
            {districtName}, {t('state.bihar')} • {t('farmer.farmSize')}
          </p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
            {t('welcome.greeting')}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {riskLevel && (
            <Badge variant={riskLevel}>
              {t('welcome.riskLabel')}: {t(`riskLevels.${riskLevel}`)}
            </Badge>
          )}
          {liveData && (
            <span className="rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold text-white">
              {liveData.weather.maxTemperatureC}°C • {liveData.weather.rainfallProbabilityPct}%{' '}
              {t('welcome.rainSuffix')}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
