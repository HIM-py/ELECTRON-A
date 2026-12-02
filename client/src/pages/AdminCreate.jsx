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
  
  const [questionLimit, setQuestionLimit] = useState('');
  const [timeLimit, setTimeLimit] = useState(45); // الوقت الافتراضي 45 ثانية

  useEffect(() => {
    fetch('/api/default-selection')
      .then(res => res.json())
      .then(data => {
        setDefaultZ(data.zList);
        setSelected(data.zList);
        setQuestionLimit(data.zList.length);
      });
      
    fetch('/api/elements')
      .then(res => res.json())
      .then(data => setAllZ(data.map(e => e.z)));
  }, []);

  useEffect(() => {
    if (!questionLimit || parseInt(questionLimit) > selected.length) {
      setQuestionLimit(selected.length);
    }
  }, [selected]);

  const handleCreate = async () => {
    if (selected.length === 0 || loading) return;
    if (!questionLimit || parseInt(questionLimit) < 1 || parseInt(questionLimit) > selected.length) {
      alert('الرجاء إدخال عدد أسئلة صحيح (بين 1 و ' + selected.length + ')');
      return;
    }
    
    setLoading(true);
    
    try {
      const res = await fetch('/api/room/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          zList: selected,
          questionLimit: parseInt(questionLimit),
          timeLimit: parseInt(timeLimit) // إرسال الوقت للسيرفر
        })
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
        adminToken: data.adminToken,
        timeLimit: parseInt(timeLimit) // حفظ الوقت في الجلسة
      }));
      
      window.location.href = '/admin/room';
      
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
        <button 
          type="button"
          onClick={() => navigate('/')} 
          className="text-gray-400 hover:text-white flex items-center gap-1"
        >
          <span>←</span> {t('common.back')}
        </button>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <button type="button" onClick={() => setSelected(defaultZ)} className="px-5 py-2.5 rounded-xl bg-electron-card border border-electron-border text-sm hover:border-green-400">{t('admin.default30')}</button>
        <button type="button" onClick={() => setSelected([...defaultZ].sort(() => 0.5 - Math.random()).slice(0, 20))} className="px-5 py-2.5 rounded-xl bg-electron-card border border-electron-border text-sm hover:border-green-400">{t('admin.select20Random')}</button>
        <button type="button" onClick={() => setSelected(allZ)} className="px-5 py-2.5 rounded-xl bg-electron-card border border-electron-border text-sm hover:border-green-400 font-bold text-green-400">{t('admin.selectAll')} (118)</button>
        <button type="button" onClick={() => setSelected([])} className="px-5 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm hover:bg-red-500/20">{t('admin.clearAll')}</button>
      </div>

      <PeriodicTable selected={selected} onChange={setSelected} />

      {/* لوحة الإعدادات */}
      <div className="mt-8 bg-electron-card border border-electron-border rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 max-w-3xl mx-auto shadow-lg">
        
        {/* عدد الأسئلة */}
        <div className="flex flex-col items-center gap-2 w-full md:w-1/2">
          <h3 className="text-lg font-bold text-white">عدد الأسئلة في المسابقة</h3>
          <p className="text-sm text-gray-400 mb-2">لديك {selected.length} عنصر مختار.</p>
          <div className="flex items-center gap-3">
            <input 
              type="number" 
              min="1" 
              max={selected.length || 1}
              value={questionLimit}
              onChange={(e) => setQuestionLimit(e.target.value)}
              className="w-24 px-4 py-3 rounded-xl bg-electron-bg border-2 border-electron-border text-center text-xl font-bold text-electron-accent focus:border-electron-accent outline-none"
            />
            <span className="text-gray-400 font-bold">سؤال</span>
          </div>
        </div>

        {/* وقت السؤال */}
        <div className="flex flex-col items-center gap-2 w-full md:w-1/2 border-t md:border-t-0 md:border-r border-electron-border pt-4 md:pt-0 md:pr-4">
          <h3 className="text-lg font-bold text-white">وقت السؤال (بالثواني)</h3>
          <p className="text-sm text-gray-400 mb-2">كم ثانية يمتلك الطالب للإجابة؟</p>
          <div className="flex items-center gap-3">
            <input 
              type="number" 
              min="10" 
              max="120"
              value={timeLimit}
              onChange={(e) => setTimeLimit(e.target.value)}
              className="w-24 px-4 py-3 rounded-xl bg-electron-bg border-2 border-electron-border text-center text-xl font-bold text-blue-400 focus:border-blue-400 outline-none"
            />
            <span className="text-gray-400 font-bold">ثانية</span>
          </div>
        </div>
      </div>

      <div className="mt-8 flex justify-center">
        <button 
          type="button" 
          onClick={handleCreate} 
          disabled={loading || selected.length === 0} 
          className="px-12 py-4 rounded-2xl bg-green-500 text-white font-black text-xl hover:scale-105 transition-transform disabled:opacity-50 shadow-lg shadow-green-500/20"
        >
          {loading ? '⏳ جاري الإنشاء...' : `🚀 ${t('admin.createBtn')} (${selected.length})`}
        </button>
      </div>
    </div>
  );
}
