import { useEffect, useState } from 'react';
import { useI18n } from '../i18n.jsx';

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

  if (loading) return <div className="text-center py-10 text-gray-500">Loading elements...</div>;

  return (
    <div className="bg-electron-card border border-electron-border rounded-2xl p-4 md:p-6 overflow-x-auto">
      <div className="grid grid-cols-10 md:grid-cols-18 gap-1 md:gap-2 min-w-[600px]">
        {elements.map((el) => {
          const isSelected = selected.includes(el.z);
          return (
            <button
              key={el.z}
              onClick={() => toggleElement(el.z)}
              className={`
                aspect-square flex flex-col items-center justify-center rounded-lg text-xs transition-all
                ${isSelected 
                  ? 'bg-electron-accent text-electron-bg font-bold scale-105 shadow-[0_0_10px_rgba(251,191,36,0.5)] z-10' 
                  : 'bg-electron-bg border border-electron-border text-gray-400 hover:border-electron-accent hover:text-white'}
              `}
              title={lang === 'ar' ? el.ar : el.en}
            >
              <span className="text-[10px] opacity-70">{el.z}</span>
              <span className="font-bold text-sm">{el.symbol}</span>
            </button>
          );
        })}
      </div>
      
      <div className="mt-4 text-center text-sm text-gray-400">
        {selected.length} عنصر محدد
      </div>
    </div>
  );
}