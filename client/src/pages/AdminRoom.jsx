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
  const [status, setStatus] = useState('waiting');
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [timeLeft, setTimeLeft] = useState(45);
  const [liveStatus, setLiveStatus] = useState({ waiting: [], correct: [], wrong: [] });
  const [activeTab, setActiveTab] = useState('waiting');
  const [isStarting, setIsStarting] = useState(false);

  useEffect(() => {
    const data = JSON.parse(sessionStorage.getItem('admin'));
    if (!data) { navigate('/admin'); return; }
    setAdminData(data);

    const socket = getSocket();
    socketRef.current = socket;

    socket.on('admin:studentJoined', (student) => {
      setStudents(prev => [...prev, student]);
    });

    socket.on('admin:question', (q) => {
      setStatus('active');
      setCurrentQuestion(q);
      setTimeLeft(q.duration);
      setLiveStatus({ waiting: students, correct: [], wrong: [] }); 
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

    socket.on('quiz:ended', ({ results }) => {
      setStatus('ended');
      sessionStorage.setItem('finalResults', JSON.stringify(results));
      navigate('/results');
    });

    socket.emit('admin:getStudents', { roomId: data.roomId }, (res) => {
      if (res && res.ok) setStudents(res.students);
    });

    return () => {
      socket.off('admin:studentJoined');
      socket.off('admin:question');
      socket.off('admin:answerSubmitted');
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

  const handleStart = async () => {
    if (isStarting) return;
    setIsStarting(true);
    
    try {
      const res = await fetch(`/api/room/${adminData.roomId}/start`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        alert('خطأ في بدء الاختبار: ' + (data.error || 'فشل الاتصال'));
        setIsStarting(false);
      }
    } catch (e) {
      alert('السيرفر يستيقظ، يرجى المحاولة بعد 30 ثانية.');
      setIsStarting(false);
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

          <button
            onClick={handleStart}
            disabled={students.length === 0 || isStarting}
            className="px-12 py-4 rounded-2xl bg-green-500 text-white font-black text-xl hover:bg-green-600 transition disabled:opacity-50"
          >
            {isStarting ? '⏳ جاري البدء...' : `▶️ ${t('admin.startQuiz')}`}
          </button>
        </div>
      )}

      {status === 'active' && currentQuestion && (
        <div>
          {/* ... نفس كود واجهة الأسئلة السابق ... */}
          <div className="flex flex-col md:flex-row justify-between items-center bg-electron-card border border-electron-border rounded-2xl p-6 mb-6">
            <div className="text-xl font-bold mb-4 md:mb-0">
              {t('common.question')} {currentQuestion.index + 1} {t('common.of')} {currentQuestion.total}
            </div>
            <div className={`text-4xl font-mono font-black ${timeLeft <= 10 ? 'text-red-500 animate-pulse' : 'text-electron-accent'}`}>
              ⏱️ {timeLeft}s
            </div>
          </div>
          <div className="bg-electron-card border border-electron-border rounded-3xl p-8 text-center mb-6">
            <h2 className="text-gray-400 mb-2">{t('quiz.questionTitle')}</h2>
            <div className="text-6xl font-black text-white mb-4">{currentQuestion.symbol}</div>
            <div className="text-xl text-gray-300">{lang === 'ar' ? currentQuestion.name_ar : currentQuestion.name_en}</div>
            <div className="mt-6 pt-6 border-t border-electron-border">
              <span className="text-sm text-gray-500">{t('admin.correctAnswer')}: </span>
              <span className="font-mono text-electron-accent text-lg bg-electron-bg px-3 py-1 rounded-md" dir="ltr">{currentQuestion.answer}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}