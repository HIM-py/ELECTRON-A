import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';
// استيراد التصنيفات الصحيحة 100% من ملفك
import { ELEMENTS } from '../utils/elements';

const categoryColors = {
  nonmetal: 'border-emerald-500 text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20',
  noble: 'border-cyan-500 text-cyan-400 bg-cyan-500/10 hover:bg-cyan-500/20',
  alkali: 'border-red-500 text-red-400 bg-red-500/10 hover:bg-red-500/20',
  alkaline: 'border-orange-500 text-orange-400 bg-orange-500/10 hover:bg-orange-500/20',
  metalloid: 'border-green-500 text-green-400 bg-green-500/10 hover:bg-green-500/20',
  halogen: 'border-pink-500 text-pink-400 bg-pink-500/10 hover:bg-pink-500/20',
  transition: 'border-blue-500 text-blue-400 bg-blue-500/10 hover:bg-blue-500/20',
  'post-transition': 'border-teal-500 text-teal-400 bg-teal-500/10 hover:bg-teal-500/20',
  lanthanide: 'border-fuchsia-500 text-fuchsia-400 bg-fuchsia-500/10 hover:bg-fuchsia-500/20',
  actinide: 'border-purple-500 text-purple-400 bg-purple-500/10 hover:bg-purple-500/20',
  unknown: 'border-gray-500 text-gray-400 bg-gray-500/10 hover:bg-gray-500/20'
};

export default function PeriodicTable({ selected, onChange }) {
  const { t, lang } = useI18n();
  const [elements, setElements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // نستخدم البيانات من ملف elements.js الذي يحمل التصنيف الصحيح
    setElements(ELEMENTS);
    setLoading(false);
  }, []);

  const toggleElement = (z) => {
    if (selected.includes(z)) {
      onChange(selected.filter(id => id !== z));
    } else {
      onChange([...selected, z]);
    }
  };

  const toggleCategory = (cat) => {
    const catElements = elements.filter(e => e.cat === cat).map(e => e.z);
    const isAllSelected = catElements.every(z => selected.includes(z));
    
    if (isAllSelected) {
      onChange(selected.filter(z => !catElements.includes(z)));
    } else {
      const newSelected = new Set([...selected, ...catElements]);
      onChange(Array.from(newSelected));
    }
  };

  const togglePeriod = (period) => {
    const periodRanges = {
      1: [1, 2], 2: [3, 10], 3: [11, 18], 4: [19, 36], 
      5: [37, 54], 6: [55, 86], 7: [87, 118]
    };
    const [min, max] = periodRanges[period];
    const periodElements = elements.filter(e => e.z >= min && e.z <= max).map(e => e.z);
    const isAllSelected = periodElements.every(z => selected.includes(z));

    if (isAllSelected) {
      onChange(selected.filter(z => !periodElements.includes(z)));
    } else {
      const newSelected = new Set([...selected, ...periodElements]);
      onChange(Array.from(newSelected));
    }
  };

  if (loading) return <div className="text-center py-10 text-gray-500">Loading...</div>;

  const getEl = (z) => elements.find(e => e.z === z);

  const renderCell = (z) => {
    if (!z) return <div key={`empty-${Math.random()}`} className="aspect-square"></div>;
    const el = getEl(z);
    if (!el) return <div key={`empty-${z}`} className="aspect-square"></div>;

    const isSelected = selected.includes(z);
    // نستخدم el.cat المباشر من البيانات الصحيحة
    const cat = el.cat; 
    const baseStyle = categoryColors[cat] || categoryColors.unknown;

    const massApprox = el.z === 1 ? '1.008' : (el.z * 2).toFixed(2); 

    return (
      <button
        key={z}
        onClick={() => toggleElement(z)}
        className={`
          relative w-full aspect-square flex flex-col items-center justify-center rounded border transition-all p-0.5 hover:scale-105
          ${isSelected 
            ? 'bg-green-500/30 text-green-300 border-green-400 font-bold shadow-[0_0_15px_rgba(74,222,128,0.6)] scale-110 z-10' 
            : `${baseStyle}`}
        `}
      >
        <span className="absolute top-0.5 left-1 text-[8px] md:text-[10px] opacity-80 font-mono">{el.z}</span>
        <span className="font-bold text-[10px] md:text-xs leading-none mt-1">{el.symbol}</span>
        <span className="text-[6px] md:text-[8px] truncate w-full text-center mt-1 opacity-80 hidden md:block">
          {lang === 'ar' ? el.ar : el.en}
        </span>
        <span className="text-[5px] md:text-[7px] opacity-50 font-mono hidden lg:block mt-0.5">
          {massApprox}
        </span>
      </button>
    );
  };

  const availableCategories = [
    'alkali', 'alkaline', 'lanthanide', 'actinide', 'transition', 
    'post-transition', 'metalloid', 'nonmetal', 'noble', 'unknown'
  ];

  return (
    <div className="bg-electron-card border border-electron-border rounded-2xl p-4 md:p-6 overflow-x-auto" dir="ltr">
      <div className="min-w-[900px] max-w-[1200px] mx-auto">
        
        {/* شريط المجموعات */}
        <div className="flex justify-center items-center gap-2 md:gap-4 mb-6 flex-wrap">
          {availableCategories.map((key) => (
            <button 
              key={key} 
              onClick={() => toggleCategory(key)}
              className={`text-[10px] md:text-xs font-bold px-2 py-1 rounded hover:bg-white/10 transition-colors ${categoryColors[key]?.split(' ')[1] || 'text-gray-400'}`}
            >
              {t(`admin.categories.${key}`)}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          {/* أرقام الدورات */}
          <div className="flex flex-col justify-between py-[2px]">
            {[1, 2, 3, 4, 5, 6, 7].map(p => (
              <button 
                key={p} 
                onClick={() => togglePeriod(p)}
                className="w-6 h-full md:h-auto md:aspect-square flex items-center justify-center text-xs text-gray-500 font-bold hover:text-white hover:bg-white/10 rounded transition-colors"
              >
                {p}
              </button>
            ))}
            <div className="h-4"></div>
            <div className="h-[calc(100%/14)]"></div>
            <div className="h-[calc(100%/14)]"></div>
          </div>

          {/* الجدول */}
          <div className="flex-1 flex flex-col gap-1 md:gap-1.5">
            
            <div className="flex justify-between w-full">
              <div className="w-[calc(100%/18)]">{renderCell(1)}</div>
              <div className="w-[calc(100%/18)]">{renderCell(2)}</div>
            </div>

            <div className="grid grid-cols-18 gap-1 md:gap-1.5">
              {renderCell(3)}
              {renderCell(4)}
              <div className="col-span-10"></div>
              {[5,6,7,8,9,10].map(z => renderCell(z))}
            </div>

            <div className="grid grid-cols-18 gap-1 md:gap-1.5">
              {renderCell(11)}
              {renderCell(12)}
              <div className="col-span-10"></div>
              {[13,14,15,16,17,18].map(z => renderCell(z))}
            </div>

            <div className="grid grid-cols-18 gap-1 md:gap-1.5">
              {Array.from({length: 18}, (_, i) => renderCell(i + 19))}
            </div>

            <div className="grid grid-cols-18 gap-1 md:gap-1.5">
              {Array.from({length: 18}, (_, i) => renderCell(i + 37))}
            </div>

            <div className="grid grid-cols-18 gap-1 md:gap-1.5">
              {renderCell(55)}
              {renderCell(56)}
              <div className="aspect-square bg-electron-bg border border-electron-border rounded flex items-center justify-center text-[9px] text-gray-500">57-71</div>
              {[72,73,74,75,76,77,78,79,80,81,82,83,84,85,86].map(z => renderCell(z))}
            </div>

            <div className="grid grid-cols-18 gap-1 md:gap-1.5">
              {renderCell(87)}
              {renderCell(88)}
              <div className="aspect-square bg-electron-bg border border-electron-border rounded flex items-center justify-center text-[9px] text-gray-500">89-103</div>
              {[104,105,106,107,108,109,110,111,112,113,114,115,116,117,118].map(z => renderCell(z))}
            </div>

            <div className="h-4"></div>

            <div className="grid grid-cols-18 gap-1 md:gap-1.5">
              <div className="col-span-2"></div>
              {Array.from({length: 15}, (_, i) => renderCell(i + 57))}
              <div className="col-span-1"></div>
            </div>

            <div className="grid grid-cols-18 gap-1 md:gap-1.5">
              <div className="col-span-2"></div>
              {Array.from({length: 15}, (_, i) => renderCell(i + 89))}
              <div className="col-span-1"></div>
            </div>

          </div>
        </div>

      </div>
      
      <div className="mt-6 text-center text-sm text-green-400 font-bold">
        {selected.length} عنصر محدد
      </div>
    </div>
  );
}
