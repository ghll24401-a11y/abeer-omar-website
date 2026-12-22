import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  ClipboardList,
  KeyRound,
  LogOut,
  MessageSquare,
  Plus,
  RotateCcw,
  Settings,
  ShieldAlert,
  Trash2,
  Users,
} from 'lucide-react';
import { useAcademy } from '../../context/AcademyContext';
import { ACADEMY_IMAGES } from '../../data/seedData';
import { GRADE_LABELS } from '../../lib/academyLogic';
import type { GradeLevel, VideoAccessType } from '../../types/academy';
import { TeacherPortraitFrame } from '../common/PaperArtwork';

type AdminTab = 'analytics' | 'students' | 'content' | 'codes' | 'exams' | 'messages' | 'settings';

interface AdminDashboardProps {
  onGoHome: () => void;
  onOpenAuth: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onGoHome, onOpenAuth }) => {
  const {
    state,
    currentUser,
    logout,
    toggleLessonAccessType,
    addLesson,
    deleteLesson,
    generateCodes,
    deleteCode,
    addExam,
    deleteExam,
    updateStudent,
    addTeacherMessage,
    deleteTeacherMessage,
    updateTeacherProfile,
    updateContactSettings,
    resetDemoData,
  } = useAcademy();

  const [tab, setTab] = useState<AdminTab>('analytics');
  const [studentSearch, setStudentSearch] = useState('');

  // New Lesson form
  const [lTitle, setLTitle] = useState('');
  const [lDesc, setLDesc] = useState('');
  const [lGrade, setLGrade] = useState<GradeLevel>(7);
  const [lDuration, setLDuration] = useState(25);
  const [lAccess, setLAccess] = useState<VideoAccessType>('FREE');
  const [lVideoUrl, setLVideoUrl] = useState('');
  const [lSummary, setLSummary] = useState('');
  const [lHomework, setLHomework] = useState('');

  // New Code form
  const [cLessonId, setCLessonId] = useState(
    state.lessons.find((l) => l.accessType === 'PREMIUM')?.id || state.lessons[0]?.id || '',
  );
  const [cCount, setCCount] = useState(3);
  const [cExpiry, setCExpiry] = useState('2027-09-30');
  const [cNote, setCNote] = useState('');

  // New Teacher message
  const [mTitle, setMTitle] = useState('');
  const [mBody, setMBody] = useState('');
  const [mTarget, setMTarget] = useState<GradeLevel | 'all'>('all');

  // New Exam form
  const [exTitle, setExTitle] = useState('');
  const [exGrade, setExGrade] = useState<GradeLevel>(7);
  const [qPrompt, setQPrompt] = useState('');
  const [qOptA, setQOptA] = useState('');
  const [qOptB, setQOptB] = useState('');
  const [qCorrect, setQCorrect] = useState(0);

  // Teacher / Contact settings drafts
  const [bioDraft, setBioDraft] = useState(state.teacherProfile.bio);
  const [missionDraft, setMissionDraft] = useState(state.teacherProfile.mission);
  const [phoneDraft, setPhoneDraft] = useState(state.contactSettings.phoneDisplay);
  const [emailDraft, setEmailDraft] = useState(state.contactSettings.email);
  const [waDraft, setWaDraft] = useState(state.contactSettings.whatsapp);

  // SECURITY GATE: Students cannot access Admin Dashboard
  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6 paper-grain">
        <div className="paper-card max-w-md w-full rounded-3xl p-8 text-center space-y-4">
          <ShieldAlert className="w-12 h-12 mx-auto text-[#FF765E]" />
          <h1 className="font-display text-2xl font-extrabold text-[#142B49]">
            هذه الصفحة مخصصة لإدارة الأكاديمية فقط
          </h1>
          <p className="text-sm text-[#142B49]/75">
            لا تملك حسابات الطلاب صلاحية الدخول إلى لوحة التحكم. يرجى تسجيل الدخول بحساب المعلمة.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenAuth}
              className="rounded-xl bg-[#142B49] text-white px-5 py-2.5 text-sm font-bold cursor-pointer"
            >
              تسجيل الدخول كإدارة
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="rounded-xl border border-[#142B49]/20 px-5 py-2.5 text-sm font-bold text-[#142B49] cursor-pointer"
            >
              الرئيسية
            </button>
          </div>
        </div>
      </div>
    );
  }

  const students = useMemo(
    () =>
      state.users
        .filter((u) => u.role === 'student')
        .filter(
          (u) =>
            !studentSearch.trim() ||
            u.fullName.includes(studentSearch.trim()) ||
            u.phone.includes(studentSearch.trim()) ||
            u.email.includes(studentSearch.trim()),
        ),
    [state.users, studentSearch],
  );

  const totalViews = state.lessons.reduce((sum, l) => sum + l.viewsCount, 0);
  const avgScore =
    state.examAttempts.length > 0
      ? Math.round(
          state.examAttempts.reduce((s, a) => s + a.percentage, 0) /
            state.examAttempts.length,
        )
      : 0;
  const freeCount = state.lessons.filter((l) => l.accessType === 'FREE').length;
  const premiumCount = state.lessons.length - freeCount;

  const handleAddLesson = (e: React.FormEvent) => {
    e.preventDefault();
    const firstUnit = state.units.find((u) => u.grade === lGrade);
    if (!firstUnit) return;
    addLesson({
      unitId: firstUnit.id,
      grade: lGrade,
      title: lTitle.trim(),
      description: lDesc.trim() || 'درس جديد ضمن منهج العلوم.',
      durationMinutes: Number(lDuration) || 25,
      accessType: lAccess,
      videoUrl: lVideoUrl.trim(),
      videoPlatform: lVideoUrl.includes('youtu') ? 'youtube' : lVideoUrl ? 'mp4' : 'interactive',
      thumbnailUrl:
        lGrade === 7
          ? ACADEMY_IMAGES.grade7
          : lGrade === 8
            ? ACADEMY_IMAGES.grade8
            : ACADEMY_IMAGES.grade9,
      summary: lSummary.trim() || 'ملخص علمي قابل للتحديث من لوحة الإدارة.',
      pdfTitle: `ملخص ${lTitle.trim()}`,
      pdfUrl: '',
      homeworkPrompt: lHomework.trim() || 'لخّص أهم ثلاث أفكار تعلمتها في هذا الدرس.',
      keyPoints: ['مفهوم علمي أساسي', 'تطبيق عملي من الحياة اليومية'],
    });
    setLTitle('');
    setLDesc('');
    setLVideoUrl('');
    setLSummary('');
    setLHomework('');
  };

  const handleGenerateCodes = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cLessonId) return;
    generateCodes(cLessonId, cCount, new Date(cExpiry).toISOString(), cNote.trim() || undefined);
    setCNote('');
  };

  const handleAddMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mTitle.trim() || !mBody.trim()) return;
    addTeacherMessage({ title: mTitle.trim(), body: mBody.trim(), targetGrade: mTarget });
    setMTitle('');
    setMBody('');
  };

  const handleAddExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!exTitle.trim() || !qPrompt.trim() || !qOptA.trim() || !qOptB.trim()) return;
    addExam({
      grade: exGrade,
      unitId: null,
      lessonId: null,
      title: exTitle.trim(),
      scope: 'lesson',
      durationMinutes: 10,
      questions: [
        {
          id: `q-${Date.now()}`,
          type: 'mcq',
          prompt: qPrompt.trim(),
          options: [qOptA.trim(), qOptB.trim()],
          correctIndex: qCorrect,
          marks: 5,
          explanation: 'إجابة مضافة من لوحة الإدارة.',
        },
      ],
    });
    setExTitle('');
    setQPrompt('');
    setQOptA('');
    setQOptB('');
  };

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'analytics', label: 'الإحصائيات', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'content', label: 'الدروس والفيديو', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'codes', label: 'أكواد التفعيل', icon: <KeyRound className="w-4 h-4" /> },
    { id: 'students', label: 'الطلاب', icon: <Users className="w-4 h-4" /> },
    { id: 'exams', label: 'الاختبارات', icon: <ClipboardList className="w-4 h-4" /> },
    { id: 'messages', label: 'رسائل المعلمة', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'settings', label: 'الملف والتواصل', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen paper-grain pb-16">
      <section className="paper-navy text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-mono text-[#FFC94A]">ADMIN CONTROL PANEL</p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-1">
              لوحة إدارة أكاديمية أ/ عبير عمر
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 px-4 py-2 text-xs font-bold hover:bg-white/10 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة ضبط التجربة</span>
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="rounded-xl border border-white/25 px-4 py-2 text-xs font-bold hover:bg-white/10 cursor-pointer"
            >
              عرض المنصة
            </button>
            <button
              type="button"
              onClick={() => {
                logout();
                onGoHome();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF765E] text-white px-4 py-2 text-xs font-bold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 flex items-center gap-2 overflow-x-auto pb-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                tab === t.id ? 'bg-[#FFF9EF] text-[#142B49]' : 'bg-white/10 text-white/85 hover:bg-white/20'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8">
        {/* ANALYTICS */}
        {tab === 'analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { label: 'الطلاب المسجلون', value: state.users.filter((u) => u.role === 'student').length },
                { label: 'إجمالي الدروس', value: `${state.lessons.length} (${freeCount} مجاني / ${premiumCount} مدفوع)` },
                { label: 'إجمالي المشاهدات', value: totalViews },
                { label: 'متوسط نتائج الاختبارات', value: `${avgScore}%` },
              ].map((kpi) => (
                <div key={kpi.label} className="paper-card rounded-2xl p-5">
                  <p className="text-xs text-[#142B49]/65">{kpi.label}</p>
                  <p className="font-display text-2xl font-extrabold text-[#142B49] tabular-nums mt-2">
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="paper-card rounded-3xl p-6 space-y-4">
              <h2 className="font-display text-xl font-extrabold text-[#142B49]">
                رسائل التواصل الواردة ({state.contactMessages.length})
              </h2>
              {state.contactMessages.length === 0 ? (
                <p className="text-sm text-[#142B49]/65">لا توجد رسائل جديدة حتى الآن.</p>
              ) : (
                <div className="divide-y divide-[#142B49]/10">
                  {state.contactMessages.map((cm) => (
                    <div key={cm.id} className="py-3 text-sm">
                      <p className="font-bold text-[#142B49]">
                        {cm.senderName} · {cm.grade} · {cm.phone}
                      </p>
                      <p className="text-xs text-[#142B49]/75 mt-1">{cm.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* CONTENT & VIDEO FREE/PREMIUM MANAGEMENT */}
        {tab === 'content' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form onSubmit={handleAddLesson} className="lg:col-span-5 paper-card rounded-3xl p-6 space-y-4 h-fit">
              <h2 className="font-display text-xl font-extrabold text-[#142B49] flex items-center gap-2">
                <Plus className="w-5 h-5 text-[#49C6C0]" />
                <span>إضافة درس جديد</span>
              </h2>
              <input
                type="text"
                required
                placeholder="عنوان الدرس"
                value={lTitle}
                onChange={(e) => setLTitle(e.target.value)}
                className="w-full rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-4 py-2.5 text-sm"
              />
              <textarea
                rows={2}
                placeholder="وصف قصير للدرس"
                value={lDesc}
                onChange={(e) => setLDesc(e.target.value)}
                className="w-full rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-4 py-2.5 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={lGrade}
                  onChange={(e) => setLGrade(Number(e.target.value) as GradeLevel)}
                  className="rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-3 py-2.5 text-sm"
                >
                  <option value={7}>أولى إعدادي</option>
                  <option value={8}>تانية إعدادي</option>
                  <option value={9}>تالتة إعدادي</option>
                </select>
                <select
                  value={lAccess}
                  onChange={(e) => setLAccess(e.target.value as VideoAccessType)}
                  className="rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-3 py-2.5 text-sm font-bold"
                >
                  <option value="FREE">مجاني (FREE)</option>
                  <option value="PREMIUM">مدفوع (PREMIUM)</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  min={5}
                  value={lDuration}
                  onChange={(e) => setLDuration(Number(e.target.value))}
                  placeholder="المدة بالدقائق"
                  className="rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-3 py-2.5 text-sm"
                />
                <input
                  type="url"
                  value={lVideoUrl}
                  onChange={(e) => setLVideoUrl(e.target.value)}
                  placeholder="رابط YouTube/MP4 (اختياري)"
                  className="rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-3 py-2.5 text-xs"
                />
              </div>
              <textarea
                rows={2}
                placeholder="ملخص علمي للمذكرة"
                value={lSummary}
                onChange={(e) => setLSummary(e.target.value)}
                className="w-full rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-4 py-2.5 text-sm"
              />
              <input
                type="text"
                placeholder="سؤال الواجب"
                value={lHomework}
                onChange={(e) => setLHomework(e.target.value)}
                className="w-full rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-4 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#142B49] text-white py-3 text-sm font-bold cursor-pointer"
              >
                نشر الدرس
              </button>
            </form>

            <div className="lg:col-span-7 paper-card rounded-3xl p-6 space-y-4">
              <h2 className="font-display text-xl font-extrabold text-[#142B49]">
                التحكم الفوري في الدروس وصلاحيات FREE / PREMIUM
              </h2>
              <div className="divide-y divide-[#142B49]/10">
                {state.lessons.map((lesson) => {
                  const isFree = lesson.accessType === 'FREE';
                  return (
                    <div key={lesson.id} className="py-4 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-display font-bold text-[#142B49] text-sm">{lesson.title}</p>
                        <p className="text-xs text-[#142B49]/60 mt-0.5 tabular-nums">
                          {GRADE_LABELS[lesson.grade]} · {lesson.viewsCount} مشاهدة
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            toggleLessonAccessType(lesson.id, isFree ? 'PREMIUM' : 'FREE')
                          }
                          aria-label={`تحويل درس ${lesson.title} إلى ${isFree ? 'مدفوع' : 'مجاني'}`}
                          className={`rounded-xl px-3.5 py-2 text-xs font-bold whitespace-nowrap cursor-pointer ${
                            isFree
                              ? 'bg-[#49C6C0]/25 text-[#0E5653] hover:bg-[#49C6C0]/40'
                              : 'bg-[#FF765E]/20 text-[#8E2B18] hover:bg-[#FF765E]/35'
                          }`}
                        >
                          {isFree ? 'مجاني · تحويل لمدفوع' : 'مدفوع · تحويل لمجاني'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteLesson(lesson.id)}
                          aria-label={`حذف ${lesson.title}`}
                          className="p-2 rounded-lg text-[#142B49]/50 hover:text-[#C7381D] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* CODES */}
        {tab === 'codes' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form onSubmit={handleGenerateCodes} className="lg:col-span-5 paper-card rounded-3xl p-6 space-y-4 h-fit">
              <h2 className="font-display text-xl font-extrabold text-[#142B49]">إنشاء أكواد تفعيل</h2>
              <select
                value={cLessonId}
                onChange={(e) => setCLessonId(e.target.value)}
                className="w-full rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-3 py-2.5 text-sm"
              >
                {state.lessons.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title} ({l.accessType})
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  min={1}
                  max={25}
                  value={cCount}
                  onChange={(e) => setCCount(Number(e.target.value))}
                  className="rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-3 py-2.5 text-sm"
                />
                <input
                  type="date"
                  value={cExpiry}
                  onChange={(e) => setCExpiry(e.target.value)}
                  className="rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-3 py-2.5 text-sm"
                />
              </div>
              <input
                type="text"
                placeholder="ملاحظة (اختياري)"
                value={cNote}
                onChange={(e) => setCNote(e.target.value)}
                className="w-full rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-4 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#142B49] text-white py-3 text-sm font-bold cursor-pointer"
              >
                توليد الأكواد
              </button>
            </form>

            <div className="lg:col-span-7 space-y-6">
              <div className="paper-card rounded-3xl p-6 space-y-4">
                <h2 className="font-display text-xl font-extrabold text-[#142B49]">
                  الأكواد ({state.activationCodes.length})
                </h2>
                <div className="divide-y divide-[#142B49]/10 max-h-96 overflow-y-auto">
                  {state.activationCodes.map((c) => {
                    const lesson = state.lessons.find((l) => l.id === c.lessonId);
                    return (
                      <div key={c.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                        <div>
                          <code className="font-mono font-bold text-sm text-[#142B49]" dir="ltr">
                            {c.code}
                          </code>
                          <p className="text-[#142B49]/60 mt-0.5">
                            {lesson?.title || c.lessonId} · {c.isUsed ? 'مستخدم' : 'غير مستخدم'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteCode(c.id)}
                          aria-label={`حذف كود ${c.code}`}
                          className="p-2 text-[#142B49]/45 hover:text-[#C7381D] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="paper-card rounded-3xl p-6 space-y-3">
                <h3 className="font-display text-lg font-extrabold text-[#142B49]">سجل التفعيلات</h3>
                <div className="divide-y divide-[#142B49]/10 text-xs">
                  {state.redemptionLogs.slice(0, 8).map((log) => (
                    <div key={log.id} className="py-2 flex items-center justify-between gap-3">
                      <span>
                        {log.userName} · <code className="font-mono">{log.code}</code>
                      </span>
                      <span className={log.status === 'SUCCESS' ? 'font-bold text-[#0E6D69]' : 'font-bold text-[#C7381D]'}>
                        {log.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STUDENTS */}
        {tab === 'students' && (
          <div className="paper-card rounded-3xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-display text-xl font-extrabold text-[#142B49]">
                إدارة الطلاب ({students.length})
              </h2>
              <input
                type="search"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="ابحث بالاسم أو الهاتف..."
                className="rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-4 py-2 text-sm"
              />
            </div>

            <div className="divide-y divide-[#142B49]/10">
              {students.map((stu) => (
                <div key={stu.id} className="py-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-display font-bold text-[#142B49]">{stu.fullName}</p>
                    <p className="text-xs text-[#142B49]/65 tabular-nums">
                      {stu.phone} · {stu.email || 'بدون بريد'} · {stu.xp} XP · {stu.completedLessonIds.length} مكتمل
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={stu.grade}
                      onChange={(e) => updateStudent(stu.id, { grade: Number(e.target.value) as GradeLevel })}
                      className="rounded-lg border border-[#142B49]/20 bg-white px-2.5 py-1.5 text-xs"
                    >
                      <option value={7}>أولى إعدادي</option>
                      <option value={8}>تانية إعدادي</option>
                      <option value={9}>تالتة إعدادي</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => updateStudent(stu.id, { active: !stu.active })}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                        stu.active ? 'bg-[#B5DCA8]/40 text-[#142B49]' : 'bg-[#FF765E]/20 text-[#8E2B18]'
                      }`}
                    >
                      {stu.active ? 'نشط' : 'موقوف'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* EXAMS */}
        {tab === 'exams' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form onSubmit={handleAddExam} className="lg:col-span-5 paper-card rounded-3xl p-6 space-y-3 h-fit">
              <h2 className="font-display text-xl font-extrabold text-[#142B49]">إنشاء اختبار جديد</h2>
              <input
                type="text"
                required
                placeholder="عنوان الاختبار"
                value={exTitle}
                onChange={(e) => setExTitle(e.target.value)}
                className="w-full rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-4 py-2.5 text-sm"
              />
              <select
                value={exGrade}
                onChange={(e) => setExGrade(Number(e.target.value) as GradeLevel)}
                className="w-full rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-3 py-2.5 text-sm"
              >
                <option value={7}>أولى إعدادي</option>
                <option value={8}>تانية إعدادي</option>
                <option value={9}>تالتة إعدادي</option>
              </select>
              <input
                type="text"
                required
                placeholder="نص السؤال الأول"
                value={qPrompt}
                onChange={(e) => setQPrompt(e.target.value)}
                className="w-full rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-4 py-2.5 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="الاختيار الأول"
                  value={qOptA}
                  onChange={(e) => setQOptA(e.target.value)}
                  className="rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="الاختيار الثاني"
                  value={qOptB}
                  onChange={(e) => setQOptB(e.target.value)}
                  className="rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-3 py-2 text-xs"
                />
              </div>
              <select
                value={qCorrect}
                onChange={(e) => setQCorrect(Number(e.target.value))}
                className="w-full rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-3 py-2 text-xs"
              >
                <option value={0}>الإجابة الصحيحة: الاختيار الأول</option>
                <option value={1}>الإجابة الصحيحة: الاختيار الثاني</option>
              </select>
              <button type="submit" className="w-full rounded-xl bg-[#142B49] text-white py-3 text-sm font-bold cursor-pointer">
                حفظ الاختبار
              </button>
            </form>

            <div className="lg:col-span-7 paper-card rounded-3xl p-6 space-y-4">
              <h2 className="font-display text-xl font-extrabold text-[#142B49]">
                الاختبارات الحالية ({state.exams.length})
              </h2>
              <div className="divide-y divide-[#142B49]/10">
                {state.exams.map((ex) => (
                  <div key={ex.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-display font-bold text-sm text-[#142B49]">{ex.title}</p>
                      <p className="text-xs text-[#142B49]/60">
                        {GRADE_LABELS[ex.grade]} · {ex.questions.length} أسئلة
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteExam(ex.id)}
                      aria-label={`حذف اختبار ${ex.title}`}
                      className="p-2 text-[#142B49]/45 hover:text-[#C7381D] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TEACHER MESSAGES */}
        {tab === 'messages' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form onSubmit={handleAddMessage} className="lg:col-span-5 paper-card rounded-3xl p-6 space-y-4 h-fit">
              <h2 className="font-display text-xl font-extrabold text-[#142B49]">
                نشر رسالة من مس عبير عمر
              </h2>
              <input
                type="text"
                required
                placeholder="عنوان الرسالة"
                value={mTitle}
                onChange={(e) => setMTitle(e.target.value)}
                className="w-full rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-4 py-2.5 text-sm"
              />
              <textarea
                rows={4}
                required
                placeholder="نص الرسالة أو الإعلان..."
                value={mBody}
                onChange={(e) => setMBody(e.target.value)}
                className="w-full rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-4 py-2.5 text-sm"
              />
              <select
                value={String(mTarget)}
                onChange={(e) =>
                  setMTarget(e.target.value === 'all' ? 'all' : (Number(e.target.value) as GradeLevel))
                }
                className="w-full rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-3 py-2.5 text-sm"
              >
                <option value="all">جميع الصفوف</option>
                <option value="7">أولى إعدادي فقط</option>
                <option value="8">تانية إعدادي فقط</option>
                <option value="9">تالتة إعدادي فقط</option>
              </select>
              <button type="submit" className="w-full rounded-xl bg-[#142B49] text-white py-3 text-sm font-bold cursor-pointer">
                نشر وإرسال إشعار
              </button>
            </form>

            <div className="lg:col-span-7 space-y-4">
              {state.teacherMessages.map((m) => (
                <div key={m.id} className="paper-card rounded-2xl p-5 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#142B49]/60">
                      {m.targetGrade === 'all' ? 'جميع الصفوف' : GRADE_LABELS[m.targetGrade]}
                    </p>
                    <h3 className="font-display font-bold text-[#142B49] mt-0.5">{m.title}</h3>
                    <p className="text-sm text-[#142B49]/80 mt-1">{m.body}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteTeacherMessage(m.id)}
                    aria-label={`حذف رسالة ${m.title}`}
                    className="p-2 text-[#142B49]/45 hover:text-[#C7381D] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TEACHER PROFILE & CONTACT SETTINGS */}
        {tab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 flex flex-col items-center">
              <TeacherPortraitFrame
                photoDataUrl={state.teacherProfile.photoDataUrl}
                displayName={state.teacherProfile.displayName}
                canUpload
                onUpload={(dataUrl) => updateTeacherProfile({ photoDataUrl: dataUrl })}
              />
              {state.teacherProfile.photoDataUrl && (
                <button
                  type="button"
                  onClick={() => updateTeacherProfile({ photoDataUrl: null })}
                  className="mt-3 text-xs font-bold text-[#C7381D] hover:underline cursor-pointer"
                >
                  إزالة الصورة
                </button>
              )}
            </div>

            <div className="lg:col-span-8 paper-card rounded-3xl p-6 sm:p-8 space-y-6">
              <div className="space-y-3">
                <h2 className="font-display text-xl font-extrabold text-[#142B49]">
                  تعديل نبذة أ/ عبير عمر
                </h2>
                <textarea
                  rows={3}
                  value={bioDraft}
                  onChange={(e) => setBioDraft(e.target.value)}
                  className="w-full rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-4 py-2.5 text-sm"
                />
                <textarea
                  rows={2}
                  value={missionDraft}
                  onChange={(e) => setMissionDraft(e.target.value)}
                  className="w-full rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-4 py-2.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateTeacherProfile({ bio: bioDraft.trim(), mission: missionDraft.trim() })
                  }
                  className="rounded-xl bg-[#142B49] text-white px-5 py-2.5 text-sm font-bold cursor-pointer"
                >
                  حفظ ملف المعلمة
                </button>
              </div>

              <div className="pt-5 border-t border-[#142B49]/10 space-y-3">
                <h2 className="font-display text-xl font-extrabold text-[#142B49]">
                  بيانات التواصل
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="رقم الهاتف للعرض"
                    value={phoneDraft}
                    onChange={(e) => setPhoneDraft(e.target.value)}
                    className="rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-4 py-2.5 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="البريد الإلكتروني"
                    value={emailDraft}
                    onChange={(e) => setEmailDraft(e.target.value)}
                    className="rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-4 py-2.5 text-sm"
                  />
                </div>
                <input
                  type="text"
                  placeholder="رابط أو رقم واتساب"
                  value={waDraft}
                  onChange={(e) => setWaDraft(e.target.value)}
                  className="w-full rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-4 py-2.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateContactSettings({
                      phoneDisplay: phoneDraft,
                      email: emailDraft,
                      whatsapp: waDraft,
                    })
                  }
                  className="rounded-xl bg-[#49C6C0] text-[#142B49] px-5 py-2.5 text-sm font-bold cursor-pointer"
                >
                  حفظ بيانات التواصل
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
