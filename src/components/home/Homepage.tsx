import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  ChevronDown,
  FlaskConical,
  Lock,
  Mail,
  MessageCircle,
  Play,
  Send,
  Trophy,
} from 'lucide-react';
import { useAcademy } from '../../context/AcademyContext';
import { ACADEMY_IMAGES } from '../../data/seedData';
import {
  GRADE_ENGLISH_LABELS,
  GRADE_LABELS,
  getGradeProgress,
} from '../../lib/academyLogic';
import type { AppView, GradeLevel } from '../../types/academy';
import {
  AcademyLogo,
  SafeImage,
  ScienceDoodleMark,
  TeacherPortraitFrame,
  TornPaperDivider,
} from '../common/PaperArtwork';
import { ScrollReveal } from '../common/ScrollReveal';
import { ScienceCanvas3D } from '../three/ScienceCanvas3D';

interface HomepageProps {
  onNavigate: (view: AppView, sectionId?: string) => void;
  onOpenAuth: (mode?: 'login' | 'register') => void;
  onOpenGrade: (grade: GradeLevel) => void;
  onOpenLesson: (lessonId: string) => void;
}

const FAQS = [
  {
    q: 'هل تعمل الفيديوهات المجانية بدون كود تفعيل؟',
    a: 'نعم، جميع الدروس المحددة كمجانية (FREE) تعمل مباشرة بمجرد الضغط عليها دون طلب أي كود أو كلمة مرور إضافية.',
  },
  {
    q: 'كيف أحصل على كود تفعيل للدرس المدفوع (PREMIUM)؟',
    a: 'بعد تسجيل الدخول، يمكنك إدخال كود التفعيل الصالح للدرس داخل لوحة الطالب. عند تحويل المعلمة لأي درس من مدفوع إلى مجاني يتاح فورًا للجميع.',
  },
  {
    q: 'هل تناسب المنصة جميع صفوف المرحلة الإعدادية؟',
    a: 'نعم، المنهج مقسم بوضوح إلى الصف الأول الإعدادي، الصف الثاني الإعدادي، والصف الثالث الإعدادي وفق المنهج المصري.',
  },
  {
    q: 'هل توجد اختبارات وتصحيح تلقائي لكل درس؟',
    a: 'نعم، كل اختبار يدعم أسئلة الاختيار من متعدد وصح/خطأ مع تصحيح فوري، عرض الإجابة النموذجية، وحفظ الدرجة ونقاط XP.',
  },
];

export const Homepage: React.FC<HomepageProps> = ({
  onNavigate,
  onOpenAuth,
  onOpenGrade,
  onOpenLesson,
}) => {
  const { state, currentUser, submitContactMessage } = useAcademy();
  const [courseFilter, setCourseFilter] = useState<'all' | 'FREE' | GradeLevel>('all');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [miniQuizAnswer, setMiniQuizAnswer] = useState<number | null>(null);

  // Contact form state
  const [senderName, setSenderName] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [senderGrade, setSenderGrade] = useState('الصف الأول الإعدادي');
  const [senderSubject, setSenderSubject] = useState('');
  const [senderBody, setSenderBody] = useState('');
  const [contactSent, setContactSent] = useState(false);

  const filteredLessons = useMemo(() => {
    return state.lessons.filter((l) => {
      if (courseFilter === 'all') return true;
      if (courseFilter === 'FREE') return l.accessType === 'FREE';
      return l.grade === courseFilter;
    });
  }, [state.lessons, courseFilter]);

  const latestLessons = useMemo(() => {
    return [...state.lessons]
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
      .slice(0, 5);
  }, [state.lessons]);

  const leaderboard = useMemo(() => {
    return state.users
      .filter((u) => u.role === 'student')
      .sort((a, b) => b.xp - a.xp)
      .slice(0, 5);
  }, [state.users]);

  const gradeCards: {
    grade: GradeLevel;
    image: string;
    accent: string;
    tint: string;
    tagline: string;
  }[] = [
    {
      grade: 7,
      image: ACADEMY_IMAGES.grade7,
      accent: '#49C6C0',
      tint: 'rgba(73, 198, 192, 0.14)',
      tagline: 'اكتشف المادة والطاقة والكون من أول خطوة بثقة وفضول.',
    },
    {
      grade: 8,
      image: ACADEMY_IMAGES.grade8,
      accent: '#FF765E',
      tint: 'rgba(255, 118, 94, 0.14)',
      tagline: 'أتقن الجدول الدوري والغلاف الجوي والروابط الكيميائية بوضوح بصري.',
    },
    {
      grade: 9,
      image: ACADEMY_IMAGES.grade9,
      accent: '#FFC94A',
      tint: 'rgba(255, 201, 74, 0.22)',
      tagline: 'استعد للشهادة الإعدادية بفهم عميق للحركة والعدسات والوراثة.',
    },
  ];

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !senderBody.trim()) return;
    submitContactMessage({
      senderName: senderName.trim(),
      phone: senderPhone.trim(),
      grade: senderGrade,
      subject: senderSubject.trim() || 'استفسار عام',
      message: senderBody.trim(),
    });
    setContactSent(true);
    setSenderName('');
    setSenderPhone('');
    setSenderSubject('');
    setSenderBody('');
  };

  return (
    <div className="w-full overflow-x-clip">
      {/* 1. HERO SECTION */}
      <section className="relative paper-grain pt-10 pb-16 lg:pt-14 lg:pb-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Editorial Copy Column */}
            <div className="lg:col-span-6 space-y-6">
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-bold text-[#142B49]/75">
                <ScienceDoodleMark className="w-6 h-6 text-[#142B49] shrink-0" />
                <span>منصة العلوم للمرحلة الإعدادية في مصر</span>
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <span className="font-mono text-[#0E6D69] hidden sm:inline">Abeer Omar Academy</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl xl:text-[56px] font-extrabold text-[#142B49] leading-[1.18]">
                العلم مش مجرد مادة...
                <span className="block mt-1 text-[#FF765E]">العلم عالم كامل!</span>
              </h1>

              <p className="text-base sm:text-lg text-[#142B49]/80 leading-relaxed max-w-xl">
                مع أ/ عبير عمر، اكتشف أسرار الطبيعة وافهم قوانين الكون وابدأ رحلتك نحو التفوق بأسلوب يجمع بين روعة الدفتر العلمي والتجربة التفاعلية ثلاثية الأبعاد.
              </p>

              <p className="font-display text-sm sm:text-base font-bold text-[#142B49]">
                «{state.teacherProfile.slogan}»
              </p>

              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    currentUser
                      ? onNavigate(currentUser.role === 'admin' ? 'admin' : 'student')
                      : onOpenAuth('register')
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#142B49] text-white px-6 py-3.5 text-sm font-bold hover:bg-[#1E3B61] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>ابدأ رحلتك التعليمية</span>
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('home', 'courses')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white border border-[#142B49]/20 text-[#142B49] px-6 py-3.5 text-sm font-bold hover:bg-[#FFC94A]/20 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>اكتشف الكورسات</span>
                </button>

                {!currentUser && (
                  <button
                    type="button"
                    onClick={() => onOpenAuth('login')}
                    className="px-3 py-2.5 text-sm font-bold text-[#142B49] underline underline-offset-4 decoration-[#49C6C0] hover:text-[#FF765E] transition-colors cursor-pointer whitespace-nowrap self-center"
                  >
                    تسجيل الدخول
                  </button>
                )}
              </div>

              {/* Clean quiet metrics strip */}
              <div className="pt-6 border-t border-[#142B49]/10 grid grid-cols-3 gap-4 max-w-md">
                <div>
                  <p className="font-display text-2xl font-extrabold text-[#142B49] tabular-nums">3</p>
                  <p className="text-xs text-[#142B49]/65">صفوف إعدادية</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-[#142B49] tabular-nums">
                    {state.lessons.length}
                  </p>
                  <p className="text-xs text-[#142B49]/65">دروس علمية فعلية</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-[#142B49] tabular-nums">
                    {state.exams.length}
                  </p>
                  <p className="text-xs text-[#142B49]/65">اختبارات تفاعلية</p>
                </div>
              </div>
            </div>

            {/* Visual Stage: Prominent Real Teacher Portrait right beside headline + Diorama & 3D DNA */}
            <div className="lg:col-span-6 relative">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-stretch">
                {/* Featured Portrait Frame directly beside the headline */}
                <div className="sm:col-span-7 flex flex-col justify-center items-center paper-cutout-stack rounded-3xl bg-white/75 p-4 border border-[#142B49]/10 paper-shadow-soft">
                  <TeacherPortraitFrame
                    photoDataUrl={state.teacherProfile.photoDataUrl}
                    displayName={state.teacherProfile.displayName}
                  />
                </div>

                {/* Supporting Column: Science Diorama + 3D DNA */}
                <div className="sm:col-span-5 flex flex-col gap-4 justify-between">
                  <div className="rounded-2xl bg-white p-2 border border-[#142B49]/12 paper-shadow-soft">
                    <div className="relative rounded-xl overflow-hidden bg-[#FDF6E9]">
                      <SafeImage
                        src={ACADEMY_IMAGES.hero}
                        alt="مختبر علمي فني ثلاثي الأبعاد على ورق كريمي"
                        className="w-full h-[185px] object-cover"
                      />
                      <div
                        className="absolute inset-0 bg-gradient-to-t from-[#142B49]/88 via-[#142B49]/35 to-transparent pointer-events-none"
                        aria-hidden="true"
                      />
                      <div className="absolute bottom-3 right-3 left-3 space-y-2 text-white">
                        <div>
                          <p className="text-[10px] font-mono text-[#FFC94A]">SCIENCE UNIVERSE</p>
                          <p className="font-display text-sm font-extrabold leading-snug">
                            تجربة ورقية · ثلاثية الأبعاد
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onNavigate('lab')}
                          className="w-full rounded-lg bg-[#FFC94A] text-[#142B49] px-3 py-1.5 text-xs font-bold hover:bg-[#ffbe24] whitespace-nowrap cursor-pointer"
                        >
                          افتح المعمل 3D
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 rounded-2xl bg-[#142B49] border border-[#142B49]/15 overflow-hidden flex flex-col justify-between">
                    <div className="px-3.5 pt-3 flex items-center justify-between text-white">
                      <span className="font-display text-xs font-bold">مجسم DNA التفاعلي</span>
                      <span className="text-[10px] text-[#49C6C0] font-mono">3D Live</span>
                    </div>
                    <ScienceCanvas3D
                      model="dna"
                      heightClass="h-[175px]"
                      backgroundHex="#142B49"
                      testId="hero-dna-canvas"
                    />
                    <div className="px-3.5 pb-2.5 text-[10px] text-white/70">
                      اسحب المجسم لتدويره بحرية
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <TornPaperDivider topColor="var(--paper-canvas)" bottomColor="var(--paper-navy-band)" />

      {/* 2. WELCOME MANIFESTO */}
      <section className="paper-navy text-white py-16 lg:py-20">
        <ScrollReveal
          variant="fade-up"
          className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5"
        >
          <p className="font-mono text-xs tracking-wider text-[#FFC94A]">
            WELCOME TO ABEER OMAR ACADEMY
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold leading-snug">
            لأن الفهم الحقيقي يبدأ عندما ترى العلم بعينيك وتجربه بيديك
          </h2>
          <p className="text-base sm:text-lg text-white/80 leading-relaxed max-w-3xl mx-auto">
            صُممت أكاديمية أ/ عبير عمر لتكون مساحتك العلمية المتكاملة في المرحلة الإعدادية؛ دروس واضحة، ملخصات ورقية منظمة، مجسمات ثلاثية الأبعاد، اختبارات فورية، ونظام نقاط يشجعك على الاستمرار يومًا بعد يوم.
          </p>
        </ScrollReveal>
      </section>

      <TornPaperDivider topColor="var(--paper-navy-band)" bottomColor="var(--paper-canvas)" />

      {/* 3. WHY CHOOSE OUR ACADEMY (Asymmetric Bento) */}
      <section className="paper-grain py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal variant="fade-up" className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold text-[#FF765E]">لماذا أكاديمية أ/ عبير عمر؟</p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#142B49] mt-1">
                منهجية تجمع بين وضوح الشرح ومتعة الاكتشاف
              </h2>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <ScrollReveal
              variant="fade-right"
              delay={60}
              className="md:col-span-7 paper-card rounded-3xl p-8 bg-[#FFFFFF] flex flex-col justify-between gap-6"
            >
              <div className="space-y-2">
                <span className="font-mono text-xs font-semibold text-[#0E6D69]">01</span>
                <h3 className="font-display text-2xl font-extrabold text-[#142B49]">
                  فهم عميق للظاهرة قبل حفظ القانون
                </h3>
                <p className="text-sm sm:text-base text-[#142B49]/75 leading-relaxed max-w-xl">
                  كل وحدة تبدأ بسؤال من حياتك اليومية ثم شرح مرئي متدرج، تلخيص على طريقة الدفتر العلمي، ومجموعة نقاط ذهبية تسهل المراجعة ليلة الامتحان.
                </p>
              </div>
              <div className="h-2 w-full rounded-full bg-[#49C6C0]/20 overflow-hidden">
                <div className="h-full w-4/5 rounded-full bg-[#49C6C0]" />
              </div>
            </ScrollReveal>

            <ScrollReveal
              variant="fade-left"
              delay={140}
              className="md:col-span-5 rounded-3xl p-8 bg-[#FFC94A]/28 border border-[#142B49]/10 flex flex-col justify-between gap-6"
            >
              <div className="space-y-2">
                <span className="font-mono text-xs font-semibold text-[#142B49]">02</span>
                <h3 className="font-display text-2xl font-extrabold text-[#142B49]">
                  فيديوهات مجانية تعمل فورًا
                </h3>
                <p className="text-sm text-[#142B49]/80 leading-relaxed">
                  أي درس مجاني (FREE) يفتح مباشرة بدون كود تفعيل، والمدرسة وحدها تتحكم في صلاحية الدروس لحظيًا للجميع.
                </p>
              </div>
              <Play className="w-8 h-8 text-[#142B49]" aria-hidden="true" />
            </ScrollReveal>

            <ScrollReveal
              variant="fade-right"
              delay={100}
              className="md:col-span-5 rounded-3xl p-8 bg-[#B5DCA8]/30 border border-[#142B49]/10 flex flex-col justify-between gap-4"
            >
              <span className="font-mono text-xs font-semibold text-[#142B49]">03</span>
              <h3 className="font-display text-2xl font-extrabold text-[#142B49]">
                معمل علمي ثلاثي الأبعاد
              </h3>
              <p className="text-sm text-[#142B49]/80 leading-relaxed">
                مجسمات تفاعلية للحمض النووي والذرة والكواكب، مع محاكيات قانون أوم والعدسات وتجارب منزلية آمنة.
              </p>
            </ScrollReveal>

            <ScrollReveal
              variant="fade-left"
              delay={180}
              className="md:col-span-7 paper-card rounded-3xl p-8 bg-[#FFFDF8] flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <span className="font-mono text-xs font-semibold text-[#FF765E]">04</span>
                  <h3 className="font-display text-2xl font-extrabold text-[#142B49]">
                    متابعة تقدم حقيقية واختبارات بتصحيح فوري
                  </h3>
                  <p className="text-sm sm:text-base text-[#142B49]/75 leading-relaxed max-w-xl">
                    تابع الدروس المكتملة والمتبقية، واحصل على نقاط XP وشارات إنجاز تعكس جهدك الفعلي داخل الأكاديمية.
                  </p>
                </div>
                <Award className="w-9 h-9 text-[#FF765E] shrink-0" aria-hidden="true" />
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 4. ACADEMIC GRADES */}
      <section id="grades" className="py-20 bg-white border-y border-[#142B49]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal variant="fade-up" className="max-w-2xl mb-12 space-y-2">
            <p className="text-xs font-bold text-[#0E6D69]">الصفوف الدراسية</p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#142B49]">
              اختر صفك الدراسي وابدأ رحلة التفوق
            </h2>
            <p className="text-sm sm:text-base text-[#142B49]/70">
              يرى كل طالب المسار المخصص لصفه الدراسي بعد تسجيل الدخول حفاظًا على تركيزه وتنظيم رحلته التعليمية.
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
            {gradeCards.map((item, idx) => {
              const unitsCount = state.units.filter((u) => u.grade === item.grade).length;
              const progress = getGradeProgress(
                item.grade,
                state.lessons,
                currentUser?.role === 'student' && currentUser.grade === item.grade
                  ? currentUser.completedLessonIds
                  : [],
              );

              return (
                <ScrollReveal key={item.grade} variant="fade-up" delay={idx * 110} className="flex">
                  <article className="w-full rounded-3xl overflow-hidden border border-[#142B49]/12 bg-[#FFF9EF] flex flex-col justify-between paper-shadow-soft">
                    <div>
                      <div className="relative aspect-video overflow-hidden bg-[#142B49]">
                        <SafeImage
                          src={item.image}
                          alt={GRADE_LABELS[item.grade]}
                          className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-105"
                        />
                      </div>

                      <div className="p-6 space-y-4">
                        <div>
                          <p className="text-xs font-mono text-[#142B49]/60">
                            {GRADE_ENGLISH_LABELS[item.grade]}
                          </p>
                          <h3 className="font-display text-2xl font-extrabold text-[#142B49] mt-1">
                            {GRADE_LABELS[item.grade]}
                          </h3>
                        </div>

                        <p className="text-sm text-[#142B49]/80 leading-relaxed">{item.tagline}</p>

                        <div className="flex items-center gap-2 text-xs text-[#142B49]/70 tabular-nums">
                          <span>{unitsCount} وحدات دراسية</span>
                          <span aria-hidden="true">·</span>
                          <span>{progress.total} دروس</span>
                          <span aria-hidden="true">·</span>
                          <span>تقدمك: {progress.percentage}%</span>
                        </div>

                        <div className="h-2 rounded-full bg-[#142B49]/10 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${progress.percentage}%`,
                              backgroundColor: item.accent,
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="px-6 pb-6">
                      <button
                        type="button"
                        onClick={() => onOpenGrade(item.grade)}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#142B49] text-white py-3 text-sm font-bold hover:bg-[#1E3B61] transition-colors cursor-pointer"
                      >
                        <span>الدخول إلى الصف</span>
                        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. FEATURED COURSES */}
      <section id="courses" className="paper-grain py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal variant="fade-up" className="flex flex-wrap items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-bold text-[#FF765E]">الكورسات والدروس المميزة</p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#142B49] mt-1">
                تصفح أحدث الشروحات المجانية والمدفوعة
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#142B49]/8">
              {[
                { id: 'all' as const, label: 'الكل' },
                { id: 'FREE' as const, label: 'مجاني' },
                { id: 7 as const, label: 'أولى إعدادي' },
                { id: 8 as const, label: 'تانية إعدادي' },
                { id: 9 as const, label: 'تالتة إعدادي' },
              ].map((f) => (
                <button
                  key={String(f.id)}
                  type="button"
                  onClick={() => setCourseFilter(f.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                    courseFilter === f.id
                      ? 'bg-white text-[#142B49] shadow-sm'
                      : 'text-[#142B49]/70 hover:text-[#142B49]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredLessons.map((lesson, idx) => {
              const isFree = lesson.accessType === 'FREE';
              return (
                <ScrollReveal key={lesson.id} variant="fade-up" delay={(idx % 3) * 90} className="flex">
                  <article className="w-full paper-card rounded-3xl overflow-hidden flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1">
                    <div>
                      <div className="h-44 overflow-hidden bg-[#FDF6E9]">
                        <SafeImage
                          src={lesson.thumbnailUrl}
                          alt={lesson.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-5 space-y-2.5">
                        <div className="flex items-center gap-2 text-xs text-[#142B49]/65 tabular-nums">
                          <span>{GRADE_LABELS[lesson.grade]}</span>
                          <span aria-hidden="true">·</span>
                          <span>{lesson.durationMinutes} دقيقة</span>
                          <span aria-hidden="true">·</span>
                          <span className={isFree ? 'font-bold text-[#0E6D69]' : 'font-bold text-[#B33922]'}>
                            {isFree ? 'مجاني (FREE)' : 'مدفوع (PREMIUM)'}
                          </span>
                        </div>
                        <h3 className="font-display text-lg font-extrabold text-[#142B49] leading-snug">
                          {lesson.title}
                        </h3>
                        <p className="text-sm text-[#142B49]/75 line-clamp-2 leading-relaxed">
                          {lesson.description}
                        </p>
                      </div>
                    </div>
                    <div className="px-5 pb-5">
                      <button
                        type="button"
                        onClick={() => onOpenLesson(lesson.id)}
                        className={`w-full inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition-colors cursor-pointer ${
                          isFree
                            ? 'bg-[#49C6C0]/20 text-[#0B504D] hover:bg-[#49C6C0]/35'
                            : 'bg-[#142B49] text-white hover:bg-[#1E3B61]'
                        }`}
                      >
                        {isFree ? <Play className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                        <span>{isFree ? 'شاهد الدرس مجانًا' : 'افتح الدرس'}</span>
                      </button>
                    </div>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. LATEST LESSONS (Ruled Notebook Layout) */}
      <section className="py-20 bg-white border-t border-[#142B49]/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal variant="fade-up" className="mb-8 space-y-1">
            <p className="text-xs font-bold text-[#0E6D69]">أحدث الإضافات</p>
            <h2 className="font-display text-3xl font-extrabold text-[#142B49]">
              دفتر أحدث الدروس المنشورة
            </h2>
          </ScrollReveal>

          <ScrollReveal
            variant="scale-in"
            delay={80}
            className="paper-ruled rounded-3xl border border-[#142B49]/12 divide-y divide-[#142B49]/10 overflow-hidden paper-shadow-soft"
          >
            {latestLessons.map((lesson, idx) => (
              <div
                key={lesson.id}
                className="p-5 sm:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FFC94A]/8 transition-colors"
              >
                <div className="flex items-start gap-4">
                  <span className="font-mono text-sm font-semibold text-[#142B49]/45 tabular-nums pt-0.5">
                    0{idx + 1}
                  </span>
                  <div>
                    <h3 className="font-display text-base sm:text-lg font-extrabold text-[#142B49]">
                      {lesson.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#142B49]/65 mt-1 tabular-nums">
                      <span>{GRADE_LABELS[lesson.grade]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{lesson.durationMinutes} دقيقة</span>
                      <span aria-hidden="true">·</span>
                      <span>{lesson.viewsCount} مشاهدة</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-bold text-[#142B49]">
                        {lesson.accessType === 'FREE' ? 'مجاني بدون كود' : 'بكود تفعيل'}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenLesson(lesson.id)}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#142B49] hover:text-[#FF765E] whitespace-nowrap cursor-pointer shrink-0"
                >
                  <span>فتح الدرس</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            ))}
          </ScrollReveal>
        </div>
      </section>

      {/* 7. INTERACTIVE SCIENCE LAB SPOTLIGHT */}
      <section className="paper-navy text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <ScrollReveal variant="fade-right" className="lg:col-span-5 space-y-5">
              <p className="font-mono text-xs text-[#FFC94A]">INTERACTIVE SCIENCE LAB</p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight">
                اكتشف العلوم بنفسك داخل المعمل التفاعلي
              </h2>
              <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                تجارب بصرية آمنة تمامًا لطلاب المرحلة الإعدادية: عالم الأحياء ومكونات الخلية، التوزيع الإلكتروني، قانون أوم، العدسات، الفضاء، ومجسمات 3D قابلة للتدوير.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('lab')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#FFC94A] text-[#142B49] px-6 py-3.5 text-sm font-bold hover:bg-[#ffbe24] transition-colors cursor-pointer"
              >
                <FlaskConical className="w-4 h-4" />
                <span>دخول المعمل العلمي</span>
              </button>
            </ScrollReveal>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <ScrollReveal
                variant="scale-in"
                delay={80}
                className="rounded-3xl overflow-hidden border border-white/15 bg-white/5"
              >
                <SafeImage
                  src={ACADEMY_IMAGES.cell}
                  alt="عالم الأحياء ومقطع الخلية"
                  className="w-full h-52 object-cover"
                />
                <div className="p-4">
                  <h3 className="font-display font-bold text-lg">عالم الأحياء والخلية</h3>
                  <p className="text-xs text-white/70 mt-1">استكشاف عضيّات الخلية ووظيفة كل جزء</p>
                </div>
              </ScrollReveal>
              <ScrollReveal
                variant="scale-in"
                delay={180}
                className="rounded-3xl overflow-hidden border border-white/15 bg-white/5"
              >
                <SafeImage
                  src={ACADEMY_IMAGES.cosmos}
                  alt="استكشاف الفضاء والمجموعة الشمسية"
                  className="w-full h-52 object-cover"
                />
                <div className="p-4">
                  <h3 className="font-display font-bold text-lg">استكشاف الفضاء والكون</h3>
                  <p className="text-xs text-white/70 mt-1">المدارات الكوكبية والجاذبية الشمسية</p>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {/* 8. EXAMS & MINI CHALLENGE */}
      <section className="paper-grain py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <ScrollReveal variant="fade-right" className="lg:col-span-5 space-y-4">
              <p className="text-xs font-bold text-[#FF765E]">الاختبارات والتحديات</p>
              <h2 className="font-display text-3xl font-extrabold text-[#142B49]">
                اختبر فهمك في ثوانٍ مع التصحيح التلقائي
              </h2>
              <p className="text-sm sm:text-base text-[#142B49]/75 leading-relaxed">
                جرّب هذا السؤال السريع الآن، ثم ادخل لوحة الطالب لحل اختبارات الدروس والوحدات والامتحانات الشاملة وكسب نقاط XP.
              </p>
              <button
                type="button"
                onClick={() => (currentUser ? onNavigate('student') : onOpenAuth('login'))}
                className="inline-flex items-center gap-2 rounded-xl bg-[#142B49] text-white px-5 py-3 text-sm font-bold hover:bg-[#1E3B61] cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>الذهاب لكل الاختبارات</span>
              </button>
            </ScrollReveal>

            <ScrollReveal
              variant="fade-left"
              delay={120}
              className="lg:col-span-7 paper-card rounded-3xl p-6 sm:p-8 space-y-5"
            >
              <div className="text-xs font-bold text-[#0E6D69]">تحدي سريع · الصف الأول والثاني الإعدادي</div>
              <h3 className="font-display text-xl font-extrabold text-[#142B49]">
                ما الذي يحدث لجسم كثافته 0.7 جم/سم³ عند وضعه في ماء نقي كثافته 1 جم/سم³؟
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  'يغوص إلى قاع الإناء',
                  'يطفو فوق سطح الماء',
                  'يذوب فورًا في الماء',
                  'لا يتأثر بالكثافة',
                ].map((opt, idx) => {
                  const chosen = miniQuizAnswer === idx;
                  const isCorrect = idx === 1;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setMiniQuizAnswer(idx)}
                      className={`text-right px-4 py-3.5 rounded-xl border text-sm font-bold transition-colors cursor-pointer ${
                        chosen
                          ? isCorrect
                            ? 'bg-[#B5DCA8]/40 border-[#2F7A29] text-[#142B49]'
                            : 'bg-[#FF765E]/20 border-[#C7381D] text-[#142B49]'
                          : 'bg-[#FFF9EF] border-[#142B49]/15 hover:border-[#49C6C0]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {miniQuizAnswer !== null && (
                <p className="text-sm font-medium text-[#142B49] rounded-xl bg-[#FDF6E9] p-3.5 border border-[#142B49]/10">
                  {miniQuizAnswer === 1
                    ? 'إجابة صحيحة! لأن كثافة الجسم (0.7) أقل من كثافة الماء (1)، فإنه يطفو فوق السطح.'
                    : 'حاول مرة أخرى: قارن بين كثافة الجسم وكثافة الماء. الأقل كثافة يطفو!'}
                </p>
              )}
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 9 & 10. STUDENT ACHIEVEMENTS & HALL OF FAME */}
      <section id="hall-of-fame" className="py-20 bg-white border-y border-[#142B49]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <ScrollReveal variant="fade-right" className="lg:col-span-5 space-y-5">
            <p className="text-xs font-bold text-[#0E6D69]">الإنجازات ونظام التحفيز</p>
            <h2 className="font-display text-3xl font-extrabold text-[#142B49]">
              رحلتك العلمية لها نقاط وشارات حقيقية
            </h2>
            <p className="text-sm text-[#142B49]/75 leading-relaxed">
              تعتمد نقاط XP والشارات على نشاطك الفعلي داخل المنصة: إكمال الدروس، تسليم الواجبات، واجتياز الاختبارات بنجاح.
            </p>
            <div className="grid grid-cols-2 gap-4 pt-2">
              {[
                { label: 'إكمال درس', val: '+40 XP' },
                { label: 'تسليم واجب', val: '+30 XP' },
                { label: 'اجتياز اختبار', val: 'حتى +60 XP' },
                { label: 'تفعيل كود', val: '+20 XP' },
              ].map((row) => (
                <div key={row.label} className="rounded-2xl bg-[#FFF9EF] border border-[#142B49]/10 p-4">
                  <p className="text-xs text-[#142B49]/65">{row.label}</p>
                  <p className="font-mono text-lg font-semibold text-[#142B49] tabular-nums mt-1">
                    {row.val}
                  </p>
                </div>
              ))}
            </div>
          </ScrollReveal>

          <ScrollReveal variant="fade-left" delay={120} className="lg:col-span-7 paper-card rounded-3xl p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-2.5">
                <Trophy className="w-6 h-6 text-[#FFC94A]" aria-hidden="true" />
                <h3 className="font-display text-2xl font-extrabold text-[#142B49]">
                  لوحة الشرف الحالية
                </h3>
              </div>
              <span className="text-xs text-[#142B49]/60">مرتبة وفق نقاط XP الفعلية</span>
            </div>

            <div className="divide-y divide-[#142B49]/10">
              {leaderboard.map((stu, idx) => (
                <div key={stu.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-mono font-bold ${
                        idx === 0
                          ? 'bg-[#FFC94A] text-[#142B49]'
                          : idx === 1
                            ? 'bg-[#49C6C0]/30 text-[#142B49]'
                            : 'bg-[#142B49]/8 text-[#142B49]'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div>
                      <p className="font-display font-bold text-[#142B49] text-sm sm:text-base">
                        {stu.fullName}
                      </p>
                      <p className="text-xs text-[#142B49]/60">
                        {GRADE_LABELS[stu.grade]} · {stu.completedLessonIds.length} دروس مكتملة
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-sm font-semibold text-[#142B49] tabular-nums">
                    {stu.xp} XP
                  </span>
                </div>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 11. MEET ABEER OMAR */}
      <section id="about" className="paper-grain py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <ScrollReveal variant="scale-in" className="lg:col-span-4 flex justify-center">
              <TeacherPortraitFrame
                photoDataUrl={state.teacherProfile.photoDataUrl}
                displayName={state.teacherProfile.displayName}
              />
            </ScrollReveal>

            <ScrollReveal variant="fade-left" delay={120} className="lg:col-span-8 space-y-6">
              <div>
                <p className="text-xs font-bold text-[#FF765E]">تعرف على المعلمة</p>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#142B49] mt-1">
                  تعرف على {state.teacherProfile.displayName}
                </h2>
                <p className="text-sm font-mono text-[#142B49]/60 mt-1">
                  {state.teacherProfile.englishName}
                </p>
              </div>

              <p className="text-base text-[#142B49]/85 leading-relaxed">
                {state.teacherProfile.bio}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="paper-card rounded-2xl p-5 space-y-2">
                  <h3 className="font-display text-base font-extrabold text-[#142B49]">
                    الرسالة التعليمية
                  </h3>
                  <p className="text-sm text-[#142B49]/75 leading-relaxed">
                    {state.teacherProfile.mission}
                  </p>
                </div>
                <div className="paper-card rounded-2xl p-5 space-y-2">
                  <h3 className="font-display text-base font-extrabold text-[#142B49]">
                    فلسفة التدريس
                  </h3>
                  <p className="text-sm text-[#142B49]/75 leading-relaxed">
                    {state.teacherProfile.philosophy}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm text-[#142B49]/80">
                <div>
                  <h4 className="font-display font-bold text-[#142B49] mb-2">المؤهلات العلمية</h4>
                  <ul className="space-y-1.5 list-disc list-inside">
                    {state.teacherProfile.qualifications.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-display font-bold text-[#142B49] mb-2">الخبرات التدريسية</h4>
                  <ul className="space-y-1.5 list-disc list-inside">
                    {state.teacherProfile.experiences.map((exp) => (
                      <li key={exp}>{exp}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 12. TEACHER MESSAGES */}
      <section className="py-20 bg-white border-y border-[#142B49]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal variant="fade-up" className="mb-10">
            <p className="text-xs font-bold text-[#0E6D69]">رسالة من مس عبير عمر</p>
            <h2 className="font-display text-3xl font-extrabold text-[#142B49] mt-1">
              توجيهات وإعلانات الأكاديمية
            </h2>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {state.teacherMessages.slice(0, 3).map((msg, idx) => (
              <ScrollReveal key={msg.id} variant="fade-up" delay={idx * 100} className="flex">
                <article className="w-full rounded-3xl bg-[#FFF9EF] border border-[#142B49]/12 p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <p className="text-xs text-[#142B49]/60">
                      {msg.targetGrade === 'all' ? 'لجميع الصفوف' : GRADE_LABELS[msg.targetGrade]}
                    </p>
                    <h3 className="font-display text-lg font-extrabold text-[#142B49]">{msg.title}</h3>
                    <p className="text-sm text-[#142B49]/80 leading-relaxed">{msg.body}</p>
                  </div>
                  <p className="text-xs text-[#142B49]/50 tabular-nums">
                    {new Date(msg.createdAt).toLocaleDateString('ar-EG')}
                  </p>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 13. TESTIMONIALS */}
      <section className="paper-grain py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal variant="fade-up" className="mb-10">
            <p className="text-xs font-bold text-[#FF765E]">آراء الطلاب وأولياء الأمور</p>
            <h2 className="font-display text-3xl font-extrabold text-[#142B49] mt-1">
              مساحة مخصصة للشهادات الحقيقية
            </h2>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {state.testimonials.map((t, idx) => (
              <ScrollReveal key={t.id} variant="fade-up" delay={idx * 100} className="flex">
                <blockquote className="w-full paper-card rounded-3xl p-6 flex flex-col justify-between gap-5">
                  <p className="text-sm leading-relaxed text-[#142B49]/85">{t.quote}</p>
                  <footer className="pt-3 border-t border-[#142B49]/10">
                    <p className="font-display font-bold text-sm text-[#142B49]">{t.studentName}</p>
                    <p className="text-xs text-[#142B49]/60">{t.gradeLabel}</p>
                  </footer>
                </blockquote>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 14. FAQ */}
      <section className="py-20 bg-white border-t border-[#142B49]/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal variant="fade-up" className="text-center mb-10">
            <p className="text-xs font-bold text-[#0E6D69]">الأسئلة الشائعة</p>
            <h2 className="font-display text-3xl font-extrabold text-[#142B49] mt-1">
              إجابات سريعة لكل استفساراتك
            </h2>
          </ScrollReveal>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <ScrollReveal key={faq.q} variant="fade-up" delay={idx * 70}>
                  <div className="rounded-2xl border border-[#142B49]/12 bg-[#FFF9EF] overflow-hidden">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full px-6 py-4 flex items-center justify-between gap-4 text-right font-display font-bold text-[#142B49] cursor-pointer"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`w-5 h-5 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 text-sm text-[#142B49]/80 leading-relaxed">
                        {faq.a}
                      </div>
                    )}
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 15. CONTACT SECTION */}
      <section id="contact" className="paper-grain py-20 border-t border-[#142B49]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <ScrollReveal variant="fade-right" className="lg:col-span-5 space-y-5">
            <p className="text-xs font-bold text-[#FF765E]">تواصل معنا</p>
            <h2 className="font-display text-3xl font-extrabold text-[#142B49]">
              نسعد بالإجابة عن جميع استفساراتك
            </h2>
            <p className="text-sm text-[#142B49]/75 leading-relaxed">
              جميع بيانات التواصل قابلة للتحديث مباشرة من لوحة الإدارة الخاصة بالمدرسة.
            </p>

            <div className="space-y-3 text-sm text-[#142B49]/85 pt-2">
              <div className="flex items-center gap-3">
                <MessageCircle className="w-5 h-5 text-[#49C6C0] shrink-0" />
                <span>{state.contactSettings.phoneDisplay}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-[#FF765E] shrink-0" />
                <span>{state.contactSettings.email}</span>
              </div>
              <p className="text-xs text-[#142B49]/65 pt-2">
                {state.contactSettings.locationNote}
              </p>
              <p className="text-xs text-[#142B49]/65">
                {state.contactSettings.workingHours}
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal variant="fade-left" delay={120} className="lg:col-span-7 paper-card rounded-3xl p-6 sm:p-8">
            {contactSent ? (
              <div className="text-center py-8 space-y-3">
                <p className="font-display text-2xl font-extrabold text-[#0E6D69]">
                  تم استلام رسالتك بنجاح!
                </p>
                <p className="text-sm text-[#142B49]/75">
                  شكرًا لتواصلك مع أكاديمية أ/ عبير عمر. يمكنك إرسال رسالة أخرى في أي وقت.
                </p>
                <button
                  type="button"
                  onClick={() => setContactSent(false)}
                  className="rounded-xl bg-[#142B49] text-white px-5 py-2.5 text-sm font-bold cursor-pointer"
                >
                  إرسال رسالة جديدة
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="c-name" className="block text-sm font-bold mb-1">
                      الاسم بالكامل
                    </label>
                    <input
                      id="c-name"
                      type="text"
                      required
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      className="w-full rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-phone" className="block text-sm font-bold mb-1">
                      رقم الهاتف / واتساب
                    </label>
                    <input
                      id="c-phone"
                      type="tel"
                      value={senderPhone}
                      onChange={(e) => setSenderPhone(e.target.value)}
                      className="w-full rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-4 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="c-grade" className="block text-sm font-bold mb-1">
                      الصف الدراسي
                    </label>
                    <select
                      id="c-grade"
                      value={senderGrade}
                      onChange={(e) => setSenderGrade(e.target.value)}
                      className="w-full rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-3 py-2.5 text-sm"
                    >
                      <option>الصف الأول الإعدادي</option>
                      <option>الصف الثاني الإعدادي</option>
                      <option>الصف الثالث الإعدادي</option>
                      <option>ولي أمر</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="c-subj" className="block text-sm font-bold mb-1">
                      الموضوع
                    </label>
                    <input
                      id="c-subj"
                      type="text"
                      value={senderSubject}
                      onChange={(e) => setSenderSubject(e.target.value)}
                      placeholder="استفسار عن الدروس أو الأكواد"
                      className="w-full rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-4 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="c-msg" className="block text-sm font-bold mb-1">
                    الرسالة
                  </label>
                  <textarea
                    id="c-msg"
                    rows={4}
                    required
                    value={senderBody}
                    onChange={(e) => setSenderBody(e.target.value)}
                    placeholder="اكتب رسالتك هنا..."
                    className="w-full rounded-xl border border-[#142B49]/20 bg-[#FFF9EF] px-4 py-2.5 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#142B49] text-white px-6 py-3 text-sm font-bold hover:bg-[#1E3B61] cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>إرسال الرسالة</span>
                </button>
              </form>
            )}
          </ScrollReveal>
        </div>
      </section>

      {/* 16. PREMIUM FOOTER */}
      <footer className="paper-navy text-white py-14">
        <ScrollReveal variant="fade-up" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-10 border-b border-white/15">
            <div className="space-y-3">
              <div className="group inline-flex items-center gap-3">
                <AcademyLogo tone="light" className="w-11 h-11 shrink-0 rounded-[14px]" />
                <p className="font-display text-2xl font-extrabold">أكاديمية عبير عمر</p>
              </div>
              <p className="text-sm text-white/75 leading-relaxed">
                منصة أ/ عبير عمر التعليمية للعلوم — المرحلة الإعدادية في جمهورية مصر العربية.
              </p>
              <p className="text-sm font-bold text-[#FFC94A]">«{state.teacherProfile.slogan}»</p>
            </div>
            <div className="space-y-2 text-sm">
              <p className="font-display font-bold text-white mb-3">روابط سريعة</p>
              <button type="button" onClick={() => onNavigate('home', 'grades')} className="block text-white/75 hover:text-white cursor-pointer">
                الصفوف الدراسية
              </button>
              <button type="button" onClick={() => onNavigate('home', 'courses')} className="block text-white/75 hover:text-white cursor-pointer">
                الكورسات والدروس
              </button>
              <button type="button" onClick={() => onNavigate('lab')} className="block text-white/75 hover:text-white cursor-pointer">
                المعمل العلمي التفاعلي
              </button>
              <button type="button" onClick={() => onNavigate('home', 'about')} className="block text-white/75 hover:text-white cursor-pointer">
                عن أ/ عبير عمر
              </button>
            </div>
            <div className="space-y-2 text-sm">
              <p className="font-display font-bold text-white mb-3">الحساب</p>
              <button type="button" onClick={() => onOpenAuth('login')} className="block text-white/75 hover:text-white cursor-pointer">
                تسجيل الدخول
              </button>
              <button type="button" onClick={() => onOpenAuth('register')} className="block text-white/75 hover:text-white cursor-pointer">
                إنشاء حساب طالب
              </button>
              <button type="button" onClick={() => onNavigate('home', 'contact')} className="block text-white/75 hover:text-white cursor-pointer">
                تواصل معنا
              </button>
            </div>
          </div>
          <div className="pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-white/60">
            <span>© {new Date().getFullYear()} Abeer Omar Academy — Science. Discovery. Excellence.</span>
            <span>نسخة تجربة محلية محفوظة على متصفحك</span>
          </div>
        </ScrollReveal>
      </footer>
    </div>
  );
};
