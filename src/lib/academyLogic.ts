import type {
  ActivationCode,
  BadgeInfo,
  Exam,
  ExamAttempt,
  GradeLevel,
  Lesson,
  User,
} from '../types/academy';

/**
 * Normalizes Egyptian/Arabic phone inputs to digits so duplicates like
 * "010 1234 5678" and "+201012345678" are safely detected.
 */
export function normalizePhone(raw: string): string {
  const digits = raw.replace(/[^\d]/g, '');
  if (digits.startsWith('20') && digits.length === 12) {
    return '0' + digits.slice(2);
  }
  return digits;
}

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

/**
 * Pure, deterministic salted hash so passwords are never stored in plain text
 * (works identically in browser preview and Node unit tests without native deps).
 * NOTE: In production with a real backend server, replace with bcrypt/scrypt/Argon2.
 */
export function hashPassword(password: string, salt = 'aoa_v1_salt'): string {
  const input = `${salt}::${password}::abeer_omar_academy`;
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  let h3 = 0x9e3779b9 ^ input.length;
  let h4 = 0x85ebca6b ^ input.length;

  for (let round = 0; round < 64; round++) {
    for (let i = 0; i < input.length; i++) {
      const ch = input.charCodeAt(i) + round * 31;
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
      h3 = Math.imul(h3 ^ (ch + h1), 2246822507);
      h4 = Math.imul(h4 ^ (ch + h2), 3266489909);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    h3 = Math.imul(h3 ^ (h3 >>> 16), 2246822507) ^ Math.imul(h4 ^ (h4 >>> 13), 3266489909);
    h4 = Math.imul(h4 ^ (h4 >>> 16), 2246822507) ^ Math.imul(h3 ^ (h3 >>> 13), 3266489909);
  }

  return [h1, h2, h3, h4]
    .map((n) => (n >>> 0).toString(16).padStart(8, '0'))
    .join('');
}

export function verifyPassword(password: string, storedHash: string): boolean {
  return hashPassword(password) === storedHash;
}

export interface RegisterInput {
  fullName: string;
  phone: string;
  email: string;
  password: string;
  confirmPassword: string;
  grade: GradeLevel;
}

export interface ValidationResult {
  ok: boolean;
  error?: string;
}

export function validateRegistration(
  input: RegisterInput,
  existingUsers: User[],
): ValidationResult {
  const fullName = input.fullName.trim();
  const phone = normalizePhone(input.phone);
  const email = normalizeEmail(input.email);

  if (fullName.length < 3) {
    return { ok: false, error: 'يرجى إدخال الاسم بالكامل (3 أحرف على الأقل).' };
  }
  if (!/^01[0125]\d{8}$/.test(phone) && phone.length < 10) {
    return { ok: false, error: 'يرجى إدخال رقم هاتف مصري صحيح مكون من 11 رقمًا.' };
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'صيغة البريد الإلكتروني غير صحيحة.' };
  }
  if (input.password.length < 6) {
    return { ok: false, error: 'كلمة المرور يجب ألا تقل عن 6 أحرف أو أرقام.' };
  }
  if (input.password !== input.confirmPassword) {
    return { ok: false, error: 'كلمتا المرور غير متطابقتين.' };
  }
  if (![7, 8, 9].includes(input.grade)) {
    return { ok: false, error: 'يرجى اختيار الصف الدراسي.' };
  }

  const duplicatePhone = existingUsers.some(
    (u) => normalizePhone(u.phone) === phone,
  );
  if (duplicatePhone) {
    return { ok: false, error: 'رقم الهاتف مسجل بالفعل لحساب آخر.' };
  }

  if (email) {
    const duplicateEmail = existingUsers.some(
      (u) => u.email && normalizeEmail(u.email) === email,
    );
    if (duplicateEmail) {
      return { ok: false, error: 'البريد الإلكتروني مسجل بالفعل لحساب آخر.' };
    }
  }

  return { ok: true };
}

export function findUserForLogin(
  identifier: string,
  users: User[],
): User | undefined {
  const trimmed = identifier.trim();
  if (!trimmed) return undefined;
  const emailCandidate = normalizeEmail(trimmed);
  const phoneCandidate = normalizePhone(trimmed);

  return users.find((u) => {
    const matchEmail =
      u.email && normalizeEmail(u.email) === emailCandidate;
    const matchPhone =
      phoneCandidate.length >= 8 && normalizePhone(u.phone) === phoneCandidate;
    return matchEmail || matchPhone;
  });
}

/**
 * VIDEO ACCESS RULES (Non-negotiable):
 * 1. FREE videos ALWAYS play directly with NO code for every authorized grade student (and admins).
 * 2. PREMIUM videos require either Admin role OR explicit entitlement in user.unlockedLessonIds.
 * 3. Toggling a lesson from PREMIUM -> FREE immediately grants access to all students.
 */
export function canAccessLessonVideo(
  lesson: Lesson,
  user: User | null,
): { allowed: boolean; reason: 'FREE' | 'ADMIN' | 'UNLOCKED' | 'AUTH_REQUIRED' | 'WRONG_GRADE' | 'CODE_REQUIRED' } {
  if (lesson.accessType === 'FREE') {
    if (user && user.role === 'student' && user.grade !== lesson.grade) {
      return { allowed: false, reason: 'WRONG_GRADE' };
    }
    return { allowed: true, reason: 'FREE' };
  }

  if (!user) {
    return { allowed: false, reason: 'AUTH_REQUIRED' };
  }
  if (user.role === 'admin') {
    return { allowed: true, reason: 'ADMIN' };
  }
  if (user.grade !== lesson.grade) {
    return { allowed: false, reason: 'WRONG_GRADE' };
  }
  if (user.unlockedLessonIds.includes(lesson.id)) {
    return { allowed: true, reason: 'UNLOCKED' };
  }
  return { allowed: false, reason: 'CODE_REQUIRED' };
}

/**
 * Strict role protection: students can never escalate their own role to admin.
 */
export function sanitizeRoleUpdate(
  actor: User | null,
  targetRole: string,
): 'student' | 'admin' {
  if (actor?.role === 'admin' && targetRole === 'admin') {
    return 'admin';
  }
  return 'student';
}

export function generateActivationCodeString(prefix = 'AOA'): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const seg = (len: number) => {
    let out = '';
    for (let i = 0; i < len; i++) {
      out += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    return out;
  };
  return `${prefix}-${seg(4)}-${seg(4)}`;
}

export interface RedeemResult {
  ok: boolean;
  status: 'SUCCESS' | 'INVALID' | 'ALREADY_USED' | 'EXPIRED' | 'WRONG_LESSON' | 'ALREADY_FREE';
  message: string;
  codeRecord?: ActivationCode;
}

export function evaluateCodeRedemption(
  rawCode: string,
  lesson: Lesson,
  user: User,
  codes: ActivationCode[],
  nowIso: string = new Date().toISOString(),
): RedeemResult {
  if (lesson.accessType === 'FREE') {
    return {
      ok: true,
      status: 'ALREADY_FREE',
      message: 'هذا الدرس مجاني بالفعل ويعمل مباشرة بدون أي كود.',
    };
  }

  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) {
    return {
      ok: false,
      status: 'INVALID',
      message: 'يرجى إدخال كود التفعيل أولاً.',
    };
  }

  const found = codes.find((c) => c.code.trim().toUpperCase() === normalized);
  if (!found) {
    return {
      ok: false,
      status: 'INVALID',
      message: 'كود التفعيل غير صحيح. تأكد من كتابته بدقة.',
    };
  }

  if (found.isUsed) {
    if (found.usedByUserId === user.id && found.lessonId === lesson.id) {
      return {
        ok: true,
        status: 'SUCCESS',
        message: 'تم تفعيل هذا الدرس مسبقًا على حسابك.',
        codeRecord: found,
      };
    }
    return {
      ok: false,
      status: 'ALREADY_USED',
      message: 'عذرًا، هذا الكود مستخدم من قبل ولا يمكن إعادة استخدامه.',
      codeRecord: found,
    };
  }

  if (new Date(found.expiresAt).getTime() < new Date(nowIso).getTime()) {
    return {
      ok: false,
      status: 'EXPIRED',
      message: 'انتهت صلاحية هذا الكود. يرجى التواصل للحصول على كود جديد.',
      codeRecord: found,
    };
  }

  if (found.lessonId !== lesson.id) {
    return {
      ok: false,
      status: 'WRONG_LESSON',
      message: 'هذا الكود مخصص لدرس آخر وليس لهذا الدرس.',
      codeRecord: found,
    };
  }

  return {
    ok: true,
    status: 'SUCCESS',
    message: 'تم تفعيل الكود بنجاح! يمكنك الآن مشاهدة الدرس كاملًا.',
    codeRecord: found,
  };
}

export function gradeExam(
  exam: Exam,
  answers: Record<string, number>,
): { score: number; totalMarks: number; percentage: number; correctCount: number } {
  let score = 0;
  let totalMarks = 0;
  let correctCount = 0;

  for (const q of exam.questions) {
    totalMarks += q.marks;
    if (answers[q.id] === q.correctIndex) {
      score += q.marks;
      correctCount += 1;
    }
  }

  const percentage = totalMarks > 0 ? Math.round((score / totalMarks) * 100) : 0;
  return { score, totalMarks, percentage, correctCount };
}

export function getLevelInfo(xp: number): {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
} {
  const tiers = [
    { level: 1, title: 'مستكشف ناشئ', min: 0 },
    { level: 2, title: 'باحث مجتهد', min: 150 },
    { level: 3, title: 'عالم متميز', min: 350 },
    { level: 4, title: 'نجم المختبر', min: 650 },
    { level: 5, title: 'سفير التفوق', min: 1000 },
  ];

  let idx = 0;
  for (let i = 0; i < tiers.length; i++) {
    if (xp >= tiers[i].min) idx = i;
  }

  const current = tiers[idx];
  const next = tiers[idx + 1];
  if (!next) {
    return {
      level: current.level,
      title: current.title,
      currentLevelXp: xp,
      nextLevelXp: xp,
      progressPercent: 100,
    };
  }

  const span = next.min - current.min;
  const gained = xp - current.min;
  return {
    level: current.level,
    title: current.title,
    currentLevelXp: gained,
    nextLevelXp: span,
    progressPercent: Math.min(100, Math.round((gained / span) * 100)),
  };
}

export function computeBadges(
  user: User,
  attempts: ExamAttempt[],
): BadgeInfo[] {
  const userAttempts = attempts.filter((a) => a.userId === user.id);
  const completedCount = user.completedLessonIds.length;
  const highScore = userAttempts.some((a) => a.percentage >= 85);
  const perfectScore = userAttempts.some((a) => a.percentage === 100);
  const hwCount = Object.keys(user.homeworkSubmissions || {}).length;

  return [
    {
      id: 'first-step',
      title: 'أول اكتشاف',
      description: 'أكملت أول درس علمي بنجاح.',
      unlocked: completedCount >= 1,
      requirementLabel: 'إكمال درس واحد',
      accentColor: '#49C6C0',
    },
    {
      id: 'curious-mind',
      title: 'عقل شغوف',
      description: 'أكملت 3 دروس في منهجك.',
      unlocked: completedCount >= 3,
      requirementLabel: 'إكمال 3 دروس',
      accentColor: '#FFC94A',
    },
    {
      id: 'quiz-star',
      title: 'متفوق الاختبارات',
      description: 'حققت 85% أو أكثر في أحد الاختبارات.',
      unlocked: highScore,
      requirementLabel: 'درجة 85%+ في اختبار',
      accentColor: '#FF765E',
    },
    {
      id: 'perfect-genius',
      title: 'الدرجة النهائية',
      description: 'حصلت على 100% في اختبار علمي.',
      unlocked: perfectScore,
      requirementLabel: 'درجة 100% في اختبار',
      accentColor: '#142B49',
    },
    {
      id: 'lab-writer',
      title: 'باحث الواجبات',
      description: 'سلّمت واجبًا علميًا واحدًا على الأقل.',
      unlocked: hwCount >= 1,
      requirementLabel: 'تسليم واجب واحد',
      accentColor: '#B5DCA8',
    },
    {
      id: 'xp-hero',
      title: 'جامع النقاط',
      description: 'وصلت إلى 350 نقطة XP أو أكثر.',
      unlocked: user.xp >= 350,
      requirementLabel: 'الوصول إلى 350 XP',
      accentColor: '#FF765E',
    },
  ];
}

export function getGradeProgress(
  grade: GradeLevel,
  lessons: Lesson[],
  completedLessonIds: string[],
): { total: number; completed: number; remaining: number; percentage: number } {
  const gradeLessons = lessons.filter((l) => l.grade === grade);
  const total = gradeLessons.length;
  const completed = gradeLessons.filter((l) =>
    completedLessonIds.includes(l.id),
  ).length;
  const remaining = Math.max(0, total - completed);
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { total, completed, remaining, percentage };
}

export const GRADE_LABELS: Record<GradeLevel, string> = {
  7: 'الصف الأول الإعدادي',
  8: 'الصف الثاني الإعدادي',
  9: 'الصف الثالث الإعدادي',
};

export const GRADE_ENGLISH_LABELS: Record<GradeLevel, string> = {
  7: 'Grade 7 · First Preparatory',
  8: 'Grade 8 · Second Preparatory',
  9: 'Grade 9 · Third Preparatory',
};

export const MOTIVATIONAL_QUOTES: string[] = [
  'أنت عالم المستقبل!',
  'كل درس تفهمه هو خطوة نحو حلمك.',
  'العلماء العظماء بدأوا بسؤال.',
  'افهم اليوم لتكتشف العالم غدًا.',
];
