import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';

// دالة لتحديد فئة العنصر (عشان نلونه)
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

// خريطة ألوان مخصصة لكل فئة (مستوحاة من صورتك)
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

  // دالة لترتيب شبكة الجدول الدوري (18 عمود)
  const renderElement = (el) => {
    if (!el) return <div key={Math.random()} className="invisible aspect-square"></div>;
    
    const isSelected = selected.includes(el.z);
    const cat = getCategory(el.z);
    const baseStyle = categoryColors[cat] || categoryColors.unknown;

    return (
      <button
        key={el.z}
        onClick={() => toggleElement(el.z)}
        className={`
          relative aspect-square flex flex-col items-center justify-center rounded-sm border transition-all p-1
          ${isSelected 
            ? 'bg-electron-accent text-electron-bg border-electron-accent font-bold shadow-[0_0_15px_rgba(251,191,36,0.6)] scale-110 z-10' 
            : `${baseStyle}`}
        `}
        title={lang === 'ar' ? el.ar : el.en}
      >
        <span className="absolute top-1 left-1 text-[8px] md:text-[10px] opacity-80 font-mono">{el.z}</span>
        <span className="font-bold text-sm md:text-base leading-none mt-1">{el.symbol}</span>
        <span className="text-[7px] md:text-[9px] truncate w-full text-center mt-1 opacity-80 hidden md:block">
          {lang === 'ar' ? el.ar : el.en}
        </span>
      </button>
    );
  };

  // مصفوفة الجدول الدوري الرئيسي
  const mainTable = [];
  for (let row = 1; row <= 7; row++) {
    for (let col = 1; col <= 18; col++) {
      let z = null;
      // الصف الأول
      if (row === 1) { if (col === 1) z = 1; if (col === 18) z = 2; }
      // الصف الثاني والثالث
      if (row === 2) { if (col === 1) z = 3; if (col === 2) z = 4; if (col >= 13 && col <= 18) z = col + 3; }
      if (row === 3) { if (col === 1) z = 11; if (col === 2) z = 12; if (col >= 13 && col <= 18) z = col + 7; }
      // الصفوف الرابعة والخامسة
      if (row === 4) { if (col >= 1 && col <= 18) z = col + 18; }
      if (row === 5) { if (col >= 1 && col <= 18) z = col + 36; }
      // الصف السادس (مع مراعاة مكان اللانثانيدات)
      if (row === 6) { 
        if (col === 1) z = 55; if (col === 2) z = 56; 
        if (col === 3) z = 57; // مكان اللانثانيدات (عنصر مؤقت)
        if (col >= 4 && col <= 18) z = col + 68; 
      }
      // الصف السابع (مع مراعاة مكان الأكتينيدات)
      if (row === 7) { 
        if (col === 1) z = 87; if (col === 2) z = 88; 
        if (col === 3) z = 89; // مكان الأكتينيدات (عنصر مؤقت)
        if (col >= 4 && col <= 18) z = col + 100; 
      }

      // استثناءات لتفريغ مكان اللانثانيدات والأكتينيدات
      if (row === 6 && col === 3) {
        mainTable.push(
          <div key="lanthanide-placeholder" className="aspect-square bg-electron-bg border border-electron-border rounded-sm flex items-center justify-center text-xs text-gray-500">
            57-71
          </div>
        );
      } else if (row === 7 && col === 3) {
        mainTable.push(
          <div key="actinide-placeholder" className="aspect-square bg-electron-bg border border-electron-border rounded-sm flex items-center justify-center text-xs text-gray-500">
            89-103
          </div>
        );
      } else {
        const element = elements.find(e => e.z === z);
        mainTable.push(renderElement(element));
      }
    }
  }

  // اللانثانيدات والأكتينيدات (الصفوف السفلية)
  const lanthanides = elements.filter(e => e.z >= 57 && e.z <= 71);
  const actinides = elements.filter(e => e.z >= 89 && e.z <= 103);

  return (
    <div className="bg-electron-card border border-electron-border rounded-2xl p-2 md:p-4 overflow-x-auto">
      <div className="min-w-[800px]">
        {/* الجدول الرئيسي */}
        <div className="grid grid-cols-18 gap-1 mb-4">
          {mainTable}
        </div>

        {/* اللانثانيدات والأكتينيدات */}
        <div className="grid grid-cols-18 gap-1 mb-2">
          <div className="col-span-2"></div>
          {lanthanides.map(renderElement)}
        </div>
        <div className="grid grid-cols-18 gap-1">
          <div className="col-span-2"></div>
          {actinides.map(renderElement)}
        </div>
      </div>
      
      <div className="mt-4 text-center text-sm text-gray-400">
        {selected.length} عنصر محدد
      </div>
    </div>
  );
}