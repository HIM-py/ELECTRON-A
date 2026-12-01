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
  const [topStudents, setTopStudents] = useState([]);
  
  // حالة لحفظ النقاط المكتسبة
  const [pointsEarned, setPointsEarned] = useState(0);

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
             const stRes = await fetch(`/api/room/${data.roomId}/students`);
             const stData = await stRes.json();
             if (stData.ok) {
               setTopStudents([...stData.students].sort((a,b) => b.score - a.score).slice(0, 3));
             }
          }

          if (resData.hasAnswered && !submitted) {
            setSubmitted(true);
            setSubmitResult(resData.answerResult.isCorrect);
          }
          if (!resData.hasAnswered && submitted) {
             setSubmitted(false);
             setSubmitResult(null);
             setAnswer('');
             setPointsEarned(0);
          }
        } else if (resData.status === 'ended') {
          // عند الانتهاء، ننتقل لصفحة النتائج
          setStatus('ended');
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
        setPointsEarned(data.pointsEarned || 0); // حفظ النقاط المكتسبة
      }
    } catch (e) { alert('خطأ في الاتصال'); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      
      {/* شاشة الترتيب للطالب */}
      <div className={`absolute inset-0 z-50 bg-electron-bg/95 backdrop-blur-sm flex flex-col items-center justify-center p-4 transition-all duration-500 ease-in-out ${showLeaderboard ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
        <h1 className="text-5xl font-black text-electron-accent mb-8 animate-bounce">🏆 المتصدرون</h1>
        <div className="w-full max-w-md bg-electron-card border border-electron-border rounded-3xl p-6 shadow-2xl space-y-3">
          {topStudents.length === 0 && <p className="text-center text-gray-400">لا يوجد لاعبون</p>}
          {topStudents.map((s, idx) => (
            <div key={s.id} className={`flex justify-between items-center p-4 rounded-xl transition-all ${idx === 0 ? 'bg-yellow-500/20 border border-yellow-500 scale-105 shadow-lg' : idx === 1 ? 'bg-gray-400/20 border border-gray-400' : 'bg-orange-500/20 border border-orange-500'}`}>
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

      {/* باقي واجهة الطالب */}
      <div className={`w-full max-w-xl transition-opacity duration-500 ${showLeaderboard ? 'opacity-0' : 'opacity-100'}`}>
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

        {status === 'active' && currentQuestion && (
          <div>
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
                {/* عرض النقاط هنا */}
                {submitResult === true && (
                   <p className="text-2xl font-black text-green-500 mt-2">+{pointsEarned} نقطة</p>
                )}
                <p className="text-sm mt-2 opacity-70">{t('quiz.waitingForNext')}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
