import { Camera, Bot, CloudRain, CalendarCheck2 } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

export default function QuickActionsBar({ onNavigate }) {
  const { t } = useLanguage();

  const actions = [
    {
      label: t('quickActions.uploadPhoto'),
      icon: Camera,
      primary: true,
      onClick: () => onNavigate('crop-health'),
    },
    {
      label: t('quickActions.askAdvisor'),
      icon: Bot,
      onClick: () => onNavigate('ai-advisor'),
    },
    {
      label: t('quickActions.weatherRisk'),
      icon: CloudRain,
      onClick: () => onNavigate('weather-risk'),
    },
    {
      label: t('quickActions.sevenDayPlan'),
      icon: CalendarCheck2,
      onClick: () => onNavigate('action-plan'),
    },
  ];

  return (
    <section
      aria-label={t('quickActions.weatherRisk')}
      className="grid grid-cols-2 gap-3 sm:grid-cols-4"
    >
      {actions.map((action) => {
        const Icon = action.icon;
        return (
          <button
            key={action.label}
            type="button"
            onClick={action.onClick}
            className={`flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-left shadow-xs transition ${
              action.primary
                ? 'border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-800'
                : 'border-stone-200/80 bg-white text-stone-800 hover:bg-[#faf8f3]'
            }`}
          >
            <Icon
              className={`h-4 w-4 shrink-0 ${
                action.primary ? 'text-white' : 'text-emerald-700'
              }`}
            />
            <span className="truncate text-sm font-semibold">{action.label}</span>
          </button>
        );
      })}
    </section>
  );
}
