export type UserRole = 'student' | 'admin';

export type GradeLevel = 7 | 8 | 9;

export type VideoAccessType = 'FREE' | 'PREMIUM';

export type AppView = 'home' | 'lab' | 'student' | 'admin' | 'contact';

export interface User {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  grade: GradeLevel;
  active: boolean;
  xp: number;
  completedLessonIds: string[];
  unlockedLessonIds: string[];
  lastLessonId: string | null;
  homeworkSubmissions: Record<string, { answer: string; submittedAt: string }>;
  createdAt: string;
}

export interface Session {
  userId: string;
  createdAt: string;
}

export interface Unit {
  id: string;
  grade: GradeLevel;
  title: string;
  description: string;
  order: number;
  color: string;
}

export interface Lesson {
  id: string;
  unitId: string;
  grade: GradeLevel;
  title: string;
  description: string;
  durationMinutes: number;
  accessType: VideoAccessType;
  videoUrl: string;
  videoPlatform: 'youtube' | 'mp4' | 'interactive';
  thumbnailUrl: string;
  summary: string;
  pdfTitle: string;
  pdfUrl: string;
  homeworkPrompt: string;
  viewsCount: number;
  publishedAt: string;
  keyPoints: string[];
}

export interface ExamQuestion {
  id: string;
  type: 'mcq' | 'boolean';
  prompt: string;
  options: string[];
  correctIndex: number;
  marks: number;
  explanation: string;
}

export interface Exam {
  id: string;
  grade: GradeLevel;
  unitId: string | null;
  lessonId: string | null;
  title: string;
  scope: 'lesson' | 'unit' | 'comprehensive';
  durationMinutes: number;
  questions: ExamQuestion[];
  createdAt: string;
}

export interface ExamAttempt {
  id: string;
  examId: string;
  userId: string;
  answers: Record<string, number>;
  score: number;
  totalMarks: number;
  percentage: number;
  submittedAt: string;
}

export interface ActivationCode {
  id: string;
  code: string;
  lessonId: string;
  expiresAt: string;
  isUsed: boolean;
  usedByUserId: string | null;
  usedAt: string | null;
  createdAt: string;
  note?: string;
}

export interface RedemptionLog {
  id: string;
  code: string;
  lessonId: string;
  userId: string;
  userName: string;
  status: 'SUCCESS' | 'INVALID' | 'ALREADY_USED' | 'EXPIRED' | 'WRONG_LESSON';
  timestamp: string;
  message: string;
}

export interface TeacherMessage {
  id: string;
  title: string;
  body: string;
  targetGrade: GradeLevel | 'all';
  createdAt: string;
  pinned?: boolean;
}

export interface NotificationItem {
  id: string;
  userId: string | 'all';
  targetGrade?: GradeLevel | 'all';
  title: string;
  message: string;
  createdAt: string;
  readBy: string[];
}

export interface ContactMessage {
  id: string;
  senderName: string;
  phone: string;
  grade: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface Testimonial {
  id: string;
  studentName: string;
  gradeLabel: string;
  quote: string;
  isEditableTemplate?: boolean;
}

export interface TeacherProfile {
  displayName: string;
  englishName: string;
  slogan: string;
  photoDataUrl: string | null;
  bio: string;
  mission: string;
  philosophy: string;
  qualifications: string[];
  experiences: string[];
}

export interface ContactSettings {
  whatsapp: string;
  phoneDisplay: string;
  email: string;
  facebookUrl: string;
  youtubeUrl: string;
  telegramUrl: string;
  locationNote: string;
  workingHours: string;
}

export interface AcademyState {
  schemaVersion: number;
  users: User[];
  session: Session | null;
  units: Unit[];
  lessons: Lesson[];
  exams: Exam[];
  examAttempts: ExamAttempt[];
  activationCodes: ActivationCode[];
  redemptionLogs: RedemptionLog[];
  teacherMessages: TeacherMessage[];
  notifications: NotificationItem[];
  contactMessages: ContactMessage[];
  teacherProfile: TeacherProfile;
  contactSettings: ContactSettings;
  testimonials: Testimonial[];
  demoResetNoticeSeen?: boolean;
}

export interface BadgeInfo {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  requirementLabel: string;
  accentColor: string;
}
