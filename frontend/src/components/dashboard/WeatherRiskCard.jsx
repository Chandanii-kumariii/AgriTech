import { useState } from 'react';
import {
  CloudRain,
  Thermometer,
  Wind,
  RefreshCw,
  AlertCircle,
  Droplets,
  MapPin,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import SectionCard from '../common/SectionCard.jsx';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

export default function WeatherRiskCard({
  districts,
  selectedDistrictId,
  onSelectDistrict,
  weatherRiskState,
  onRefresh,
}) {
  const { t } = useLanguage();
  const [showDetails, setShowDetails] = useState(false);
  const { status, data, error } = weatherRiskState;

  const districtSelector = (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1.5 rounded-xl border border-stone-200 bg-[#faf8f3] px-3 py-1.5">
        <MapPin className="h-3.5 w-3.5 text-emerald-700" />
        <label htmlFor="weather-district-select" className="sr-only">
          {t('weather.selectDistrictLabel')}
        </label>
        <select
          id="weather-district-select"
          value={selectedDistrictId}
          onChange={(e) => onSelectDistrict(e.target.value)}
          className="bg-transparent text-xs font-semibold text-stone-800 outline-none"
        >
          {districts.map((d) => (
            <option key={d.id} value={d.id}>
              {t(`districts.${d.id}.name`)}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={onRefresh}
        disabled={status === 'loading'}
        className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-600 hover:bg-stone-50 disabled:opacity-60"
        aria-label={t('weather.refreshAria')}
      >
        <RefreshCw className={`h-3.5 w-3.5 ${status === 'loading' ? 'animate-spin' : ''}`} />
      </button>
    </div>
  );

  return (
    <SectionCard
      id="weather-risk"
      title={t('weather.title')}
      subtitle={t('weather.subtitle')}
      icon={CloudRain}
      headerRight={districtSelector}
    >
      {status === 'loading' && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[1, 2, 3, 4].map((idx) => (
            <div key={idx} className="h-24 animate-pulse rounded-xl bg-stone-100" />
          ))}
        </div>
      )}

      {status === 'error' && (
        <div className="rounded-xl bg-rose-50 p-4 text-rose-900">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div>
              <p className="text-sm font-semibold">{t('weather.unableToLoad')}</p>
              <p className="mt-1 text-xs text-rose-800">{error}</p>
              <button
                type="button"
                onClick={onRefresh}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {t('weather.retry')}
              </button>
            </div>
          </div>
        </div>
      )}

      {status === 'success' && data && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-[#faf8f3] p-4">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>{t('weather.rainfall')}</span>
                <CloudRain className="h-4 w-4 text-sky-600" />
              </div>
              <p className="mt-2 text-xl font-bold text-stone-900">
                {data.weather.rainfallMm} {t('weather.mmUnit')}
              </p>
            </div>

            <div className="rounded-xl bg-[#faf8f3] p-4">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>{t('weather.rainProb')}</span>
                <Droplets className="h-4 w-4 text-sky-700" />
              </div>
              <p className="mt-2 text-xl font-bold text-stone-900">
                {data.weather.rainfallProbabilityPct}%
              </p>
            </div>

            <div className="rounded-xl bg-[#faf8f3] p-4">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>{t('weather.maxTemp')}</span>
                <Thermometer className="h-4 w-4 text-amber-600" />
              </div>
              <p className="mt-2 text-xl font-bold text-stone-900">
                {data.weather.maxTemperatureC}°C
              </p>
            </div>

            <div className="rounded-xl bg-[#faf8f3] p-4">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>{t('weather.wind')}</span>
                <Wind className="h-4 w-4 text-emerald-700" />
              </div>
              <p className="mt-2 text-xl font-bold text-stone-900">
                {data.weather.windSpeedKmh} {t('weather.kmhUnit')}
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-emerald-50/70 px-4 py-3 text-xs leading-relaxed text-emerald-950">
            <span className="font-semibold">{t('weather.tipPrefix')} </span>
            {data.risk.precautions[0]}
          </div>

          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] text-stone-500">{t('weather.disclaimer')}</p>
            <button
              type="button"
              onClick={() => setShowDetails((prev) => !prev)}
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
            >
              <span>{showDetails ? t('weather.hideDetails') : t('weather.showDetails')}</span>
              {showDetails ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          {showDetails && (
            <div className="space-y-3 border-t border-stone-100 pt-3">
              <ul className="space-y-1 text-xs text-stone-700">
                {data.risk.reasons.map((reason) => (
                  <li key={reason}>• {reason}</li>
                ))}
              </ul>

              <div className="grid grid-cols-3 gap-2.5">
                {data.dailyForecast.slice(0, 3).map((day, idx) => (
                  <div
                    key={day.date}
                    className="rounded-xl bg-[#faf8f3] p-2.5 text-center"
                  >
                    <p className="text-xs font-semibold text-stone-900">
                      {idx === 0 ? t('weather.today') : day.date.slice(5)}
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-emerald-800">
                      {day.maxTempC}°C
                    </p>
                    <p className="text-[11px] text-sky-700">
                      {day.rainfallMm} {t('weather.mmUnit')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </SectionCard>
  );
}
