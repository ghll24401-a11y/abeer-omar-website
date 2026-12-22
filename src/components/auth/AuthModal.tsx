import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, KeyRound, ShieldCheck, UserPlus, X } from 'lucide-react';
import { useAcademy } from '../../context/AcademyContext';
import {
  DEMO_ADMIN_EMAIL,
  DEMO_ADMIN_PASS,
  DEMO_STUDENT_EMAIL,
  DEMO_STUDENT_PASS,
} from '../../data/seedData';
import type { GradeLevel } from '../../types/academy';

interface AuthModalProps {
  open: boolean;
  initialMode?: 'login' | 'register';
  onClose: () => void;
  onSuccess: (role: 'student' | 'admin') => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  initialMode = 'login',
  onClose,
  onSuccess,
}) => {
  const { login, registerStudent, resetPasswordPreview } = useAcademy();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  // Login fields
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  // Register fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [regPass, setRegPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [grade, setGrade] = useState<GradeLevel>(7);

  // Reset fields
  const [resetId, setResetId] = useState('');
  const [newPass, setNewPass] = useState('');

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setError(null);
      setInfoMsg(null);
    }
  }, [open, initialMode]);

  if (!open) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = login(identifier, password);
    if (!res.ok) {
      setError(res.error || 'تعذر تسجيل الدخول.');
      return;
    }
    onSuccess(res.role || 'student');
    onClose();
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = registerStudent({
      fullName,
      phone,
      email,
      password: regPass,
      confirmPassword: confirmPass,
      grade,
    });
    if (!res.ok) {
      setError(res.error || 'تعذر إنشاء الحساب.');
      return;
    }
    onSuccess('student');
    onClose();
  };

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);
    const res = resetPasswordPreview(resetId, newPass);
    if (!res.ok) {
      setError(res.error || 'تعذر تحديث كلمة المرور.');
      return;
    }
    setInfoMsg('تم تحديث كلمة المرور بنجاح! يمكنك تسجيل الدخول الآن.');
    setIdentifier(resetId);
    setPassword('');
    setMode('login');
  };

  const fillDemo = (role: 'student' | 'admin') => {
    setError(null);
    setMode('login');
    if (role === 'student') {
      setIdentifier(DEMO_STUDENT_EMAIL);
      setPassword(DEMO_STUDENT_PASS);
    } else {
      setIdentifier(DEMO_ADMIN_EMAIL);
      setPassword(DEMO_ADMIN_PASS);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#142B49]/65 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="relative w-full max-w-lg rounded-2xl bg-[#FFF9EF] border border-[#142B49]/15 paper-shadow-soft overflow-hidden my-auto animate-fade-in-up">
        <div className="bg-[#142B49] text-white px-6 py-5 flex items-center justify-between gap-4">
          <div>
            <h2 id="auth-modal-title" className="font-display text-xl font-extrabold">
              {mode === 'login'
                ? 'تسجيل الدخول إلى الأكاديمية'
                : mode === 'register'
                  ? 'إنشاء حساب طالب جديد'
                  : 'استعادة كلمة المرور'}
            </h2>
            <p className="text-xs text-white/75 mt-1">
              وضع التجربة المحلية — البيانات محفوظة على متصفحك فقط بدون قاعدة بيانات خارجية
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة تسجيل الدخول"
            className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Segmented mode switch */}
          {mode !== 'forgot' && (
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#142B49]/8">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`py-2.5 px-3 text-sm font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'login'
                    ? 'bg-white text-[#142B49] shadow-sm'
                    : 'text-[#142B49]/70 hover:text-[#142B49]'
                }`}
              >
                تسجيل الدخول
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                }}
                className={`py-2.5 px-3 text-sm font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'register'
                    ? 'bg-white text-[#142B49] shadow-sm'
                    : 'text-[#142B49]/70 hover:text-[#142B49]'
                }`}
              >
                حساب طالب جديد
              </button>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-[#FF765E]/12 border border-[#FF765E]/40 text-[#9B2915] px-4 py-3 text-sm font-medium"
            >
              {error}
            </div>
          )}
          {infoMsg && (
            <div className="rounded-xl bg-[#49C6C0]/15 border border-[#49C6C0]/40 text-[#0F5552] px-4 py-3 text-sm font-medium">
              {infoMsg}
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="login-id" className="block text-sm font-bold text-[#142B49] mb-1.5">
                  رقم الهاتف أو البريد الإلكتروني
                </label>
                <input
                  id="login-id"
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="مثال: 01012345678 أو student@academy.local"
                  className="w-full rounded-xl border border-[#142B49]/20 bg-white px-4 py-3 text-sm focus:border-[#49C6C0] focus:ring-2 focus:ring-[#49C6C0]/25"
                />
              </div>

              <div>
                <label htmlFor="login-pass" className="block text-sm font-bold text-[#142B49] mb-1.5">
                  كلمة المرور
                </label>
                <div className="relative">
                  <input
                    id="login-pass"
                    type={showPass ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="أدخل كلمة المرور"
                    className="w-full rounded-xl border border-[#142B49]/20 bg-white px-4 py-3 pl-11 text-sm focus:border-[#49C6C0] focus:ring-2 focus:ring-[#49C6C0]/25"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#142B49]/55 hover:text-[#142B49] cursor-pointer"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setMode('forgot');
                    setError(null);
                    setResetId(identifier);
                  }}
                  className="font-bold text-[#142B49]/75 hover:text-[#FF765E] cursor-pointer"
                >
                  نسيت كلمة المرور؟
                </button>
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="font-bold text-[#0E6D69] hover:underline cursor-pointer"
                >
                  إنشاء حساب جديد
                </button>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-[#142B49] text-white py-3.5 text-sm font-bold hover:bg-[#1E3B61] transition-colors cursor-pointer"
              >
                دخول إلى الحساب
              </button>

              {/* Quick preview fill controls for testing both roles */}
              <div className="pt-4 border-t border-[#142B49]/10 space-y-2.5">
                <p className="text-xs font-bold text-[#142B49]/70">
                  تعبئة سريعة لحسابات التجربة المحلية:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => fillDemo('student')}
                    className="flex items-center justify-center gap-2 rounded-xl border border-[#49C6C0]/45 bg-[#49C6C0]/10 px-3 py-2.5 text-xs font-bold text-[#0E5653] hover:bg-[#49C6C0]/20 cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>تعبئة حساب طالب (أولى إعدادي)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemo('admin')}
                    className="flex items-center justify-center gap-2 rounded-xl border border-[#FF765E]/45 bg-[#FF765E]/10 px-3 py-2.5 text-xs font-bold text-[#8E2B18] hover:bg-[#FF765E]/20 cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>تعبئة حساب المعلمة (الإدارة)</span>
                  </button>
                </div>
              </div>
            </form>
          )}

          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <label htmlFor="reg-name" className="block text-sm font-bold text-[#142B49] mb-1">
                  اسم الطالب بالكامل
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="الاسم الثلاثي"
                  className="w-full rounded-xl border border-[#142B49]/20 bg-white px-4 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="reg-phone" className="block text-sm font-bold text-[#142B49] mb-1">
                    رقم الهاتف
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="010xxxxxxxx"
                    className="w-full rounded-xl border border-[#142B49]/20 bg-white px-4 py-2.5 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="reg-grade" className="block text-sm font-bold text-[#142B49] mb-1">
                    الصف الدراسي
                  </label>
                  <select
                    id="reg-grade"
                    value={grade}
                    onChange={(e) => setGrade(Number(e.target.value) as GradeLevel)}
                    className="w-full rounded-xl border border-[#142B49]/20 bg-white px-3 py-2.5 text-sm"
                  >
                    <option value={7}>الصف الأول الإعدادي</option>
                    <option value={8}>الصف الثاني الإعدادي</option>
                    <option value={9}>الصف الثالث الإعدادي</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="reg-email" className="block text-sm font-bold text-[#142B49] mb-1">
                  البريد الإلكتروني (اختياري)
                </label>
                <input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-[#142B49]/20 bg-white px-4 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="reg-pass" className="block text-sm font-bold text-[#142B49] mb-1">
                    كلمة المرور
                  </label>
                  <input
                    id="reg-pass"
                    type="password"
                    required
                    value={regPass}
                    onChange={(e) => setRegPass(e.target.value)}
                    placeholder="6 أحرف على الأقل"
                    className="w-full rounded-xl border border-[#142B49]/20 bg-white px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="reg-confirm" className="block text-sm font-bold text-[#142B49] mb-1">
                    تأكيد كلمة المرور
                  </label>
                  <input
                    id="reg-confirm"
                    type="password"
                    required
                    value={confirmPass}
                    onChange={(e) => setConfirmPass(e.target.value)}
                    placeholder="أعد كتابة كلمة المرور"
                    className="w-full rounded-xl border border-[#142B49]/20 bg-white px-4 py-2.5 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-[#FF765E] text-white py-3.5 text-sm font-bold hover:bg-[#EA654D] transition-colors cursor-pointer"
              >
                إنشاء حساب الطالب وبدء الرحلة
              </button>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleReset} className="space-y-4">
              <div className="flex items-start gap-2.5 rounded-xl bg-[#FFC94A]/20 border border-[#FFC94A]/45 px-4 py-3 text-xs text-[#142B49]">
                <KeyRound className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  في وضع التجربة المحلية يمكنك إعادة تعيين كلمة المرور مباشرة بإدخال الهاتف أو البريد المسجل.
                </span>
              </div>
              <div>
                <label htmlFor="reset-id" className="block text-sm font-bold text-[#142B49] mb-1.5">
                  رقم الهاتف أو البريد الإلكتروني المسجل
                </label>
                <input
                  id="reset-id"
                  type="text"
                  required
                  value={resetId}
                  onChange={(e) => setResetId(e.target.value)}
                  className="w-full rounded-xl border border-[#142B49]/20 bg-white px-4 py-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="reset-pass" className="block text-sm font-bold text-[#142B49] mb-1.5">
                  كلمة المرور الجديدة
                </label>
                <input
                  id="reset-pass"
                  type="password"
                  required
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="6 أحرف أو أرقام على الأقل"
                  className="w-full rounded-xl border border-[#142B49]/20 bg-white px-4 py-3 text-sm"
                />
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-[#142B49] text-white py-3 text-sm font-bold hover:bg-[#1E3B61] cursor-pointer"
                >
                  حفظ كلمة المرور الجديدة
                </button>
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="px-4 py-3 rounded-xl border border-[#142B49]/20 text-sm font-bold text-[#142B49] hover:bg-white cursor-pointer"
                >
                  رجوع
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
