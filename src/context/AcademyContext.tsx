import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ACADEMY_IMAGES, createSeedState } from '../data/seedData';
import {
  canAccessLessonVideo,
  evaluateCodeRedemption,
  findUserForLogin,
  generateActivationCodeString,
  gradeExam,
  hashPassword,
  normalizeEmail,
  normalizePhone,
  validateRegistration,
  verifyPassword,
} from '../lib/academyLogic';
import type {
  AcademyState,
  ActivationCode,
  ContactMessage,
  ContactSettings,
  Exam,
  GradeLevel,
  Lesson,
  TeacherMessage,
  TeacherProfile,
  Unit,
  User,
  VideoAccessType,
} from '../types/academy';

const STORAGE_KEY = 'abeer_omar_academy_state_v1';
const THEME_STORAGE_KEY = 'abeer_omar_theme_v1';

export type ThemeMode = 'light' | 'dark';

export interface ToastNotice {
  id: string;
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface AcademyContextValue {
  state: AcademyState;
  currentUser: User | null;
  theme: ThemeMode;
  toggleTheme: () => void;
  toast: ToastNotice | null;
  showToast: (message: string, tone?: ToastNotice['tone']) => void;
  dismissToast: () => void;

  // Auth
  login: (identifier: string, password: string) => { ok: boolean; error?: string; role?: User['role'] };
  registerStudent: (input: {
    fullName: string;
    phone: string;
    email: string;
    password: string;
    confirmPassword: string;
    grade: GradeLevel;
  }) => { ok: boolean; error?: string };
  resetPasswordPreview: (identifier: string, newPassword: string) => { ok: boolean; error?: string };
  logout: () => void;

  // Student learning & codes
  recordLessonView: (lessonId: string) => void;
  toggleLessonComplete: (lessonId: string) => void;
  submitHomework: (lessonId: string, answer: string) => { ok: boolean; error?: string };
  redeemActivationCode: (lessonId: string, rawCode: string) => { ok: boolean; message: string };
  submitExamAttempt: (examId: string, answers: Record<string, number>) => {
    ok: boolean;
    score: number;
    totalMarks: number;
    percentage: number;
    correctCount: number;
  };
  markNotificationRead: (notificationId: string) => void;

  // Contact form
  submitContactMessage: (msg: Omit<ContactMessage, 'id' | 'createdAt'>) => void;

  // Admin actions (strictly checked against currentUser?.role === 'admin')
  toggleLessonAccessType: (lessonId: string, nextType: VideoAccessType) => void;
  addUnit: (unit: Omit<Unit, 'id'>) => { ok: boolean; error?: string };
  addLesson: (lesson: Omit<Lesson, 'id' | 'viewsCount' | 'publishedAt'>) => { ok: boolean; error?: string };
  updateLesson: (lessonId: string, patch: Partial<Lesson>) => void;
  deleteLesson: (lessonId: string) => void;
  generateCodes: (lessonId: string, count: number, expiresAt: string, note?: string) => ActivationCode[];
  deleteCode: (codeId: string) => void;
  addExam: (exam: Omit<Exam, 'id' | 'createdAt'>) => void;
  deleteExam: (examId: string) => void;
  updateStudent: (studentId: string, patch: Partial<Pick<User, 'fullName' | 'phone' | 'email' | 'grade' | 'active'>>) => void;
  addTeacherMessage: (msg: Omit<TeacherMessage, 'id' | 'createdAt'>) => void;
  updateTeacherMessage: (id: string, patch: Partial<TeacherMessage>) => void;
  deleteTeacherMessage: (id: string) => void;
  updateTeacherProfile: (patch: Partial<TeacherProfile>) => void;
  updateContactSettings: (patch: Partial<ContactSettings>) => void;
  resetDemoData: () => void;
}

const AcademyContext = createContext<AcademyContextValue | null>(null);

function loadInitialState(): AcademyState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw) as AcademyState;
    if (!parsed || parsed.schemaVersion !== 1 || !Array.isArray(parsed.users)) {
      return createSeedState();
    }
    const upgradedLessons = Array.isArray(parsed.lessons)
      ? parsed.lessons.map((l) => {
          if (typeof l.thumbnailUrl !== 'string') return l;
          if (l.thumbnailUrl.includes('grade7_explorers_')) {
            return { ...l, thumbnailUrl: ACADEMY_IMAGES.grade7 };
          }
          if (l.thumbnailUrl.includes('grade8_discovery_')) {
            return { ...l, thumbnailUrl: ACADEMY_IMAGES.grade8 };
          }
          if (l.thumbnailUrl.includes('grade9_mastery_')) {
            return { ...l, thumbnailUrl: ACADEMY_IMAGES.grade9 };
          }
          return l;
        })
      : parsed.lessons;

    return {
      ...parsed,
      lessons: upgradedLessons,
      teacherProfile: parsed.teacherProfile?.photoDataUrl
        ? parsed.teacherProfile
        : {
            ...parsed.teacherProfile,
            photoDataUrl: ACADEMY_IMAGES.teacherPhoto,
          },
    };
  } catch {
    return createSeedState();
  }
}

function loadInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore storage errors
  }
  return 'light';
}

export const AcademyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AcademyState>(loadInitialState);
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const [toast, setToast] = useState<ToastNotice | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Handle storage quota silently in preview mode
    }
  }, [state]);

  const showToast = useCallback((message: string, tone: ToastNotice['tone'] = 'info') => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToast({ id, message, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const dismissToast = useCallback(() => setToast(null), []);

  const currentUser = useMemo(() => {
    if (!state.session) return null;
    const user = state.users.find((u) => u.id === state.session?.userId);
    if (!user || !user.active) return null;
    return user;
  }, [state.session, state.users]);

  const assertAdmin = useCallback(() => {
    return currentUser?.role === 'admin';
  }, [currentUser]);

  const login = useCallback(
    (identifier: string, password: string) => {
      if (!identifier.trim() || !password) {
        return { ok: false, error: 'يرجى إدخال البريد أو الهاتف وكلمة المرور.' };
      }
      const user = findUserForLogin(identifier, state.users);
      if (!user) {
        return { ok: false, error: 'لا يوجد حساب مطابق لهذا الهاتف أو البريد الإلكتروني.' };
      }
      if (!user.active) {
        return { ok: false, error: 'تم إيقاف هذا الحساب مؤقتًا. يرجى التواصل مع الإدارة.' };
      }
      if (!verifyPassword(password, user.passwordHash)) {
        return { ok: false, error: 'كلمة المرور غير صحيحة.' };
      }
      setState((prev) => ({
        ...prev,
        session: { userId: user.id, createdAt: new Date().toISOString() },
      }));
      showToast(`أهلًا بك يا ${user.fullName}!`, 'success');
      return { ok: true, role: user.role };
    },
    [state.users, showToast],
  );

  const registerStudent = useCallback(
    (input: {
      fullName: string;
      phone: string;
      email: string;
      password: string;
      confirmPassword: string;
      grade: GradeLevel;
    }) => {
      const check = validateRegistration(input, state.users);
      if (!check.ok) return { ok: false, error: check.error };

      const newUser: User = {
        id: `stu-${Date.now()}`,
        fullName: input.fullName.trim(),
        phone: normalizePhone(input.phone),
        email: normalizeEmail(input.email),
        passwordHash: hashPassword(input.password),
        role: 'student', // Strictly enforced: self-registration never creates admin
        grade: input.grade,
        active: true,
        xp: 25,
        completedLessonIds: [],
        unlockedLessonIds: [],
        lastLessonId: null,
        homeworkSubmissions: {},
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        users: [...prev.users, newUser],
        session: { userId: newUser.id, createdAt: new Date().toISOString() },
        notifications: [
          {
            id: `n-welcome-${Date.now()}`,
            userId: newUser.id,
            title: 'أهلًا بك في أكاديمية أ/ عبير عمر!',
            message: 'حصلت على 25 نقطة XP ترحيبية. ابدأ الآن بأول درس مجاني بدون كود!',
            createdAt: new Date().toISOString(),
            readBy: [],
          },
          ...prev.notifications,
        ],
      }));
      showToast('تم إنشاء حسابك بنجاح وحصلت على 25 نقطة XP!', 'success');
      return { ok: true };
    },
    [state.users, showToast],
  );

  const resetPasswordPreview = useCallback(
    (identifier: string, newPassword: string) => {
      if (newPassword.length < 6) {
        return { ok: false, error: 'كلمة المرور الجديدة يجب ألا تقل عن 6 أحرف أو أرقام.' };
      }
      const user = findUserForLogin(identifier, state.users);
      if (!user) {
        return { ok: false, error: 'لم نجد حسابًا مطابقًا لهذا الرقم أو البريد الإلكتروني.' };
      }
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === user.id ? { ...u, passwordHash: hashPassword(newPassword) } : u,
        ),
      }));
      showToast('تم تحديث كلمة المرور بنجاح (وضع التجربة المحلية).', 'success');
      return { ok: true };
    },
    [state.users, showToast],
  );

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, session: null }));
    showToast('تم تسجيل الخروج بنجاح.', 'info');
  }, [showToast]);

  const recordLessonView = useCallback(
    (lessonId: string) => {
      setState((prev) => {
        const lesson = prev.lessons.find((l) => l.id === lessonId);
        if (!lesson) return prev;
        const user = prev.session
          ? prev.users.find((u) => u.id === prev.session?.userId) ?? null
          : null;
        if (!canAccessLessonVideo(lesson, user).allowed) return prev;

        return {
          ...prev,
          lessons: prev.lessons.map((l) =>
            l.id === lessonId ? { ...l, viewsCount: l.viewsCount + 1 } : l,
          ),
          users: user
            ? prev.users.map((u) =>
                u.id === user.id ? { ...u, lastLessonId: lessonId } : u,
              )
            : prev.users,
        };
      });
    },
    [],
  );

  const toggleLessonComplete = useCallback(
    (lessonId: string) => {
      if (!currentUser) return;
      setState((prev) => {
        const user = prev.users.find((u) => u.id === currentUser.id);
        if (!user) return prev;
        const already = user.completedLessonIds.includes(lessonId);
        const nextCompleted = already
          ? user.completedLessonIds.filter((id) => id !== lessonId)
          : [...user.completedLessonIds, lessonId];
        const nextXp = Math.max(0, user.xp + (already ? -40 : 40));

        return {
          ...prev,
          users: prev.users.map((u) =>
            u.id === user.id
              ? { ...u, completedLessonIds: nextCompleted, xp: nextXp, lastLessonId: lessonId }
              : u,
          ),
        };
      });
      showToast('تم تحديث تقدمك في الدرس!', 'success');
    },
    [currentUser, showToast],
  );

  const submitHomework = useCallback(
    (lessonId: string, answer: string) => {
      if (!currentUser) return { ok: false, error: 'يجب تسجيل الدخول أولًا.' };
      const cleaned = answer.trim();
      if (cleaned.length < 5) {
        return { ok: false, error: 'يرجى كتابة إجابة واضحة للواجب (5 أحرف على الأقل).' };
      }
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => {
          if (u.id !== currentUser.id) return u;
          const isFirstSubmit = !u.homeworkSubmissions[lessonId];
          return {
            ...u,
            xp: u.xp + (isFirstSubmit ? 30 : 0),
            homeworkSubmissions: {
              ...u.homeworkSubmissions,
              [lessonId]: {
                answer: cleaned,
                submittedAt: new Date().toISOString(),
              },
            },
          };
        }),
      }));
      showToast('تم تسليم الواجب بنجاح! (+30 XP عند التسليم الأول)', 'success');
      return { ok: true };
    },
    [currentUser, showToast],
  );

  const redeemActivationCode = useCallback(
    (lessonId: string, rawCode: string) => {
      if (!currentUser) {
        return { ok: false, message: 'يرجى تسجيل الدخول لتفعيل الكود.' };
      }
      const lesson = state.lessons.find((l) => l.id === lessonId);
      if (!lesson) {
        return { ok: false, message: 'الدرس غير موجود.' };
      }

      const evaluation = evaluateCodeRedemption(
        rawCode,
        lesson,
        currentUser,
        state.activationCodes,
      );

      const logEntry = {
        id: `log-${Date.now()}`,
        code: rawCode.trim().toUpperCase() || 'EMPTY',
        lessonId,
        userId: currentUser.id,
        userName: currentUser.fullName,
        status:
          evaluation.status === 'ALREADY_FREE' ? ('SUCCESS' as const) : evaluation.status,
        timestamp: new Date().toISOString(),
        message: evaluation.message,
      };

      if (!evaluation.ok) {
        setState((prev) => ({
          ...prev,
          redemptionLogs: [logEntry, ...prev.redemptionLogs].slice(0, 60),
        }));
        showToast(evaluation.message, 'error');
        return { ok: false, message: evaluation.message };
      }

      if (evaluation.status === 'ALREADY_FREE') {
        showToast(evaluation.message, 'info');
        return { ok: true, message: evaluation.message };
      }

      setState((prev) => ({
        ...prev,
        activationCodes: prev.activationCodes.map((c) =>
          c.id === evaluation.codeRecord?.id && !c.isUsed
            ? {
                ...c,
                isUsed: true,
                usedByUserId: currentUser.id,
                usedAt: new Date().toISOString(),
              }
            : c,
        ),
        users: prev.users.map((u) =>
          u.id === currentUser.id
            ? {
                ...u,
                unlockedLessonIds: u.unlockedLessonIds.includes(lessonId)
                  ? u.unlockedLessonIds
                  : [...u.unlockedLessonIds, lessonId],
                xp: u.unlockedLessonIds.includes(lessonId) ? u.xp : u.xp + 20,
              }
            : u,
        ),
        redemptionLogs: [logEntry, ...prev.redemptionLogs].slice(0, 60),
      }));

      showToast(evaluation.message, 'success');
      return { ok: true, message: evaluation.message };
    },
    [currentUser, state.lessons, state.activationCodes, showToast],
  );

  const submitExamAttempt = useCallback(
    (examId: string, answers: Record<string, number>) => {
      const exam = state.exams.find((e) => e.id === examId);
      if (!exam || !currentUser) {
        return { ok: false, score: 0, totalMarks: 0, percentage: 0, correctCount: 0 };
      }

      const graded = gradeExam(exam, answers);
      const attempt = {
        id: `att-${Date.now()}`,
        examId,
        userId: currentUser.id,
        answers,
        score: graded.score,
        totalMarks: graded.totalMarks,
        percentage: graded.percentage,
        submittedAt: new Date().toISOString(),
      };

      const xpGain = Math.max(20, Math.round(graded.percentage * 0.6));

      setState((prev) => ({
        ...prev,
        examAttempts: [attempt, ...prev.examAttempts],
        users: prev.users.map((u) =>
          u.id === currentUser.id ? { ...u, xp: u.xp + xpGain } : u,
        ),
      }));

      showToast(
        `تم تصحيح الاختبار: ${graded.score}/${graded.totalMarks} (${graded.percentage}%) · +${xpGain} XP`,
        graded.percentage >= 50 ? 'success' : 'info',
      );
      return { ok: true, ...graded };
    },
    [state.exams, currentUser, showToast],
  );

  const markNotificationRead = useCallback(
    (notificationId: string) => {
      if (!currentUser) return;
      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.id === notificationId && !n.readBy.includes(currentUser.id)
            ? { ...n, readBy: [...n.readBy, currentUser.id] }
            : n,
        ),
      }));
    },
    [currentUser],
  );

  const submitContactMessage = useCallback(
    (msg: Omit<ContactMessage, 'id' | 'createdAt'>) => {
      setState((prev) => ({
        ...prev,
        contactMessages: [
          {
            ...msg,
            id: `cm-${Date.now()}`,
            createdAt: new Date().toISOString(),
          },
          ...prev.contactMessages,
        ],
      }));
      showToast('تم إرسال رسالتك بنجاح! سنرد عليك في أقرب وقت.', 'success');
    },
    [showToast],
  );

  // Admin actions
  const toggleLessonAccessType = useCallback(
    (lessonId: string, nextType: VideoAccessType) => {
      if (!assertAdmin()) return;
      setState((prev) => {
        const target = prev.lessons.find((l) => l.id === lessonId);
        if (!target) return prev;
        return {
          ...prev,
          lessons: prev.lessons.map((l) =>
            l.id === lessonId ? { ...l, accessType: nextType } : l,
          ),
          notifications:
            nextType === 'FREE'
              ? [
                  {
                    id: `n-free-${Date.now()}`,
                    userId: 'all',
                    targetGrade: target.grade,
                    title: 'درس أصبح متاحًا مجانًا',
                    message: `أصبح درس "${target.title}" متاحًا الآن للجميع بدون كود تفعيل!`,
                    createdAt: new Date().toISOString(),
                    readBy: [],
                  },
                  ...prev.notifications,
                ]
              : prev.notifications,
        };
      });
      showToast(
        nextType === 'FREE'
          ? 'تم تحويل الدرس إلى مجاني (FREE) وتحديث الصلاحية لجميع الطلاب فورًا!'
          : 'تم تحويل الدرس إلى مدفوع (PREMIUM) ويتطلب كود تفعيل.',
        'success',
      );
    },
    [assertAdmin, showToast],
  );

  const addUnit = useCallback(
    (unit: Omit<Unit, 'id'>) => {
      if (!assertAdmin()) return { ok: false, error: 'صلاحية الإدارة مطلوبة.' };
      if (!unit.title.trim()) return { ok: false, error: 'يرجى كتابة اسم الوحدة.' };
      setState((prev) => ({
        ...prev,
        units: [...prev.units, { ...unit, id: `u-${Date.now()}` }],
      }));
      showToast('تمت إضافة الوحدة بنجاح.', 'success');
      return { ok: true };
    },
    [assertAdmin, showToast],
  );

  const addLesson = useCallback(
    (lesson: Omit<Lesson, 'id' | 'viewsCount' | 'publishedAt'>) => {
      if (!assertAdmin()) return { ok: false, error: 'صلاحية الإدارة مطلوبة.' };
      if (!lesson.title.trim()) return { ok: false, error: 'يرجى كتابة عنوان الدرس.' };
      const created: Lesson = {
        ...lesson,
        id: `l-${Date.now()}`,
        viewsCount: 0,
        publishedAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        lessons: [...prev.lessons, created],
        notifications: [
          {
            id: `n-lesson-${Date.now()}`,
            userId: 'all',
            targetGrade: created.grade,
            title: 'درس جديد متاح الآن',
            message: `تم نشر درس "${created.title}" (${created.accessType === 'FREE' ? 'مجاني بدون كود' : 'مدفوع بكود تفعيل'}).`,
            createdAt: new Date().toISOString(),
            readBy: [],
          },
          ...prev.notifications,
        ],
      }));
      showToast('تمت إضافة الدرس ونشر الإشعار للطلاب.', 'success');
      return { ok: true };
    },
    [assertAdmin, showToast],
  );

  const updateLesson = useCallback(
    (lessonId: string, patch: Partial<Lesson>) => {
      if (!assertAdmin()) return;
      setState((prev) => ({
        ...prev,
        lessons: prev.lessons.map((l) => (l.id === lessonId ? { ...l, ...patch } : l)),
      }));
      showToast('تم حفظ تعديلات الدرس.', 'success');
    },
    [assertAdmin, showToast],
  );

  const deleteLesson = useCallback(
    (lessonId: string) => {
      if (!assertAdmin()) return;
      setState((prev) => ({
        ...prev,
        lessons: prev.lessons.filter((l) => l.id !== lessonId),
      }));
      showToast('تم حذف الدرس.', 'info');
    },
    [assertAdmin, showToast],
  );

  const generateCodes = useCallback(
    (lessonId: string, count: number, expiresAt: string, note?: string) => {
      if (!assertAdmin()) return [];
      const safeCount = Math.min(25, Math.max(1, Math.floor(count)));
      const now = new Date().toISOString();
      const created: ActivationCode[] = Array.from({ length: safeCount }).map((_, idx) => ({
        id: `code-${Date.now()}-${idx}`,
        code: generateActivationCodeString('AOA'),
        lessonId,
        expiresAt,
        isUsed: false,
        usedByUserId: null,
        usedAt: null,
        createdAt: now,
        note,
      }));
      setState((prev) => ({
        ...prev,
        activationCodes: [...created, ...prev.activationCodes],
      }));
      showToast(`تم إنشاء ${safeCount} كود تفعيل بنجاح.`, 'success');
      return created;
    },
    [assertAdmin, showToast],
  );

  const deleteCode = useCallback(
    (codeId: string) => {
      if (!assertAdmin()) return;
      setState((prev) => ({
        ...prev,
        activationCodes: prev.activationCodes.filter((c) => c.id !== codeId),
      }));
      showToast('تم حذف الكود.', 'info');
    },
    [assertAdmin, showToast],
  );

  const addExam = useCallback(
    (exam: Omit<Exam, 'id' | 'createdAt'>) => {
      if (!assertAdmin()) return;
      setState((prev) => ({
        ...prev,
        exams: [
          { ...exam, id: `ex-${Date.now()}`, createdAt: new Date().toISOString() },
          ...prev.exams,
        ],
      }));
      showToast('تم إنشاء الاختبار بنجاح.', 'success');
    },
    [assertAdmin, showToast],
  );

  const deleteExam = useCallback(
    (examId: string) => {
      if (!assertAdmin()) return;
      setState((prev) => ({
        ...prev,
        exams: prev.exams.filter((e) => e.id !== examId),
      }));
      showToast('تم حذف الاختبار.', 'info');
    },
    [assertAdmin, showToast],
  );

  const updateStudent = useCallback(
    (studentId: string, patch: Partial<Pick<User, 'fullName' | 'phone' | 'email' | 'grade' | 'active'>>) => {
      if (!assertAdmin()) return;
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === studentId && u.role === 'student' ? { ...u, ...patch } : u,
        ),
      }));
      showToast('تم تحديث بيانات الطالب.', 'success');
    },
    [assertAdmin, showToast],
  );

  const addTeacherMessage = useCallback(
    (msg: Omit<TeacherMessage, 'id' | 'createdAt'>) => {
      if (!assertAdmin()) return;
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        teacherMessages: [{ ...msg, id: `msg-${Date.now()}`, createdAt: now }, ...prev.teacherMessages],
        notifications: [
          {
            id: `n-msg-${Date.now()}`,
            userId: 'all',
            targetGrade: msg.targetGrade,
            title: `رسالة من مس عبير عمر: ${msg.title}`,
            message: msg.body,
            createdAt: now,
            readBy: [],
          },
          ...prev.notifications,
        ],
      }));
      showToast('تم نشر رسالة المعلمة وإرسال الإشعار للطلاب.', 'success');
    },
    [assertAdmin, showToast],
  );

  const updateTeacherMessage = useCallback(
    (id: string, patch: Partial<TeacherMessage>) => {
      if (!assertAdmin()) return;
      setState((prev) => ({
        ...prev,
        teacherMessages: prev.teacherMessages.map((m) => (m.id === id ? { ...m, ...patch } : m)),
      }));
      showToast('تم تعديل الرسالة.', 'success');
    },
    [assertAdmin, showToast],
  );

  const deleteTeacherMessage = useCallback(
    (id: string) => {
      if (!assertAdmin()) return;
      setState((prev) => ({
        ...prev,
        teacherMessages: prev.teacherMessages.filter((m) => m.id !== id),
      }));
      showToast('تم حذف الرسالة.', 'info');
    },
    [assertAdmin, showToast],
  );

  const updateTeacherProfile = useCallback(
    (patch: Partial<TeacherProfile>) => {
      if (!assertAdmin()) return;
      setState((prev) => ({
        ...prev,
        teacherProfile: { ...prev.teacherProfile, ...patch },
      }));
      showToast('تم تحديث ملف أ/ عبير عمر بنجاح.', 'success');
    },
    [assertAdmin, showToast],
  );

  const updateContactSettings = useCallback(
    (patch: Partial<ContactSettings>) => {
      if (!assertAdmin()) return;
      setState((prev) => ({
        ...prev,
        contactSettings: { ...prev.contactSettings, ...patch },
      }));
      showToast('تم تحديث بيانات التواصل بنجاح.', 'success');
    },
    [assertAdmin, showToast],
  );

  const resetDemoData = useCallback(() => {
    const fresh = createSeedState();
    setState(fresh);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    showToast('تمت إعادة ضبط بيانات التجربة إلى الحالة الافتراضية.', 'info');
  }, [showToast]);

  const value: AcademyContextValue = {
    state,
    currentUser,
    theme,
    toggleTheme,
    toast,
    showToast,
    dismissToast,
    login,
    registerStudent,
    resetPasswordPreview,
    logout,
    recordLessonView,
    toggleLessonComplete,
    submitHomework,
    redeemActivationCode,
    submitExamAttempt,
    markNotificationRead,
    submitContactMessage,
    toggleLessonAccessType,
    addUnit,
    addLesson,
    updateLesson,
    deleteLesson,
    generateCodes,
    deleteCode,
    addExam,
    deleteExam,
    updateStudent,
    addTeacherMessage,
    updateTeacherMessage,
    deleteTeacherMessage,
    updateTeacherProfile,
    updateContactSettings,
    resetDemoData,
  };

  return <AcademyContext.Provider value={value}>{children}</AcademyContext.Provider>;
};

export function useAcademy(): AcademyContextValue {
  const ctx = useContext(AcademyContext);
  if (!ctx) throw new Error('useAcademy must be used inside AcademyProvider');
  return ctx;
}
