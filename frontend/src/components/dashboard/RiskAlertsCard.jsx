import { Bell } from 'lucide-react';
import SectionCard from '../common/SectionCard.jsx';
import Badge from '../common/Badge.jsx';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

export default function RiskAlertsCard({ district, weatherRiskData }) {
  const { dict, t } = useLanguage();
  const riskLevel = weatherRiskData?.risk?.riskLevel || 'MODERATE';
  const visibleAlerts =
    dict.alerts.sampleItems[riskLevel] || dict.alerts.sampleItems.MODERATE;
  const districtName = t(`districts.${district.id}.name`);

  return (
    <SectionCard
      id="risk-alerts"
      title={t('alerts.title')}
      subtitle={`${districtName}, ${t('state.bihar')}`}
      icon={Bell}
      badgeText={t('status.demo')}
    >
      <div className="space-y-3">
        {visibleAlerts.map((alert) => (
          <article
            key={alert.id}
            className="rounded-xl border border-stone-200/70 bg-[#faf8f3] p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-sm font-semibold text-stone-900">{alert.title}</h3>
              <Badge variant={alert.severity}>{t(`riskLevels.${alert.severity}`)}</Badge>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-stone-600">{alert.action}</p>
          </article>
        ))}
      </div>
    </SectionCard>
  );
}
