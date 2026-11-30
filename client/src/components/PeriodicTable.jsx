import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';

// تحديد فئة العنصر لتلوينه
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

// إحداثيات كل عنصر (الصف، العمود)
const ELEMENT_COORDS = {
  1: [1, 1], 2: [1, 18],
  3: [2, 1], 4: [2, 2], 5: [2, 13], 6: [2, 14], 7: [2, 15], 8: [2, 16], 9: [2, 17], 10: [2, 18],
  11: [3, 1], 12: [3, 2], 13: [3, 13], 14: [3, 14], 15: [3, 15], 16: [3, 16], 17: [3, 17], 18: [3, 18],
  19: [4, 1], 20: [4, 2], 21: [4, 3], 22: [4, 4], 23: [4, 5], 24: [4, 6], 25: [4, 7], 26: [4, 8], 27: [4, 9], 28: [4, 10], 29: [4, 11], 30: [4, 12], 31: [4, 13], 32: [4, 14], 33: [4, 15], 34: [4, 16], 35: [4, 17], 36: [4, 18],
  37: [5, 1], 38: [5, 2], 39: [5, 3], 40: [5, 4], 41: [5, 5], 42: [5, 6], 43: [5, 7], 44: [5, 8], 45: [5, 9], 46: [5, 10], 47: [5, 11], 48: [5, 12], 49: [5, 13], 50: [5, 14], 51: [5, 15], 52: [5, 16], 53: [5, 17], 54: [5, 18],
  55: [6, 1], 56: [6, 2], 72: [6, 4], 73: [6, 5], 74: [6, 6], 75: [6, 7], 76: [6, 8], 77: [6, 9], 78: [6, 10], 79: [6, 11], 80: [6, 12], 81: [6, 13], 82: [6, 14], 83: [6, 15], 84: [6, 16], 85: [6, 17], 86: [6, 18],
  87: [7, 1], 88: [7, 2], 104: [7, 4], 105: [7, 5], 106: [7, 6], 107: [7, 7], 108: [7, 8], 109: [7, 9], 110: [7, 10], 111: [7, 11], 112: [7, 12], 113: [7, 13], 114: [7, 14], 115: [7, 15], 116: [7, 16], 117: [7, 17], 118: [7, 18],
  // اللانثانيدات والأكتينيدات (صفوف 9 و 10)
  57: [9, 3], 58: [9, 4], 59: [9, 5], 60: [9, 6], 61: [9, 7], 62: [9, 8], 63: [9, 9], 64: [9, 10], 65: [9, 11], 66: [9, 12], 67: [9, 13], 68: [9, 14], 69: [9, 15], 70: [9, 16], 71: [9, 17],
  89: [10, 3], 90: [10, 4], 91: [10, 5], 92: [10, 6], 93: [10, 7], 94: [10, 8], 95: [10, 9], 96: [10, 10], 97: [10, 11], 98: [10, 12], 99: [10, 13], 100: [10, 14], 101: [10, 15], 102: [10, 16], 103: [10, 17]
};

const categoryColors = {
  nonmetal: 'border-green-500/50 text-green-400 bg-green-500/10 hover:bg-green-500/20',
  noble: 'border-blue-400/50 text-blue-400 bg-blue-400/10 hover:bg-blue-400/20',
  alkali: 'border-yellow-400/50 text-yellow-400 bg-yellow-400/10 hover:bg-yellow-400/20',
  alkaline: 'border-orange-400/50 text-orange-400 bg-orange-400/10 hover:bg-orange-400/20',
  metalloid: 'border-teal-400/50 text-teal-400 bg-teal-400/10 hover:bg-teal-400/20',
  halogen: 'border-pink-500/50 text-pink-400 bg-pink-500/10 hover:bg-pink-500/20',
  transition: 'border-red-500/50 text-red-400 bg-red-500/10 hover:bg-red-500/20',
  'post-transition': 'border-blue-500/50 text-blue-400 bg-blue-500/10 hover:bg-blue-500/20',
  lanthanide: 'border-fuchsia-500/50 text-fuchsia-400 bg-fuchsia-500/10 hover:bg-fuchsia-500/20',
  actinide: 'border-purple-500/50 text-purple-400 bg-purple-500/10 hover:bg-purple-500/20',
  unknown: 'border-gray-500/50 text-gray-400 bg-gray-500/10 hover:bg-gray-500/20'
};

export default function PeriodicTable({ selected, onChange }) {
  const { lang } = useI18n();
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

  const getElement = (z) => elements.find(e => e.z === z);

  const renderCell = (z) => {
    if (!z) return <div key={Math.random()} className="w-full aspect-square"></div>;
    const el = getElement(z);
    if (!el) return <div key={Math.random()} className="w-full aspect-square"></div>;

    const isSelected = selected.includes(z);
    const cat = getCategory(z);
    const baseStyle = categoryColors[cat] || categoryColors.unknown;

    return (
      <button
        key={z}
        onClick={() => toggleElement(z)}
        className={`
          relative w-full aspect-square flex flex-col items-center justify-center rounded border transition-all p-0.5
          ${isSelected 
            ? 'bg-electron-accent text-electron-bg border-electron-accent font-bold shadow-[0_0_15px_rgba(251,191,36,0.6)] scale-110 z-10' 
            : `${baseStyle}`}
        `}
        title={el.en}
      >
        <span className="absolute top-0.5 left-1 text-[8px] md:text-[10px] opacity-80 font-mono">{el.z}</span>
        <span className="font-bold text-[10px] md:text-xs leading-none mt-1">{el.symbol}</span>
        {/* الاسم يظهر بالإنجليزية دائماً لتبدو كالمرجع */}
        <span className="text-[7px] md:text-[9px] truncate w-full text-center mt-1 opacity-80 hidden md:block">
          {el.en}
        </span>
      </button>
    );
  };

  return (
    <div className="bg-electron-card border border-electron-border rounded-2xl p-2 md:p-4 overflow-x-auto" dir="ltr">
      <div className="min-w-[900px]">
        
        {/* الجدول الرئيسي (7 صفوف) */}
        <div className="grid grid-cols-18 gap-1 md:gap-1.5 mb-2">
          {Array(7).fill(null).map((_, r) => (
            Array(18).fill(null).map((_, c) => {
              const z = Object.keys(ELEMENT_COORDS).find(key => ELEMENT_COORDS[key][0] === r + 1 && ELEMENT_COORDS[key][1] === c + 1);
              
              if (r === 5 && c === 2) {
                return (
                  <div key="lanth" className="w-full aspect-square bg-electron-bg border border-electron-border rounded flex items-center justify-center text-[9px] md:text-[10px] text-gray-500">
                    57-71
                  </div>
                );
              }
              if (r === 6 && c === 2) {
                return (
                  <div key="act" className="w-full aspect-square bg-electron-bg border border-electron-border rounded flex items-center justify-center text-[9px] md:text-[10px] text-gray-500">
                    89-103
                  </div>
                );
              }
              
              return renderCell(z ? parseInt(z) : null);
            })
          ))}
        </div>

        {/* فاصل */}
        <div className="h-4"></div>

        {/* اللانثانيدات والأكتينيدات */}
        <div className="grid grid-cols-18 gap-1 md:gap-1.5 mb-1.5">
          <div className="col-span-2"></div>
          {Array(15).fill(null).map((_, i) => renderCell(i + 57))}
          <div className="col-span-1"></div>
        </div>
        <div className="grid grid-cols-18 gap-1 md:gap-1.5">
          <div className="col-span-2"></div>
          {Array(15).fill(null).map((_, i) => renderCell(i + 89))}
          <div className="col-span-1"></div>
        </div>

      </div>
      
      <div className="mt-6 text-center text-sm text-electron-accent font-bold">
        {selected.length} عنصر محدد
      </div>
    </div>
  );
}