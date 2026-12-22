import React, { useMemo, useState } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileText,
  KeyRound,
  Lock,
  LogOut,
  MessageSquare,
  Play,
  Trophy,
} from 'lucide-react';
import { useAcademy } from '../../context/AcademyContext';
import {
  GRADE_LABELS,
  MOTIVATIONAL_QUOTES,
  canAccessLessonVideo,
  computeBadges,
  getGradeProgress,
  getLevelInfo,
} from '../../lib/academyLogic';
import type { Exam, Lesson } from '../../types/academy';
import { SafeImage } from '../common/PaperArtwork';

type StudentTab = 'overview' | 'courses' | 'exams' | 'codes' | 'achievements' | 'messages';

interface StudentDashboardProps {
  initialLessonId?: string | null;
  onGoHome: () => void;
  onGoLab: () => void;
  onOpenAuth: () => void;
}

function getYouTubeEmbedUrl(url: string): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtu.be')) {
      return `https://www.youtube.com/embed/${u.pathname.replace('/', '')}`;
    }
    if (u.hostname.includes('youtube.com')) {
      const v = u.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
    }
  } catch {
    return null;
  }
  return null;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  initialLessonId,
  onGoHome,
  onGoLab,
  onOpenAuth,
}) => {
  const {
    state,
    currentUser,
    logout,
    recordLessonView,
    toggleLessonComplete,
    submitHomework,
    redeemActivationCode,
    submitExamAttempt,
    markNotificationRead,
  } = useAcademy();

  const [tab, setTab] = useState<StudentTab>(initialLessonId ? 'courses' : 'overview');
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(initialLessonId || null);
  const [lessonSlide, setLessonSlide] = useState(0);
  const [codeInput, setCodeInput] = useState('');
  const [codeFeedback, setCodeFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [homeworkText, setHomeworkText] = useState('');
  const [activeExam, setActiveExam] = useState<Exam | null>(null);
  const [examAnswers, setExamAnswers] = useState<Record<string, number>>({});
  const [lastGraded, setLastGraded] = useState<{
    exam: Exam;
    answers: Record<string, number>;
    score: number;
    totalMarks: number;
    percentage: number;
  } | null>(null);

  // Scoped content for current user's grade (admins can preview all)
  const gradeLessons = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'admin') return state.lessons;
    return state.lessons.filter((l) => l.grade === currentUser.grade);
  }, [state.lessons, currentUser]);

  const gradeUnits = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'admin') return state.units;
    return state.units
      .filter((u) => u.grade === currentUser.grade)
      .sort((a, b) => a.order - b.order);
  }, [state.units, currentUser]);

  const gradeExams = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'admin') return state.exams;
    return state.exams.filter((e) => e.grade === currentUser.grade);
  }, [state.exams, currentUser]);

  const myAttempts = useMemo(
    () => (currentUser ? state.examAttempts.filter((a) => a.userId === currentUser.id) : []),
    [state.examAttempts, currentUser],
  );

  const visibleMessages = useMemo(() => {
    if (!currentUser) return [];
    return state.teacherMessages.filter(
      (m) => m.targetGrade === 'all' || m.targetGrade === currentUser.grade,
    );
  }, [state.teacherMessages, currentUser]);

  const visibleNotifications = useMemo(() => {
    if (!currentUser) return [];
    return state.notifications.filter(
      (n) =>
        n.userId === currentUser.id ||
        (n.userId === 'all' && (!n.targetGrade || n.targetGrade === 'all' || n.targetGrade === currentUser.grade)),
    );
  }, [state.notifications, currentUser]);

  if (!currentUser) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6 paper-grain">
        <div className="paper-card max-w-md w-full rounded-3xl p-8 text-center space-y-5">
          <h1 className="font-display text-2xl font-extrabold text-[#142B49]">
            يرجى تسجيل الدخول للوصول إلى لوحة الطالب
          </h1>
          <p className="text-sm text-[#142B49]/75 leading-relaxed">
            بعد تسجيل الدخول ستتمكن من متابعة دروس صفك الدراسي، مشاهدة الفيديوهات المجانية والمدفوعة، وحل الاختبارات وحفظ نقاطك.
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={onOpenAuth}
              className="rounded-xl bg-[#142B49] text-white px-6 py-3 text-sm font-bold cursor-pointer"
            >
              تسجيل الدخول
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="rounded-xl border border-[#142B49]/20 px-5 py-3 text-sm font-bold text-[#142B49] cursor-pointer"
            >
              الرئيسية
            </button>
          </div>
        </div>
      </div>
    );
  }

  const progress = getGradeProgress(
    currentUser.grade,
    state.lessons,
    currentUser.completedLessonIds,
  );
  const levelInfo = getLevelInfo(currentUser.xp);
  const badges = computeBadges(currentUser, state.examAttempts);
  const lastLesson = gradeLessons.find((l) => l.id === currentUser.lastLessonId) || gradeLessons[0] || null;
  const activeLesson: Lesson | null =
    gradeLessons.find((l) => l.id === selectedLessonId) || gradeLessons[0] || null;
  const accessCheck = activeLesson ? canAccessLessonVideo(activeLesson, currentUser) : null;
  const unreadCount = visibleNotifications.filter((n) => !n.readBy.includes(currentUser.id)).length;
  const quote = MOTIVATIONAL_QUOTES[currentUser.completedLessonIds.length % MOTIVATIONAL_QUOTES.length];

  const leaderboard = [...state.users]
    .filter((u) => u.role === 'student')
    .sort((a, b) => b.xp - a.xp);

  const initials = currentUser.fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('');

  const handleSelectLesson = (lesson: Lesson) => {
    setSelectedLessonId(lesson.id);
    setLessonSlide(0);
    setCodeFeedback(null);
    setCodeInput('');
    setHomeworkText(currentUser.homeworkSubmissions[lesson.id]?.answer || '');
    setTab('courses');
    if (canAccessLessonVideo(lesson, currentUser).allowed) {
      recordLessonView(lesson.id);
    }
  };

  const handleRedeem = (e: React.FormEvent, lessonId: string) => {
    e.preventDefault();
    const res = redeemActivationCode(lessonId, codeInput);
    setCodeFeedback({ ok: res.ok, msg: res.message });
    if (res.ok) setCodeInput('');
  };

  const handleDownloadNote = (lesson: Lesson) => {
    if (lesson.pdfUrl) {
      const a = document.createElement('a');
      a.href = lesson.pdfUrl;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.click();
      return;
    }
    const content = `أكاديمية أ/ عبير عمر للعلوم\n${GRADE_LABELS[lesson.grade]}\n\n${lesson.pdfTitle}\n${'='.repeat(40)}\n\nملخص الدرس:\n${lesson.summary}\n\nأهم النقاط:\n${lesson.keyPoints.map((p, i) => `${i + 1}. ${p}`).join('\n')}\n\nالواجب:\n${lesson.homeworkPrompt}\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${lesson.id}-summary.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeExam) return;
    const res = submitExamAttempt(activeExam.id, examAnswers);
    if (res.ok) {
      setLastGraded({
        exam: activeExam,
        answers: { ...examAnswers },
        score: res.score,
        totalMarks: res.totalMarks,
        percentage: res.percentage,
      });
      setActiveExam(null);
      setExamAnswers({});
    }
  };

  const navTabs: { id: StudentTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'ملخص رحلتي', icon: <Award className="w-4 h-4" /> },
    { id: 'courses', label: 'الدروس والفيديو', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'exams', label: 'الاختبارات والنتائج', icon: <ClipboardCheck className="w-4 h-4" /> },
    { id: 'codes', label: 'تفعيل الأكواد', icon: <KeyRound className="w-4 h-4" /> },
    { id: 'achievements', label: 'الشارات والشرف', icon: <Trophy className="w-4 h-4" /> },
    { id: 'messages', label: `الإشعارات${unreadCount ? ` (${unreadCount})` : ''}`, icon: <Bell className="w-4 h-4" /> },
  ];

  const embedUrl = activeLesson ? getYouTubeEmbedUrl(activeLesson.videoUrl) : null;

  return (
    <div className="min-h-screen paper-grain pb-16">
      {/* Compact Dashboard Header */}
      <section className="paper-navy text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#FFC94A] text-[#142B49] font-display text-xl font-extrabold flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div>
              <h1 className="font-display text-2xl font-extrabold">أهلًا، {currentUser.fullName}</h1>
              <div className="flex flex-wrap items-center gap-2 text-xs text-white/75 mt-1">
                <span>{GRADE_LABELS[currentUser.grade]}</span>
                <span aria-hidden="true">·</span>
                <span>المستوى {levelInfo.level}: {levelInfo.title}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-[#FFC94A] tabular-nums">{currentUser.xp} XP</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onGoLab}
              className="rounded-xl bg-[#49C6C0] text-[#142B49] px-4 py-2.5 text-xs font-bold hover:bg-[#3eb5af] cursor-pointer whitespace-nowrap"
            >
              المعمل العلمي
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="rounded-xl border border-white/25 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/10 cursor-pointer whitespace-nowrap"
            >
              الرئيسية
            </button>
            <button
              type="button"
              onClick={() => {
                logout();
                onGoHome();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 px-4 py-2.5 text-xs font-bold text-white hover:bg-[#FF765E] hover:border-[#FF765E] cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </div>

        {/* Sub-navigation tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 flex items-center gap-2 overflow-x-auto pb-1">
          {navTabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                tab === item.id
                  ? 'bg-[#FFF9EF] text-[#142B49]'
                  : 'bg-white/10 text-white/85 hover:bg-white/20'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* OVERVIEW TAB */}
        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="rounded-3xl bg-[#FFC94A]/25 border border-[#142B49]/10 px-6 py-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-[#142B49]/65">رسالة اليوم</p>
                <p className="font-display text-xl font-extrabold text-[#142B49] mt-0.5">
                  «{quote}»
                </p>
              </div>
              {lastLesson && (
                <button
                  type="button"
                  onClick={() => handleSelectLesson(lastLesson)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#142B49] text-white px-5 py-2.5 text-sm font-bold cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  <span>متابعة: {lastLesson.title}</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="paper-card rounded-2xl p-5">
                <p className="text-xs text-[#142B49]/65">نسبة التقدم في الصف</p>
                <p className="font-display text-3xl font-extrabold text-[#142B49] tabular-nums mt-1">
                  {progress.percentage}%
                </p>
                <div className="h-2 mt-3 rounded-full bg-[#142B49]/10 overflow-hidden">
                  <div className="h-full bg-[#49C6C0]" style={{ width: `${progress.percentage}%` }} />
                </div>
              </div>
              <div className="paper-card rounded-2xl p-5">
                <p className="text-xs text-[#142B49]/65">الدروس المكتملة</p>
                <p className="font-display text-3xl font-extrabold text-[#0E6D69] tabular-nums mt-1">
                  {progress.completed}
                </p>
                <p className="text-xs text-[#142B49]/60 mt-1">من أصل {progress.total} دروس</p>
              </div>
              <div className="paper-card rounded-2xl p-5">
                <p className="text-xs text-[#142B49]/65">الدروس المتبقية</p>
                <p className="font-display text-3xl font-extrabold text-[#FF765E] tabular-nums mt-1">
                  {progress.remaining}
                </p>
                <p className="text-xs text-[#142B49]/60 mt-1">متاحة في منهجك</p>
              </div>
              <div className="paper-card rounded-2xl p-5">
                <p className="text-xs text-[#142B49]/65">مجموع النقاط</p>
                <p className="font-display text-3xl font-extrabold text-[#142B49] tabular-nums mt-1">
                  {currentUser.xp} XP
                </p>
                <p className="text-xs text-[#142B49]/60 mt-1">
                  {levelInfo.progressPercent}% نحو المستوى التالي
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 paper-card rounded-3xl p-6 space-y-4">
                <h2 className="font-display text-xl font-extrabold text-[#142B49]">
                  دروس {GRADE_LABELS[currentUser.grade]}
                </h2>
                <div className="divide-y divide-[#142B49]/10">
                  {gradeLessons.map((lesson) => {
                    const done = currentUser.completedLessonIds.includes(lesson.id);
                    const isFree = lesson.accessType === 'FREE';
                    const unlocked = canAccessLessonVideo(lesson, currentUser).allowed;
                    return (
                      <div key={lesson.id} className="py-3.5 flex items-center justify-between gap-4">
                        <div>
                          <p className="font-display font-bold text-[#142B49] text-sm sm:text-base">
                            {lesson.title}
                          </p>
                          <p className="text-xs text-[#142B49]/60 mt-0.5">
                            {isFree ? 'مجاني بدون كود' : unlocked ? 'مدفوع (مفعّل)' : 'مدفوع (يتطلب كود)'}
                            {' · '}
                            {lesson.durationMinutes} دقيقة
                            {done ? ' · مكتمل' : ''}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSelectLesson(lesson)}
                          className="rounded-xl bg-[#142B49] text-white px-4 py-2 text-xs font-bold whitespace-nowrap cursor-pointer"
                        >
                          فتح الدرس
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-5 paper-card rounded-3xl p-6 space-y-4">
                <h2 className="font-display text-xl font-extrabold text-[#142B49]">
                  رسالة المعلمة لك
                </h2>
                {visibleMessages.slice(0, 2).map((m) => (
                  <div key={m.id} className="rounded-2xl bg-[#FFF9EF] border border-[#142B49]/10 p-4 space-y-1.5">
                    <p className="font-display font-bold text-sm text-[#142B49]">{m.title}</p>
                    <p className="text-xs text-[#142B49]/75 leading-relaxed">{m.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* COURSES & VIDEO PLAYER TAB */}
        {tab === 'courses' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Curriculum sidebar */}
            <aside className="lg:col-span-4 space-y-4">
              {gradeUnits.map((unit) => {
                const unitLessons = gradeLessons.filter((l) => l.unitId === unit.id);
                return (
                  <div key={unit.id} className="paper-card rounded-2xl overflow-hidden">
                    <div className="px-4 py-3 border-b border-[#142B49]/10 bg-[#FDF6E9]">
                      <h3 className="font-display text-sm font-extrabold text-[#142B49]">
                        {unit.title}
                      </h3>
                    </div>
                    <div className="divide-y divide-[#142B49]/8">
                      {unitLessons.map((lesson) => {
                        const selected = activeLesson?.id === lesson.id;
                        const done = currentUser.completedLessonIds.includes(lesson.id);
                        const allowed = canAccessLessonVideo(lesson, currentUser).allowed;
                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            onClick={() => handleSelectLesson(lesson)}
                            className={`w-full text-right px-4 py-3.5 transition-colors flex items-start justify-between gap-2 cursor-pointer ${
                              selected ? 'bg-[#142B49] text-white' : 'hover:bg-[#FFF9EF] text-[#142B49]'
                            }`}
                          >
                            <div className="space-y-1">
                              <p className="font-bold text-sm leading-snug">{lesson.title}</p>
                              <p className={`text-[11px] ${selected ? 'text-white/75' : 'text-[#142B49]/60'}`}>
                                {lesson.accessType === 'FREE'
                                  ? 'مجاني (FREE)'
                                  : allowed
                                    ? 'مفعّل'
                                    : 'مدفوع · كود'}
                                {' · '}
                                {lesson.durationMinutes} د
                              </p>
                            </div>
                            {done ? (
                              <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${selected ? 'text-[#B5DCA8]' : 'text-[#2F7A29]'}`} />
                            ) : !allowed ? (
                              <Lock className={`w-4 h-4 shrink-0 mt-0.5 ${selected ? 'text-[#FFC94A]' : 'text-[#FF765E]'}`} />
                            ) : (
                              <Play className={`w-4 h-4 shrink-0 mt-0.5 ${selected ? 'text-[#49C6C0]' : 'text-[#0E6D69]'}`} />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </aside>

            {/* Video Player & Lesson Details */}
            <div className="lg:col-span-8 space-y-6">
              {activeLesson && accessCheck && (
                <>
                  <div className="paper-card rounded-3xl overflow-hidden">
                    {/* Video Stage */}
                    {accessCheck.allowed ? (
                      <div className="bg-[#142B49] text-white">
                        {embedUrl ? (
                          <div className="aspect-video w-full">
                            <iframe
                              src={embedUrl}
                              title={activeLesson.title}
                              className="w-full h-full border-0"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          </div>
                        ) : activeLesson.videoUrl ? (
                          <video
                            controls
                            className="w-full aspect-video bg-black"
                            src={activeLesson.videoUrl}
                          />
                        ) : (
                          /* Interactive scientific slide walkthrough when no external video file is attached */
                          <div className="p-6 sm:p-10 min-h-[300px] sm:min-h-[340px] flex flex-col justify-between gap-6">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-[#49C6C0] font-bold">
                                {activeLesson.accessType === 'FREE'
                                  ? 'فيديو مجاني — يعمل مباشرة بدون كود'
                                  : 'فيديو مدفوع — مفعّل لحسابك'}
                              </span>
                              <span className="font-mono text-white/70 tabular-nums">
                                الشريحة {lessonSlide + 1} / {activeLesson.keyPoints.length + 1}
                              </span>
                            </div>

                            <div className="space-y-3">
                              <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-snug">
                                {lessonSlide === 0
                                  ? activeLesson.title
                                  : `نقطة علمية رقم ${lessonSlide}`}
                              </h2>
                              <p className="text-base sm:text-lg text-white/85 leading-relaxed max-w-2xl">
                                {lessonSlide === 0
                                  ? activeLesson.summary
                                  : activeLesson.keyPoints[lessonSlide - 1]}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/15">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={lessonSlide === 0}
                                  onClick={() => setLessonSlide((s) => Math.max(0, s - 1))}
                                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 text-xs font-bold cursor-pointer"
                                >
                                  الشريحة السابقة
                                </button>
                                <button
                                  type="button"
                                  disabled={lessonSlide >= activeLesson.keyPoints.length}
                                  onClick={() =>
                                    setLessonSlide((s) =>
                                      Math.min(activeLesson.keyPoints.length, s + 1),
                                    )
                                  }
                                  className="px-4 py-2 rounded-xl bg-[#FFC94A] text-[#142B49] hover:bg-[#ffbe24] disabled:opacity-40 text-xs font-bold cursor-pointer"
                                >
                                  الشريحة التالية
                                </button>
                              </div>
                              <span className="text-[11px] text-white/60">
                                عرض شرح تفاعلي تجريبي (يمكن إرفاق رابط YouTube أو MP4 من لوحة الإدارة)
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      /* PREMIUM LOCK GATE — NEVER shown for FREE lessons */
                      <div className="bg-[#142B49] text-white p-8 sm:p-10 text-center space-y-5">
                        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FF765E]/20 border border-[#FF765E]/40 flex items-center justify-center">
                          <Lock className="w-7 h-7 text-[#FFC94A]" />
                        </div>
                        <div className="space-y-2 max-w-md mx-auto">
                          <h3 className="font-display text-2xl font-extrabold">
                            هذا الدرس مدفوع (PREMIUM)
                          </h3>
                          <p className="text-sm text-white/80 leading-relaxed">
                            أدخل كود التفعيل الخاص بهذا الدرس لمشاهدة الفيديو كاملًا. إذا قامت المعلمة بتحويله إلى مجاني سيفتح فورًا بدون أي كود.
                          </p>
                        </div>

                        <form
                          onSubmit={(e) => handleRedeem(e, activeLesson.id)}
                          className="max-w-sm mx-auto flex flex-col sm:flex-row gap-2.5"
                        >
                          <input
                            type="text"
                            value={codeInput}
                            onChange={(e) => setCodeInput(e.target.value)}
                            placeholder="مثال: AOA-G7DM-2026"
                            aria-label="كود التفعيل"
                            dir="ltr"
                            className="flex-1 rounded-xl bg-white text-[#142B49] px-4 py-3 text-sm font-mono uppercase text-center"
                          />
                          <button
                            type="submit"
                            className="rounded-xl bg-[#FFC94A] text-[#142B49] px-5 py-3 text-sm font-bold hover:bg-[#ffbe24] cursor-pointer whitespace-nowrap"
                          >
                            تفعيل الكود
                          </button>
                        </form>

                        {codeFeedback && (
                          <p
                            role="status"
                            className={`text-sm font-bold ${codeFeedback.ok ? 'text-[#B5DCA8]' : 'text-[#FF9E8A]'}`}
                          >
                            {codeFeedback.msg}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Lesson metadata & actions */}
                    <div className="p-6 space-y-5">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="text-xs text-[#142B49]/65">
                            {GRADE_LABELS[activeLesson.grade]} · {activeLesson.durationMinutes} دقيقة · {activeLesson.viewsCount} مشاهدة ·{' '}
                            <span className="font-bold">
                              {activeLesson.accessType === 'FREE' ? 'مجاني (FREE)' : 'مدفوع (PREMIUM)'}
                            </span>
                          </div>
                          <h2 className="font-display text-2xl font-extrabold text-[#142B49]">
                            {activeLesson.title}
                          </h2>
                        </div>

                        {accessCheck.allowed && (
                          <button
                            type="button"
                            onClick={() => toggleLessonComplete(activeLesson.id)}
                            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold cursor-pointer transition-colors ${
                              currentUser.completedLessonIds.includes(activeLesson.id)
                                ? 'bg-[#B5DCA8]/40 text-[#142B49]'
                                : 'bg-[#142B49] text-white hover:bg-[#1E3B61]'
                            }`}
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>
                              {currentUser.completedLessonIds.includes(activeLesson.id)
                                ? 'مكتمل (إلغاء؟)'
                                : 'تحديد كمكتمل (+40 XP)'}
                            </span>
                          </button>
                        )}
                      </div>

                      <p className="text-sm text-[#142B49]/80 leading-relaxed">
                        {activeLesson.description}
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        <div className="rounded-2xl bg-[#FFF9EF] border border-[#142B49]/10 p-4 space-y-2">
                          <div className="flex items-center gap-2 text-sm font-bold text-[#142B49]">
                            <FileText className="w-4 h-4 text-[#49C6C0]" />
                            <span>ملخص الدرس والمذكرة</span>
                          </div>
                          <p className="text-xs text-[#142B49]/75 leading-relaxed">
                            {activeLesson.summary}
                          </p>
                          <button
                            type="button"
                            onClick={() => handleDownloadNote(activeLesson)}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0E6D69] hover:underline cursor-pointer pt-1"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>تحميل {activeLesson.pdfTitle}</span>
                          </button>
                        </div>

                        <div className="rounded-2xl bg-[#FFF9EF] border border-[#142B49]/10 p-4 space-y-2">
                          <h4 className="font-display font-bold text-sm text-[#142B49]">
                            واجب الدرس (+30 XP)
                          </h4>
                          <p className="text-xs text-[#142B49]/75 leading-relaxed">
                            {activeLesson.homeworkPrompt}
                          </p>
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              submitHomework(activeLesson.id, homeworkText);
                            }}
                            className="space-y-2 pt-1"
                          >
                            <textarea
                              rows={2}
                              value={homeworkText}
                              onChange={(e) => setHomeworkText(e.target.value)}
                              placeholder="اكتب حل الواجب هنا..."
                              className="w-full rounded-xl border border-[#142B49]/20 bg-white px-3 py-2 text-xs"
                            />
                            <button
                              type="submit"
                              className="rounded-lg bg-[#142B49] text-white px-3.5 py-2 text-xs font-bold cursor-pointer"
                            >
                              {currentUser.homeworkSubmissions[activeLesson.id]
                                ? 'تحديث حل الواجب'
                                : 'تسليم الواجب'}
                            </button>
                          </form>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* EXAMS TAB */}
        {tab === 'exams' && (
          <div className="space-y-8">
            {activeExam ? (
              <form onSubmit={handleExamSubmit} className="paper-card rounded-3xl p-6 sm:p-8 space-y-6 max-w-3xl mx-auto">
                <div className="flex items-center justify-between gap-4 border-b border-[#142B49]/10 pb-4">
                  <div>
                    <p className="text-xs text-[#0E6D69] font-bold">
                      {activeExam.durationMinutes} دقيقة · {activeExam.questions.length} أسئلة
                    </p>
                    <h2 className="font-display text-2xl font-extrabold text-[#142B49]">
                      {activeExam.title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveExam(null)}
                    className="text-xs font-bold text-[#142B49]/65 hover:text-[#142B49] cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>

                <div className="space-y-6">
                  {activeExam.questions.map((q, qIdx) => (
                    <fieldset key={q.id} className="space-y-3">
                      <legend className="font-display font-bold text-base text-[#142B49]">
                        {qIdx + 1}. {q.prompt}{' '}
                        <span className="text-xs font-normal text-[#142B49]/55">({q.marks} درجات)</span>
                      </legend>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {q.options.map((opt, optIdx) => {
                          const picked = examAnswers[q.id] === optIdx;
                          return (
                            <label
                              key={opt}
                              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border text-sm font-medium cursor-pointer ${
                                picked
                                  ? 'bg-[#142B49] text-white border-[#142B49]'
                                  : 'bg-[#FFF9EF] border-[#142B49]/15 hover:border-[#49C6C0]'
                              }`}
                            >
                              <input
                                type="radio"
                                name={q.id}
                                checked={picked}
                                onChange={() =>
                                  setExamAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                                }
                                className="accent-[#FFC94A]"
                              />
                              <span>{opt}</span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>
                  ))}
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#FF765E] text-white py-3.5 text-sm font-bold hover:bg-[#EA654D] cursor-pointer"
                >
                  تسليم الاختبار وعرض النتيجة فورًا
                </button>
              </form>
            ) : (
              <>
                {lastGraded && (
                  <div className="paper-card rounded-3xl p-6 sm:p-8 space-y-5 border-2 border-[#49C6C0]/50">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-bold text-[#0E6D69]">نتيجة التصحيح التلقائي</p>
                        <h3 className="font-display text-2xl font-extrabold text-[#142B49]">
                          {lastGraded.exam.title}
                        </h3>
                      </div>
                      <div className="font-mono text-2xl font-extrabold text-[#142B49] tabular-nums">
                        {lastGraded.score} / {lastGraded.totalMarks} ({lastGraded.percentage}%)
                      </div>
                    </div>

                    <div className="space-y-3">
                      {lastGraded.exam.questions.map((q, idx) => {
                        const userAns = lastGraded.answers[q.id];
                        const isRight = userAns === q.correctIndex;
                        return (
                          <div
                            key={q.id}
                            className={`rounded-2xl p-4 border ${
                              isRight
                                ? 'bg-[#B5DCA8]/25 border-[#2F7A29]/30'
                                : 'bg-[#FF765E]/12 border-[#C7381D]/30'
                            }`}
                          >
                            <p className="font-bold text-sm text-[#142B49]">
                              {idx + 1}. {q.prompt}
                            </p>
                            <p className="text-xs text-[#142B49]/80 mt-1">
                              إجابتك: {userAns !== undefined ? q.options[userAns] : 'لم تُجب'} · الإجابة الصحيحة: {q.options[q.correctIndex]}
                            </p>
                            <p className="text-xs text-[#142B49]/70 mt-1">{q.explanation}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {gradeExams.map((exam) => {
                    const prev = myAttempts.find((a) => a.examId === exam.id);
                    return (
                      <div key={exam.id} className="paper-card rounded-3xl p-6 flex flex-col justify-between gap-4">
                        <div>
                          <p className="text-xs text-[#142B49]/60">
                            {exam.durationMinutes} دقيقة · {exam.questions.length} أسئلة
                          </p>
                          <h3 className="font-display text-lg font-extrabold text-[#142B49] mt-1">
                            {exam.title}
                          </h3>
                          {prev && (
                            <p className="text-xs font-bold text-[#0E6D69] mt-2 tabular-nums">
                              آخر نتيجة: {prev.score}/{prev.totalMarks} ({prev.percentage}%)
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveExam(exam);
                            setExamAnswers({});
                            setLastGraded(null);
                          }}
                          className="rounded-xl bg-[#142B49] text-white py-2.5 text-sm font-bold cursor-pointer"
                        >
                          {prev ? 'إعادة المحاولة' : 'بدء الاختبار'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {/* CODES TAB */}
        {tab === 'codes' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 paper-card rounded-3xl p-6 sm:p-8 space-y-5">
              <h2 className="font-display text-2xl font-extrabold text-[#142B49]">
                تفعيل كود درس مدفوع
              </h2>
              <p className="text-sm text-[#142B49]/75">
                الدروس المجانية لا تحتاج إلى كود أبدًا. اختر الدرس المدفوع وأدخل الكود لتفعيله على حسابك.
              </p>

              <div className="space-y-4">
                {gradeLessons
                  .filter((l) => l.accessType === 'PREMIUM')
                  .map((lesson) => {
                    const unlocked = currentUser.unlockedLessonIds.includes(lesson.id);
                    return (
                      <div key={lesson.id} className="rounded-2xl bg-[#FFF9EF] border border-[#142B49]/12 p-4 space-y-3">
                        <div className="flex items-center justify-between gap-3">
                          <p className="font-display font-bold text-sm text-[#142B49]">{lesson.title}</p>
                          <span className="text-xs font-bold text-[#0E6D69]">
                            {unlocked ? 'مفعّل' : 'مغلق'}
                          </span>
                        </div>
                        {!unlocked && (
                          <form onSubmit={(e) => handleRedeem(e, lesson.id)} className="flex gap-2">
                            <input
                              type="text"
                              dir="ltr"
                              value={codeInput}
                              onChange={(e) => setCodeInput(e.target.value)}
                              placeholder="AOA-XXXX-XXXX"
                              className="flex-1 rounded-xl border border-[#142B49]/20 bg-white px-3 py-2 text-xs font-mono uppercase"
                            />
                            <button
                              type="submit"
                              className="rounded-xl bg-[#142B49] text-white px-4 py-2 text-xs font-bold cursor-pointer"
                            >
                              تفعيل
                            </button>
                          </form>
                        )}
                      </div>
                    );
                  })}

                {gradeLessons.filter((l) => l.accessType === 'PREMIUM').length === 0 && (
                  <p className="text-sm text-[#0E6D69] font-medium">
                    جميع دروس صفك الدراسي متاحة مجانًا حاليًا بدون أكواد!
                  </p>
                )}
              </div>

              {codeFeedback && (
                <p className={`text-sm font-bold ${codeFeedback.ok ? 'text-[#0E6D69]' : 'text-[#C7381D]'}`}>
                  {codeFeedback.msg}
                </p>
              )}
            </div>

            <div className="lg:col-span-6 paper-card rounded-3xl p-6 sm:p-8 space-y-4">
              <h3 className="font-display text-xl font-extrabold text-[#142B49]">
                أكواد تجربة متاحة للنسخ
              </h3>
              <p className="text-xs text-[#142B49]/65">
                ظاهرة فقط لأن التطبيق في وضع التجربة المحلية بدون قاعدة بيانات:
              </p>
              <div className="space-y-2.5">
                {state.activationCodes.filter((c) => !c.isUsed).slice(0, 6).map((c) => {
                  const l = state.lessons.find((x) => x.id === c.lessonId);
                  return (
                    <div key={c.id} className="flex items-center justify-between gap-3 rounded-xl bg-[#FDF6E9] px-4 py-3 border border-[#142B49]/10 text-xs">
                      <span className="truncate text-[#142B49]/80">{l?.title || c.lessonId}</span>
                      <code className="font-mono font-bold text-[#142B49]" dir="ltr">{c.code}</code>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ACHIEVEMENTS TAB */}
        {tab === 'achievements' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {badges.map((b) => (
                <div
                  key={b.id}
                  className={`rounded-2xl p-5 border ${
                    b.unlocked ? 'bg-white border-[#142B49]/15' : 'bg-[#FFF9EF]/70 border-dashed border-[#142B49]/20 opacity-75'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Award className="w-6 h-6" style={{ color: b.unlocked ? b.accentColor : '#94a3b8' }} />
                    <span className="text-[11px] font-bold text-[#142B49]/65">
                      {b.unlocked ? 'مفتوحة' : b.requirementLabel}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-extrabold text-[#142B49] mt-3">{b.title}</h3>
                  <p className="text-xs text-[#142B49]/70 mt-1">{b.description}</p>
                </div>
              ))}
            </div>

            <div className="lg:col-span-5 paper-card rounded-3xl p-6 space-y-4">
              <h3 className="font-display text-xl font-extrabold text-[#142B49]">لوحة الشرف</h3>
              <div className="divide-y divide-[#142B49]/10">
                {leaderboard.map((u, i) => (
                  <div key={u.id} className="py-3 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-[#142B49]/60 w-5">{i + 1}</span>
                      <span className={u.id === currentUser.id ? 'font-extrabold text-[#0E6D69]' : 'font-bold text-[#142B49]'}>
                        {u.fullName}
                      </span>
                    </div>
                    <span className="font-mono text-xs font-bold tabular-nums">{u.xp} XP</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* MESSAGES & NOTIFICATIONS TAB */}
        {tab === 'messages' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h2 className="font-display text-xl font-extrabold text-[#142B49] flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-[#FF765E]" />
                <span>رسائل مس عبير عمر</span>
              </h2>
              {visibleMessages.map((m) => (
                <article key={m.id} className="paper-card rounded-2xl p-5 space-y-2">
                  <h3 className="font-display font-bold text-[#142B49]">{m.title}</h3>
                  <p className="text-sm text-[#142B49]/80 leading-relaxed">{m.body}</p>
                </article>
              ))}
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-xl font-extrabold text-[#142B49] flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#49C6C0]" />
                <span>الإشعارات</span>
              </h2>
              {visibleNotifications.map((n) => {
                const isRead = n.readBy.includes(currentUser.id);
                return (
                  <div
                    key={n.id}
                    className={`rounded-2xl p-5 border ${
                      isRead ? 'bg-white border-[#142B49]/10' : 'bg-[#FFC94A]/18 border-[#FFC94A]/55'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-display font-bold text-sm text-[#142B49]">{n.title}</p>
                        <p className="text-xs text-[#142B49]/75 mt-1 leading-relaxed">{n.message}</p>
                      </div>
                      {!isRead && (
                        <button
                          type="button"
                          onClick={() => markNotificationRead(n.id)}
                          className="text-xs font-bold text-[#0E6D69] whitespace-nowrap cursor-pointer"
                        >
                          تحديد كمقروء
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
