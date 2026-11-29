import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n.jsx';

export default function Results() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [results, setResults] = useState([]);

  useEffect(() => {
    const data = JSON.parse(sessionStorage.getItem('finalResults'));
    if (!data) {
      navigate('/');
      return;
    }
    setResults(data);
  }, [navigate]);

  const getMedal = (index) => {
    if (index === 0) return '🥇';
    if (index === 1) return '🥈';
    if (index === 2) return '🥉';
    return <span className="text-gray-500 font-bold">{index + 1}</span>;
  };

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center justify-center">
      <div className="w-full max-w-2xl">
        <h1 className="text-4xl md:text-5xl font-black text-electron-accent text-center mb-2 animate-pulseGlow rounded-2xl px-4 py-2 inline-block">
          🏆 {t('results.title')}
        </h1>
        <p className="text-center text-gray-400 mb-8">{t('results.congratulations')}</p>

        <div className="bg-electron-card border border-electron-border rounded-3xl overflow-hidden mb-8 shadow-2xl">
          <div className="flex px-6 py-4 bg-electron-bg border-b border-electron-border text-sm text-gray-400 font-bold">
            <div className="w-16 text-center">{t('results.rank')}</div>
            <div className="flex-1">{t('results.student')}</div>
            <div className="w-20 text-center">{t('results.score')}</div>
          </div>
          
          <div className="divide-y divide-electron-border/50">
            {results.map((s, i) => (
              <div key={s.id} className="flex px-6 py-4 items-center hover:bg-white/5 transition-colors">
                <div className="w-16 text-center text-2xl">{getMedal(i)}</div>
                <div className="flex-1 font-bold text-lg text-white">{s.name}</div>
                <div className="w-20 text-center">
                  <span className="px-3 py-1 rounded-lg bg-electron-accent/10 text-electron-accent font-mono font-bold text-lg">
                    {s.score}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={() => {
            sessionStorage.clear();
            navigate('/');
          }}
          className="w-full py-4 rounded-2xl bg-electron-border text-white font-bold text-lg hover:bg-gray-700 transition-colors"
        >
          🏠 {t('results.backHome')}
        </button>
      </div>
    </div>
  );
}