import React, { useCallback, useState } from 'react';
import { X } from 'lucide-react';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AuthModal } from './components/auth/AuthModal';
import { Homepage } from './components/home/Homepage';
import { ScienceLab } from './components/lab/ScienceLab';
import { Navbar } from './components/layout/Navbar';
import { StudentDashboard } from './components/student/StudentDashboard';
import { AcademyProvider, useAcademy } from './context/AcademyContext';
import type { AppView, GradeLevel } from './types/academy';

const AcademyShell: React.FC = () => {
  const { currentUser, toast, dismissToast, showToast } = useAcademy();
  const [view, setView] = useState<AppView>('home');
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [focusLessonId, setFocusLessonId] = useState<string | null>(null);

  const navigate = useCallback((nextView: AppView, sectionId?: string) => {
    setView(nextView);
    if (nextView === 'home' && sectionId) {
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const openAuth = useCallback((mode: 'login' | 'register' = 'login') => {
    setAuthMode(mode);
    setAuthOpen(true);
  }, []);

  const handleOpenGrade = useCallback(
    (grade: GradeLevel) => {
      if (!currentUser) {
        openAuth('login');
        showToast('سجّل الدخول للوصول إلى دروس صفك الدراسي.', 'info');
        return;
      }
      if (currentUser.role === 'student' && currentUser.grade !== grade) {
        showToast('حسابك مسجل في صف آخر؛ يمكنك تصفح دروس صفك داخل لوحة الطالب.', 'info');
      }
      setView(currentUser.role === 'admin' ? 'admin' : 'student');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [currentUser, openAuth, showToast],
  );

  const handleOpenLesson = useCallback(
    (lessonId: string) => {
      if (!currentUser) {
        openAuth('login');
        showToast('سجّل الدخول أو أنشئ حساب طالب لفتح الدرس وحفظ تقدمك.', 'info');
        return;
      }
      setFocusLessonId(lessonId);
      setView(currentUser.role === 'admin' ? 'admin' : 'student');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [currentUser, openAuth, showToast],
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9EF] text-[#142B49]">
      <Navbar activeView={view} onNavigate={navigate} onOpenAuth={openAuth} />

      <main className="flex-1">
        {view === 'home' && (
          <Homepage
            onNavigate={navigate}
            onOpenAuth={openAuth}
            onOpenGrade={handleOpenGrade}
            onOpenLesson={handleOpenLesson}
          />
        )}

        {view === 'lab' && <ScienceLab onBackHome={() => navigate('home')} />}

        {view === 'student' && (
          <StudentDashboard
            initialLessonId={focusLessonId}
            onGoHome={() => navigate('home')}
            onGoLab={() => navigate('lab')}
            onOpenAuth={() => openAuth('login')}
          />
        )}

        {view === 'admin' && (
          <AdminDashboard
            onGoHome={() => navigate('home')}
            onOpenAuth={() => openAuth('login')}
          />
        )}
      </main>

      <AuthModal
        open={authOpen}
        initialMode={authMode}
        onClose={() => setAuthOpen(false)}
        onSuccess={(role) => navigate(role === 'admin' ? 'admin' : 'student')}
      />

      {/* Global Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 left-5 z-50 max-w-sm rounded-2xl px-4 py-3 text-sm font-bold shadow-lg flex items-center gap-3 border animate-fade-in-up ${
            toast.tone === 'success'
              ? 'bg-[#142B49] text-white border-[#49C6C0]/50'
              : toast.tone === 'error'
                ? 'bg-[#9B2915] text-white border-[#FF765E]'
                : 'bg-white text-[#142B49] border-[#142B49]/15'
          }`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="إغلاق الإشعار"
            className="opacity-75 hover:opacity-100 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AcademyProvider>
      <AcademyShell />
    </AcademyProvider>
  );
}
