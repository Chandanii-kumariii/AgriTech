import { useEffect, useRef, useState } from 'react';
import {
  CalendarCheck2,
  CheckSquare,
  Square,
  Sparkles,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import SectionCard from '../common/SectionCard.jsx';
import Badge from '../common/Badge.jsx';
import { generateActionPlan } from '../../services/apiClient.js';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

const PRIORITY_VARIANT = {
  High: 'HIGH',
  Medium: 'MODERATE',
  Routine: 'LOW',
};

export default function ActionPlanCard({
  district,
  selectedCropKey,
  weatherRiskData,
  cropSymptoms,
  cropAnalysisSummary,
}) {
  const { language, dict, t } = useLanguage();
  const abortRef = useRef(null);

  const [starterCompletedMap, setStarterCompletedMap] = useState(() => {
    const map = {};
    dict.planner.starterTasks.forEach((task) => {
      map[task.id] = Boolean(task.completed);
    });
    return map;
  });

  const [aiTasks, setAiTasks] = useState(null);
  const [planMeta, setPlanMeta] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');

  const districtName = t(`districts.${district.id}.name`);
  const selectedCropLabel = t(`crops.${selectedCropKey}`);
  const farmSizeLabel = t('farmer.farmSize');
  const isAiGenerated = Boolean(aiTasks);

  const displayedTasks = isAiGenerated
    ? aiTasks.map((task, idx) => ({
        ...task,
        dayLabel: `${t('planner.dayPrefix')} ${idx + 1}`,
      }))
    : dict.planner.starterTasks.map((task) => ({
        ...task,
        dayLabel: `${t('planner.dayPrefix')} ${task.dayNumber}`,
        completed: Boolean(starterCompletedMap[task.id]),
      }));

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  function toggleTask(taskId) {
    if (isAiGenerated) {
      setAiTasks((prev) =>
        prev.map((task) =>
          task.id === taskId ? { ...task, completed: !task.completed } : task
        )
      );
    } else {
      setStarterCompletedMap((prev) => ({
        ...prev,
        [taskId]: !prev[taskId],
      }));
    }
  }

  async function handleGeneratePlan() {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsGenerating(true);
    setError('');

    try {
      const res = await generateActionPlan(
        {
          district: `${districtName}, ${t('state.bihar')}`,
          cropName: selectedCropLabel,
          farmSize: farmSizeLabel,
          weatherRisk: weatherRiskData || null,
          cropSymptoms,
          cropAnalysisSummary,
          language,
        },
        controller.signal
      );

      setAiTasks(
        res.data.tasks.map((task, idx) => ({
          ...task,
          dayLabel: `${t('planner.dayPrefix')} ${idx + 1}`,
        }))
      );
      setPlanMeta({
        ...res.data,
        districtId: district.id,
        cropKey: selectedCropKey,
        language,
      });
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message || t('planner.errorFallback'));
    } finally {
      setIsGenerating(false);
    }
  }

  const completedCount = displayedTasks.filter((item) => item.completed).length;
  const isPlanOutOfSync =
    isAiGenerated &&
    planMeta &&
    (planMeta.districtId !== district.id ||
      planMeta.cropKey !== selectedCropKey ||
      planMeta.language !== language);

  return (
    <SectionCard
      id="action-plan"
      title={t('planner.title')}
      subtitle={`${selectedCropLabel} • ${districtName}`}
      icon={CalendarCheck2}
      badgeText={isAiGenerated ? t('status.aiPlan') : t('status.starter')}
      badgeVariant={isAiGenerated ? 'SUCCESS' : 'DEMO'}
      headerRight={
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-semibold text-stone-500">
            {completedCount}/{displayedTasks.length}
          </span>
          <button
            type="button"
            onClick={handleGeneratePlan}
            disabled={isGenerating}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>{t('planner.generating')}</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  {isAiGenerated
                    ? t('planner.regenerateButton')
                    : t('planner.generateButton')}
                </span>
              </>
            )}
          </button>
        </div>
      }
    >
      <div className="space-y-3">
        {error && (
          <div className="flex items-start gap-2 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {isPlanOutOfSync && (
          <div className="rounded-xl bg-amber-50 px-3.5 py-2 text-xs text-amber-900">
            {t('planner.outOfSyncPrefix')} {t(`crops.${planMeta.cropKey}`)} (
            {t(`districts.${planMeta.districtId}.name`)}). {t('planner.clickWord')}{' '}
            <span className="font-semibold">{t('planner.regenerateButton')}</span>{' '}
            {t('planner.outOfSyncSuffix')}
          </div>
        )}

        <div className="space-y-2">
          {displayedTasks.map((task) => (
            <button
              key={task.id}
              type="button"
              onClick={() => toggleTask(task.id)}
              className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition ${
                task.completed
                  ? 'border-emerald-200 bg-emerald-50/50'
                  : 'border-stone-200/70 bg-[#faf8f3] hover:bg-white'
              }`}
            >
              <span className="shrink-0 text-emerald-700">
                {task.completed ? (
                  <CheckSquare className="h-4 w-4" />
                ) : (
                  <Square className="h-4 w-4 text-stone-400" />
                )}
              </span>

              <span className="w-12 shrink-0 text-xs font-bold text-emerald-900">
                {task.dayLabel || task.day}
              </span>

              <span
                className={`min-w-0 flex-1 text-sm ${
                  task.completed ? 'text-stone-400 line-through' : 'font-medium text-stone-800'
                }`}
              >
                {task.title}
              </span>

              <Badge variant={PRIORITY_VARIANT[task.priority] || 'NEUTRAL'}>
                {t(`priorities.${task.priority}`)}
              </Badge>
            </button>
          ))}
        </div>

        <p className="text-[11px] text-stone-500">{t('planner.disclaimer')}</p>
      </div>
    </SectionCard>
  );
}
