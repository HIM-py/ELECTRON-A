import { useEffect, useState } from 'react';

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

const categoryNames = {
  alkali: 'Alkali Metals',
  alkaline: 'Alkaline Earth',
  transition: 'Transition',
  'post-transition': 'Post-Transition',
  metalloid: 'Metalloids',
  nonmetal: 'Nonmetals',
  halogen: 'Halogens',
  noble: 'Noble Gases',
  lanthanide: 'Lanthanides',
  actinide: 'Actinides'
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

  // دالة تحديد مجموعة كاملة
  const toggleCategory = (cat) => {
    const catElements = elements.filter(e => getCategory(e.z) === cat).map(e => e.z);
    const isAllSelected = catElements.every(z => selected.includes(z));
    
    if (isAllSelected) {
      // إذا كانت كلها محددة، نقوم بإلغائها
      onChange(selected.filter(z => !catElements.includes(z)));
    } else {
      // إذا لم تكن كلها محددة، نضيفها كلها
      const newSelected = new Set([...selected, ...catElements]);
      onChange(Array.from(newSelected));
    }
  };

  // دالة تحديد دورة كاملة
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
    const cat = getCategory(z);
    const baseStyle = categoryColors[cat] || categoryColors.unknown;

    // لحساب كتلة تقريبية للعرض فقط (العدد الذري * 2 تقريباً)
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
          {el.en}
        </span>
        <span className="text-[5px] md:text-[7px] opacity-50 font-mono hidden lg:block mt-0.5">
          {massApprox}
        </span>
      </button>
    );
  };

  return (
    <div className="bg-electron-card border border-electron-border rounded-2xl p-4 md:p-6 overflow-x-auto" dir="ltr">
      <div className="min-w-[900px] max-w-[1200px] mx-auto">
        
        {/* شريط المجموعات (Legend) */}
        <div className="flex justify-center items-center gap-2 md:gap-4 mb-6 flex-wrap">
          {Object.entries(categoryNames).map(([key, name]) => (
            <button 
              key={key} 
              onClick={() => toggleCategory(key)}
              className={`text-[10px] md:text-xs font-bold px-2 py-1 rounded hover:bg-white/10 transition-colors ${categoryColors[key].split(' ')[1]}`}
            >
              {name}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          {/* أرقام الدورات (يسار) */}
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
            {/* مساحة فارغة لصفوف اللانثانيدات */}
            <div className="h-4"></div>
            <div className="h-[calc(100%/14)]"></div>
            <div className="h-[calc(100%/14)]"></div>
          </div>

          {/* الجدول */}
          <div className="flex-1 flex flex-col gap-1 md:gap-1.5">
            
            {/* الصف 1 */}
            <div className="flex justify-between w-full">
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

            {/* الصف 6 */}
            <div className="grid grid-cols-18 gap-1 md:gap-1.5">
              {renderCell(55)}
              {renderCell(56)}
              <div className="aspect-square bg-electron-bg border border-electron-border rounded flex items-center justify-center text-[9px] text-gray-500">57-71</div>
              {[72,73,74,75,76,77,78,79,80,81,82,83,84,85,86].map(z => renderCell(z))}
            </div>

            {/* الصف 7 */}
            <div className="grid grid-cols-18 gap-1 md:gap-1.5">
              {renderCell(87)}
              {renderCell(88)}
              <div className="aspect-square bg-electron-bg border border-electron-border rounded flex items-center justify-center text-[9px] text-gray-500">89-103</div>
              {[104,105,106,107,108,109,110,111,112,113,114,115,116,117,118].map(z => renderCell(z))}
            </div>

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
        </div>

      </div>
      
      <div className="mt-6 text-center text-sm text-green-400 font-bold">
        {selected.length} عنصر محدد
      </div>
    </div>
  );
}