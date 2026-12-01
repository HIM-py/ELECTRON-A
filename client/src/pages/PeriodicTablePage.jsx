import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n.jsx';
import { ELEMENTS } from '../../server/elements.js'; // جلب العناصر مباشرة
import { getDistribution } from '../../server/distribution.js'; // جلب دالة التوزيع

export default function PeriodicTablePage() {
  const navigate = useNavigate();
  const { t, lang } = useI18n();
  const [selectedEl, setSelectedEl] = useState(null);

  // ترتيب العناصر حسب العدد الذري
  const sortedElements = [...ELEMENTS].sort((a, b) => a.z - b.z);

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-7xl mx-auto flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-black text-electron-accent">🧪 {t('periodic.title')}</h1>
        <button onClick={() => navigate('/')} className="text-gray-400 hover:text-white">← {t('common.back')}</button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* شبكة الجدول الدوري */}
        <div className="flex-1 bg-electron-card p-4 rounded-2xl border border-electron-border overflow-auto max-h-[75vh]">
          <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-18 gap-1 min-w-[600px]">
            {sortedElements.map((el) => (
              <button
                key={el.z}
                onClick={() => setSelectedEl(el)}
                className={`p-1 rounded text-center transition-all ${
                  selectedEl?.z === el.z ? 'bg-electron-accent text-black scale-110 z-10' : 'bg-electron-bg hover:bg-electron-border text-white'
                }`}
              >
                <div className="text-[10px] text-gray-400">{el.z}</div>
                <div className="font-bold text-sm sm:text-base">{el.symbol}</div>
              </button>
            ))}
          </div>
        </div>

        {/* قسم الشرح والتفاصيل */}
        <div className="w-full lg:w-96 flex flex-col gap-4">
          {selectedEl ? (
            <div className="bg-electron-card p-6 rounded-2xl border border-electron-border flex-1">
              <h2 className="text-2xl font-black text-electron-accent mb-2">
                {lang === 'ar' ? selectedEl.ar : selectedEl.en} ({selectedEl.symbol})
              </h2>
              <div className="text-gray-400 mb-4">{t('quiz.atomicNumber')}: {selectedEl.z}</div>
              
              <div className="bg-electron-bg p-4 rounded-xl border border-electron-border mb-4">
                <div className="text-sm text-gray-500 mb-1">{t('periodic.config')}</div>
                <div className="font-mono text-lg text-white dir-ltr text-left" dir="ltr">
                  {getDistribution(selectedEl.z)}
                </div>
              </div>

              <div className="bg-blue-500/10 p-4 rounded-xl border border-blue-500/30">
                <div className="text-sm font-bold text-blue-400 mb-1">💡 {t('periodic.explanation')}</div>
                <p className="text-sm text-gray-300 leading-relaxed">
                  {t('periodic.explainText')}
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-electron-card p-6 rounded-2xl border border-electron-border flex items-center justify-center text-gray-500 h-full text-center">
              {t('periodic.selectPrompt')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}