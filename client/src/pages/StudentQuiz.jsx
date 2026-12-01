import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n';

export default function StudentQuiz() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();

  const [studentData, setStudentData] = useState(null);
  const [status, setStatus] = useState('waiting');
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [answer, setAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitResult, setSubmitResult] = useState(null);
  const [timeLeft, setTimeLeft] = useState(45);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [leaderboardData, setLeaderboardData] = useState([]);

  useEffect(() => {
    const data = JSON.parse(sessionStorage.getItem('student'));
    if (!data) { navigate('/join'); return; }
    setStudentData(data);

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/student/${data.studentId}/status`);
        const resData = await res.json();
        
        if (resData.ok && resData.status === 'active') {
          setStatus('active');
          setCurrentQuestion(resData.currentQuestion);
          setTimeLeft(resData.timeLeft);
          setShowLeaderboard(resData.showLeaderboard || false);
          
          if (resData.showLeaderboard) {
             // جلب الطلاب مرتبين
             const stRes = await fetch(`/api/room/${resData.currentQuestion.roomId}/students`).catch(() => null);
             // ملاحظة: إذا لم نجد الـ roomId هنا، يمكن جلبه من بيانات الطالب
             // بما أن الـ API الحالي يجلب حالة الطالب فقط، سنعتمد على الـ socket أو جلب الطلاب بطريقة أخرى
             // للتسهيل، سنفترض أننا لا نستطيع جلب الطلاب هنا مباشرة إلا إذا أضفنا مسار API.
          }

          if (resData.hasAnswered && !submitted) {
            setSubmitted(true);
            setSubmitResult(resData.answerResult.isCorrect);
          }
          if (!resData.hasAnswered && submitted) {
             setSubmitted(false);
             setSubmitResult(null);
             setAnswer('');
          }
        } else if (resData.status === 'ended') {
          setStatus('ended');
          sessionStorage.setItem('finalResults', JSON.stringify([]));
          navigate('/results');
        }
      } catch (e) {}
    }, 2000);

    return () => clearInterval(interval);
  }, [navigate, submitted]);

  useEffect(() => {
    let timer;
    if (status === 'active' && timeLeft > 0 && !showLeaderboard) {
      timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [status, timeLeft, showLeaderboard]);

  if (!studentData) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!answer.trim() || submitted || showLeaderboard) return;
    try {
      const res = await fetch(`/api/student/${studentData.studentId}/answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionIndex: currentQuestion.index, answer: answer.trim() })
      });
      const data = await res.json();
      if (data.ok) {
        setSubmitted(true);
        setSubmitResult(data.isCorrect);
      }
    } catch (e) { alert('خطأ في الاتصال'); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      
      {/* شاشة الترتيب للطالب */}
      {showLeaderboard && (
        <div className="absolute inset-0 z-50 bg-electron-bg flex flex-col items-center justify-center p-4 animate-fade-in">
          <h1 className="text-5xl font-black text-electron-accent mb-8 animate-bounce">🏆 المتصدرون</h1>
          <div className="w-full max-w-md bg-electron-card border border-electron-border rounded-3xl p-6 shadow-2xl space-y-3">
             <p className="text-center text-gray-400">القائمة تظهر للمعلم...</p>
          </div>
          <p className="text-gray-400 mt-8 animate-pulse text-lg">جاري تحضير السؤال التالي...</p>
        </div>
      )}

      {status === 'waiting' && !showLeaderboard && (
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

      {status === 'active' && currentQuestion && !showLeaderboard && (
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
