import { Menu, Sprout, MapPin, User, Languages } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

export default function Header({
  onOpenMobileMenu,
  districts,
  selectedDistrictId,
  onSelectDistrict,
}) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <header className="sticky top-0 z-20 border-b border-stone-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-10">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 bg-[#faf8f3] text-stone-700 hover:bg-emerald-50 lg:hidden"
            aria-label={t('nav.openMenu')}
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white">
              <Sprout className="h-5 w-5" />
            </div>
            <span className="text-base font-bold tracking-tight text-stone-900">
              {t('brand.name')}
            </span>
          </div>

          <div className="hidden lg:block">
            <h2 className="text-base font-bold tracking-tight text-stone-900">
              {t('brand.fullTitle')}
            </h2>
            <p className="text-xs text-stone-500">{t('brand.tagline')}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Language Switcher */}
          <div
            className="inline-flex shrink-0 items-center rounded-xl border border-stone-200 bg-[#faf8f3] p-0.5"
            role="group"
            aria-label={t('language.label')}
          >
            <Languages className="ml-2 hidden h-3.5 w-3.5 text-emerald-700 sm:block" />
            <button
              type="button"
              onClick={() => setLanguage('en')}
              aria-pressed={language === 'en'}
              className={`rounded-lg px-2 py-1 text-xs font-semibold transition sm:px-2.5 sm:py-1.5 ${
                language === 'en'
                  ? 'bg-emerald-700 text-white shadow-2xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {t('language.english')}
            </button>
            <button
              type="button"
              onClick={() => setLanguage('hi')}
              aria-pressed={language === 'hi'}
              className={`rounded-lg px-2 py-1 text-xs font-semibold transition sm:px-2.5 sm:py-1.5 ${
                language === 'hi'
                  ? 'bg-emerald-700 text-white shadow-2xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {t('language.hindi')}
            </button>
          </div>

          {/* Desktop District Selector */}
          <div className="hidden items-center gap-2 rounded-xl border border-stone-200 bg-[#faf8f3] px-3 py-2 sm:flex">
            <MapPin className="h-4 w-4 text-emerald-700" />
            <label htmlFor="district-select" className="sr-only">
              {t('weather.selectDistrictLabel')}
            </label>
            <select
              id="district-select"
              value={selectedDistrictId}
              onChange={(e) => onSelectDistrict(e.target.value)}
              className="bg-transparent text-sm font-medium text-stone-800 outline-none"
            >
              {districts.map((item) => (
                <option key={item.id} value={item.id}>
                  {t(`districts.${item.id}.name`)}, {t('state.bihar')}
                </option>
              ))}
            </select>
          </div>

          {/* Farmer Profile */}
          <div className="flex items-center gap-2.5 rounded-xl bg-[#f5f1e4] px-2.5 py-1.5 sm:px-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-700 text-white">
              <User className="h-4 w-4" />
            </div>
            <div className="hidden text-left md:block">
              <p className="text-xs font-semibold leading-tight text-stone-900">
                {t('farmer.name')}
              </p>
              <p className="text-[11px] leading-tight text-stone-500">
                {t('farmer.farmSize')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile district bar */}
      <div className="flex items-center justify-between border-t border-stone-100 bg-[#faf8f3] px-4 py-2 sm:hidden">
        <div className="flex items-center gap-1.5 text-xs font-medium text-stone-700">
          <MapPin className="h-3.5 w-3.5 text-emerald-700" />
          <select
            aria-label={t('weather.selectDistrictLabel')}
            value={selectedDistrictId}
            onChange={(e) => onSelectDistrict(e.target.value)}
            className="bg-transparent text-xs font-semibold text-stone-800 outline-none"
          >
            {districts.map((item) => (
              <option key={item.id} value={item.id}>
                {t(`districts.${item.id}.name`)}, {t('state.bihar')}
              </option>
            ))}
          </select>
        </div>
        <span className="text-[11px] font-medium text-emerald-700">
          {t('status.liveWeather')}
        </span>
      </div>
    </header>
  );
}
