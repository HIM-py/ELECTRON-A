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
    fetch('/api/default-selection')
      .then(res => res.json())
      .then(data => {
        setDefaultZ(data.zList);
        setSelected(data.zList);
      });
      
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

  const clearAll = () => {
    setSelected([]);
  };

  const handleCreate = () => {
    if (selected.length === 0 || loading) return;
    setLoading(true);
    
    const socket = getSocket();

    // مؤقت أمان: إذا لم يرد السيرفر خلال 15 ثانية، نفك التعليق ونظهر رسالة
    const timeout = setTimeout(() => {
      setLoading(false);
      alert('السيرفر يستغرق وقتاً طويلاً للاستيقاظ. يرجى المحاولة مرة أخرى بعد لحظات.');
    }, 15000);

    socket.emit('admin:createRoom', { zList: selected }, (res) => {
      clearTimeout(timeout);
      
      if (!res || !res.ok) {
        setLoading(false);
        alert(t(`join.errors.${res?.error}`) || 'حدث خطأ أثناء إنشاء الروم');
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

      <div className="flex flex-wrap gap-3 mb-6">
        <button 
          onClick={() => setSelected(defaultZ)}
          className="px-5 py-2.5 rounded-xl bg-electron-card border border-electron-border text-sm hover:border-green-400 hover:text-green-400 transition-all"
        >
          {t('admin.default30')}
        </button>
        <button 
          onClick={select20Random}
          className="px-5 py-2.5 rounded-xl bg-electron-card border border-electron-border text-sm hover:border-green-400 hover:text-green-400 transition-all flex items-center gap-2"
        >
          <span>🎲</span> {t('admin.select20Random')}
        </button>
        <button 
          onClick={selectAll}
          className="px-5 py-2.5 rounded-xl bg-electron-card border border-electron-border text-sm hover:border-green-400 hover:text-green-400 transition-all font-bold text-green-400 flex items-center gap-2"
        >
          <span>🌐</span> {t('admin.selectAll')} (118)
        </button>
        <button 
          onClick={clearAll}
          className="px-5 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm hover:bg-red-500/20 hover:border-red-500 transition-all font-bold flex items-center gap-2"
        >
          <span>🗑️</span> {t('admin.clearAll')}
        </button>
      </div>

      <PeriodicTable selected={selected} onChange={setSelected} />

      <div className="mt-8 flex justify-center">
        <button
          onClick={handleCreate}
          disabled={loading || selected.length === 0}
          className="px-12 py-4 rounded-2xl bg-green-500 text-white font-black text-xl hover:scale-105 transition-transform disabled:opacity-50 shadow-lg shadow-green-500/20"
        >
          {loading ? '⏳ جاري إنشاء الروم...' : `🚀 ${t('admin.createBtn')} (${selected.length})`}
        </button>
      </div>
    </div>
  );
}