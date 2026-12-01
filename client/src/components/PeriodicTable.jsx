import { useI18n } from '../i18n';
import { ELEMENTS } from '../utils/elements';

// ألوان الصورة الاحترافية
const getCategoryColor = (cat) => {
  const colors = {
    alkali: 'border-red-500/50 text-red-400 bg-red-500/10',
    alkaline: 'border-orange-500/50 text-orange-400 bg-orange-500/10',
    lanthanide: 'border-pink-500/50 text-pink-400 bg-pink-500/10',
    actinide: 'border-purple-500/50 text-purple-400 bg-purple-500/10',
    transition: 'border-blue-500/50 text-blue-400 bg-blue-500/10',
    'post-transition': 'border-teal-500/50 text-teal-400 bg-teal-500/10',
    metalloid: 'border-green-500/50 text-green-400 bg-green-500/10',
    nonmetal: 'border-emerald-500/50 text-emerald-400 bg-emerald-500/10',
    noble: 'border-cyan-500/50 text-cyan-400 bg-cyan-500/10',
    unknown: 'border-gray-500/50 text-gray-400 bg-gray-500/10',
  };
  return colors[cat] || colors.unknown;
};

// الترتيب الصحيح (يبدأ من اليمين H)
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
  const categoriesList = ['alkali', 'alkaline', 'lanthanide', 'actinide', 'transition', 'post-transition', 'metalloid', 'nonmetal', 'noble', 'unknown'];

  const selectCategory = (cat) => {
    const catZ = ELEMENTS.filter(e => e.cat === cat).map(e => e.z);
    const isAllSelected = catZ.every(z => selected.includes(z));
    if (isAllSelected) onChange(selected.filter(z => !catZ.includes(z)));
    else onChange([...new Set([...selected, ...catZ])]);
  };

  return (
    <div className="bg-[#0d1117] p-4 rounded-2xl border border-gray-800 overflow-x-auto shadow-2xl">
      
      {/* شريط الفئات العلوي (ملون واحترافي) */}
      <div className="flex flex-wrap gap-4 mb-6 justify-center text-xs font-bold tracking-wider">
        {categoriesList.map(cat => {
          const catZ = ELEMENTS.filter(e => e.cat === cat).map(e => e.z);
          const isAllSelected = catZ.length > 0 && catZ.every(z => selected.includes(z));
          return (
            <button 
              key={cat} 
              onClick={() => selectCategory(cat)}
              className={`flex items-center gap-2 px-3 py-1 rounded transition-all border border-transparent hover:border-gray-600 ${isAllSelected ? 'bg-white/10' : ''}`}
            >
              <div className={`w-2.5 h-2.5 rounded-full border-2 ${getCategoryColor(cat).split(' ')[0]}`}></div>
              <span className={`${getCategoryColor(cat).split(' ')[1]} uppercase`}>
                {lang === 'ar' ? t(`admin.categories.${cat}`) : cat}
              </span>
            </button>
          );
        })}
      </div>

      {/* الجدول الدوري */}
      <div 
        className="grid gap-1 min-w-[950px]" 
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
                if (isSelected) onChange(selected.filter(z => z !== el.z));
                else onChange([...selected, el.z]);
              }}
              style={{ gridColumn: pos.col, gridRow: pos.row }}
              className={`p-1 rounded text-center transition-all border flex flex-col justify-between items-center h-[70px] relative ${
                isSelected 
                  ? `${colorClasses} z-10 opacity-100 shadow-[0_0_15px_rgba(255,255,255,0.05)]` 
                  : 'border-gray-800 bg-[#161b22] text-gray-600 opacity-40 hover:opacity-100'
              }`}
            >
              <div className="text-[10px] text-right w-full px-1 opacity-70">{el.z}</div>
              <div className="font-bold text-lg leading-none">{el.symbol}</div>
              <div className="text-[8px] truncate w-full px-1 text-center opacity-80">
                {lang === 'ar' ? el.ar : el.en}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
