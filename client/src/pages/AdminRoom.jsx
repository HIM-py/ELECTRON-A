import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n.jsx';
import { ELEMENTS } from '../utils/elements'; // استيراد العناصر

// دالة ألوان الفئات
const categoryColors = {
  nonmetal: 'border-emerald-500 text-emerald-400 bg-emerald-500/10',
  noble: 'border-cyan-500 text-cyan-400 bg-cyan-500/10',
  alkali: 'border-red-500 text-red-400 bg-red-500/10',
  alkaline: 'border-orange-500 text-orange-400 bg-orange-500/10',
  metalloid: 'border-green-500 text-green-400 bg-green-500/10',
  halogen: 'border-pink-500 text-pink-400 bg-pink-500/10',
  transition: 'border-blue-500 text-blue-400 bg-blue-500/10',
  'post-transition': 'border-teal-500 text-teal-400 bg-teal-500/10',
  lanthanide: 'border-fuchsia-500 text-fuchsia-400 bg-fuchsia-500/10',
  actinide: 'border-purple-500 text-purple-400 bg-purple-500/10',
  unknown: 'border-gray-500 text-gray-400 bg-gray-500/10'
};

export default function AdminRoom() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [adminData, setAdminData] = useState(null);
  const [students, setStudents] = useState([]);
  const [status, setStatus] = useState('waiting');
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [timeLeft, setTimeLeft] = useState(45);
  const [liveStatus, setLiveStatus] = useState({ waiting: [], correct: [], wrong: [] });
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [topStudents, setTopStudents] = useState([]);
  const [loading, setLoading] = useState(true);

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
      setTimeLeft(data.timeLimit || 45);
      setLoading(false);
    } catch (e) {
      navigate('/admin');
    }
  }, [navigate]);

  useEffect(() => {
    if (!adminData) return;
    let isMounted = true;

    const fetchData = async () => {
      try {
        const stuRes = await fetch(`/api/room/${adminData.roomId}/students`);
        const stuData = await stuRes.json();
        if (isMounted && stuData.ok) {
          setStudents(stuData.students);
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
            navigate('/results');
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
  }, [adminData, navigate]);

  useEffect(() => {
    let timer;
    if (status === 'active' && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [status, timeLeft]);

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

  const getElementColor = (z) => {
    const el = ELEMENTS.find(e => e.z === z);
    const cat = el ? el.cat : 'unknown';
    return categoryColors[cat] || categoryColors.unknown;
  };

  if (!adminData || loading) {
    return <div className="min-h-screen flex items-center justify-center text-white">⏳ {t('common.loading')}</div>;
  }

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-6xl mx-auto relative overflow-hidden">
      
      {showLeaderboard && status === 'active' && (
        <div className="absolute inset-0 z-50 bg-electron-bg/95 backdrop-blur-md flex flex-col items-center justify-center p-4 rounded-3xl">
          <h1 className="text-6xl font-black text-electron-accent mb-8 animate-bounce">🏆 {lang === 'ar' ? 'المتصدرون' : 'Leaderboard'}</h1>
          <div className="w-full max-w-md bg-electron-card border border-electron-border rounded-3xl p-6 shadow-2xl space-y-3">
            {topStudents.length === 0 && <p className="text-center text-gray-400">{lang === 'ar' ? 'لا يوجد لاعبون' : 'No players'}</p>}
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
          <p className="text-gray-400 mt-8 animate-pulse text-lg">{t('quiz.waitingForNext')}</p>
        </div>
      )}

      <div className="flex flex-col md:flex-row justify-between items-center mb-6 bg-electron-card p-4 rounded-2xl border border-electron-border gap-4">
        <h1 className="text-2xl md:text-3xl font-black text-white">
          {t('admin.roomCode')}: <span className="text-electron-accent tracking-widest">{adminData.code}</span>
        </h1>
        
        {status === 'active' && (
          <div className="flex gap-2">
            <button 
              type="button" 
              onClick={handleNext} 
              className="px-4 py-2 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-400 font-bold text-sm hover:bg-blue-500/20 transition-all"
            >
              {t('admin.forceNext')}
            </button>
            <button 
              type="button" 
              onClick={handleEnd} 
              className="px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 font-bold text-sm hover:bg-red-500/20 transition-all"
            >
              {t('admin.endQuiz')}
            </button>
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
          
          <div className="bg-electron-card border-2 border-electron-border rounded-3xl p-10 text-center mb-8 relative shadow-2xl flex flex-col items-center">
            <div className="absolute top-4 right-4 bg-green-500/10 text-green-400 px-4 py-2 rounded-lg font-mono border border-green-500/20 font-bold text-sm">
              {t('admin.correctAnswer')}: {currentQuestion.answer}
            </div>
            <p className="text-gray-400 mb-6 text-lg">{t('quiz.questionTitle')}</p>
            
            <div className={`relative w-48 h-48 border-4 rounded-xl flex flex-col items-center justify-center ${getElementColor(currentQuestion.z)} shadow-2xl mb-4`}>
              <span className="absolute top-2 left-3 text-2xl font-bold font-mono opacity-80">{currentQuestion.z}</span>
              <span className="text-7xl font-black">{currentQuestion.symbol}</span>
              <span className="text-lg font-bold mt-2">{lang === 'ar' ? currentQuestion.name_ar : currentQuestion.name_en}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#1a1f2e] border border-gray-700 rounded-2xl p-5 shadow-lg">
              <h3 className="text-lg font-bold text-gray-400 mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-gray-400"></span>
                {t('admin.waiting')} ({liveStatus.waiting.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {liveStatus.waiting.map(s => <span key={s.id} className="px-3 py-1 bg-gray-800 rounded text-gray-300 text-sm border border-gray-700">{s.name}</span>)}
              </div>
            </div>
            
            <div className="bg-[#14241d] border border-green-900/50 rounded-2xl p-5 shadow-lg">
              <h3 className="text-lg font-bold text-green-400 mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500"></span>
                {t('admin.correct')} ({liveStatus.correct.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {liveStatus.correct.map(s => <span key={s.id} className="px-3 py-1 bg-green-500/10 text-green-300 rounded text-sm font-bold border border-green-500/20">{s.name}</span>)}
              </div>
            </div>
            
            <div className="bg-[#2a161a] border border-red-900/50 rounded-2xl p-5 shadow-lg">
              <h3 className="text-lg font-bold text-red-400 mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-500"></span>
                {t('admin.wrong')} ({liveStatus.wrong.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {liveStatus.wrong.map(s => <span key={s.id} className="px-3 py-1 bg-red-500/10 text-red-300 rounded text-sm font-bold border border-red-500/20">{s.name}</span>)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
