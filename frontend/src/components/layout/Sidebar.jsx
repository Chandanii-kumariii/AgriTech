import {
  Sprout,
  LayoutDashboard,
  ShieldAlert,
  CloudRain,
  Camera,
  Bot,
  CalendarCheck2,
  Bell,
  X,
  Wifi,
  WifiOff,
  MapPin,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

export const NAV_ITEMS = [
  { id: 'welcome', labelKey: 'nav.dashboard', shortKey: 'nav.homeShort', icon: LayoutDashboard },
  { id: 'risk-overview', labelKey: 'nav.farmRisk', shortKey: 'nav.riskShort', icon: ShieldAlert },
  { id: 'weather-risk', labelKey: 'nav.weatherRisk', shortKey: 'nav.weatherShort', icon: CloudRain },
  { id: 'crop-health', labelKey: 'nav.cropHealth', shortKey: 'nav.scanShort', icon: Camera },
  { id: 'ai-advisor', labelKey: 'nav.aiAdvisor', shortKey: 'nav.advisorShort', icon: Bot },
  { id: 'action-plan', labelKey: 'nav.actionPlan', shortKey: 'nav.planShort', icon: CalendarCheck2 },
  { id: 'risk-alerts', labelKey: 'nav.riskAlerts', shortKey: 'nav.alertsShort', icon: Bell },
];

function SidebarContent({
  activeSection,
  onNavigate,
  district,
  weatherRiskState,
  backendHealth,
  onCloseMobile,
}) {
  const { t } = useLanguage();
  const liveRiskLevel = weatherRiskState?.data?.risk?.riskLevel;
  const districtName = t(`districts.${district.id}.name`);
  const agroZone = t(`districts.${district.id}.agroZone`);

  return (
    <div className="flex h-full flex-col justify-between bg-[#123524] text-emerald-50">
      <div>
        <div className="flex items-center justify-between border-b border-emerald-800/70 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-sm">
              <Sprout className="h-5 w-5" />
            </div>
            <div>
              <p className="text-lg font-bold tracking-tight text-white">{t('brand.name')}</p>
              <p className="text-[11px] font-medium text-emerald-200/80">
                {t('brand.shortTagline')}
              </p>
            </div>
          </div>

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-lg p-1.5 text-emerald-200 hover:bg-emerald-800/70 lg:hidden"
              aria-label={t('nav.closeMenu')}
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <div className="px-3 py-4">
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-emerald-300/70">
            {t('nav.sectionTitle')}
          </p>
          <nav className="space-y-1" aria-label={t('nav.sectionTitle')}>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    onCloseMobile?.();
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#fcfaf4] text-[#123524] shadow-sm'
                      : 'text-emerald-100/85 hover:bg-emerald-800/60 hover:text-white'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-emerald-700' : 'text-emerald-300'
                    }`}
                  />
                  <span>{t(item.labelKey)}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="space-y-3 border-t border-emerald-800/70 p-4">
        <div className="rounded-xl bg-emerald-900/60 p-3.5 ring-1 ring-emerald-700/50">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-200">
            <MapPin className="h-3.5 w-3.5 text-emerald-400" />
            <span>
              {districtName}, {t('state.bihar')}
            </span>
          </div>
          <p className="mt-1 text-xs text-emerald-100/80">{agroZone}</p>
          <p className="mt-2 inline-block rounded-md bg-emerald-400/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-200">
            {liveRiskLevel
              ? `${t('status.weatherRiskPrefix')}: ${t(`riskLevels.${liveRiskLevel}`)}`
              : weatherRiskState?.status === 'loading'
              ? t('status.loadingForecast')
              : t('status.weatherReady')}
          </p>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-black/20 px-3 py-2 text-xs">
          <span className="flex items-center gap-1.5 text-emerald-100/90">
            {backendHealth.connected ? (
              <Wifi className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <WifiOff className="h-3.5 w-3.5 text-amber-300" />
            )}
            {t('status.backendApi')}
          </span>
          <span
            className={`font-semibold ${
              backendHealth.connected ? 'text-emerald-300' : 'text-amber-300'
            }`}
          >
            {backendHealth.connected ? t('status.online') : t('status.offline')}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function Sidebar({
  activeSection,
  onNavigate,
  district,
  weatherRiskState,
  backendHealth,
  mobileOpen,
  onCloseMobile,
}) {
  const { t } = useLanguage();

  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col xl:w-72">
        <SidebarContent
          activeSection={activeSection}
          onNavigate={onNavigate}
          district={district}
          weatherRiskState={weatherRiskState}
          backendHealth={backendHealth}
        />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-stone-950/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-72 max-w-[82vw] shadow-xl">
            <SidebarContent
              activeSection={activeSection}
              onNavigate={onNavigate}
              district={district}
              weatherRiskState={weatherRiskState}
              backendHealth={backendHealth}
              onCloseMobile={onCloseMobile}
            />
          </div>
        </div>
      )}

      <nav
        aria-label={t('nav.sectionTitle')}
        className="fixed inset-x-0 bottom-0 z-30 border-t border-emerald-900/10 bg-white/95 px-1 py-1.5 shadow-lg backdrop-blur lg:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {NAV_ITEMS.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex flex-col items-center justify-center rounded-xl py-1.5 text-[11px] font-medium transition ${
                  isActive ? 'bg-emerald-50 text-emerald-800' : 'text-stone-500'
                }`}
              >
                <Icon className="mb-0.5 h-4 w-4" />
                <span>{t(item.shortKey)}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
