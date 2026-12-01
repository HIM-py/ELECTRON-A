import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n.jsx';
import { ELEMENTS, getDistribution } from '../utils/elements';

// دالة لتحديد ألوان الفئات (نفس ألوان الصورة)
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

// دالة لتحديد موقع العنصر (العمود والصف) في الجدول الدوري الحقيقي
const getPosition = (z) => {
  if (z === 1) return { col: 1, row: 1 };
  if (z === 2) return { col: 18, row: 1 };
  if (z >= 3 && z <= 4) return { col: z - 2, row: 2 };
  if (z >= 5 && z <= 10) return { col: z + 8, row: 2 };
  if (z >= 11 && z <= 12) return { col: z - 10, row: 3 };
  if (z >= 13 && z <= 18) return { col: z, row: 3 };
  if (z >= 19 && z <= 36) return { col: z - 18, row: 4 };
  if (z >= 37 && z <= 54) return { col: z - 36, row: 5 };
  if (z >= 55 && z <= 56) return { col: z - 54, row: 6 };
  if (z >= 57 && z <= 71) return { col: z - 54, row: 9 }; // اللانثانيدات
  if (z >= 72 && z <= 86) return { col: z - 68, row: 6 };
  if (z >= 87 && z <= 88) return { col: z - 86, row: 7 };
  if (z >= 89 && z <= 103) return { col: z - 86, row: 10 }; // الأكتينيدات
  if (z >= 104 && z <= 118) return { col: z - 100, row: 7 };
  return { col: 0, row: 0 };
};

export default function PeriodicTablePage() {
  const navigate = useNavigate();
  const { t, lang } = useI18n();
  const [selectedEl, setSelectedEl] = useState(null);
  const [showExplanation, setShowExplanation] = useState(false);

  // جلب الفئات للترجمة
  const categoriesList = ['alkali', 'alkaline', 'lanthanide', 'actinide', 'transition', 'post-transition', 'metalloid', 'nonmetal', 'noble', 'unknown'];

  return (
    <div className="min-h-screen p-2 md:p-6 max-w-[1400px] mx-auto flex flex-col overflow-hidden">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-black text-electron-accent">🧪 {t('periodic.title')}</h1>
        <button onClick={() => navigate('/')} className="text-gray-400 hover:text-white">← {t('common.back')}</button>
      </div>

      {/* وسيلة إيضاح الألوان */}
      <div className="flex flex-wrap gap-2 md:gap-4 mb-4 justify-center text-xs md:text-sm">
        {categoriesList.map(cat => (
          <div key={cat} className="flex items-center gap-1">
            <div className={`w-3 h-3 rounded-full border ${getCategoryColor(cat)}`}></div>
            <span className="text-gray-400">{t(`admin.categories.${cat}`)}</span>
          </div>
        ))}
      </div>

      {/* حاوية الجدول الدوري */}
      <div className="flex-1 bg-electron-card p-2 md:p-4 rounded-2xl border border-electron-border overflow-auto shadow-2xl">
        <div 
          className="grid gap-1 min-w-[800px] md:min-w-[1000px]" 
          style={{ 
            gridTemplateColumns: 'repeat(18, minmax(0, 1fr))',
            gridTemplateRows: 'repeat(7, minmax(0, 1fr)) 20px repeat(2, minmax(0, 1fr))'
          }}
        >
          {ELEMENTS.map((el) => {
            const pos = getPosition(el.z);
            return (
              <button
                key={el.z}
                onClick={() => setSelectedEl(el)}
                style={{ gridColumn: pos.col, gridRow: pos.row }}
                className={`p-1 rounded text-center transition-all border flex flex-col justify-between items-center h-[60px] md:h-[70px] ${getCategoryColor(el.cat)} hover:scale-110 hover:z-20 relative shadow-md`}
              >
                <div className="text-[9px] md:text-[10px] text-right w-full px-1 opacity-70">{el.z}</div>
                <div className="font-bold text-base md:text-xl leading-none">{el.symbol}</div>
                <div className="text-[7px] md:text-[8px] truncate w-full px-1 text-center opacity-80">{lang === 'ar' ? el.ar : el.en}</div>
              </button>
            );
          })}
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
                <div className="w-48 h-48 border border-gray-500 rounded-full"></div>
                <div className="absolute w-32 h-32 border border-gray-500 rounded-full"></div>
                <div className="absolute w-16 h-16 border border-gray-500 rounded-full"></div>
              </div>
              <div className={`text-6xl font-black ${getCategoryColor(selectedEl.cat).split(' ')[1]}`}>
                {selectedEl.symbol}
              </div>
              <div className="text-2xl font-bold text-white mt-4 text-center">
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
                <div className="bg-blue-500/10 p-4 rounded-xl border border-blue-500/30 text-sm text-gray-300 leading-relaxed">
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
