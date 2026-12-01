import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n.jsx';

export default function AdminRoom() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [adminData, setAdminData] = useState(null);
  const [students, setStudents] = useState([]);
  const [status, setStatus] = useState('waiting');
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [timeLeft, setTimeLeft] = useState(45);
  const [liveStatus, setLiveStatus] = useState({ waiting: [], correct: [], wrong: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. محاولة قراءة البيانات
    const dataStr = sessionStorage.getItem('admin');
    console.log("🔍 البيانات الموجودة في sessionStorage:", dataStr);
    
    if (!dataStr) {
      console.warn("⚠️ لا توجد بيانات! سيتم التوجيه للصفحة الرئيسية.");
      navigate('/admin');
      return;
    }

    try {
      const data = JSON.parse(dataStr);
      console.log("✅ تم قراءة بيانات الأدمن بنجاح:", data);
      
      // التأكد من وجود roomId
      if (!data.roomId) {
        console.error("❌ خطأ: لا يوجد roomId في البيانات!");
        navigate('/admin');
        return;
      }

      setAdminData(data);
      setLoading(false); // إيقاف التحميل فوراً بعد قراءة البيانات
    } catch (e) {
      console.error("❌ فشل تحليل البيانات:", e);
      navigate('/admin');
    }
  }, [navigate]);

  // 2. جلب قائمة الطلاب
  useEffect(() => {
    if (!adminData) return;
    
    const fetchStudents = async () => {
      try {
        const res = await fetch(`/api/room/${adminData.roomId}/students`);
        const data = await res.json();
        if (data.ok) setStudents(data.students);
      } catch (e) {
        console.error("خطأ في جلب الطلاب:", e);
      }
    };
    
    fetchStudents();
  }, [adminData]);

  // 3. تحديث حالة الغرفة (Polling)
  useEffect(() => {
    if (!adminData) return;
    
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/room/${adminData.roomId}/status`);
        const data = await res.json();
        
        if (data.ok) {
          setStatus('active');
          setCurrentQuestion(data.currentQuestion);
          setTimeLeft(data.timeLeft);
          setLiveStatus(data.liveStatus);
        } else if (data.status === 'ended') {
          setStatus('ended');
        }
      } catch (e) {}
    }, 2000);
    
    return () => clearInterval(interval);
  }, [adminData]);

  // 4. المؤقت
  useEffect(() => {
    let timer;
    if (status === 'active' && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [status, timeLeft]);

  // أزرار التحكم
  const handleStart = async () => {
    try {
      await fetch(`/api/room/${adminData.roomId}/start`, {
        method: 'POST',
        headers: { 'x-admin-token': adminData.adminToken }
      });
    } catch (e) { console.error(e); }
  };

  const handleNext = async () => {
    try {
      await fetch(`/api/room/${adminData.roomId}/forceNext`, {
        method: 'POST',
        headers: { 'x-admin-token': adminData.adminToken }
      });
    } catch (e) { console.error(e); }
  };

  const handleEnd = async () => {
    try {
      await fetch(`/api/room/${adminData.roomId}/end`, {
        method: 'POST',
        headers: { 'x-admin-token': adminData.adminToken }
      });
    } catch (e) { console.error(e); }
  };

  if (!adminData || loading) {
    return <div className="min-h-screen flex items-center justify-center text-white">⏳ جاري تحميل الغرفة...</div>;
  }

  if (status === 'ended') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <h1 className="text-5xl font-black text-electron-accent mb-6">🏆 انتهت المسابقة!</h1>
        <p className="text-gray-400 text-xl mb-12">تم تسجيل جميع النتائج بنجاح.</p>
        <button
          onClick={() => navigate('/results')}
          className="px-10 py-5 rounded-2xl bg-yellow-500 text-black font-black text-2xl hover:scale-105 transition-transform shadow-lg shadow-yellow-500/30"
        >
          عرض النتائج النهائية 🏆
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-black text-white">{t('admin.roomCode')}: <span className="text-electron-accent">{adminData.code}</span></h1>
        {status === 'active' && (
          <div className="flex gap-4">
            <button onClick={handleNext} className="px-6 py-2 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700">{t('admin.forceNext')}</button>
            <button onClick={handleEnd} className="px-6 py-2 rounded-xl bg-red-600 text-white font-bold hover:bg-red-700">{t('admin.endQuiz')}</button>
          </div>
        )}
      </div>

      {status === 'waiting' && (
        <div className="text-center bg-electron-card border border-electron-border rounded-3xl p-12">
          <h2 className="text-2xl font-bold mb-4 text-white">{t('admin.students')} ({students.length})</h2>
          <div className="flex flex-wrap justify-center gap-4 mb-8">
            {students.map(s => (
              <div key={s.id} className="px-6 py-3 bg-electron-bg rounded-xl border border-electron-border flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
                <span className="font-bold text-white">{s.name}</span>
              </div>
            ))}
            {students.length === 0 && <p className="text-gray-500">{t('admin.noStudents')}</p>}
          </div>
          <button
            onClick={handleStart}
            disabled={students.length === 0}
            className="px-12 py-5 rounded-2xl bg-electron-accent text-black font-black text-xl hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100"
          >
            {t('admin.startQuiz')}
          </button>
        </div>
      )}

      {status === 'active' && currentQuestion && (
        <div>
          <div className="flex justify-between items-center mb-6">
             <span className="text-gray-400 font-bold">{t('common.question')} {currentQuestion.index + 1} / {currentQuestion.total}</span>
             <div className={`text-3xl font-mono font-black ${timeLeft <= 10 ? 'text-red-500 animate-pulse' : 'text-electron-accent'}`}>
                ⏱️ {timeLeft}
             </div>
          </div>
          
          <div className="bg-electron-card border border-electron-border rounded-3xl p-10 text-center mb-8 relative overflow-hidden">
            <div className="absolute top-4 right-4 bg-green-500/20 text-green-400 px-4 py-2 rounded-lg font-mono border border-green-500/30">
              {t('admin.correctAnswer')}: {currentQuestion.answer}
            </div>
            <p className="text-gray-400 mb-4">{t('quiz.questionTitle')}</p>
            <div className="text-7xl font-black text-white mb-2">{currentQuestion.symbol}</div>
            <div className="text-2xl text-electron-accent">{lang === 'ar' ? currentQuestion.name_ar : currentQuestion.name_en}</div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-electron-card border border-electron-border rounded-2xl p-6">
              <h3 className="text-xl font-bold text-gray-400 mb-4">⏳ {t('admin.waiting')} ({liveStatus.waiting.length})</h3>
              <div className="flex flex-wrap gap-2">
                {liveStatus.waiting.map(s => <span key={s.id} className="px-3 py-1 bg-electron-bg rounded text-gray-300 text-sm">{s.name}</span>)}
              </div>
            </div>
            <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-6">
              <h3 className="text-xl font-bold text-green-400 mb-4">✅ {t('admin.correct')} ({liveStatus.correct.length})</h3>
              <div className="flex flex-wrap gap-2">
                {liveStatus.correct.map(s => <span key={s.id} className="px-3 py-1 bg-green-500/20 text-green-300 rounded text-sm">{s.name}</span>)}
              </div>
            </div>
            <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6">
              <h3 className="text-xl font-bold text-red-400 mb-4">❌ {t('admin.wrong')} ({liveStatus.wrong.length})</h3>
              <div className="flex flex-wrap gap-2">
                {liveStatus.wrong.map(s => <span key={s.id} className="px-3 py-1 bg-red-500/20 text-red-300 rounded text-sm">{s.name}</span>)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
