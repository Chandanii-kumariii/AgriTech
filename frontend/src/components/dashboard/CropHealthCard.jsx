import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  UploadCloud,
  X,
  Sparkles,
  AlertCircle,
  Loader2,
  PhoneCall,
} from 'lucide-react';
import SectionCard from '../common/SectionCard.jsx';
import Badge from '../common/Badge.jsx';
import { analyzeCropHealth } from '../../services/apiClient.js';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

const CROP_KEYS = ['wheat', 'paddy', 'potato', 'maize', 'mustard', 'lentil', 'vegetables'];
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_BYTES = 5 * 1024 * 1024;

const CONFIDENCE_BADGE = {
  HIGH: 'SUCCESS',
  MODERATE: 'MODERATE',
  LOW: 'HIGH',
};

export default function CropHealthCard({
  district,
  selectedCropKey,
  onSelectCropKey,
  symptoms,
  onChangeSymptoms,
  onAnalysisComplete,
}) {
  const { language, t } = useLanguage();
  const fileInputRef = useRef(null);
  const abortRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [errorKey, setErrorKey] = useState('');
  const [apiError, setApiError] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);

  const error = errorKey ? t(errorKey) : apiError;

  const selectedCropLabel = t(`crops.${selectedCropKey}`);
  const districtName = t(`districts.${district.id}.name`);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFileChange(file) {
    setErrorKey('');
    setApiError('');
    setAnalysisResult(null);

    if (!file) return;

    if (!ALLOWED_TYPES.has(file.type)) {
      setErrorKey('cropHealth.errors.unsupportedFormat');
      return;
    }

    if (file.size > MAX_BYTES) {
      setErrorKey('cropHealth.errors.maxSize');
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function handleClearImage() {
    abortRef.current?.abort();
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl('');
    setErrorKey('');
    setApiError('');
    setIsAnalyzing(false);
    setAnalysisResult(null);
    onAnalysisComplete?.('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function handleAnalyze(e) {
    e.preventDefault();
    setErrorKey('');
    setApiError('');

    if (!selectedFile) {
      setErrorKey('cropHealth.errors.missingFile');
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsAnalyzing(true);
    setAnalysisResult(null);

    try {
      const response = await analyzeCropHealth(
        {
          imageFile: selectedFile,
          cropName: selectedCropLabel,
          symptoms: symptoms.trim(),
          district: districtName,
          language,
        },
        controller.signal
      );
      setAnalysisResult(response.data);
      onAnalysisComplete?.(response.data?.assessment?.possibleProblem || '');
    } catch (err) {
      if (err.name === 'AbortError') return;
      if (err.message) {
        setApiError(err.message);
      } else {
        setErrorKey('cropHealth.errors.failed');
      }
    } finally {
      setIsAnalyzing(false);
    }
  }

  const assessment = analysisResult?.assessment;

  return (
    <SectionCard
      id="crop-health"
      title={t('cropHealth.title')}
      subtitle={t('cropHealth.subtitle')}
      icon={Camera}
      badgeText={t('status.geminiAi')}
      badgeVariant="SUCCESS"
    >
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        <form onSubmit={handleAnalyze} className="space-y-4 lg:col-span-5">
          <div>
            <label
              htmlFor="crop-select"
              className="mb-1.5 block text-xs font-semibold text-stone-700"
            >
              {t('cropHealth.cropLabel')}
            </label>
            <select
              id="crop-select"
              value={selectedCropKey}
              onChange={(e) => onSelectCropKey(e.target.value)}
              disabled={isAnalyzing}
              className="w-full rounded-xl border border-stone-200 bg-[#faf8f3] px-3.5 py-2.5 text-sm font-medium text-stone-900 outline-none focus:border-emerald-600"
            >
              {CROP_KEYS.map((key) => (
                <option key={key} value={key}>
                  {t(`crops.${key}`)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="crop-symptoms"
              className="mb-1.5 block text-xs font-semibold text-stone-700"
            >
              {t('cropHealth.symptomsLabel')}
            </label>
            <textarea
              id="crop-symptoms"
              rows={2}
              maxLength={500}
              value={symptoms}
              onChange={(e) => onChangeSymptoms(e.target.value)}
              disabled={isAnalyzing}
              placeholder={t('cropHealth.symptomsPlaceholder')}
              className="w-full resize-none rounded-xl border border-stone-200 bg-[#faf8f3] px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 outline-none focus:border-emerald-600"
            />
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => handleFileChange(e.target.files?.[0])}
          />

          {!previewUrl ? (
            <div
              role="button"
              tabIndex={0}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileChange(e.dataTransfer.files?.[0]);
              }}
              className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-stone-300 bg-[#faf8f3] px-4 py-8 text-center transition hover:border-emerald-600 hover:bg-emerald-50/30"
            >
              <UploadCloud className="h-7 w-7 text-emerald-700" />
              <p className="mt-2.5 text-sm font-semibold text-stone-900">
                {t('cropHealth.uploadTitle')}
              </p>
              <p className="mt-1 text-xs text-stone-500">{t('cropHealth.uploadSubtitle')}</p>
            </div>
          ) : (
            <div className="relative overflow-hidden rounded-2xl border border-stone-200">
              <img
                src={previewUrl}
                alt={t('cropHealth.uploadTitle')}
                className="h-48 w-full object-cover"
              />
              <button
                type="button"
                onClick={handleClearImage}
                disabled={isAnalyzing}
                className="absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-stone-900/75 text-white hover:bg-stone-900"
                aria-label={t('cropHealth.removeImageAria')}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isAnalyzing}
              className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50"
            >
              {previewUrl ? t('cropHealth.changePhoto') : t('cropHealth.choosePhoto')}
            </button>

            <button
              type="submit"
              disabled={isAnalyzing || !selectedFile}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-500"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{t('cropHealth.analyzing')}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>{t('cropHealth.analyzeButton')}</span>
                </>
              )}
            </button>
          </div>
        </form>

        <div className="flex flex-col justify-between rounded-2xl bg-[#faf8f3] p-5 sm:p-6 lg:col-span-7">
          {isAnalyzing ? (
            <div className="flex flex-1 flex-col items-center justify-center space-y-3 py-12 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-emerald-700" />
              <p className="text-sm font-semibold text-stone-800">
                {t('cropHealth.inspectingText', { crop: selectedCropLabel })}
              </p>
            </div>
          ) : assessment ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-stone-200/70 pb-3.5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
                    {t('cropHealth.possibleProblem')}
                  </p>
                  <h3 className="mt-1 text-base font-bold text-stone-900">
                    {assessment.possibleProblem}
                  </h3>
                </div>
                <Badge variant={CONFIDENCE_BADGE[assessment.confidenceLevel] || 'MODERATE'}>
                  {t('cropHealth.confidencePrefix')}:{' '}
                  {t(`riskLevels.${assessment.confidenceLevel}`)}
                </Badge>
              </div>

              <p className="text-xs leading-relaxed text-stone-600">
                <span className="font-semibold text-stone-800">
                  {t('cropHealth.uncertaintyLabel')}{' '}
                </span>
                {assessment.uncertaintyExplanation}
              </p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-stone-700">
                    {t('cropHealth.observedSymptoms')}
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-stone-700">
                    {assessment.observedSymptoms.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-stone-700">
                    {t('cropHealth.possibleCauses')}
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-stone-700">
                    {assessment.possibleCauses.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-white p-3.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
                    {t('cropHealth.recommendedSteps')}
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-stone-700">
                    {assessment.recommendedNextSteps.map((step) => (
                      <li key={step}>• {step}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl bg-white p-3.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-stone-700">
                    {t('cropHealth.preventionMeasures')}
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-stone-700">
                    {assessment.preventionMeasures.map((tip) => (
                      <li key={tip}>• {tip}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-xl bg-[#f5f1e4] p-3.5 text-xs text-stone-800">
                <PhoneCall className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <p>
                  <span className="font-semibold">{t('cropHealth.contactExpertLabel')} </span>
                  {assessment.whenToContactExpert}
                </p>
              </div>

              <p className="text-[11px] text-stone-500">{analysisResult.safetyDisclaimer}</p>
            </div>
          ) : (
            <div className="flex flex-1 flex-col justify-center space-y-2 py-8 text-center">
              <p className="text-sm font-semibold text-stone-800">
                {t('cropHealth.idleTitle')}
              </p>
              <p className="mx-auto max-w-sm text-xs leading-relaxed text-stone-500">
                {t('cropHealth.idleDescription')}
              </p>
            </div>
          )}
        </div>
      </div>
    </SectionCard>
  );
}
