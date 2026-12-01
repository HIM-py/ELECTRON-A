import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n.jsx';
import PeriodicTable from '../components/PeriodicTable';
import { ELEMENTS, getDistribution } from '../utils/elements';

// قائمة بالعناصر الغازية (في درجة حرارة الغرفة)
const GASES = [1, 2, 7, 8, 9, 10, 17, 18, 36, 54, 86, 118];
// قائمة بالعناصر السائلة (في درجة حرارة الغرفة)
const LIQUIDS = [35, 80];

export default function PeriodicTablePage() {
  const navigate = useNavigate();
  const { t, lang } = useI18n();
  const [selectedEl, setSelectedEl] = useState(null);
  const [showInfo, setShowInfo] = useState(false);
  const [dummySelected, setDummySelected] = useState([]);

  const getElementInfo = (el) => {
    const isGas = GASES.includes(el.z);
    const isLiquid = LIQUIDS.includes(el.z);
    const isSolid = !isGas && !isLiquid;
    
    // تحديد الحالة
    const stateAr = isGas ? 'غاز' : isLiquid ? 'سائل' : 'صلب';
    const stateEn = isGas ? 'Gas' : isLiquid ? 'Liquid' : 'Solid';

    // قاعدة بيانات صغيرة للمعلومات المفيدة (يمكنك التوسع فيها)
    const facts = {
      H: { ar: 'يستخدم في صناعة الأمونيا وتكرير النفط وكوقود للصواريخ.', en: 'Used in ammonia production, oil refining, and rocket fuel.' },
      He: { ar: 'يستخدم في البالونات وتبريد المغانط فائقة التوصيل.', en: 'Used in balloons and cooling superconducting magnets.' },
      Li: { ar: 'يستخدم في بطاريات الليثيوم أيون وعلاج الاضطراب ثنائي القطب.', en: 'Used in lithium-ion batteries and bipolar disorder treatment.' },
      C: { ar: 'أساس الحياة، ويستخدم في الفولاذ والماس والأقلام الرصاص.', en: 'Basis of life, used in steel, diamonds, and pencils.' },
      O: { ar: 'ضروري للتنفس والاحتراق، ويستخدم في المستشفيات.', en: 'Essential for breathing and combustion, used in hospitals.' },
      Fe: { ar: 'أكثر المعادن استخداماً، في البناء والسيارات والصلب.', en: 'Most used metal, in construction, cars, and steel.' },
      Au: { ar: 'يستخدم في المجوهرات، الإلكترونيات، والاستثمار.', en: 'Used in jewelry, electronics, and investment.' },
      U: { ar: 'يستخدم كوقود في المفاعلات النووية.', en: 'Used as fuel in nuclear reactors.' },
      Si: { ar: 'أساس صناعة أشباه الموصلات والرقائق الإلكترونية.', en: 'Foundation of semiconductors and microchips.' },
    };

    const fact = facts[el.symbol] || { 
      ar: 'لا توجد معلومات إضافية مسجلة.', 
      en: 'No additional information recorded.' 
    };

    if (lang === 'ar') {
      return `الحالة في درجة حرارة الغرفة: ${stateAr}. ${fact.ar}`;
    } else {
      return `State at room temperature: ${stateEn}. ${fact.en}`;
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-[1400px] mx-auto flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-black text-electron-accent">🧪 {t('periodic.title')}</h1>
        <button onClick={() => navigate('/')} className="text-gray-400 hover:text-white">← {t('common.back')}</button>
      </div>

      <div className="flex-1">
        <PeriodicTable 
          selected={dummySelected} 
          onChange={(z) => {
            if (z.length === 1) {
              const el = ELEMENTS.find(e => e.z === z[0]);
              if (el) {
                setSelectedEl(el);
                setDummySelected([]);
              }
            } else {
              setDummySelected([]);
            }
          }} 
        />
      </div>

      {selectedEl && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-electron-card border-2 border-electron-border rounded-3xl p-6 md:p-8 w-full max-w-2xl relative shadow-2xl flex flex-col md:flex-row gap-8">
            <button 
              onClick={() => { setSelectedEl(null); setShowInfo(false); }} 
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
              <div className="text-6xl font-black text-electron-accent">{selectedEl.symbol}</div>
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
                onClick={() => setShowInfo(!showInfo)}
                className="bg-blue-500/20 text-blue-400 py-2 px-4 rounded-lg font-bold hover:bg-blue-500/30 transition-colors mb-4"
              >
                💡 {lang === 'ar' ? 'معلومات عن العنصر' : 'Element Info'}
              </button>

              {showInfo && (
                <div className="bg-blue-500/10 p-4 rounded-xl border border-blue-500/30 text-sm text-gray-300 leading-relaxed">
                  {getElementInfo(selectedEl)}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
