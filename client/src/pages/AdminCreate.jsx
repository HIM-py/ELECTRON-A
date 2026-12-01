import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n.jsx';
import { ELEMENTS, DEFAULT_Z } from '../utils/elements';

// دالة الألوان (نفس التي استخدمناها في PeriodicTablePage)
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

// دالة تحديد المواقع (نفسها)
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
  if (z >= 57 && z <= 71) return { col: z - 54, row: 9 };
  if (z >= 72 && z <= 86) return { col: z - 68, row: 6 };
  if (z >= 87 && z <= 88) return { col: z - 86, row: 7 };
  if (z >= 89 && z <= 103) return { col: z - 86, row: 10 };
  if (z >= 104 && z <= 118) return { col: z - 100, row: 7 };
  return { col: 0, row: 0 };
};

export default function AdminCreate() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [selectedZ, setSelectedZ] = useState(new Set(DEFAULT_Z));
  
  const categoriesList = ['alkali', 'alkaline', 'lanthanide', 'actinide', 'transition', 'post-transition', 'metalloid', 'nonmetal', 'noble', 'unknown'];

  useEffect(() => {
    // جلب العناصر الافتراضية إذا لزم الأمر
    fetch('/api/default-selection')
      .then(res => res.json())
      .then(data => {
        if (data.zList) setSelectedZ(new Set(data.zList));
      }).catch(() => {});
  }, []);

  const toggleElement = (z) => {
    const newSet = new Set(selectedZ);
    if (newSet.has(z)) newSet.delete(z);
    else newSet.add(z);
    setSelectedZ(newSet);
  };

  const selectAll = () => setSelectedZ(new Set(ELEMENTS.map(e => e.z)));
  const clearAll = () => setSelectedZ(new Set());
  const selectDefault30 = () => setSelectedZ(new Set(DEFAULT_Z));
  
  const selectRandom20 = () => {
    const shuffled = [...ELEMENTS].sort(() => 0.5 - Math.random());
    setSelectedZ(new Set(shuffled.slice(0, 20).map(e => e.z)));
  };

  const handleCreate = async () => {
    if (selectedZ.size === 0) return;
    try {
      const res = await fetch('/api/room/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ zList: Array.from(selectedZ) })
      });
      const data = await res.json();
      if (data.ok) {
        sessionStorage.setItem('adminRoom', JSON.stringify(data));
        navigate('/admin/room');
      } else {
        alert('حدث خطأ أثناء إنشاء الغرفة');
      }
    } catch (e) {
      alert('خطأ في الاتصال بالسيرفر');
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-[1400px] mx-auto flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-black text-electron-accent">⚙️ {t('admin.createTitle')}</h1>
        <button onClick={() => navigate('/')} className="text-gray-400 hover:text-white">← {t('common.back')}</button>
      </div>

      <div className="flex flex-wrap justify-center gap-4 mb-6">
        <button onClick={selectDefault30} className="px-4 py-2 bg-electron-card border border-electron-border rounded-lg text-white hover:bg-white/10">{t('admin.default30')}</button>
        <button onClick={selectRandom20} className="px-4 py-2 bg-electron-card border border-electron-border rounded-lg text-white hover:bg-white/10">{t('admin.select20Random')}</button>
        <button onClick={selectAll} className="px-4 py-2 bg-electron-card border border-electron-border rounded-lg text-white hover:bg-white/10">{t('admin.selectAll')}</button>
        <button onClick={clearAll} className="px-4 py-2 bg-red-600/20 border border-red-500 text-red-400 rounded-lg hover:bg-red-600/40">{t('admin.clearAll')}</button>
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

      <div className="flex-1 bg-electron-card p-2 md:p-4 rounded-2xl border border-electron-border overflow-auto shadow-2xl mb-6">
        <div 
          className="grid gap-1 min-w-[800px] md:min-w-[1000px]" 
          style={{ 
            gridTemplateColumns: 'repeat(18, minmax(0, 1fr))',
            gridTemplateRows: 'repeat(7, minmax(0, 1fr)) 20px repeat(2, minmax(0, 1fr))'
          }}
        >
          {ELEMENTS.map((el) => {
            const pos = getPosition(el.z);
            const isSelected = selectedZ.has(el.z);
            const colorClasses = getCategoryColor(el.cat);
            return (
              <button
                key={el.z}
                onClick={() => toggleElement(el.z)}
                style={{ gridColumn: pos.col, gridRow: pos.row }}
                className={`p-1 rounded text-center transition-all border flex flex-col justify-between items-center h-[60px] md:h-[70px] relative ${
                  isSelected ? colorClasses : 'border-electron-border bg-electron-bg text-gray-500 opacity-50'
                } hover:scale-110 hover:z-20 shadow-md`}
              >
                <div className="text-[9px] md:text-[10px] text-right w-full px-1 opacity-70">{el.z}</div>
                <div className="font-bold text-base md:text-xl leading-none">{el.symbol}</div>
                <div className="text-[7px] md:text-[8px] truncate w-full px-1 text-center opacity-80">{lang === 'ar' ? el.ar : el.en}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="text-center mb-12">
        <p className="text-gray-400 mb-4">{t('admin.selectedCount', { n: selectedZ.size })}</p>
        <button 
          onClick={handleCreate}
          disabled={selectedZ.size === 0}
          className="px-12 py-4 rounded-2xl bg-electron-accent text-black font-black text-xl hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100 shadow-lg"
        >
          {t('admin.createBtn')} 🚀
        </button>
      </div>
    </div>
  );
}
