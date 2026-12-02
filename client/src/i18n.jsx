import { createContext, useContext, useState, useEffect } from 'react';

const translations = {
  ar: {
    appName: 'ELECTRON A',
    tagline: 'توزيع الإلكترونات ⚡',
    home: {
      adminBtn: 'إنشاء روم (مشرف)',
      studentBtn: 'دخول برمز (طالب)',
      tableBtn: 'الجدول الدوري',
      subtitle: 'منصة اختبارات توزيع الإلكترونات'
    },
    periodic: {
      title: 'الجدول الدوري',
      config: 'التوزيع الإلكتروني (SPDF)',
      explanation: 'شرح مبسط',
      explainText: 'يتم توزيع الإلكترونات في الذرة حسب مبدأ أوفباو (Aufbau principle)، حيث تملأ الإلكترونات المدارات الأقل طاقة أولاً (1s ثم 2s ثم 2p... إلخ)، مع مراعاة بعض الاستثناءات للعناصر الانتقالية.',
      selectPrompt: 'اضغط على أي عنصر من الجدول لعرض توزيعه الإلكتروني وشرحه.'
    },
    common: {
      back: 'رجوع', cancel: 'إلغاء', confirm: 'تأكيد', loading: 'جاري التحميل...', error: 'خطأ',
      name: 'الاسم', code: 'الرمز', submit: 'إرسال', next: 'التالي', finish: 'إنهاء',
      question: 'سؤال', of: 'من', score: 'النقاط', seconds: 'ثانية',
      waiting: 'بانتظار', correct: 'صح', wrong: 'خطأ', answered: 'تم الإرسال', room: 'الروم'
    },
    join: {
      title: 'دخول الطالب', codeLabel: 'رمز الروم (6 أرقام)', nameLabel: 'اسمك', joinBtn: 'دخول الروم',
      codePlaceholder: '123456', namePlaceholder: 'مثال: أحمد',
      errors: { room_not_found: 'الرمز غير صحيح', name_taken: 'الاسم مستخدم في هذا الروم', name_required: 'الرجاء كتابة الاسم', room_ended: 'انتهى هذا الروم', default: 'حدث خطأ، حاول مرة أخرى' }
    },
    waitingRoom: { title: 'غرفة الانتظار', waitingMsg: 'بانتظار بدء الاختبار...', yourName: 'اسمك', joinedSuccess: 'تم الانضمام بنجاح ✅' },
    admin: {
      createTitle: 'إنشاء روم جديد', selectElements: 'اختر العناصر للاختبار', selectedCount: 'اخترت {n} عنصر',
      default30: 'أول 30 عنصر', select20Random: '20 عنصر عشوائي', selectAll: 'كل العناصر', clearAll: 'مسح الكل',
      createBtn: 'إنشاء الروم', roomCode: 'رمز الروم', shareCode: 'شارك هذا الرمز مع طلابك',
      students: 'الطلاب', noStudents: 'لم ينضم أي طالب بعد', startQuiz: 'بدء الاختبار',
      forceNext: 'السؤال التالي', 
      endQuiz: 'إنهاء وعرض النتائج', 
      currentQuestion: 'السؤال الحالي',
      correctAnswer: 'الجواب الصحيح', waiting: 'المنتظرون', correct: 'الصح', wrong: 'الخطأ', studentJoined: 'انضم طالب جديد',
      questionsCount: 'عدد الأسئلة في المسابقة',
      questionsCountDesc: 'لديك {n} عنصر مختار.',
      questionTime: 'وقت السؤال (بالثواني)',
      questionTimeDesc: 'كم ثانية يمتلك الطالب للإجابة؟',
      questionWord: 'سؤال',
      secondWord: 'ثانية',
      creating: 'جاري الإنشاء...', 
      categories: {
        alkali: 'فلزات قلوية', alkaline: 'فلزات قلوية ترابية', lanthanide: 'لانثانيدات',
        actinide: 'أكتينيدات', transition: 'فلزات انتقالية', 'post-transition': 'فلزات ما بعد انتقالية',
        metalloid: 'أشباه فلزات', nonmetal: 'لافلزات', noble: 'غازات نبيلة', unknown: 'غير معروف'
      }
    },
    quiz: {
      questionTitle: 'ما توزيع الإلكترونات لـ', atomicNumber: 'العدد الذري', answerLabel: 'الإجابة',
      answerPlaceholder: 'مثال: 1s2 2s2 2p6 3s2 3p5', submitAnswer: 'إرسال الإجابة',
      submitted: 'تم إرسال إجابتك ✅', submittedCorrect: 'إجابة صحيحة! ✅', submittedWrong: 'إجابة خاطئة ❌',
      timeUp: 'انتهى الوقت', waitingForNext: 'بانتظار السؤال التالي...',
      yourRank: 'مركزك', points: 'نقطة'
    },
    results: {
      title: 'النتائج النهائية', rank: 'الترتيب', student: 'الطالب', score: 'النقاط',
      congratulations: '🎉 أحسنتم جميعاً', backHome: 'العودة للرئيسية',
      loading: 'جاري تحميل النتائج...'
    }
  },
  en: {
    appName: 'ELECTRON A',
    tagline: 'Electron Distribution ⚡',
    home: {
      adminBtn: 'Create Room (Teacher)',
      studentBtn: 'Join with Code (Student)',
      tableBtn: 'Periodic Table',
      subtitle: 'Electron Distribution Quiz Platform'
    },
    periodic: {
      title: 'Periodic Table',
      config: 'Electron Configuration (SPDF)',
      explanation: 'Simple Explanation',
      explainText: 'Electrons are distributed according to the Aufbau principle, filling lower energy orbitals first (1s, then 2s, then 2p, etc.), with some exceptions for transition metals.',
      selectPrompt: 'Click on any element to see its electron configuration and explanation.'
    },
    common: {
      back: 'Back', cancel: 'Cancel', confirm: 'Confirm', loading: 'Loading...', error: 'Error',
      name: 'Name', code: 'Code', submit: 'Submit', next: 'Next', finish: 'Finish',
      question: 'Question', of: 'of', score: 'Score', seconds: 's',
      waiting: 'Waiting', correct: 'Correct', wrong: 'Wrong', answered: 'Submitted', room: 'Room'
    },
    join: {
      title: 'Student Join', codeLabel: 'Room Code (6 digits)', nameLabel: 'Your Name', joinBtn: 'Join Room',
      codePlaceholder: '123456', namePlaceholder: 'e.g. Ahmed',
      errors: { room_not_found: 'Invalid code', name_taken: 'Name already used in this room', name_required: 'Please enter your name', room_ended: 'This room has ended', default: 'Something went wrong, try again' }
    },
    waitingRoom: { title: 'Waiting Room', waitingMsg: 'Waiting for the quiz to start...', yourName: 'Your Name', joinedSuccess: 'Joined successfully ✅' },
    admin: {
      createTitle: 'Create New Room', selectElements: 'Select Elements for the Quiz', selectedCount: 'Selected {n} elements',
      default30: 'First 30 elements', select20Random: '20 Random', selectAll: 'All Elements', clearAll: 'Clear All',
      createBtn: 'Create Room', roomCode: 'Room Code', shareCode: 'Share this code with your students',
      students: 'Students', noStudents: 'No students joined yet', startQuiz: 'Start Quiz',
      forceNext: 'Next Question', 
      endQuiz: 'End & Show Results', 
      currentQuestion: 'Current Question',
      correctAnswer: 'Correct Answer', waiting: 'Waiting', correct: 'Correct', wrong: 'Wrong', studentJoined: 'A student joined',
      questionsCount: 'Number of Questions',
      questionsCountDesc: 'You have {n} selected elements.',
      questionTime: 'Question Time (Seconds)',
      questionTimeDesc: 'How many seconds does the student have to answer?',
      questionWord: 'Question',
      secondWord: 'Seconds',
      creating: 'Creating...',
      categories: {
        alkali: 'Alkali Metals', alkaline: 'Alkaline Earth Metals', lanthanide: 'Lanthanides',
        actinide: 'Actinides', transition: 'Transition Metals', 'post-transition': 'Post-Transition Metals',
        metalloid: 'Metalloids', nonmetal: 'Other Nonmetals', noble: 'Noble Gases', unknown: 'Unknown'
      }
    },
    quiz: {
      questionTitle: 'What is the electron configuration of', atomicNumber: 'Atomic Number', answerLabel: 'Answer',
      answerPlaceholder: 'e.g. 1s2 2s2 2p6 3s2 3p5', submitAnswer: 'Submit Answer',
      submitted: 'Answer submitted ✅', submittedCorrect: 'Correct! ✅', submittedWrong: 'Wrong ❌',
      timeUp: 'Time up', waitingForNext: 'Waiting for next question...',
      yourRank: 'Your Rank', points: 'points'
    },
    results: {
      title: 'Final Results', rank: 'Rank', student: 'Student', score: 'Score',
      congratulations: '🎉 Well done everyone', backHome: 'Back to Home',
      loading: 'Loading results...'
    }
  }
};

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('lang') || 'ar');

  useEffect(() => {
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const t = (path, vars = {}) => {
    const keys = path.split('.');
    let val = translations[lang];
    for (const k of keys) {
      if (val == null) return path;
      val = val[k];
    }
    if (typeof val !== 'string') return path;
    return val.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? `{${k}}`);
  };

  return <I18nContext.Provider value={{ lang, setLang, t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
