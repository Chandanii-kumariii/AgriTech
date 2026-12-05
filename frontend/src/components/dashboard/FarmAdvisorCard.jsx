import { useEffect, useRef, useState } from 'react';
import { Bot, Send, Loader2, AlertCircle } from 'lucide-react';
import SectionCard from '../common/SectionCard.jsx';
import Badge from '../common/Badge.jsx';
import { askFarmAdvisor } from '../../services/apiClient.js';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

export default function FarmAdvisorCard({
  district,
  selectedCropKey,
  weatherRiskData,
  cropSymptoms,
  cropAnalysisSummary,
}) {
  const { language, dict, t } = useLanguage();
  const abortRef = useRef(null);
  const [question, setQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorKey, setErrorKey] = useState('');
  const [apiError, setApiError] = useState('');
  const [advisorResponse, setAdvisorResponse] = useState(null);

  const error = errorKey ? t(errorKey) : apiError;

  const districtName = t(`districts.${district.id}.name`);
  const selectedCropLabel = t(`crops.${selectedCropKey}`);
  const farmSizeLabel = t('farmer.farmSize');

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  async function submitQuestion(rawQuestion) {
    const trimmed = String(rawQuestion || '').trim();
    if (!trimmed) {
      setErrorKey('advisor.errors.emptyQuestion');
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setErrorKey('');
    setApiError('');

    try {
      const res = await askFarmAdvisor(
        {
          question: trimmed,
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
      setAdvisorResponse(res.data);
      setQuestion('');
    } catch (err) {
      if (err.name === 'AbortError') return;
      if (err.message) {
        setApiError(err.message);
      } else {
        setErrorKey('advisor.errors.failed');
      }
    } finally {
      setIsLoading(false);
    }
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    submitQuestion(question);
  }

  return (
    <SectionCard
      id="ai-advisor"
      title={t('advisor.title')}
      subtitle={`${districtName} • ${selectedCropLabel} • ${farmSizeLabel}`}
      icon={Bot}
      badgeText={t('status.geminiAi')}
      badgeVariant="SUCCESS"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {dict.advisor.presets.map((presetText) => (
            <button
              key={presetText}
              type="button"
              disabled={isLoading}
              onClick={() => submitQuestion(presetText)}
              className="rounded-full border border-stone-200 bg-[#faf8f3] px-3.5 py-1.5 text-xs font-medium text-stone-700 transition hover:border-emerald-600/40 hover:bg-white disabled:opacity-60"
            >
              {presetText}
            </button>
          ))}
        </div>

        <form onSubmit={handleFormSubmit} className="flex flex-col gap-3 sm:flex-row">
          <label htmlFor="advisor-question" className="sr-only">
            {t('advisor.questionLabel')}
          </label>
          <input
            id="advisor-question"
            type="text"
            maxLength={600}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            disabled={isLoading}
            placeholder={t('advisor.questionPlaceholder', {
              crop: selectedCropLabel,
              district: districtName,
            })}
            className="flex-1 rounded-xl border border-stone-200 bg-[#faf8f3] px-4 py-3 text-sm text-stone-900 placeholder:text-stone-400 outline-none focus:border-emerald-600"
          />
          <button
            type="submit"
            disabled={isLoading || !question.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-500"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{t('advisor.thinking')}</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                <span>{t('advisor.askButton')}</span>
              </>
            )}
          </button>
        </form>

        {error && (
          <div className="flex items-start gap-2 rounded-xl bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {isLoading && (
          <div className="flex items-center gap-3 rounded-xl bg-emerald-50/60 p-4 text-sm text-emerald-900">
            <Loader2 className="h-5 w-5 shrink-0 animate-spin text-emerald-700" />
            <span>{t('advisor.generating')}</span>
          </div>
        )}

        {!isLoading && advisorResponse && (
          <div className="space-y-3.5 rounded-2xl bg-[#faf8f3] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-stone-900">{advisorResponse.question}</p>
              <Badge variant="MODERATE">{t('status.aiAdvice')}</Badge>
            </div>

            <p className="text-sm leading-relaxed text-stone-800">
              {advisorResponse.answer.directAnswer}
            </p>

            <ul className="space-y-1.5 rounded-xl bg-white p-4 text-xs leading-relaxed text-stone-700">
              {advisorResponse.answer.actionableSteps.map((step) => (
                <li key={step}>• {step}</li>
              ))}
            </ul>

            <p className="text-[11px] text-stone-500">
              {advisorResponse.answer.cautionsAndLimits}
            </p>
          </div>
        )}
      </div>
    </SectionCard>
  );
}
