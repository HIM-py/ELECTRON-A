import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n.jsx';
import PeriodicTable from '../components/PeriodicTable';
import { getDistribution } from '../utils/elements';

export default function PeriodicTablePage() {
  const navigate = useNavigate();
  const { t, lang } = useI18n();
  const [selectedEl, setSelectedEl] = useState(null);
  const [showExplanation, setShowExplanation] = useState(false);
  
  // حالة وهمية للمكون، لأننا لا نستخدم ميزة "التحديد" في صفحة العرض هذه
  const [dummySelected, setDummySelected] = useState([]);

  // دالة تفتح النافذة المنبثقة عند اختيار عنصر
  const handleElementClick = (z) => {
    // بما أن المكون PeriodicTable لا يرسل العنصر نفسه، سنبحث عنه
    // ملاحظة: في الكود السابق، المكون يستخدم selected و onChange.
    // سنقوم بتمرير دالة التحديد هنا لفتح النافذة.
  };

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-[1400px] mx-auto flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-black text-electron-accent">🧪 {t('periodic.title')}</h1>
        <button onClick={() => navigate('/')} className="text-gray-400 hover:text-white">← {t('common.back')}</button>
      </div>

      {/* نستخدم مكون الجدول الذي برمجته */}
      <div className="flex-1">
        <PeriodicTable 
          selected={dummySelected} 
          onChange={(z) => {
            // هذه الدالة تعمل عندما يضغط المستخدم على عنصر
            // z هنا هي مصفوفة العناصر المحددة
            if (z.length > dummySelected.length) {
              // إذا تمت إضافة عنصر جديد (تم الضغط عليه)
              const newZ = z.find(id => !dummySelected.includes(id));
              if (newZ) {
                // نجلب بيانات العنصر من مصفوفة العناصر
                import('../utils/elements').then(({ ELEMENTS }) => {
                   const el = ELEMENTS.find(e => e.z === newZ);
                   if (el) {
                     setSelectedEl(el);
                     setDummySelected([]); // نصفر التحديد فوراً لكي لا يبقى أخضر
                   }
                });
              }
            }
          }} 
        />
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
              <div className="text-6xl font-black text-electron-accent">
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
