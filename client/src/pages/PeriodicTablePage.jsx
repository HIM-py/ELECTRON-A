import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n.jsx';
import PeriodicTable from '../components/PeriodicTable';
import { ELEMENTS, getDistribution } from '../utils/elements';

// قاموس الحقائق الممتعة (Fun Facts) لجميع العناصر
const FUN_FACTS = {
  H: { ar: 'أخف غاز في الكون ويشكل 75% من الكتلة المرئية!', en: 'The lightest gas in the universe, making up 75% of visible mass!' },
  He: { ar: 'لا يتجمد أبداً في الظروف العادية، ويستخدم في البالونات!', en: 'Never freezes under normal conditions, used in balloons!' },
  Li: { ar: 'أخف الفلزات، ويطفو على الماء!', en: 'The lightest metal, it floats on water!' },
  Be: { ar: 'سام جداً ولكنه شفاف لأشعة إكس، لذا يستخدم في نوافذ أجهزة الأشعة!', en: 'Highly toxic but transparent to X-rays, used in X-ray windows!' },
  B: { ar: 'يستخدم في صناعة الزجاج المقاوم للحرارة (البايركس).', en: 'Used to make heat-resistant glass (Pyrex).' },
  C: { ar: 'الماس والجرافيت كلاهما من الكربون!', en: 'Both diamonds and graphite are made of carbon!' },
  N: { ar: 'يشكل 78% من الغلاف الجوي، ولكنه سائل عند -196 درجة!', en: 'Makes up 78% of the atmosphere, but is liquid at -196°C!' },
  O: { ar: 'يشكل 21% من الهواء، وسائل الأكسجين أزرق فاتح!', en: 'Makes up 21% of air, and liquid oxygen is light blue!' },
  F: { ar: 'أكثر العناصر تفاعلاً، ويتحد مع كل شيء تقريباً!', en: 'The most reactive element, it reacts with almost everything!' },
  Ne: { ar: 'يضيء بلون أحمر برتقالي مميز في لافتات النيون.', en: 'Glows a distinctive red-orange in neon signs.' },
  Na: { ar: 'ينفجر عند وضعه في الماء، ولكنه ضروري لحياتك (ملح الطعام)!', en: 'Explodes in water, but is essential for life (table salt)!' },
  Mg: { ar: 'يحترق بضوء أبيض ساطع جداً، ويستخدم في الألعاب النارية.', en: 'Burns with a brilliant white light, used in fireworks.' },
  Al: { ar: 'أكثر الفلزات وفرة في القشرة الأرضية، ولكنه كان أغلى من الذهب قديماً!', en: 'Most abundant metal in Earth\'s crust, but was once more expensive than gold!' },
  Si: { ar: 'أساس الرقائق الإلكترونية والزجاج والرمل!', en: 'The foundation of microchips, glass, and sand!' },
  P: { ar: 'يشتعل تلقائياً في الهواء (الفوسفور الأبيض)!', en: 'Ignites spontaneously in air (white phosphorus)!' },
  S: { ar: 'له رائحة كريهة (مثل البيض الفاسد)، ويستخدم في المطاط.', en: 'Has a foul smell (like rotten eggs), used in rubber.' },
  Cl: { ar: 'غاز سام ولكنه يستخدم لتعقيم مياه الشرب!', en: 'Toxic gas but used to purify drinking water!' },
  Ar: { ar: 'ثالث أكثر الغازات وفرة في الغلاف الجوي، وخامل جداً.', en: 'Third most abundant gas in the atmosphere, very inert.' },
  K: { ar: 'ضروري لعضلاتك، ويشتعل عند ملامسته للماء.', en: 'Essential for your muscles, catches fire when touching water.' },
  Ca: { ar: 'ضروري لعظامك وأسنانك، ويوجد في الطباشير.', en: 'Essential for your bones and teeth, found in chalk.' },
  Sc: { ar: 'يستخدم في صناعة الدراجات الهوائية عالية الجودة.', en: 'Used in high-quality bicycle frames.' },
  Ti: { ar: 'قوي كالفولاذ ولكنه أخف، ويستخدم في الطائرات والأطراف الصناعية.', en: 'Strong as steel but lighter, used in aircraft and prosthetics.' },
  V: { ar: 'يستخدم في السبائك القوية جداً وفي البطاريات.', en: 'Used in very strong alloys and batteries.' },
  Cr: { ar: 'يعطي الصدأ لونه اللامع (طلاء الكروم).', en: 'Gives chrome its shiny finish (chrome plating).' },
  Mn: { ar: 'ضروري لصناعة الفولاذ المقاوم للصدأ.', en: 'Essential for making stainless steel.' },
  Fe: { ar: 'أكثر المعادن استخداماً، ويشكل قلب الأرض!', en: 'Most used metal, forms Earth\'s core!' },
  Co: { ar: 'يعطي الزجاج لوناً أزرق جميلاً، ويستخدم في البطاريات.', en: 'Gives glass a beautiful blue color, used in batteries.' },
  Ni: { ar: 'يستخدم في العملات المعدنية والفولاذ المقاوم للصدأ.', en: 'Used in coins and stainless steel.' },
  Cu: { ar: 'موصل ممتاز للكهرباء، ويتحول لونه للأخضر مع الزمن (الصدأ)!', en: 'Excellent conductor of electricity, turns green over time (patina)!' },
  Zn: { ar: 'يحمي الحديد من الصدأ (الجلفنة).', en: 'Protects iron from rust (galvanization).' },
  Ga: { ar: 'ينصهر في يدك! (درجة انصهاره 29 درجة).', en: 'Melts in your hand! (melting point 29°C).' },
  Ge: { ar: 'يستخدم في الألياف الضوئية والكاميرات.', en: 'Used in fiber optics and cameras.' },
  As: { ar: 'سام تاريخياً (سم الفئران)، ولكنه يستخدم في أشباه الموصلات.', en: 'Historically toxic (rat poison), but used in semiconductors.' },
  Se: { ar: 'ضروري لصحة الشعر، ويعطي الزجاج لوناً أحمر.', en: 'Essential for hair health, gives glass a red color.' },
  Br: { ar: 'أحد العنصرين السائلين فقط في درجة حرارة الغرفة (بني محمر).', en: 'One of only two liquid elements at room temp (reddish-brown).' },
  Kr: { ar: 'يستخدم في مصابيح الفلاش القديمة.', en: 'Used in old flash lamps.' },
  Rb: { ar: 'يستخدم في الساعات الذرية الدقيقة جداً.', en: 'Used in highly accurate atomic clocks.' },
  Sr: { ar: 'يعطي الألعاب النارية اللون الأحمر!', en: 'Gives fireworks their red color!' },
  Y: { ar: 'يستخدم في شاشات التلفزيون القديمة (CRT).', en: 'Used in old TV screens (CRT).' },
  Zr: { ar: 'يستخدم في المفاعلات النووية، ويشبه الماس عند قصه.', en: 'Used in nuclear reactors, looks like diamond when cut.' },
  Nb: { ar: 'يستخدم في المغانط فائقة التوصيل.', en: 'Used in superconducting magnets.' },
  Mo: { ar: 'يتمتع بأعلى نقطة انصهار بين العناصر الشائعة.', en: 'Has one of the highest melting points among common elements.' },
  Tc: { ar: 'أول عنصر مصنع، ويستخدم في التصوير الطبي.', en: 'First synthetic element, used in medical imaging.' },
  Ru: { ar: 'يستخدم في الإلكترونيات والمجوهرات الرخيصة.', en: 'Used in electronics and inexpensive jewelry.' },
  Rh: { ar: 'أغلى من الذهب والبلاتين، ويستخدم في المحولات الحفازة.', en: 'More expensive than gold and platinum, used in catalytic converters.' },
  Pd: { ar: 'يمتص الهيدروجين بكميات كبيرة، ويستخدم في المحولات.', en: 'Absorbs large amounts of hydrogen, used in converters.' },
  Ag: { ar: 'أفضل موصل للكهرباء، وله خصائص مضادة للبكتيريا!', en: 'Best conductor of electricity, has antibacterial properties!' },
  Cd: { ar: 'سام، ويستخدم في بطاريات النيكل-كادميوم.', en: 'Toxic, used in nickel-cadmium batteries.' },
  In: { ar: 'يصرخ عند ثنيه! (يُصدر صوتاً عند الانحناء).', en: 'Screams when bent! (emits a sound when bent).' },
  Sn: { ar: 'يستخدم في طلاء العلب المعدنية (الصفيح).', en: 'Used to coat tin cans.' },
  Sb: { ar: 'يستخدم في مثبطات اللهب.', en: 'Used in flame retardants.' },
  Te: { ar: 'نادر جداً، ويستخدم في الألواح الشمسية.', en: 'Very rare, used in solar panels.' },
  I: { ar: 'ضروري للغدة الدرقية، ويتسامى (يتحول لغاز) عند تسخينه.', en: 'Essential for the thyroid, sublimates (turns to gas) when heated.' },
  Xe: { ar: 'يستخدم في مصابيح السيارات القوية (الزينون).', en: 'Used in powerful car headlights (xenon).' },
  Cs: { ar: 'أكثر الفلزات تفاعلاً، ويستخدم في الساعات الذرية.', en: 'Most reactive metal, used in atomic clocks.' },
  Ba: { ar: 'يستخدم في تصوير الجهاز الهضمي بالأشعة.', en: 'Used in X-ray imaging of the digestive system.' },
  La: { ar: 'يستخدم في عدسات الكاميرات وزجاج النظارات.', en: 'Used in camera lenses and eyeglass glass.' },
  Ce: { ar: 'يستخدم في تلميع الزجاج وفي أحجار القداحة!', en: 'Used in glass polishing and lighter flints!' },
  Pr: { ar: 'يعطي الزجاج لوناً أخضر.', en: 'Gives glass a green color.' },
  Nd: { ar: 'يستخدم في مغانط قوية جداً (السماعات).', en: 'Used in very strong magnets (headphones).' },
  Pm: { ar: 'مشع، ويستخدم في الطلاء المضيء.', en: 'Radioactive, used in luminous paint.' },
  Sm: { ar: 'يستخدم في مغانط السماعات الداخلية.', en: 'Used in magnets for earphones.' },
  Eu: { ar: 'يعطي شاشات التلفزيون اللون الأحمر.', en: 'Gives TV screens their red color.' },
  Gd: { ar: 'يستخدم في التصوير بالرنين المغناطيسي (MRI).', en: 'Used in MRI scans.' },
  Tb: { ar: 'يستخدم في المصابيح الموفرة للطاقة.', en: 'Used in energy-saving lamps.' },
  Dy: { ar: 'يستخدم في مغانط السيارات الكهربائية.', en: 'Used in electric car magnets.' },
  Ho: { ar: 'له أقوى خصائص مغناطيسية بين العناصر.', en: 'Has the strongest magnetic properties of any element.' },
  Er: { ar: 'يستخدم في الألياف الضوئية للإنترنت!', en: 'Used in fiber optic cables for the internet!' },
  Tm: { ar: 'أندر العناصر في القشرة الأرضية.', en: 'Rarest element in Earth\'s crust.' },
  Yb: { ar: 'يستخدم في الساعات الذرية.', en: 'Used in atomic clocks.' },
  Lu: { ar: 'يستخدم في التصوير المقطعي (PET).', en: 'Used in PET scans.' },
  Hf: { ar: 'يستخدم في المفاعلات النووية.', en: 'Used in nuclear reactors.' },
  Ta: { ar: 'يستخدم في مكثفات الهواتف الذكية.', en: 'Used in smartphone capacitors.' },
  W: { ar: 'أعلى نقطة انصهار بين جميع الفلزات (3422 درجة)!', en: 'Highest melting point of all metals (3422°C)!' },
  Re: { ar: 'نادر جداً، ويستخدم في محركات الطائرات.', en: 'Very rare, used in jet engines.' },
  Os: { ar: 'أكثف عنصر طبيعي، ويستخدم في أقلام الحبر.', en: 'Densest natural element, used in fountain pen nibs.' },
  Ir: { ar: 'مقاوم للتآكل، ويوجد في النيازك!', en: 'Corrosion-resistant, found in meteorites!' },
  Pt: { ar: 'يستخدم في المجوهرات والمحولات الحفازة.', en: 'Used in jewelry and catalytic converters.' },
  Au: { ar: 'لا يصدأ أبداً، ويستخدم في الإلكترونيات والمجوهرات.', en: 'Never rusts, used in electronics and jewelry.' },
  Hg: { ar: 'الفلز الوحيد السائل في درجة حرارة الغرفة!', en: 'The ONLY metal that is liquid at room temperature!' },
  Tl: { ar: 'سام جداً، وكان يستخدم في السموم قديماً.', en: 'Highly toxic, historically used in poisons.' },
  Pb: { ar: 'ثقيل وسام، ويحمي من الإشعاع.', en: 'Heavy and toxic, shields against radiation.' },
  Bi: { ar: 'يشكل بلورات ملونة جميلة، ويستخدم في الأدوية.', en: 'Forms beautiful colorful crystals, used in medicine.' },
  Po: { ar: 'مشع جداً، واكتشفته ماري كوري.', en: 'Highly radioactive, discovered by Marie Curie.' },
  At: { ar: 'أندر عنصر طبيعي في القشرة الأرضية، ومصنع.', en: 'Rarest naturally occurring element, synthetic.' },
  Rn: { ar: 'غاز مشع خطير يتراكم في الأقبية.', en: 'Dangerous radioactive gas that accumulates in basements.' },
  Fr: { ar: 'أكثر الفلزات تفاعلاً وإشعاعاً، ومصنع.', en: 'Most reactive and radioactive metal, synthetic.' },
  Ra: { ar: 'يضيء في الظلام، واكتشفته ماري كوري.', en: 'Glows in the dark, discovered by Marie Curie.' },
  Ac: { ar: 'يضيء في الظلام، ومصنع.', en: 'Glows in the dark, synthetic.' },
  Th: { ar: 'يستخدم كوقود نووي محتمل.', en: 'Used as a potential nuclear fuel.' },
  Pa: { ar: 'مشع ونادر جداً.', en: 'Radioactive and very rare.' },
  U: { ar: 'وقود المفاعلات النووية، ومشع جداً.', en: 'Nuclear reactor fuel, highly radioactive.' },
  Np: { ar: 'أول عنصر مصنع بعد اليورانيوم.', en: 'First synthetic element after uranium.' },
  Pu: { ar: 'يستخدم في الأسلحة النووية والمفاعلات، ومصنع.', en: 'Used in nuclear weapons and reactors, synthetic.' },
  Am: { ar: 'يستخدم في كاشفات الدخان! (المنزلية).', en: 'Used in smoke detectors! (household).' },
  Cm: { ar: 'مصنع، ويستخدم في مولدات الطاقة.', en: 'Synthetic, used in power generators.' },
  Bk: { ar: 'مصنع، وسمي على اسم مدينة بيركلي.', en: 'Synthetic, named after Berkeley, California.' },
  Cf: { ar: 'مصنع، ويستخدم في العلاج الإشعاعي.', en: 'Synthetic, used in radiation therapy.' },
  Es: { ar: 'مصنع، واكتشف في تجارب القنبلة الهيدروجينية.', en: 'Synthetic, discovered in hydrogen bomb tests.' },
  Fm: { ar: 'مصنع، وسمي على اسم إنريكو فيرمي.', en: 'Synthetic, named after Enrico Fermi.' },
  Md: { ar: 'مصنع، وسمي على اسم مندليف.', en: 'Synthetic, named after Mendeleev.' },
  No: { ar: 'مصنع، وسمي على اسم نوبل.', en: 'Synthetic, named after Nobel.' },
  Lr: { ar: 'مصنع، وسمي على اسم لورنس.', en: 'Synthetic, named after Lawrence.' },
  Rf: { ar: 'مصنع، وسمي على اسم رذرفورد.', en: 'Synthetic, named after Rutherford.' },
  Db: { ar: 'مصنع، وسمي على اسم دوبنا.', en: 'Synthetic, named after Dubna.' },
  Sg: { ar: 'مصنع، وسمي على اسم سيبورغ.', en: 'Synthetic, named after Seaborg.' },
  Bh: { ar: 'مصنع، وسمي على اسم بور.', en: 'Synthetic, named after Bohr.' },
  Hs: { ar: 'مصنع، وسمي على اسم هيسي.', en: 'Synthetic, named after Hesse.' },
  Mt: { ar: 'مصنع، وسمي على اسم ميتنر.', en: 'Synthetic, named after Meitner.' },
  Ds: { ar: 'مصنع، وسمي على اسم دارمشتات.', en: 'Synthetic, named after Darmstadt.' },
  Rg: { ar: 'مصنع، وسمي على اسم رونتجن.', en: 'Synthetic, named after Roentgen.' },
  Cn: { ar: 'مصنع، وسمي على اسم كوبرنيكوس.', en: 'Synthetic, named after Copernicus.' },
  Nh: { ar: 'مصنع، وسمي على اسم اليابان (نيهون).', en: 'Synthetic, named after Japan (Nihon).' },
  Fl: { ar: 'مصنع، وسمي على اسم مختبر فليروف.', en: 'Synthetic, named after Flerov Laboratory.' },
  Mc: { ar: 'مصنع، وسمي على اسم موسكو.', en: 'Synthetic, named after Moscow.' },
  Lv: { ar: 'مصنع، وسمي على اسم مختبر ليفرمور.', en: 'Synthetic, named after Livermore Laboratory.' },
  Ts: { ar: 'مصنع، وسمي على اسم تينيسي.', en: 'Synthetic, named after Tennessee.' },
  Og: { ar: 'أثقل عنصر تم اكتشافه، ومصنع.', en: 'Heaviest discovered element, synthetic.' },
};

const getElementInfo = (el, lang) => {
  const fact = FUN_FACTS[el.symbol];
  
  if (!fact) {
    return lang === 'ar' 
      ? 'معلومة إضافية غير متوفرة حالياً.' 
      : 'Additional info not available yet.';
  }

  return lang === 'ar' ? fact.ar : fact.en;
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
                💡 {lang === 'ar' ? 'هل تعلم؟' : 'Did you know?'}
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
