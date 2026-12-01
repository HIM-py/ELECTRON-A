import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n';

export default function StudentJoin() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleJoin = async (e) => {
    e.preventDefault();
    setError('');

    if (!/^\d{6}$/.test(code)) {
      setError(t('join.errors.room_not_found'));
      return;
    }
    if (!name.trim()) {
      setError(t('join.errors.name_required'));
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/student/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, name: name.trim() })
      });

      const data = await res.json();

      if (!res.ok) {
        setLoading(false);
        setError(t(`join.errors.${data.error}`) || t('join.errors.default'));
        return;
      }

      // حفظ بيانات الطالب في الذاكرة
      sessionStorage.setItem('student', JSON.stringify({
        studentId: data.studentId,
        roomId: data.roomId,
        name: data.name
      }));

      navigate('/quiz');
    } catch (err) {
      setLoading(false);
      setError('حدث خطأ في الاتصال بالسيرفر، حاول مرة أخرى.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <form
        onSubmit={handleJoin}
        className="w-full max-w-md bg-electron-card border border-electron-border rounded-3xl p-8 shadow-2xl"
      >
        <h2 className="text-3xl font-black text-electron-accent text-center mb-8">
          🎓 {t('join.title')}
        </h2>

        <label className="block mb-4">
          <span className="text-sm text-gray-400 mb-2 block">{t('join.codeLabel')}</span>
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            placeholder={t('join.codePlaceholder')}
            className="w-full px-4 py-3 rounded-xl bg-electron-bg border border-electron-border text-center text-3xl font-mono tracking-[0.5em] text-electron-accent focus:border-electron-accent transition-colors"
            dir="ltr"
            autoComplete="off"
          />
        </label>

        <label className="block mb-6">
          <span className="text-sm text-gray-400 mb-2 block">{t('join.nameLabel')}</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('join.namePlaceholder')}
            maxLength={50}
            className="w-full px-4 py-3 rounded-xl bg-electron-bg border border-electron-border text-lg focus:border-electron-accent transition-colors"
            autoComplete="off"
          />
        </label>

        {error && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 rounded-xl bg-electron-accent text-electron-bg font-black text-lg hover:scale-[1.02] transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? t('common.loading') : t('join.joinBtn')}
        </button>

        <button
          type="button"
          onClick={() => navigate('/')}
          className="w-full mt-3 py-2 text-sm text-gray-500 hover:text-gray-300 transition-colors"
        >
          ← {t('common.back')}
        </button>
      </form>
    </div>
  );
}
