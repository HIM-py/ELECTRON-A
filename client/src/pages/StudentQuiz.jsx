import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n';
import { getSocket } from '../socket';

export default function StudentQuiz() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const socketRef = useRef(null);

  const [studentData, setStudentData] = useState(null);
  const [status, setStatus] = useState('waiting'); // waiting | active | ended
  const [currentQuestion, setCurrentQuestion] = useState(null);
  
  const [answer, setAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitResult, setSubmitResult] = useState(null); // true | false
  const [timeLeft, setTimeLeft] = useState(45);

  useEffect(() => {
    const data = JSON.parse(sessionStorage.getItem('student'));
    if (!data) {
      navigate('/join');
      return;
    }
    setStudentData(data);

    const socket = getSocket();
    socketRef.current = socket;

    socket.on('quiz:question', (q) => {
      setStatus('active');
      setCurrentQuestion(q);
      setTimeLeft(q.duration);
      setAnswer('');
      setSubmitted(false);
      setSubmitResult(null);
    });

    socket.on('quiz:ended', ({ results }) => {
      setStatus('ended');
      sessionStorage.setItem('finalResults', JSON.stringify(results));
      navigate('/results');
    });

    // تنظيف الأحداث عند الخروج
    return () => {
      socket.off('quiz:question');
      socket.off('quiz:ended');
      socket.disconnect(); // إغلاق الاتصال الحالي
    };
  }, [navigate]);

  // مؤقت العد التنازلي
  useEffect(() => {
    let timer;
    if (status === 'active' && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [status, timeLeft]);

  if (!studentData) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!answer.trim() || submitted) return;

    socketRef.current.emit('student:submitAnswer', {
      roomId: studentData.roomId,
      questionIndex: currentQuestion.index,
      answer: answer.trim()
    }, (res) => {
      if (!res.ok) {
        if (res.error === 'already_answered') setSubmitted(true);
        return;
      }
      setSubmitted(true);
      setSubmitResult(res.isCorrect);
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      {/* 1. غرفة الانتظار */}
      {status === 'waiting' && (
        <div className="text-center">
          <div className="w-20 h-20 border-4 border-electron-accent border-t-transparent rounded-full animate-spin mx-auto mb-8"></div>
          <h2 className="text-3xl font-black text-white mb-2">{t('waitingRoom.title')}</h2>
          <p className="text-gray-400 text-lg">{t('waitingRoom.waitingMsg')}</p>
          <div className="mt-8 px-6 py-3 rounded-xl bg-electron-card border border-electron-border inline-block">
            <span className="text-gray-500 text-sm">{t('waitingRoom.yourName')}: </span>
            <span className="font-bold text-electron-accent">{studentData.name}</span>
          </div>
        </div>
      )}

      {/* 2. شاشة الاختبار */}
      {status === 'active' && currentQuestion && (
        <div className="w-full max-w-xl">
          <div className="flex justify-between items-center mb-6 px-2">
            <span className="text-gray-400 font-bold">
              {t('common.question')} {currentQuestion.index + 1} / {currentQuestion.total}
            </span>
            <div className={`text-3xl font-mono font-black ${timeLeft <= 10 ? 'text-red-500 animate-pulse' : 'text-electron-accent'}`}>
              ⏱️ {timeLeft}
            </div>
          </div>

          <div className="bg-electron-card border border-electron-border rounded-3xl p-8 text-center mb-6">
            <p className="text-gray-400 mb-4">{t('quiz.questionTitle')}</p>
            <div className="text-6xl font-black text-white mb-2">{currentQuestion.symbol}</div>
            <div className="text-xl text-electron-accent mb-2">
              {lang === 'ar' ? currentQuestion.name_ar : currentQuestion.name_en}
            </div>
            <div className="text-sm text-gray-500">
              {t('quiz.atomicNumber')}: {currentQuestion.z}
            </div>
          </div>

          {!submitted ? (
            <form onSubmit={handleSubmit}>
              <label className="block mb-2 text-sm text-gray-400">{t('quiz.answerLabel')}</label>
              <input
                type="text"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder={t('quiz.answerPlaceholder')}
                className="w-full px-4 py-4 rounded-xl bg-electron-card border-2 border-electron-border text-xl font-mono text-center focus:border-electron-accent transition-colors mb-4"
                dir="ltr"
                autoComplete="off"
                autoFocus
              />
              <button
                type="submit"
                disabled={!answer.trim() || timeLeft === 0}
                className="w-full py-4 rounded-xl bg-electron-accent text-electron-bg font-black text-lg hover:scale-[1.02] transition-transform disabled:opacity-50"
              >
                {t('quiz.submitAnswer')}
              </button>
            </form>
          ) : (
            <div className={`text-center p-6 rounded-2xl border-2 ${
              submitResult === true ? 'bg-green-500/10 border-green-500/50 text-green-400' :
              submitResult === false ? 'bg-red-500/10 border-red-500/50 text-red-400' :
              'bg-electron-card border-electron-border text-gray-300'
            }`}>
              <div className="text-4xl mb-2">
                {submitResult === true ? '✅' : submitResult === false ? '❌' : '📤'}
              </div>
              <p className="text-xl font-bold">
                {submitResult === true ? t('quiz.submittedCorrect') : 
                 submitResult === false ? t('quiz.submittedWrong') : 
                 t('quiz.submitted')}
              </p>
              <p className="text-sm mt-2 opacity-70">{t('quiz.waitingForNext')}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}