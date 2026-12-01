import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n.jsx';

export default function Results() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      // 1. إذا كان طالباً، جلب البيانات من sessionStorage (التي حفظها StudentQuiz)
      const studentData = sessionStorage.getItem('finalResults');
      if (studentData) {
        try {
          const parsed = JSON.parse(studentData);
          if (parsed.length > 0) {
            setResults(parsed);
            setLoading(false);
            return;
          }
        } catch (e) {}
      }

      // 2. إذا كان مشرفاً، جلب البيانات من السيرفر (لأنه لا يملك finalResults في متصفحه)
      const adminDataStr = sessionStorage.getItem('admin');
      if (adminDataStr) {
        try {
          const adminData = JSON.parse(adminDataStr);
          const res = await fetch(`/api/room/${adminData.roomId}/students`);
          const data = await res.json();
          if (data.ok) {
            // ترتيب الطلاب حسب النقاط
            const sorted = [...data.students].sort((a, b) => b.score - a.score);
            setResults(sorted);
            setLoading(false);
            return;
          }
        } catch (e) {}
      }

      // 3. إذا لم يوجد أي شيء، أرجع للرئيسية
      navigate('/');
    };

    fetchResults();
  }, [navigate]);

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500">جاري تحميل النتائج...</div>;

  const topThree = results.slice(0, 3);
  const rest = results.slice(3);

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center justify-center relative overflow-hidden">
      <div className="text-center mb-12 animate-fade-in-down z-10">
        <h1 className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600 mb-2 drop-shadow-lg">
          🏆 {t('results.title') || 'النتائج النهائية'}
        </h1>
        <p className="text-gray-400 text-lg">{t('results.congratulations') || 'أحسنتم جميعاً! 🎉'}</p>
      </div>

      {results.length > 0 ? (
        <>
          <div className="flex items-end justify-center gap-2 md:gap-6 w-full max-w-2xl mb-12 h-64 mt-10 z-10">
            {topThree[1] && (
              <div className="flex flex-col items-center flex-1 animate-slide-up delay-100">
                <div className="text-4xl mb-2">🥈</div>
                <div className="w-full bg-slate-700/50 border-t-4 border-slate-400 rounded-t-xl p-3 text-center h-36 flex flex-col justify-end shadow-lg">
                  <div className="font-bold text-lg text-white truncate px-1">{topThree[1].name}</div>
                  <div className="text-2xl font-black text-slate-300">{topThree[1].score}</div>
                </div>
              </div>
            )}
            {topThree[0] && (
              <div className="flex flex-col items-center flex-1 animate-slide-up delay-0 z-20">
                <div className="text-6xl mb-2 animate-bounce">🥇</div>
                <div className="w-full bg-yellow-500/20 border-t-4 border-yellow-500 rounded-t-xl p-4 text-center h-48 flex flex-col justify-end shadow-2xl relative">
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 text-yellow-400 animate-pulse text-4xl">👑</div>
                  <div className="font-black text-xl text-yellow-400 truncate px-1">{topThree[0].name}</div>
                  <div className="text-4xl font-black text-yellow-500">{topThree[0].score}</div>
                </div>
              </div>
            )}
            {topThree[2] && (
              <div className="flex flex-col items-center flex-1 animate-slide-up delay-200">
                <div className="text-4xl mb-2">🥉</div>
                <div className="w-full bg-orange-900/40 border-t-4 border-orange-500 rounded-t-xl p-3 text-center h-28 flex flex-col justify-end shadow-lg">
                  <div className="font-bold text-lg text-white truncate px-1">{topThree[2].name}</div>
                  <div className="text-2xl font-black text-orange-400">{topThree[2].score}</div>
                </div>
              </div>
            )}
          </div>

          {rest.length > 0 && (
            <div className="w-full max-w-2xl bg-electron-card border border-electron-border rounded-2xl overflow-hidden animate-fade-in delay-300 mt-8 z-10 shadow-xl">
              <div className="divide-y divide-electron-border/50">
                {rest.map((s, idx) => (
                  <div key={s.id} className="flex px-6 py-4 items-center hover:bg-white/5 transition-colors">
                    <div className="w-12 text-center text-gray-500 font-bold">{idx + 4}</div>
                    <div className="flex-1 font-bold text-gray-300">{s.name}</div>
                    <div className="w-20 text-center">
                      <span className="px-3 py-1 rounded-lg bg-electron-border text-white font-mono font-bold">{s.score}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="text-gray-500 animate-pulse">لا توجد نتائج مسجلة.</div>
      )}

      <button
        onClick={() => { sessionStorage.clear(); navigate('/'); }}
        className="mt-12 px-8 py-4 rounded-2xl bg-electron-border text-white font-bold text-lg hover:bg-gray-700 transition-colors z-10 shadow-lg animate-fade-in delay-500"
      >
        🏠 {t('results.backHome') || 'العودة للرئيسية'}
      </button>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fade-in-down { from { opacity: 0; transform: translateY(-20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slide-up { from { opacity: 0; transform: translateY(50px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in-down { animation: fade-in-down 0.8s ease-out forwards; }
        .animate-fade-in { animation: fade-in 1s ease-out forwards; }
        .animate-slide-up { animation: slide-up 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; opacity: 0; }
        .delay-0 { animation-delay: 0.3s; }
        .delay-100 { animation-delay: 0.6s; }
        .delay-200 { animation-delay: 0.9s; }
        .delay-300 { animation-delay: 1.2s; }
        .delay-500 { animation-delay: 1.5s; }
      `}} />
    </div>
  );
}
