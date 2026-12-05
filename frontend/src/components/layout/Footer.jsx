import { useLanguage } from '../../i18n/LanguageContext.jsx';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="mt-8 border-t border-emerald-900/10 bg-white pb-20 lg:pb-6">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-center text-xs text-stone-500 sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <p className="font-semibold text-stone-700">{t('footer.tagline')}</p>
        <p>{t('footer.builtFor')}</p>
      </div>
    </footer>
  );
}
