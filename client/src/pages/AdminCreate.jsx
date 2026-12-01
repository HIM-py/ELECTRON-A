import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n';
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
      .then(data => setAllZ(data.map(e => e.z)));
  }, []);

  const handleCreate = async () => {
    if (selected.length === 0 || loading) return;
    setLoading(true);
    
    try {
      const res = await fetch('/api/room/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ zList: selected })
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        alert('خطأ: ' + (data.error || 'فشل إنشاء الروم'));
        setLoading(false);
        return;
      }

      sessionStorage.setItem('admin', JSON.stringify({
        roomId: data.roomId,
        code: data.code,
        adminToken: data.adminToken
      }));
      navigate('/admin/room');
    } catch (err) {
      alert('فشل الاتصال بالسيرفر. السيرفر يستيقظ، يرجى المحاولة بعد 30 ثانية.');
      setLoading(false);
    }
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
        <button onClick={() => setSelected(defaultZ)} className="px-5 py-2.5 rounded-xl bg-electron-card border border-electron-border text-sm hover:border-green-400">{t('admin.default30')}</button>
        <button onClick={() => setSelected([...defaultZ].sort(() => 0.5 - Math.random()).slice(0, 20))} className="px-5 py-2.5 rounded-xl bg-electron-card border border-electron-border text-sm hover:border-green-400">{t('admin.select20Random')}</button>
        <button onClick={() => setSelected(allZ)} className="px-5 py-2.5 rounded-xl bg-electron-card border border-electron-border text-sm hover:border-green-400 font-bold text-green-400">{t('admin.selectAll')} (118)</button>
        <button onClick={() => setSelected([])} className="px-5 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm hover:bg-red-500/20">{t('admin.clearAll')}</button>
      </div>

      <PeriodicTable selected={selected} onChange={setSelected} />

      <div className="mt-8 flex justify-center">
        <button onClick={handleCreate} disabled={loading || selected.length === 0} className="px-12 py-4 rounded-2xl bg-green-500 text-white font-black text-xl hover:scale-105 transition-transform disabled:opacity-50 shadow-lg shadow-green-500/20">
          {loading ? '⏳ جاري الإنشاء...' : `🚀 ${t('admin.createBtn')} (${selected.length})`}
        </button>
      </div>
    </div>
  );
}
