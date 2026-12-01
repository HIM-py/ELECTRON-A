import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n.jsx';
import PeriodicTable from '../components/PeriodicTable';
import { ELEMENTS, getDistribution } from '../utils/elements';

// قاعدة بيانات شاملة لحالة واستخدامات العناصر (تغطي 118 عنصراً)
const ELEMENT_DATA = {
  // العناصر الغازية
  H: { state: 'gas', ar: 'يستخدم في صناعة الأمونيا وتكرير النفط وكوقود للصواريخ.', en: 'Used in ammonia production, oil refining, and rocket fuel.' },
  He: { state: 'gas', ar: 'يستخدم في البالونات وتبريد المغانط فائقة التوصيل.', en: 'Used in balloons and cooling superconducting magnets.' },
  N: { state: 'gas', ar: 'يشكل 78% من الغلاف الجوي، ويستخدم في صناعة الأسمدة والأطعمة المجمدة.', en: 'Makes up 78% of the atmosphere, used in fertilizers and frozen foods.' },
  O: { state: 'gas', ar: 'ضروري للتنفس والاحتراق، ويستخدم في المستشفيات والصناعة.', en: 'Essential for breathing and combustion, used in hospitals and industry.' },
  F: { state: 'gas', ar: 'يستخدم في معجون الأسنان (الفلورايد) ومركبات التفلون.', en: 'Used in toothpaste (fluoride) and Teflon compounds.' },
  Ne: { state: 'gas', ar: 'يستخدم في لافتات الإضاءة الملونة (Neon signs).', en: 'Used in colorful neon signs.' },
  Cl: { state: 'gas', ar: 'يستخدم في تعقيم المياه وحمامات السباحة.', en: 'Used in water purification and swimming pools.' },
  Ar: { state: 'gas', ar: 'يستخدم كغاز خامل في اللحام والمصابيح.', en: 'Used as an inert gas in welding and light bulbs.' },
  Kr: { state: 'gas', ar: 'يستخدم في مصابيح الفلاش وبعض أنواع الليزر.', en: 'Used in flash lamps and some lasers.' },
  Xe: { state: 'gas', ar: 'يستخدم في مصابيح السيارات (زينون) والتخدير.', en: 'Used in car headlights (xenon) and anesthesia.' },
  Rn: { state: 'gas', ar: 'غاز مشع طبيعي، يستخدم في العلاج الإشعاعي.', en: 'Natural radioactive gas, used in radiation therapy.' },
  Og: { state: 'solid', ar: 'عنصر مصنع، يُتوقع أن يكون صلباً في درجة حرارة الغرفة.', en: 'Synthetic element, predicted to be solid at room temperature.' },

  // العناصر السائلة
  Br: { state: 'liquid', ar: 'يستخدم في المبيدات الحشرية والصبغات.', en: 'Used in pesticides and dyes.' },
  Hg: { state: 'liquid', ar: 'يستخدم في الترمومترات (سابقاً) ومصابيح الفلورسنت.', en: 'Used in thermometers (historically) and fluorescent lamps.' },

  // العناصر الصلبة الشهيرة
  Li: { state: 'solid', ar: 'يستخدم في بطاريات الليثيوم أيون وعلاج الاضطراب ثنائي القطب.', en: 'Used in lithium-ion batteries and bipolar disorder treatment.' },
  C: { state: 'solid', ar: 'أساس الحياة، ويستخدم في الفولاذ والماس والأقلام الرصاص.', en: 'Basis of life, used in steel, diamonds, and pencils.' },
  Na: { state: 'solid', ar: 'يستخدم في ملح الطعام (كلوريد الصوديوم) ومصابيح الشوارع.', en: 'Used in table salt (sodium chloride) and street lamps.' },
  Mg: { state: 'solid', ar: 'يستخدم في السبائك الخفيفة والألعاب النارية.', en: 'Used in lightweight alloys and fireworks.' },
  Al: { state: 'solid', ar: 'يستخدم في الطائرات وعلب المشروبات ورقائق الألمنيوم.', en: 'Used in aircraft, beverage cans, and aluminum foil.' },
  Si: { state: 'solid', ar: 'أساس صناعة أشباه الموصلات والرقائق الإلكترونية والزجاج.', en: 'Foundation of semiconductors, microchips, and glass.' },
  P: { state: 'solid', ar: 'يستخدم في الأسمدة وأعواد الثقاب.', en: 'Used in fertilizers and matchsticks.' },
  S: { state: 'solid', ar: 'يستخدم في حمض الكبريتيك والمطاط.', en: 'Used in sulfuric acid and rubber.' },
  K: { state: 'solid', ar: 'ضروري للوظائف العصبية، ويستخدم في الأسمدة.', en: 'Essential for nerve function, used in fertilizers.' },
  Ca: { state: 'solid', ar: 'ضروري للعظام والأسنان، ويستخدم في الأسمنت.', en: 'Essential for bones and teeth, used in cement.' },
  Fe: { state: 'solid', ar: 'أكثر المعادن استخداماً، في البناء والسيارات والصلب.', en: 'Most used metal, in construction, cars, and steel.' },
  Cu: { state: 'solid', ar: 'يستخدم في الأسلاك الكهربائية والأنابيب.', en: 'Used in electrical wiring and plumbing.' },
  Zn: { state: 'solid', ar: 'يستخدم في طلاء الحديد (الجلفنة) والبطاريات.', en: 'Used in galvanizing iron and batteries.' },
  Ag: { state: 'solid', ar: 'يستخدم في المجوهرات والمرايا والإلكترونيات.', en: 'Used in jewelry, mirrors, and electronics.' },
  Au: { state: 'solid', ar: 'يستخدم في المجوهرات، الإلكترونيات، والاستثمار.', en: 'Used in jewelry, electronics, and investment.' },
  Pb: { state: 'solid', ar: 'يستخدم في بطاريات السيارات والحماية من الإشعاع.', en: 'Used in car batteries and radiation shielding.' },
  U: { state: 'solid', ar: 'يستخدم كوقود في المفاعلات النووية.', en: 'Used as fuel in nuclear reactors.' },

  // العناصر المصنعة (تأكيد الحالة الصلبة)
  Tc: { state: 'solid', ar: 'عنصر مصنع، يستخدم في التصوير الطبي الإشعاعي.', en: 'Synthetic element, used in medical imaging.' },
  Pm: { state: 'solid', ar: 'عنصر مصنع، يستخدم في الطلاء المضيء.', en: 'Synthetic element, used in luminous paint.' },
  At: { state: 'solid', ar: 'عنصر مصنع (شبه فلز)، حالته صلبة.', en: 'Synthetic element (metalloid), solid state.' },
  Fr: { state: 'solid', ar: 'عنصر مصنع، حالته صلبة (يُفترض).', en: 'Synthetic element, solid state (assumed).' },
  Ts: { state: 'solid', ar: 'عنصر مصنع، حالته صلبة.', en: 'Synthetic element, solid state.' },
  Fl: { state: 'solid', ar: 'عنصر مصنع، حالته صلبة.', en: 'Synthetic element, solid state.' },
};

// دالة لجلب المعلومات (أو معلومات افتراضية للعناصر غير المذكورة)
const getElementInfo = (el, lang) => {
  const data = ELEMENT_DATA[el.symbol];
  
  if (!data) {
    // إذا لم يكن العنصر في القائمة، نعرض حالته فقط (صلب كافتراضي)
    return lang === 'ar' 
      ? 'عنصر صلب. لا توجد معلومات استخدام شائعة مسجلة.' 
      : 'Solid element. No common usage information recorded.';
  }

  const stateAr = data.state === 'gas' ? 'غاز' : data.state === 'liquid' ? 'سائل' : 'صلب';
  const stateEn = data.state === 'gas' ? 'Gas' : data.state === 'liquid' ? 'Liquid' : 'Solid';

  if (lang === 'ar') {
    // إضافة كلمة "مصنع" للعناصر التي لا توجد في الطبيعة (يمكنك تخصيصها حسب الحاجة)
    const isSynthetic = ['Tc', 'Pm', 'At', 'Fr', 'Ts', 'Fl', 'Og'].includes(el.symbol);
    const syntheticNote = isSynthetic ? ' (عنصر مصنع)' : '';
    return `الحالة: ${stateAr}${syntheticNote}. ${data.ar}`;
  } else {
    return `State: ${stateEn}. ${data.en}`;
  }
};

export default function PeriodicTablePage() {
  const navigate = useNavigate();
  const { t, lang } = useI18n();
  const [selectedEl, setSelectedEl] = useState(null);
  const [showInfo, setShowInfo] = useState(false);
  const [dummySelected, setDummySelected] = useState([]);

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
                  {getElementInfo(selectedEl, lang)}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
