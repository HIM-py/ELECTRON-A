import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n';

export default function AdminRoom() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();

  const [adminData, setAdminData] = useState(null);
  const [students, setStudents] = useState([]);
  const [status, setStatus] = useState('waiting');
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [timeLeft, setTimeLeft] = useState(45);
  const [liveStatus, setLiveStatus] = useState({ waiting: [], correct: [], wrong: [] });
  const [activeTab, setActiveTab] = useState('waiting');
  const [isStarting, setIsStarting] = useState(false);
  
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  useEffect(() => {
    const data = JSON.parse(sessionStorage.getItem('admin'));
    if (!data) { navigate('/admin'); return; }
    setAdminData(data);

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/room/${data.roomId}/status`);
        const resData = await res.json();
        
        if (resData.ok && resData.status === 'active') {
          setStatus('active');
          setCurrentQuestion(resData.currentQuestion);
          setTimeLeft(resData.timeLeft);
          setLiveStatus(resData.liveStatus);
          setShowLeaderboard(resData.showLeaderboard || false);
        } else if (resData.status === 'ended') {
          setStatus('ended');
          navigate('/results');
        } else {
          const studentsRes = await fetch(`/api/room/${data.roomId}/students`);
          const studentsData = await studentsRes.json();
          if (studentsData.ok) setStudents(studentsData.students);
        }
      } catch (e) {}
    }, 2000);

    return () => clearInterval(interval);
  }, [navigate]);

  useEffect(() => {
    let timer;
    if (status === 'active' && timeLeft > 0 && !showLeaderboard) {
      timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [status, timeLeft, showLeaderboard]);

  if (!adminData) return null;

  const authHeaders = { 'x-admin-token': adminData.adminToken || '' };

  const handleStart = async () => {
    if (isStarting) return;
    setIsStarting(true);
    setStatus('active');
    fetch(`/api/room/${adminData.roomId}/start`, { method: 'POST', headers: authHeaders }).catch(() => {});
  };

  const handleForceNext = async () => {
    await fetch(`/api/room/${adminData.roomId}/forceNext`, { method: 'POST', headers: authHeaders }).catch(() => {});
  };

  const handleEnd = async () => {
    if (confirm('إنهاء؟')) {
      await fetch(`/api/room/${adminData.roomId}/end`, { method: 'POST', headers: authHeaders }).catch(() => {});
    }
  };

  const allStudents = [...liveStatus.waiting, ...liveStatus.correct, ...liveStatus.wrong].sort((a, b) => b.score - a.score);

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-5xl mx-auto relative overflow-hidden">
      
      {/* شاشة الترتيب للمعلم - تمت إضافة تأثير ناعم للدخول والخروج */}
      <div className={`absolute inset-0 z-50 bg-electron-bg/95 backdrop-blur-sm flex flex-col items-center justify-center p-4 transition-all duration-500 ease-in-out ${showLeaderboard ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
        <h1 className="text-5xl font-black text-electron-accent mb-8 animate-bounce">🏆 الترتيب</h1>
        <div className="w-full max-w-2xl bg-electron-card border border-electron-border rounded-3xl p-6 shadow-2xl">
          <ul className="space-y-3">
            {allStudents.slice(0, 5).map((s, idx) => (
              <li key={s.id} className={`flex justify-between items-center p-4 rounded-xl ${idx === 0 ? 'bg-yellow-500/20 border border-yellow-500' : idx === 1 ? 'bg-gray-400/20 border border-gray-400' : idx === 2 ? 'bg-orange-500/20 border border-orange-500' : 'bg-electron-bg'}`}>
                <div className="flex items-center gap-4">
                  <span className="text-2xl font-black text-gray-400">#{idx + 1}</span>
                  <span className="text-xl font-bold">{s.name}</span>
                </div>
                <span className="text-2xl font-black text-electron-accent">{s.score} <span className="text-sm font-normal text-gray-400">pts</span></span>
              </li>
            ))}
            {allStudents.length === 0 && <p className="text-center text-gray-500">لا يوجد لاعبون</p>}
          </ul>
        </div>
        <p className="text-gray-400 mt-8 animate-pulse text-lg">جاري تحضير السؤال التالي...</p>
      </div>

      {/* باقي الكود كما هو مع إضافة opacity للتأثير الناعم */}
      <div className={`transition-opacity duration-500 ${showLeaderboard ? 'opacity-0' : 'opacity-100'}`}>
        {status === 'waiting' && (
          <div className="flex flex-col items-center justify-center min-h-[80vh]">
            <h2 className="text-gray-400 mb-4">{t('admin.roomCode')}</h2>
            <div className="text-7xl md:text-9xl font-black text-electron-accent tracking-widest mb-6 font-mono" dir="ltr">
              {adminData.code}
            </div>
            <p className="text-gray-400 mb-8">{t('admin.shareCode')}</p>

            <div className="w-full max-w-md bg-electron-card border border-electron-border rounded-2xl p-6 mb-8">
              <h3 className="text-lg font-bold mb-4 flex justify-between">
                <span>{t('admin.students')}</span>
                <span className="text-electron-accent">{students.length}</span>
              </h3>
              {students.length === 0 ? (
                <p className="text-gray-500 text-center py-4">{t('admin.noStudents')}</p>
              ) : (
                <ul className="space-y-2 max-h-60 overflow-y-auto">
                  {students.map(s => (
                    <li key={s.id} className="px-4 py-2 bg-electron-bg rounded-lg flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                      {s.name}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <button onClick={handleStart} disabled={students.length === 0 || isStarting} className="px-12 py-4 rounded-2xl bg-green-500 text-white font-black text-xl hover:bg-green-600 transition disabled:opacity-50">
              {`▶️ ${t('admin.startQuiz')}`}
            </button>
          </div>
        )}

        {status === 'active' && currentQuestion && (
          <div>
            <div className="flex flex-col md:flex-row justify-between items-center bg-electron-card border border-electron-border rounded-2xl p-6 mb-6">
              <div className="text-xl font-bold mb-4 md:mb-0">
                {t('common.question')} {currentQuestion.index + 1} {t('common.of')} {currentQuestion.total}
              </div>
              <div className={`text-4xl font-mono font-black ${timeLeft <= 10 ? 'text-red-500 animate-pulse' : 'text-electron-accent'}`}>
                ⏱️ {timeLeft}s
              </div>
              <div className="flex gap-2 mt-4 md:mt-0">
                <button onClick={handleForceNext} className="px-4 py-2 bg-electron-border text-sm rounded-lg hover:bg-gray-700">⏭️ {t('admin.forceNext')}</button>
                <button onClick={handleEnd} className="px-4 py-2 bg-red-500/20 text-red-400 text-sm rounded-lg hover:bg-red-500/30">🛑 {t('admin.endQuiz')}</button>
              </div>
            </div>

            <div className="bg-electron-card border border-electron-border rounded-3xl p-8 text-center mb-6">
              <h2 className="text-gray-400 mb-2">{t('quiz.questionTitle')}</h2>
              <div className="text-6xl font-black text-white mb-4">{currentQuestion.symbol}</div>
              <div className="text-xl text-gray-300">{lang === 'ar' ? currentQuestion.name_ar : currentQuestion.name_en}</div>
              <div className="mt-4 text-sm text-gray-500">{t('quiz.atomicNumber')}: {currentQuestion.z}</div>
              <div className="mt-6 pt-6 border-t border-electron-border">
                <span className="text-sm text-gray-500">{t('admin.correctAnswer')}: </span>
                <span className="font-mono text-electron-accent text-lg bg-electron-bg px-3 py-1 rounded-md" dir="ltr">{currentQuestion.answer}</span>
              </div>
            </div>

            <div className="bg-electron-card border border-electron-border rounded-2xl overflow-hidden">
              <div className="flex border-b border-electron-border">
                <button onClick={() => setActiveTab('waiting')} className={`flex-1 py-3 font-bold ${activeTab === 'waiting' ? 'bg-electron-bg text-white border-b-2 border-gray-400' : 'text-gray-500'}`}>⏳ {t('admin.waiting')} ({liveStatus.waiting.length})</button>
                <button onClick={() => setActiveTab('correct')} className={`flex-1 py-3 font-bold ${activeTab === 'correct' ? 'bg-green-500/10 text-green-400 border-b-2 border-green-500' : 'text-gray-500'}`}>✅ {t('admin.correct')} ({liveStatus.correct.length})</button>
                <button onClick={() => setActiveTab('wrong')} className={`flex-1 py-3 font-bold ${activeTab === 'wrong' ? 'bg-red-500/10 text-red-400 border-b-2 border-red-500' : 'text-gray-500'}`}>❌ {t('admin.wrong')} ({liveStatus.wrong.length})</button>
              </div>
              <div className="p-4 min-h-[200px] max-h-[300px] overflow-y-auto">
                {liveStatus[activeTab].length === 0 ? (
                  <div className="text-center text-gray-600 py-8">لا يوجد طلاب</div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {liveStatus[activeTab].map(s => (
                      <div key={s.id} className="flex justify-between items-center px-4 py-2 bg-electron-bg rounded-lg border border-electron-border">
                        <span className="font-bold">{s.name}</span>
                        <div className="flex items-center gap-3">
                          {activeTab !== 'waiting' && <span className="font-mono text-xs text-gray-400 truncate max-w-[150px]" dir="ltr">{s.answer}</span>}
                          <span className="bg-electron-accent/20 text-electron-accent px-2 py-1 rounded text-xs font-bold" dir="ltr">{s.score || 0} pts</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        
        {status === 'active' && !currentQuestion && (
          <div className="flex flex-col items-center justify-center min-h-[80vh]">
             <div className="w-16 h-16 border-4 border-electron-accent border-t-transparent rounded-full animate-spin mb-4"></div>
             <p className="text-gray-400">جاري تحضير السؤال الأول...</p>
          </div>
        )}
      </div>
    </div>
  );
}
