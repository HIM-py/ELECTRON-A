import { useI18n } from '../i18n.jsx';

export default function LangSwitch() {
  const { lang, setLang } = useI18n();
  return (
    <button
      onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
      className="fixed top-4 left-4 z-50 px-4 py-2 rounded-xl bg-electron-card border border-electron-border text-electron-accent font-bold hover:bg-electron-border transition-colors text-sm"
    >
      {lang === 'ar' ? 'EN 🌐' : 'ع 🌐'}
    </button>
  );
}