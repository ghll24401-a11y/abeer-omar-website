import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canAccessLessonVideo,
  computeBadges,
  evaluateCodeRedemption,
  getGradeProgress,
  getLevelInfo,
  gradeExam,
  hashPassword,
  normalizePhone,
  sanitizeRoleUpdate,
  validateRegistration,
  verifyPassword,
} from './academyLogic';
import type { ActivationCode, Exam, Lesson, User } from '../types/academy';

const makeStudent = (overrides: Partial<User> = {}): User => ({
  id: 'u-student-1',
  fullName: 'يوسف أحمد',
  phone: '01012345678',
  email: 'youssef@example.com',
  passwordHash: hashPassword('secret123'),
  role: 'student',
  grade: 7,
  active: true,
  xp: 0,
  completedLessonIds: [],
  unlockedLessonIds: [],
  lastLessonId: null,
  homeworkSubmissions: {},
  createdAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
});

const makeAdmin = (): User =>
  makeStudent({
    id: 'u-admin',
    role: 'admin',
    fullName: 'أ/ عبير عمر',
    phone: '01000000000',
    email: 'admin@abeeracademy.local',
  });

const makeLesson = (overrides: Partial<Lesson> = {}): Lesson => ({
  id: 'l-1',
  unitId: 'unit-1',
  grade: 7,
  title: 'الذرة وتركيب المادة',
  description: 'شرح مبسط',
  durationMinutes: 25,
  accessType: 'FREE',
  videoUrl: 'https://example.com/v',
  videoPlatform: 'interactive',
  thumbnailUrl: '',
  summary: 'ملخص',
  pdfTitle: 'مذكرة الدرس',
  pdfUrl: '',
  homeworkPrompt: 'سؤال',
  viewsCount: 0,
  publishedAt: '2026-01-01T00:00:00.000Z',
  keyPoints: ['نقطة'],
  ...overrides,
});

test('password hashing stores non-plaintext hash and verifies accurately', () => {
  const hash = hashPassword('MyPass99');
  assert.notEqual(hash, 'MyPass99');
  assert.equal(hash.length, 32);
  assert.equal(verifyPassword('MyPass99', hash), true);
  assert.equal(verifyPassword('WrongPass', hash), false);
});

test('phone normalization and duplicate registration prevention', () => {
  assert.equal(normalizePhone('+20 101 234 5678'), '01012345678');
  const existing = [makeStudent()];

  const dupPhone = validateRegistration(
    {
      fullName: 'طالب جديد',
      phone: '+201012345678',
      email: 'new@example.com',
      password: 'password1',
      confirmPassword: 'password1',
      grade: 7,
    },
    existing,
  );
  assert.equal(dupPhone.ok, false);

  const dupEmail = validateRegistration(
    {
      fullName: 'طالب جديد',
      phone: '01299998888',
      email: 'YOUSSEF@example.com',
      password: 'password1',
      confirmPassword: 'password1',
      grade: 7,
    },
    existing,
  );
  assert.equal(dupEmail.ok, false);

  const valid = validateRegistration(
    {
      fullName: 'مريم خالد',
      phone: '01122334455',
      email: 'mariam@example.com',
      password: 'password1',
      confirmPassword: 'password1',
      grade: 8,
    },
    existing,
  );
  assert.equal(valid.ok, true);
});

test('FREE video always plays without code; PREMIUM requires unlock or admin', () => {
  const student7 = makeStudent({ grade: 7 });
  const student8 = makeStudent({ grade: 8 });
  const admin = makeAdmin();

  const freeLesson = makeLesson({ id: 'l-free', grade: 7, accessType: 'FREE' });
  const premiumLesson = makeLesson({ id: 'l-prem', grade: 7, accessType: 'PREMIUM' });

  // FREE works directly for guest & same-grade student
  assert.equal(canAccessLessonVideo(freeLesson, null).allowed, true);
  assert.equal(canAccessLessonVideo(freeLesson, student7).allowed, true);
  assert.equal(canAccessLessonVideo(freeLesson, student7).reason, 'FREE');

  // Wrong grade is scoped
  assert.equal(canAccessLessonVideo(freeLesson, student8).allowed, false);
  assert.equal(canAccessLessonVideo(freeLesson, student8).reason, 'WRONG_GRADE');

  // PREMIUM requires code for student7
  assert.equal(canAccessLessonVideo(premiumLesson, student7).allowed, false);
  assert.equal(canAccessLessonVideo(premiumLesson, student7).reason, 'CODE_REQUIRED');

  // Unlocked student can watch PREMIUM
  const unlockedStudent = makeStudent({ grade: 7, unlockedLessonIds: ['l-prem'] });
  assert.equal(canAccessLessonVideo(premiumLesson, unlockedStudent).allowed, true);
  assert.equal(canAccessLessonVideo(premiumLesson, unlockedStudent).reason, 'UNLOCKED');

  // Admin can watch everything
  assert.equal(canAccessLessonVideo(premiumLesson, admin).allowed, true);

  // Toggling PREMIUM -> FREE immediately unlocks for all grade students
  const switchedToFree = { ...premiumLesson, accessType: 'FREE' as const };
  assert.equal(canAccessLessonVideo(switchedToFree, student7).allowed, true);
  assert.equal(canAccessLessonVideo(switchedToFree, student7).reason, 'FREE');
});

test('students cannot escalate role to admin', () => {
  const student = makeStudent();
  const admin = makeAdmin();
  assert.equal(sanitizeRoleUpdate(student, 'admin'), 'student');
  assert.equal(sanitizeRoleUpdate(null, 'admin'), 'student');
  assert.equal(sanitizeRoleUpdate(admin, 'admin'), 'admin');
});

test('activation code evaluation enforces single-use, expiry, and lesson binding', () => {
  const student = makeStudent();
  const premiumLesson = makeLesson({ id: 'l-prem', accessType: 'PREMIUM' });
  const codes: ActivationCode[] = [
    {
      id: 'c-1',
      code: 'AOA-GOOD-1111',
      lessonId: 'l-prem',
      expiresAt: '2099-01-01T00:00:00.000Z',
      isUsed: false,
      usedByUserId: null,
      usedAt: null,
      createdAt: '2026-01-01T00:00:00.000Z',
    },
    {
      id: 'c-2',
      code: 'AOA-USED-2222',
      lessonId: 'l-prem',
      expiresAt: '2099-01-01T00:00:00.000Z',
      isUsed: true,
      usedByUserId: 'another-student',
      usedAt: '2026-01-02T00:00:00.000Z',
      createdAt: '2026-01-01T00:00:00.000Z',
    },
    {
      id: 'c-3',
      code: 'AOA-EXP-3333',
      lessonId: 'l-prem',
      expiresAt: '2020-01-01T00:00:00.000Z',
      isUsed: false,
      usedByUserId: null,
      usedAt: null,
      createdAt: '2019-01-01T00:00:00.000Z',
    },
    {
      id: 'c-4',
      code: 'AOA-OTHR-4444',
      lessonId: 'l-other',
      expiresAt: '2099-01-01T00:00:00.000Z',
      isUsed: false,
      usedByUserId: null,
      usedAt: null,
      createdAt: '2026-01-01T00:00:00.000Z',
    },
  ];

  assert.equal(evaluateCodeRedemption('aoa-good-1111', premiumLesson, student, codes).ok, true);
  assert.equal(evaluateCodeRedemption('AOA-USED-2222', premiumLesson, student, codes).status, 'ALREADY_USED');
  assert.equal(evaluateCodeRedemption('AOA-EXP-3333', premiumLesson, student, codes).status, 'EXPIRED');
  assert.equal(evaluateCodeRedemption('AOA-OTHR-4444', premiumLesson, student, codes).status, 'WRONG_LESSON');
  assert.equal(evaluateCodeRedemption('AOA-NOPE-0000', premiumLesson, student, codes).status, 'INVALID');
});

test('exam grading, level info, badges, and grade progress calculate accurately', () => {
  const exam: Exam = {
    id: 'ex-1',
    grade: 7,
    unitId: 'u-1',
    lessonId: 'l-1',
    title: 'اختبار قصير',
    scope: 'lesson',
    durationMinutes: 10,
    createdAt: '2026-01-01T00:00:00.000Z',
    questions: [
      {
        id: 'q1',
        type: 'mcq',
        prompt: 'سؤال 1',
        options: ['أ', 'ب', 'ج', 'د'],
        correctIndex: 1,
        marks: 5,
        explanation: 'شرح 1',
      },
      {
        id: 'q2',
        type: 'boolean',
        prompt: 'سؤال 2',
        options: ['صح', 'خطأ'],
        correctIndex: 0,
        marks: 5,
        explanation: 'شرح 2',
      },
    ],
  };

  const graded = gradeExam(exam, { q1: 1, q2: 1 });
  assert.equal(graded.score, 5);
  assert.equal(graded.totalMarks, 10);
  assert.equal(graded.percentage, 50);

  const perfect = gradeExam(exam, { q1: 1, q2: 0 });
  assert.equal(perfect.percentage, 100);

  const lvl = getLevelInfo(200);
  assert.equal(lvl.level, 2);

  const student = makeStudent({
    xp: 400,
    completedLessonIds: ['l-1', 'l-2', 'l-3'],
    homeworkSubmissions: { 'l-1': { answer: 'حل', submittedAt: '2026-01-01' } },
  });
  const badges = computeBadges(student, [
    {
      id: 'att-1',
      examId: 'ex-1',
      userId: student.id,
      answers: { q1: 1, q2: 0 },
      score: 10,
      totalMarks: 10,
      percentage: 100,
      submittedAt: '2026-01-01',
    },
  ]);
  assert.equal(badges.every((b) => b.unlocked), true);

  const progress = getGradeProgress(
    7,
    [makeLesson({ id: 'l-1', grade: 7 }), makeLesson({ id: 'l-2', grade: 7 }), makeLesson({ id: 'l-9', grade: 9 })],
    ['l-1'],
  );
  assert.equal(progress.total, 2);
  assert.equal(progress.completed, 1);
  assert.equal(progress.remaining, 1);
  assert.equal(progress.percentage, 50);
});
