import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n';
import { getSocket } from '../socket';
import PeriodicTable from '../components/PeriodicTable';

export default function AdminCreate() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);
  const [defaultZ, setDefaultZ] = useState([]);
  const [allZ, setAllZ] = useState([]);

  useEffect(() => {
    // جلب أول 30 عنصر كافتراضي
    fetch('/api/default-selection')
      .then(res => res.json())
      .then(data => {
        setDefaultZ(data.zList);
        setSelected(data.zList);
      });
      
    // جلب كل العناصر (118) للخيار الجديد
    fetch('/api/elements')
      .then(res => res.json())
      .then(data => {
        setAllZ(data.map(e => e.z));
      });
  }, []);

  const select20Random = () => {
    const shuffled = [...defaultZ].sort(() => 0.5 - Math.random());
    setSelected(shuffled.slice(0, 20));
  };

  const selectAll = () => {
    setSelected(allZ);
  };

  const handleCreate = () => {
    if (selected.length === 0) return;
    setLoading(true);
    const socket = getSocket();

    socket.emit('admin:createRoom', { zList: selected }, (res) => {
      setLoading(false);
      if (!res.ok) {
        alert(t(`join.errors.${res.error}`) || 'Error');
        return;
      }
      sessionStorage.setItem('admin', JSON.stringify({
        roomId: res.roomId,
        code: res.code
      }));
      navigate('/admin/room');
    });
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

      {/* الأزرار السريعة */}
      <div className="flex flex-wrap gap-3 mb-6">
        <button 
          onClick={() => setSelected(defaultZ)}
          className="px-5 py-2.5 rounded-xl bg-electron-card border border-electron-border text-sm hover:border-electron-accent hover:text-electron-accent transition-all"
        >
          {t('admin.default30')}
        </button>
        <button 
          onClick={select20Random}
          className="px-5 py-2.5 rounded-xl bg-electron-card border border-electron-border text-sm hover:border-electron-accent hover:text-electron-accent transition-all flex items-center gap-2"
        >
          <span>🎲</span> {t('admin.select20Random')}
        </button>
        <button 
          onClick={selectAll}
          className="px-5 py-2.5 rounded-xl bg-electron-card border border-electron-border text-sm hover:border-electron-accent hover:text-electron-accent transition-all font-bold text-electron-accent flex items-center gap-2"
        >
          <span>🌐</span> {t('admin.selectAll')} (118)
        </button>
      </div>

      <PeriodicTable selected={selected} onChange={setSelected} />

      <div className="mt-8 flex justify-center">
        <button
          onClick={handleCreate}
          disabled={loading || selected.length === 0}
          className="px-12 py-4 rounded-2xl bg-electron-accent text-electron-bg font-black text-xl hover:scale-105 transition-transform disabled:opacity-50 shadow-lg shadow-yellow-500/20"
        >
          {loading ? t('common.loading') : `🚀 ${t('admin.createBtn')} (${selected.length})`}
        </button>
      </div>
    </div>
  );
}