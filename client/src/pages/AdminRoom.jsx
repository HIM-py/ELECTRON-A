import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n';
import { getSocket } from '../socket';

export default function AdminRoom() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const socketRef = useRef(null);

  const [adminData, setAdminData] = useState(null);
  const [students, setStudents] = useState([]);
  const [status, setStatus] = useState('waiting'); // waiting | active | ended
  const [currentQuestion, setCurrentQuestion] = useState(null);
  
  const [timeLeft, setTimeLeft] = useState(45);
  const [liveStatus, setLiveStatus] = useState({ waiting: [], correct: [], wrong: [] });
  const [activeTab, setActiveTab] = useState('waiting');
  
  const [isStarting, setIsStarting] = useState(false);
  const [connectionFailed, setConnectionFailed] = useState(false);

  useEffect(() => {
    const data = JSON.parse(sessionStorage.getItem('admin'));
    if (!data) {
      navigate('/admin');
      return;
    }
    setAdminData(data);

    const socket = getSocket();
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log("✅ Connected to server");
      setConnectionFailed(false);
    });

    socket.on('disconnect', () => {
      console.log("❌ Disconnected from server");
    });

    socket.emit('admin:getStudents', { roomId: data.roomId }, (res) => {
      if (res && res.ok) setStudents(res.students);
    });

    socket.on('admin:studentJoined', (student) => {
      setStudents(prev => [...prev, student]);
    });

    socket.on('admin:question', (q) => {
      setStatus('active');
      setCurrentQuestion(q);
      setTimeLeft(q.duration);
      setLiveStatus({ waiting: students, correct: [], wrong: [] }); 
      setActiveTab('waiting');
      setIsStarting(false); 
    });

    socket.on('admin:answerSubmitted', (data) => {
      setLiveStatus(prev => {
        const s = students.find(std => std.id === data.studentId);
        if (!s) return prev;

        const newWaiting = prev.waiting.filter(x => x.id !== s.id);
        const newCorrect = prev.correct.filter(x => x.id !== s.id);
        const newWrong = prev.wrong.filter(x => x.id !== s.id);

        if (data.isCorrect) newCorrect.push({ ...s, answer: data.answer });
        else newWrong.push({ ...s, answer: data.answer });

        return { waiting: newWaiting, correct: newCorrect, wrong: newWrong };
      });
    });

    socket.on('admin:questionClosed', ({ questionIndex }) => {
      socket.emit('admin:getLiveStatus', { roomId: data.roomId, questionIndex }, (res) => {
        if (res && res.ok) setLiveStatus(res);
      });
    });

    socket.on('quiz:ended', ({ results }) => {
      setStatus('ended');
      sessionStorage.setItem('finalResults', JSON.stringify(results));
      navigate('/results');
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('admin:studentJoined');
      socket.off('admin:question');
      socket.off('admin:answerSubmitted');
      socket.off('admin:questionClosed');
      socket.off('quiz:ended');
      socket.disconnect(); 
    };
  }, [navigate, students]);

  useEffect(() => {
    let timer;
    if (status === 'active' && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [status, timeLeft]);

  if (!adminData) return null;

  const handleStart = () => {
    if (isStarting) return;
    setIsStarting(true);
    setConnectionFailed(false);
    
    const socket = socketRef.current;

    if (!socket.connected) {
      socket.connect();
    }

    let attempts = 0;
    const interval = setInterval(() => {
      attempts++;
      
      if (socket.connected) {
        clearInterval(interval);
        socket.emit('admin:startQuiz', { roomId: adminData.roomId }, (res) => {
          if (!res || !res.ok) {
            setIsStarting(false);
            alert('خطأ في بدء الاختبار: ' + (res?.error || 'لم يستجب السيرفر'));
          }
        });
      } else if (attempts >= 30) { // 30 * 0.5 = 15 ثانية
        clearInterval(interval);
        setIsStarting(false);
        setConnectionFailed(true);
      }
    }, 500);
  };

  const handleNext = () => {
    socketRef.current.emit('admin:forceNext', { roomId: adminData.roomId });
  };

  const handleEnd = () => {
    if (confirm('هل أنت متأكد من إنهاء الاختبار؟')) {
      socketRef.current.emit('admin:endQuiz', { roomId: adminData.roomId });
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-5xl mx-auto">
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

          {connectionFailed ? (
            <div className="flex flex-col items-center gap-4">
              <p className="text-red-400 text-center">فشل الاتصال بالسيرفر (قد يكون في وضع السكون).</p>
              <button
                onClick={() => window.location.reload()}
                className="px-8 py-3 rounded-xl bg-electron-border text-white font-bold hover:bg-gray-700 transition"
              >
                🔄 تحديث الصفحة
              </button>
            </div>
          ) : (
            <button
              onClick={handleStart}
              disabled={students.length === 0 || isStarting}
              className="px-12 py-4 rounded-2xl bg-green-500 text-white font-black text-xl hover:bg-green-600 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-green-500/20"
            >
              {isStarting ? '⏳ جاري الاتصال والبدء...' : `▶️ ${t('admin.startQuiz')}`}
            </button>
          )}
        </div>
      )}

      {status === 'active' && currentQuestion && (
        <div>
          {/* ... نفس كود الأسئلة السابق ... */}
          <div className="flex flex-col md:flex-row justify-between items-center bg-electron-card border border-electron-border rounded-2xl p-6 mb-6">
            <div className="text-xl font-bold mb-4 md:mb-0">
              {t('common.question')} {currentQuestion.index + 1} {t('common.of')} {currentQuestion.total}
            </div>
            <div className={`text-4xl font-mono font-black ${timeLeft <= 10 ? 'text-red-500 animate-pulse' : 'text-electron-accent'}`}>
              ⏱️ {timeLeft}s
            </div>
            <div className="flex gap-2 mt-4 md:mt-0">
              <button onClick={handleNext} className="px-4 py-2 bg-electron-border text-sm rounded-lg hover:bg-gray-700">
                ⏭️ {t('admin.forceNext')}
              </button>
              <button onClick={handleEnd} className="px-4 py-2 bg-red-500/20 text-red-400 text-sm rounded-lg hover:bg-red-500/30">
                🛑 {t('admin.endQuiz')}
              </button>
            </div>
          </div>

          <div className="bg-electron-card border border-electron-border rounded-3xl p-8 text-center mb-6">
            <h2 className="text-gray-400 mb-2">{t('quiz.questionTitle')}</h2>
            <div className="text-6xl font-black text-white mb-4">
              {currentQuestion.symbol}
            </div>
            <div className="text-xl text-gray-300">
              {lang === 'ar' ? currentQuestion.name_ar : currentQuestion.name_en}
            </div>
            <div className="mt-4 text-sm text-gray-500">
              {t('quiz.atomicNumber')}: {currentQuestion.z}
            </div>
            <div className="mt-6 pt-6 border-t border-electron-border">
              <span className="text-sm text-gray-500">{t('admin.correctAnswer')}: </span>
              <span className="font-mono text-electron-accent text-lg bg-electron-bg px-3 py-1 rounded-md" dir="ltr">
                {currentQuestion.answer}
              </span>
            </div>
          </div>

          <div className="bg-electron-card border border-electron-border rounded-2xl overflow-hidden">
            <div className="flex border-b border-electron-border">
              <button 
                onClick={() => setActiveTab('waiting')}
                className={`flex-1 py-3 font-bold ${activeTab === 'waiting' ? 'bg-electron-bg text-white border-b-2 border-gray-400' : 'text-gray-500 hover:bg-electron-bg/50'}`}
              >
                ⏳ {t('admin.waiting')} ({liveStatus.waiting.length})
              </button>
              <button 
                onClick={() => setActiveTab('correct')}
                className={`flex-1 py-3 font-bold ${activeTab === 'correct' ? 'bg-green-500/10 text-green-400 border-b-2 border-green-500' : 'text-gray-500 hover:bg-electron-bg/50'}`}
              >
                ✅ {t('admin.correct')} ({liveStatus.correct.length})
              </button>
              <button 
                onClick={() => setActiveTab('wrong')}
                className={`flex-1 py-3 font-bold ${activeTab === 'wrong' ? 'bg-red-500/10 text-red-400 border-b-2 border-red-500' : 'text-gray-500 hover:bg-electron-bg/50'}`}
              >
                ❌ {t('admin.wrong')} ({liveStatus.wrong.length})
              </button>
            </div>

            <div className="p-4 min-h-[200px] max-h-[300px] overflow-y-auto">
              {liveStatus[activeTab].length === 0 ? (
                <div className="text-center text-gray-600 py-8">لا يوجد طلاب في هذه القائمة</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {liveStatus[activeTab].map(s => (
                    <div key={s.id} className="flex justify-between items-center px-4 py-2 bg-electron-bg rounded-lg border border-electron-border">
                      <span className="font-bold">{s.name}</span>
                      {activeTab !== 'waiting' && (
                        <span className="font-mono text-xs text-gray-400 truncate max-w-[150px]" dir="ltr">
                          {s.answer}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}