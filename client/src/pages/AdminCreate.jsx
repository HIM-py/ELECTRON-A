import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n';
import { ELEMENTS } from '../utils/elements'; // استيراد العناصر مباشرة

// دالة تحديد الألوان الحقيقية للفئات (مطابقة للصورة)
const getCategoryColor = (cat) => {
  const colors = {
    alkali: 'border-red-500/50 text-red-400 bg-red-500/10 hover:bg-red-500/30',
    alkaline: 'border-orange-500/50 text-orange-400 bg-orange-500/10 hover:bg-orange-500/30',
    lanthanide: 'border-pink-500/50 text-pink-400 bg-pink-500/10 hover:bg-pink-500/30',
    actinide: 'border-purple-500/50 text-purple-400 bg-purple-500/10 hover:bg-purple-500/30',
    transition: 'border-blue-500/50 text-blue-400 bg-blue-500/10 hover:bg-blue-500/30',
    'post-transition': 'border-teal-500/50 text-teal-400 bg-teal-500/10 hover:bg-teal-500/30',
    metalloid: 'border-green-500/50 text-green-400 bg-green-500/10 hover:bg-green-500/30',
    nonmetal: 'border-emerald-500/50 text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/30',
    noble: 'border-cyan-500/50 text-cyan-400 bg-cyan-500/10 hover:bg-cyan-500/30',
    unknown: 'border-gray-500/50 text-gray-400 bg-gray-500/10 hover:bg-gray-500/30',
  };
  return colors[cat] || colors.unknown;
};

// دالة تحديد الموقع الحقيقي للعناصر (العمود والصف)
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
  if (z >= 57 && z <= 71) return { col: z - 54, row: 9 }; // لانثانيدات
  if (z >= 72 && z <= 86) return { col: z - 68, row: 6 };
  if (z >= 87 && z <= 88) return { col: z - 86, row: 7 };
  if (z >= 89 && z <= 103) return { col: z - 86, row: 10 }; // أكتينيدات
  if (z >= 104 && z <= 118) return { col: z - 100, row: 7 };
  return { col: 0, row: 0 };
};

export default function AdminCreate() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);
  const [defaultZ, setDefaultZ] = useState([]);
  const [allZ, setAllZ] = useState([]);
  const [questionLimit, setQuestionLimit] = useState('');

  useEffect(() => {
    fetch('/api/default-selection')
      .then(res => res.json())
      .then(data => {
        setDefaultZ(data.zList);
        setSelected(data.zList);
        setQuestionLimit(data.zList.length);
      });
      
    fetch('/api/elements')
      .then(res => res.json())
      .then(data => setAllZ(data.map(e => e.z)));
  }, []);

  useEffect(() => {
    if (!questionLimit || parseInt(questionLimit) > selected.length) {
      setQuestionLimit(selected.length);
    }
  }, [selected]);

  const handleCreate = async () => {
    if (selected.length === 0 || loading) return;
    if (!questionLimit || parseInt(questionLimit) < 1 || parseInt(questionLimit) > selected.length) {
      alert('الرجاء إدخال عدد أسئلة صحيح (بين 1 و ' + selected.length + ')');
      return;
    }
    
    setLoading(true);
    
    try {
      const res = await fetch('/api/room/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          zList: selected,
          questionLimit: parseInt(questionLimit)
        })
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        alert('خطأ: ' + (data.error || 'فشل إنشاء الروم'));
        setLoading(false);
        return;
      }

      sessionStorage.setItem('admin', JSON.stringify({
        roomId: data.roomId,
        code: data.code,
        adminToken: data.adminToken
      }));
      navigate('/admin/room');
    } catch (err) {
      alert('فشل الاتصال بالسيرفر. السيرفر يستيقظ، يرجى المحاولة بعد 30 ثانية.');
      setLoading(false);
    }
  };

  const categoriesList = ['alkali', 'alkaline', 'lanthanide', 'actinide', 'transition', 'post-transition', 'metalloid', 'nonmetal', 'noble', 'unknown'];

  // دالة تحديد المجموعة كاملة عند الضغط على اسمها
  const selectCategory = (cat) => {
    const catZ = ELEMENTS.filter(e => e.cat === cat).map(e => e.z);
    const isAllSelected = catZ.every(z => selected.includes(z));
    
    if (isAllSelected) {
      setSelected(selected.filter(z => !catZ.includes(z)));
    } else {
      setSelected([...new Set([...selected, ...catZ])]);
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-[1200px] mx-auto">
      <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
        <h1 className="text-3xl font-black text-electron-accent flex items-center gap-2">
          <span>⚙️</span> {t('admin.createTitle')}
        </h1>
        <button onClick={() => navigate('/')} className="text-gray-400 hover:text-white flex items-center gap-1">
          <span>←</span> {t('common.back')}
        </button>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <button onClick={() => setSelected(defaultZ)} className="px-5 py-2.5 rounded-xl bg-electron-card border border-electron-border text-sm hover:border-green-400">{t('admin.default30')}</button>
        <button onClick={() => setSelected([...defaultZ].sort(() => 0.5 - Math.random()).slice(0, 20))} className="px-5 py-2.5 rounded-xl bg-electron-card border border-electron-border text-sm hover:border-green-400">{t('admin.select20Random')}</button>
        <button onClick={() => setSelected(allZ)} className="px-5 py-2.5 rounded-xl bg-electron-card border border-electron-border text-sm hover:border-green-400 font-bold text-green-400">{t('admin.selectAll')} (118)</button>
        <button onClick={() => setSelected([])} className="px-5 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm hover:bg-red-500/20">{t('admin.clearAll')}</button>
      </div>

      {/* شريط الألوان التفاعلي */}
      <div className="flex flex-wrap gap-2 md:gap-4 mb-4 justify-center text-[10px] md:text-xs">
        {categoriesList.map(cat => {
          const catZ = ELEMENTS.filter(e => e.cat === cat).map(e => e.z);
          const isAllSelected = catZ.length > 0 && catZ.every(z => selected.includes(z));
          return (
            <button 
              key={cat} 
              onClick={() => selectCategory(cat)}
              className={`flex items-center gap-1.5 px-2 py-1 rounded-md transition-all border border-transparent hover:border-gray-500 ${isAllSelected ? 'bg-white/10' : ''}`}
            >
              <div className={`w-3 h-3 rounded-full border ${getCategoryColor(cat)}`}></div>
              <span className="text-gray-400 font-bold uppercase tracking-wider">{cat}</span>
            </button>
          );
        })}
      </div>

      {/* الجدول الدوري المدمج */}
      <div className="bg-electron-card p-2 md:p-4 rounded-2xl border border-electron-border overflow-auto shadow-2xl mb-8">
        <div 
          className="grid gap-1 md:gap-1.5 min-w-[900px]" 
          style={{ 
            gridTemplateColumns: 'repeat(18, minmax(0, 1fr))',
            gridTemplateRows: 'repeat(7, minmax(0, 1fr)) 20px repeat(2, minmax(0, 1fr))'
          }}
        >
          {ELEMENTS.map((el) => {
            const pos = getPosition(el.z);
            const isSelected = selected.includes(el.z);
            const colorClasses = getCategoryColor(el.cat);
            
            return (
              <button
                key={el.z}
                onClick={() => {
                  if (isSelected) setSelected(selected.filter(z => z !== el.z));
                  else setSelected([...selected, el.z]);
                }}
                style={{ gridColumn: pos.col, gridRow: pos.row }}
                className={`p-0.5 md:p-1 rounded text-center transition-all border flex flex-col justify-between items-center h-[50px] md:h-[65px] relative ${
                  isSelected 
                    ? `${colorClasses} shadow-[0_0_10px_rgba(255,255,255,0.1)] z-10 scale-[1.02] opacity-100` 
                    : 'border-electron-border/50 bg-electron-bg text-gray-500 opacity-40 hover:opacity-100'
                }`}
              >
                <div className="text-[8px] md:text-[10px] text-right w-full px-1 opacity-70">{el.z}</div>
                <div className="font-bold text-sm md:text-lg leading-none">{el.symbol}</div>
                <div className="text-[6px] md:text-[8px] truncate w-full px-1 text-center opacity-80 hidden sm:block">
                  {lang === 'ar' ? el.ar : el.en}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* مربع إدخال عدد الأسئلة */}
      <div className="mt-8 bg-electron-card border border-electron-border rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4 max-w-2xl mx-auto shadow-lg">
        <div>
          <h3 className="text-lg font-bold text-white mb-1">عدد الأسئلة في المسابقة</h3>
          <p className="text-sm text-gray-400">لديك {selected.length} عنصر مختار. كم سؤالاً تريد أن تحتوي المسابقة؟</p>
        </div>
        <div className="flex items-center gap-3">
          <input 
            type="number" 
            min="1" 
            max={selected.length || 1}
            value={questionLimit}
            onChange={(e) => {
               const val = e.target.value;
               setQuestionLimit(val);
            }}
            className="w-24 px-4 py-3 rounded-xl bg-electron-bg border-2 border-electron-border text-center text-xl font-bold text-electron-accent focus:border-electron-accent outline-none"
          />
          <span className="text-gray-400 font-bold">سؤال</span>
        </div>
      </div>

      <div className="mt-8 flex justify-center">
        <button onClick={handleCreate} disabled={loading || selected.length === 0} className="px-12 py-4 rounded-2xl bg-green-500 text-white font-black text-xl hover:scale-105 transition-transform disabled:opacity-50 shadow-lg shadow-green-500/20">
          {loading ? '⏳ جاري الإنشاء...' : `🚀 ${t('admin.createBtn')} (${selected.length})`}
        </button>
      </div>
    </div>
  );
}
