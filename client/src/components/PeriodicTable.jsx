import { useI18n } from '../i18n';
import { ELEMENTS } from '../utils/elements';

// الألوان الصحيحة للفئات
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

// الترتيب الحقيقي للجدول (أعمدة وصفوف)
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

export default function PeriodicTable({ selected, onChange }) {
  const { lang } = useI18n();

  return (
    <div className="bg-electron-card p-4 rounded-2xl border border-electron-border overflow-x-auto">
      {/* وسيلة إيضاح الألوان */}
      <div className="flex flex-wrap gap-3 mb-4 justify-center text-[10px] md:text-xs">
        {['alkali', 'alkaline', 'lanthanide', 'actinide', 'transition', 'post-transition', 'metalloid', 'nonmetal', 'noble', 'unknown'].map(cat => (
           <div key={cat} className="flex items-center gap-1.5">
             <div className={`w-3 h-3 rounded-full border ${getCategoryColor(cat).split(' ')[0]} ${getCategoryColor(cat).split(' ')[2]}`}></div>
             <span className="text-gray-400 uppercase">{cat}</span>
           </div>
        ))}
      </div>

      {/* الجدول */}
      <div 
        className="grid gap-1 min-w-[800px]" 
        style={{ 
          gridTemplateColumns: 'repeat(18, minmax(0, 1fr))',
          gridTemplateRows: 'repeat(7, minmax(0, 1fr)) 20px repeat(2, minmax(0, 1fr))'
        }}
      >
        {ELEMENTS.map((el) => {
          const pos = getPosition(el.z);
          const isSelected = selected.includes(el.z);
          
          return (
            <button
              key={el.z}
              onClick={() => {
                if (isSelected) onChange(selected.filter(z => z !== el.z));
                else onChange([...selected, el.z]);
              }}
              style={{ gridColumn: pos.col, gridRow: pos.row }}
              className={`p-0.5 rounded text-center transition-all border flex flex-col justify-between items-center h-[55px] relative ${
                isSelected 
                  ? `${getCategoryColor(el.cat)} scale-105 z-10 opacity-100` 
                  : 'border-electron-border/30 bg-electron-bg text-gray-600 opacity-40 hover:opacity-100'
              }`}
            >
              <div className="text-[8px] text-right w-full px-1 opacity-70">{el.z}</div>
              <div className="font-bold text-sm md:text-base leading-none">{el.symbol}</div>
              <div className="text-[6px] md:text-[7px] truncate w-full px-1 text-center opacity-80">{lang === 'ar' ? el.ar : el.en}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
