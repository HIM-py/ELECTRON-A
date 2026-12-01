import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n.jsx';

export default function Home() {
  const navigate = useNavigate();
  const { t } = useI18n();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute top-10 right-10 w-40 h-40 rounded-full border-2 border-electron-accent animate-pulse" />
        <div className="absolute bottom-20 left-20 w-32 h-32 rounded-full border-2 border-blue-400 animate-pulse" />
        <div className="absolute top-1/2 left-10 w-24 h-24 rounded-full border-2 border-purple-400 animate-pulse" />
      </div>

      <div className="relative z-10 text-center max-w-2xl">
        <h1 className="text-6xl md:text-7xl font-black text-electron-accent mb-4 tracking-tight animate-pulseGlow rounded-3xl px-6 py-2 inline-block">
          ⚡ {t('appName')}
        </h1>
        <p className="text-xl md:text-2xl text-gray-400 mb-12">
          {t('tagline')}
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center flex-wrap">
          <button
            onClick={() => navigate('/admin')}
            className="px-8 py-5 rounded-2xl bg-electron-accent text-electron-bg font-black text-lg hover:scale-105 transition-transform shadow-lg shadow-yellow-500/30"
          >
            👨‍🏫 {t('home.adminBtn')}
          </button>
          <button
            onClick={() => navigate('/join')}
            className="px-8 py-5 rounded-2xl bg-electron-card border-2 border-electron-accent text-electron-accent font-black text-lg hover:scale-105 transition-transform"
          >
            🎓 {t('home.studentBtn')}
          </button>
          {/* الزر الجديد للجدول الدوري */}
          <button
            onClick={() => navigate('/periodic-table')}
            className="px-8 py-5 rounded-2xl bg-electron-card border-2 border-blue-500 text-blue-400 font-black text-lg hover:scale-105 transition-transform"
          >
            🧪 {t('home.tableBtn')}
          </button>
        </div>

        <p className="text-sm text-gray-500 mt-16">
          {t('home.subtitle')}
        </p>
      </div>
    </div>
  );
}
