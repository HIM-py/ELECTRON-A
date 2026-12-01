import { Routes, Route } from 'react-router-dom';
import { I18nProvider } from './i18n.jsx';
import LangSwitch from './components/LangSwitch';
import Home from './pages/Home';
import StudentJoin from './pages/StudentJoin';
import StudentQuiz from './pages/StudentQuiz';
import AdminCreate from './pages/AdminCreate';
import AdminRoom from './pages/AdminRoom';
import Results from './pages/Results';
import PeriodicTablePage from './pages/PeriodicTablePage';   // ← جديد

export default function App() {
  return (
    <I18nProvider>
      <div className="min-h-screen">
        <LangSwitch />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/join" element={<StudentJoin />} />
          <Route path="/quiz" element={<StudentQuiz />} />
          <Route path="/admin" element={<AdminCreate />} />
          <Route path="/admin/room" element={<AdminRoom />} />
          <Route path="/results" element={<Results />} />
          <Route path="/periodic-table" element={<PeriodicTablePage />} />   {/* ← جديد */}
        </Routes>
      </div>
    </I18nProvider>
  );
}
