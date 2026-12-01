import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n.jsx';
import { ELEMENTS, getDistribution } from '../utils/elements';

// دالة مساعدة للحصول على ألوان الفئات
const getCategoryColor = (cat) => {
  const colors = {
    alkali: 'border-red-500 text-red-400 bg-red-500/10',
    alkaline: 'border-orange-500 text-orange-400 bg-orange-500/10',
    lanthanide: 'border-pink-500 text-pink-400 bg-pink-500/10',
    actinide: 'border-purple-500 text-purple-400 bg-purple-500/10',
    transition: 'border-blue-500 text-blue-400 bg-blue-500/10',
    'post-transition': 'border-teal-500 text-teal-400 bg-teal-500/10',
    metalloid: 'border-green-500 text-green-400 bg-green-500/10',
    nonmetal: 'border-emerald-500 text-emerald-400 bg-emerald-500/10',
    noble: 'border-cyan-500 text-cyan-400 bg-cyan-500/10',
    unknown: 'border-gray-500 text-gray-400 bg-gray-500/10',
  };
  return colors[cat] || colors.unknown;
};

export default function PeriodicTablePage() {
  const navigate = useNavigate();
  const { t, lang } = useI18n();
  const [selectedEl, setSelectedEl] = useState(null);
  const [showExplanation, setShowExplanation] = useState(false);

  const sortedElements = [...ELEMENTS].sort((a, b) => a.z - b.z);

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-7xl mx-auto flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-black text-electron-accent">🧪 {t('periodic.title')}</h1>
        <button onClick={() => navigate('/')} className="text-gray-400 hover:text-white">← {t('common.back')}</button>
      </div>

      <div className="flex-1 bg-electron-card p-4 rounded-2xl border border-electron-border overflow-auto max-h-[80vh]">
        <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-18 gap-1 min-w-[700px]">
          {sortedElements.map((el) => (
            <button
              key={el.z}
              onClick={() => setSelectedEl(el)}
              className={`p-1 rounded text-center transition-all border-2 flex flex-col justify-between items-center h-[70px] w-full ${getCategoryColor(el.cat)} hover:scale-105 z-10 hover:z-20 relative`}
            >
              <div className="text-[10px] text-right w-full px-1">{el.z}</div>
              <div className="font-bold text-lg leading-none">{el.symbol}</div>
              <div className="text-[8px] truncate w-full px-1 text-center">{lang === 'ar' ? el.ar : el.en}</div>
            </button>
          ))}
        </div>
      </div>

      {/* النافذة المنبثقة (Modal) */}
      {selectedEl && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-electron-card border-2 border-electron-border rounded-3xl p-6 md:p-8 w-full max-w-2xl relative shadow-2xl flex flex-col md:flex-row gap-8">
            
            <button 
              onClick={() => { setSelectedEl(null); setShowExplanation(false); }} 
              className="absolute top-4 right-4 text-gray-400 hover:text-white text-2xl font-bold z-10"
            >
              &times;
            </button>

            {/* القسم الأيسر: شكل الذرة */}
            <div className="flex-1 flex flex-col items-center justify-center relative min-h-[250px]">
              <div className="absolute inset-0 flex items-center justify-center opacity-30">
                <div className="w-48 h-48 border border-gray-500 rounded-full animate-spin-slow"></div>
                <div className="absolute w-32 h-32 border border-gray-500 rounded-full"></div>
                <div className="absolute w-16 h-16 border border-gray-500 rounded-full"></div>
              </div>
              <div className={`text-6xl font-black ${getCategoryColor(selectedEl.cat).split(' ')[1]}`}>
                {selectedEl.symbol}
              </div>
              <div className="text-2xl font-bold text-white mt-4">
                {lang === 'ar' ? selectedEl.ar : selectedEl.en}
              </div>
            </div>

            {/* القسم الأيمن: التفاصيل */}
            <div className="flex-1 flex flex-col justify-center">
              <div className="mb-4">
                <span className="text-sm text-gray-400">{t('quiz.atomicNumber')}:</span>
                <span className="text-xl font-bold text-white ml-2">{selectedEl.z}</span>
              </div>

              <div className="bg-electron-bg p-4 rounded-xl border border-electron-border mb-4">
                <div className="text-sm text-gray-400 mb-2">{t('periodic.config')}</div>
                <div className="font-mono text-xl text-electron-accent font-bold" dir="ltr">
                  {getDistribution(selectedEl.z)}
                </div>
              </div>

              <button 
                onClick={() => setShowExplanation(!showExplanation)}
                className="bg-blue-500/20 text-blue-400 py-2 px-4 rounded-lg font-bold hover:bg-blue-500/30 transition-colors mb-4"
              >
                💡 {t('periodic.explanation')}
              </button>

              {showExplanation && (
                <div className="bg-blue-500/10 p-4 rounded-xl border border-blue-500/30 animate-fade-in text-sm text-gray-300 leading-relaxed">
                  {t('periodic.explainText')}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
