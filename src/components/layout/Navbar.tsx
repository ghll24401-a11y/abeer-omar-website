import React, { useEffect, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useAcademy } from '../../context/AcademyContext';
import { ACADEMY_IMAGES } from '../../data/seedData';
import type { AppView } from '../../types/academy';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView, sectionId?: string) => void;
  onOpenAuth: (mode?: 'login' | 'register') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeView, onNavigate, onOpenAuth }) => {
  const { currentUser, theme, toggleTheme } = useAcademy();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)));
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, [activeView]);

  const navItems: { label: string; view: AppView; sectionId?: string }[] = [
    { label: 'الرئيسية', view: 'home' },
    { label: 'الصفوف', view: 'home', sectionId: 'grades' },
    { label: 'الكورسات', view: 'home', sectionId: 'courses' },
    { label: 'المعمل العلمي', view: 'lab' },
    { label: 'تواصل معنا', view: 'home', sectionId: 'contact' },
  ];

  const handleNav = (view: AppView, sectionId?: string) => {
    setMobileOpen(false);
    onNavigate(view, sectionId);
  };

  const handlePrimaryAction = () => {
    setMobileOpen(false);
    if (!currentUser) {
      onOpenAuth('login');
      return;
    }
    onNavigate(currentUser.role === 'admin' ? 'admin' : 'student');
  };

  return (
    <header className="sticky top-0 z-40 w-full px-3 sm:px-6 lg:px-8 pt-3 pointer-events-none">
      <div className="pointer-events-auto relative overflow-hidden max-w-7xl mx-auto rounded-[24px] sm:rounded-[28px] bg-[#FFFFFF]/95 backdrop-blur-md border border-[#142B49]/12 paper-shadow-soft px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Custom Brand Wordmark Logo */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          aria-label="أكاديمية أ/ عبير عمر - الرئيسية"
          className="brand-logo-chip group flex items-center shrink-0 cursor-pointer transition-transform duration-200 hover:scale-[1.03]"
        >
          <span className="relative flex items-center justify-center w-[112px] h-12 sm:w-[136px] sm:h-[52px] overflow-hidden">
            <img
              src={ACADEMY_IMAGES.brandLogo}
              alt="أ/ عبير عمر أكاديمي"
              className="w-full h-full object-contain scale-[1.42] mix-blend-multiply select-none"
            />
          </span>
        </button>

        {/* Subtle bottom scroll progress line inside rounded card */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 inset-x-0 h-[2.5px] bg-[#142B49]/5 pointer-events-none"
        >
          <div
            className="h-full bg-gradient-to-l from-[#FF765E] via-[#FFC94A] to-[#49C6C0] transition-[width] duration-150 ease-out"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>

        {/* Zone 2: 5 Concise single-line RTL nav links */}
        <nav aria-label="التنقل الرئيسي" className="hidden lg:flex items-center gap-7">
          {navItems.map((item) => {
            const isActive =
              (item.view === 'lab' && activeView === 'lab') ||
              (item.view === 'home' && !item.sectionId && activeView === 'home');
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNav(item.view, item.sectionId)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isActive
                    ? 'text-[#142B49] font-bold after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:bg-[#FF765E]'
                    : 'text-[#142B49]/75 hover:text-[#142B49]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme Toggle + Primary Action + Mobile Menu Toggle */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
            title={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
            className="inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-2xl border border-[#142B49]/15 bg-[#FFF9EF] text-[#142B49] hover:border-[#49C6C0] hover:text-[#FF765E] transition-colors cursor-pointer shrink-0"
          >
            {theme === 'dark' ? (
              <Sun className="w-[18px] h-[18px] text-[#FFC94A]" aria-hidden="true" />
            ) : (
              <Moon className="w-[18px] h-[18px]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={handlePrimaryAction}
            className="hidden sm:inline-flex items-center justify-center rounded-2xl bg-[#142B49] text-white px-5 py-2.5 text-sm font-bold hover:bg-[#1E3B61] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {!currentUser
              ? 'تسجيل الدخول'
              : currentUser.role === 'admin'
                ? 'لوحة الإدارة'
                : 'لوحة الطالب'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-2xl border border-[#142B49]/15 bg-[#FFF9EF] text-[#142B49] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="pointer-events-auto lg:hidden max-w-7xl mx-auto mt-2 rounded-[24px] border border-[#142B49]/12 bg-[#FFFFFF] paper-shadow-soft px-4 py-4 space-y-2 animate-fade-in-up">
          <nav aria-label="قائمة الهاتف" className="flex flex-col gap-1">
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNav(item.view, item.sectionId)}
                className="w-full text-right px-4 py-3 rounded-xl text-base font-medium text-[#142B49] hover:bg-[#142B49]/5 cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNav('home', 'about')}
              className="w-full text-right px-4 py-3 rounded-xl text-base font-medium text-[#142B49] hover:bg-[#142B49]/5 cursor-pointer"
            >
              عن أ/ عبير عمر
            </button>
            <button
              type="button"
              onClick={() => handleNav('home', 'hall-of-fame')}
              className="w-full text-right px-4 py-3 rounded-xl text-base font-medium text-[#142B49] hover:bg-[#142B49]/5 cursor-pointer"
            >
              المتفوقون
            </button>
          </nav>
          <div className="pt-2 border-t border-[#142B49]/10">
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="w-full rounded-2xl bg-[#142B49] text-white px-5 py-3 text-sm font-bold hover:bg-[#1E3B61] cursor-pointer"
            >
              {!currentUser
                ? 'تسجيل الدخول / إنشاء حساب'
                : currentUser.role === 'admin'
                  ? 'الدخول للوحة الإدارة'
                  : 'الدخول للوحة الطالب'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
