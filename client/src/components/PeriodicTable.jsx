import { useEffect, useState } from 'react';
// import { useI18n } from '../i18n'; // تم إيقافها لأننا نريد أسماء إنجليزية بالجدول

function getCategory(z) {
  if ([1, 6, 7, 8, 15, 16, 34].includes(z)) return 'nonmetal';
  if ([2, 10, 18, 36, 54, 86, 118].includes(z)) return 'noble';
  if ([3, 11, 19, 37, 55, 87].includes(z)) return 'alkali';
  if ([4, 12, 20, 38, 56, 88].includes(z)) return 'alkaline';
  if ([5, 14, 32, 33, 51, 52].includes(z)) return 'metalloid';
  if ([9, 17, 35, 53, 85, 117].includes(z)) return 'halogen';
  if ((z >= 21 && z <= 30) || (z >= 39 && z <= 48) || (z >= 72 && z <= 80) || (z >= 104 && z <= 112)) return 'transition';
  if ((z >= 13 && z <= 16) || (z >= 31 && z <= 34) || (z >= 49 && z <= 52) || (z >= 81 && z <= 84) || (z >= 113 && z <= 116)) return 'post-transition';
  if (z >= 57 && z <= 71) return 'lanthanide';
  if (z >= 89 && z <= 103) return 'actinide';
  return 'unknown';
}

const categoryColors = {
  nonmetal: 'border-green-500/50 text-green-400 bg-green-500/10',
  noble: 'border-blue-400/50 text-blue-400 bg-blue-400/10',
  alkali: 'border-yellow-400/50 text-yellow-400 bg-yellow-400/10',
  alkaline: 'border-orange-400/50 text-orange-400 bg-orange-400/10',
  metalloid: 'border-teal-400/50 text-teal-400 bg-teal-400/10',
  halogen: 'border-pink-500/50 text-pink-400 bg-pink-500/10',
  transition: 'border-red-500/50 text-red-400 bg-red-500/10',
  'post-transition': 'border-blue-500/50 text-blue-400 bg-blue-500/10',
  lanthanide: 'border-fuchsia-500/50 text-fuchsia-400 bg-fuchsia-500/10',
  actinide: 'border-purple-500/50 text-purple-400 bg-purple-500/10',
  unknown: 'border-gray-500/50 text-gray-400 bg-gray-500/10'
};

export default function PeriodicTable({ selected, onChange }) {
  const [elements, setElements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/elements')
      .then(res => res.json())
      .then(data => {
        setElements(data);
        setLoading(false);
      })
      .catch(err => console.error(err));
  }, []);

  const toggleElement = (z) => {
    if (selected.includes(z)) {
      onChange(selected.filter(id => id !== z));
    } else {
      onChange([...selected, z]);
    }
  };

  if (loading) return <div className="text-center py-10 text-gray-500">Loading...</div>;

  const getEl = (z) => elements.find(e => e.z === z);

  const renderCell = (z) => {
    if (!z) return <div key={`empty-${Math.random()}`} className="aspect-square"></div>;
    const el = getEl(z);
    if (!el) return <div key={`empty-${z}`} className="aspect-square"></div>;

    const isSelected = selected.includes(z);
    const cat = getCategory(z);
    const baseStyle = categoryColors[cat] || categoryColors.unknown;

    return (
      <button
        key={z}
        onClick={() => toggleElement(z)}
        className={`
          relative w-full aspect-square flex flex-col items-center justify-center rounded border transition-all p-0.5 hover:scale-105
          ${isSelected 
            ? 'bg-electron-accent text-electron-bg border-electron-accent font-bold shadow-[0_0_15px_rgba(251,191,36,0.6)] scale-110 z-10' 
            : `${baseStyle}`}
        `}
        title={el.en}
      >
        <span className="absolute top-0.5 left-1 text-[8px] md:text-[10px] opacity-80 font-mono">{el.z}</span>
        <span className="font-bold text-[10px] md:text-xs leading-none mt-1">{el.symbol}</span>
        <span className="text-[6px] md:text-[8px] truncate w-full text-center mt-1 opacity-80 hidden md:block">
          {el.en}
        </span>
      </button>
    );
  };

  return (
    <div className="bg-electron-card border border-electron-border rounded-2xl p-2 md:p-6 overflow-x-auto" dir="ltr">
      <div className="min-w-[800px] max-w-[1100px] mx-auto flex flex-col gap-1 md:gap-1.5">
        
        {/* الصف 1 */}
        <div className="flex justify-between w-full mb-1 md:mb-1.5">
          <div className="w-[calc(100%/18)]">{renderCell(1)}</div>
          <div className="w-[calc(100%/18)]">{renderCell(2)}</div>
        </div>
        
        {/* الصف 2 */}
        <div className="grid grid-cols-18 gap-1 md:gap-1.5">
          {renderCell(3)}
          {renderCell(4)}
          <div className="col-span-10"></div>
          {[5,6,7,8,9,10].map(z => renderCell(z))}
        </div>

        {/* الصف 3 */}
        <div className="grid grid-cols-18 gap-1 md:gap-1.5">
          {renderCell(11)}
          {renderCell(12)}
          <div className="col-span-10"></div>
          {[13,14,15,16,17,18].map(z => renderCell(z))}
        </div>

        {/* الصف 4 */}
        <div className="grid grid-cols-18 gap-1 md:gap-1.5">
          {Array.from({length: 18}, (_, i) => renderCell(i + 19))}
        </div>

        {/* الصف 5 */}
        <div className="grid grid-cols-18 gap-1 md:gap-1.5">
          {Array.from({length: 18}, (_, i) => renderCell(i + 37))}
        </div>

        {/* الصف 6 (مع مكان اللانثانيدات) */}
        <div className="grid grid-cols-18 gap-1 md:gap-1.5">
          {renderCell(55)}
          {renderCell(56)}
          <div className="aspect-square bg-electron-bg border border-electron-border rounded flex items-center justify-center text-[9px] text-gray-500">57-71</div>
          {[72,73,74,75,76,77,78,79,80,81,82,83,84,85,86].map(z => renderCell(z))}
        </div>

        {/* الصف 7 (مع مكان الأكتينيدات) */}
        <div className="grid grid-cols-18 gap-1 md:gap-1.5">
          {renderCell(87)}
          {renderCell(88)}
          <div className="aspect-square bg-electron-bg border border-electron-border rounded flex items-center justify-center text-[9px] text-gray-500">89-103</div>
          {[104,105,106,107,108,109,110,111,112,113,114,115,116,117,118].map(z => renderCell(z))}
        </div>

        {/* مسافة فاصلة */}
        <div className="h-4"></div>

        {/* اللانثانيدات */}
        <div className="grid grid-cols-18 gap-1 md:gap-1.5">
          <div className="col-span-2"></div>
          {Array.from({length: 15}, (_, i) => renderCell(i + 57))}
          <div className="col-span-1"></div>
        </div>

        {/* الأكتينيدات */}
        <div className="grid grid-cols-18 gap-1 md:gap-1.5">
          <div className="col-span-2"></div>
          {Array.from({length: 15}, (_, i) => renderCell(i + 89))}
          <div className="col-span-1"></div>
        </div>

      </div>
      
      <div className="mt-6 text-center text-sm text-electron-accent font-bold">
        {selected.length} عنصر محدد
      </div>
    </div>
  );
}