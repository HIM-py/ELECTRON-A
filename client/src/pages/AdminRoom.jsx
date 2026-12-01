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
  const [showLeaderboard, setShowLeaderboard] = useState(false); // حالة إظهار المتصدرين
  const [topStudents, setTopStudents] = useState([]); // أفضل 3 طلاب
  const [loading, setLoading] = useState(true);

  // 1. قراءة البيانات عند التحميل
  useEffect(() => {
    const dataStr = sessionStorage.getItem('admin');
    if (!dataStr) {
      navigate('/admin');
      return;
    }
    try {
      const data = JSON.parse(dataStr);
      if (!data.roomId) {
        navigate('/admin');
        return;
      }
      setAdminData(data);
      setLoading(false);
    } catch (e) {
      navigate('/admin');
    }
  }, [navigate]);

  // 2. تحديث الطلاب وحالة الغرفة
  useEffect(() => {
    if (!adminData) return;

    let isMounted = true;

    const fetchData = async () => {
      try {
        const stuRes = await fetch(`/api/room/${adminData.roomId}/students`);
        const stuData = await stuRes.json();
        if (isMounted && stuData.ok) {
          setStudents(stuData.students);
          // ترتيب الطلاب للحصول على أعلى 3
          const sorted = [...stuData.students].sort((a, b) => b.score - a.score).slice(0, 3);
          setTopStudents(sorted);
        }

        const statRes = await fetch(`/api/room/${adminData.roomId}/status`);
        const statData = await statRes.json();
        
        if (isMounted) {
          if (statData.ok) {
            setStatus('active');
            setCurrentQuestion(statData.currentQuestion);
            setTimeLeft(statData.timeLeft);
            setLiveStatus(statData.liveStatus);
            setShowLeaderboard(statData.showLeaderboard || false);
          } else if (statData.status === 'ended') {
            setStatus('ended');
          }
        }
      } catch (e) {
        console.error("خطأ في التحديث:", e);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 2000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [adminData]);

  // 3. المؤقت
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

  // ==========================================
  // شاشة المشرف عند انتهاء المسابقة
  // ==========================================
  if (status === 'ended') {
    const topStudent = students.length > 0 ? [...students].sort((a, b) => b.score - a.score)[0] : null;

    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <h1 className="text-6xl font-black text-yellow-500 mb-6 drop-shadow-lg">🏆 انتهت المسابقة!</h1>
        <p className="text-gray-400 text-2xl mb-12">تم تسجيل جميع النتائج بنجاح.</p>

        {topStudent && (
          <div className="bg-electron-card border-2 border-yellow-500/50 rounded-3xl p-8 mb-12 text-center shadow-[0_0_30px_rgba(234,179,8,0.2)]">
            <p className="text-gray-400 text-lg mb-2">الفائز بالمركز الأول</p>
            <p className="text-4xl font-black text-yellow-400 mb-2">{topStudent.name}</p>
            <p className="text-2xl font-mono text-white font-bold">{topStudent.score} نقطة</p>
          </div>
        )}

        <div className="flex flex-col gap-4 w-full max-w-sm">
          <button
            type="button"
            onClick={() => navigate('/results')}
            className="w-full px-8 py-5 rounded-2xl bg-yellow-500 text-black font-black text-xl hover:scale-105 transition-transform shadow-lg shadow-yellow-500/30"
          >
            📊 عرض النتائج المفصلة
          </button>
          
          <button
            type="button"
            onClick={() => {
              sessionStorage.clear();
              navigate('/');
            }}
            className="w-full px-8 py-5 rounded-2xl bg-electron-border text-white font-bold text-xl hover:bg-gray-700 transition-colors"
          >
            🏠 العودة للرئيسية
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // شاشة المشرف أثناء المسابقة (مع المتصدرين)
  // ==========================================
  return (
    <div className="min-h-screen p-4 md:p-8 max-w-6xl mx-auto relative overflow-hidden">
      
      {/* شاشة المتصدرين (تظهر للمشرف عند التخطي أو انتهاء الوقت) */}
      {showLeaderboard && status === 'active' && (
        <div className="absolute inset-0 z-50 bg-electron-bg/95 backdrop-blur-md flex flex-col items-center justify-center p-4 rounded-3xl">
          <h1 className="text-6xl font-black text-electron-accent mb-8 animate-bounce">🏆 المتصدرون</h1>
          <div className="w-full max-w-md bg-electron-card border border-electron-border rounded-3xl p-6 shadow-2xl space-y-3">
            {topStudents.length === 0 && <p className="text-center text-gray-400">لا يوجد لاعبون</p>}
            {topStudents.map((s, idx) => (
              <div key={s.id} className={`flex justify-between items-center p-4 rounded-xl transition-all ${
                idx === 0 ? 'bg-yellow-500/20 border border-yellow-500 scale-105 shadow-lg' : 
                idx === 1 ? 'bg-gray-400/20 border border-gray-400' : 
                'bg-orange-500/20 border border-orange-500'
              }`}>
                <div className="flex items-center gap-3">
                  <span className="text-2xl font-black text-gray-400">#{idx + 1}</span>
                  <span className="text-lg font-bold">{s.name}</span>
                </div>
                <span className="text-xl font-black text-electron-accent">{s.score}</span>
              </div>
            ))}
          </div>
          <p className="text-gray-400 mt-8 animate-pulse text-lg">جاري تحضير السؤال التالي...</p>
        </div>
      )}

      {/* شريط علوي */}
      <div className="flex justify-between items-center mb-8 bg-electron-card p-4 rounded-2xl border border-electron-border">
        <h1 className="text-3xl font-black text-white">
          {t('admin.roomCode')}: <span className="text-electron-accent tracking-widest">{adminData.code}</span>
        </h1>
        {status === 'active' && (
          <div className="flex gap-3">
            <button type="button" onClick={handleNext} className="px-6 py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition-all">تخطي</button>
            <button type="button" onClick={handleEnd} className="px-6 py-3 rounded-xl bg-red-600 text-white font-bold hover:bg-red-700 transition-all">إنهاء</button>
          </div>
        )}
      </div>

      {status === 'waiting' && (
        <div className="text-center bg-electron-card border border-electron-border rounded-3xl p-12">
          <h2 className="text-3xl font-bold mb-6 text-white">{t('admin.students')} ({students.length})</h2>
          <div className="flex flex-wrap justify-center gap-4 mb-8">
            {students.map(s => (
              <div key={s.id} className="px-6 py-3 bg-electron-bg rounded-xl border border-electron-border flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
                <span className="font-bold text-white text-lg">{s.name}</span>
              </div>
            ))}
            {students.length === 0 && <p className="text-gray-500 text-lg">{t('admin.noStudents')}</p>}
          </div>
          <button
            type="button"
            onClick={handleStart}
            disabled={students.length === 0}
            className="px-16 py-5 rounded-2xl bg-electron-accent text-black font-black text-2xl hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100 shadow-lg shadow-yellow-500/20"
          >
            {t('admin.startQuiz')}
          </button>
        </div>
      )}

      {status === 'active' && currentQuestion && !showLeaderboard && (
        <div className="animate-fade-in">
          <div className="flex justify-between items-center mb-6 px-4">
             <span className="text-xl text-gray-400 font-bold">
               {t('common.question')} {currentQuestion.index + 1} / {currentQuestion.total}
             </span>
             <div className={`text-4xl font-mono font-black ${timeLeft <= 10 ? 'text-red-500 animate-pulse' : 'text-electron-accent'}`}>
                ⏱️ {timeLeft}
             </div>
          </div>
          
          <div className="bg-electron-card border-2 border-electron-border rounded-3xl p-10 text-center mb-8 relative shadow-2xl">
            <div className="absolute top-4 right-4 bg-green-500/20 text-green-400 px-4 py-2 rounded-lg font-mono border border-green-500/30 font-bold">
              {t('admin.correctAnswer')}: {currentQuestion.answer}
            </div>
            <p className="text-gray-400 mb-6 text-lg">{t('quiz.questionTitle')}</p>
            <div className="text-8xl font-black text-white mb-4">{currentQuestion.symbol}</div>
            <div className="text-3xl text-electron-accent font-bold">
              {lang === 'ar' ? currentQuestion.name_ar : currentQuestion.name_en}
            </div>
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
                {liveStatus.correct.map(s => <span key={s.id} className="px-3 py-1 bg-green-500/20 text-green-300 rounded text-sm font-bold">{s.name}</span>)}
              </div>
            </div>
            <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6">
              <h3 className="text-xl font-bold text-red-400 mb-4">❌ {t('admin.wrong')} ({liveStatus.wrong.length})</h3>
              <div className="flex flex-wrap gap-2">
                {liveStatus.wrong.map(s => <span key={s.id} className="px-3 py-1 bg-red-500/20 text-red-300 rounded text-sm font-bold">{s.name}</span>)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
