import React, { useState } from 'react';
import { Camera, FlaskConical, Upload } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackColor?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
  fallbackColor = '#142B49',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 p-6 text-center ${className}`}
        style={{
          background: `radial-gradient(circle at 30% 20%, rgba(73,198,192,0.22), transparent 60%), radial-gradient(circle at 80% 80%, rgba(255,201,74,0.2), transparent 60%), ${fallbackColor}`,
        }}
      >
        <FlaskConical className="w-8 h-8 text-[#FFF9EF]/85" aria-hidden="true" />
        <span className="text-sm font-medium text-[#FFF9EF]/90">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const TornPaperDivider: React.FC<{
  topColor?: string;
  bottomColor?: string;
  flip?: boolean;
}> = ({ topColor = 'var(--paper-canvas)', bottomColor = 'var(--paper-navy-band)', flip = false }) => (
  <div
    className={`w-full overflow-hidden leading-none select-none pointer-events-none ${flip ? 'rotate-180' : ''}`}
    style={{ backgroundColor: topColor }}
    aria-hidden="true"
  >
    <svg
      viewBox="0 0 1440 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-7 sm:h-10 block"
      preserveAspectRatio="none"
    >
      <path
        d="M0 18L36 22L78 11L122 25L168 14L214 27L262 12L318 24L370 10L424 23L478 15L530 28L586 11L642 22L698 13L754 26L812 12L868 25L922 14L978 27L1034 11L1090 24L1148 13L1204 26L1260 12L1318 23L1376 14L1440 21V44H0V18Z"
        fill={bottomColor}
      />
    </svg>
  </div>
);

export const ScienceDoodleMark: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <ellipse cx="32" cy="32" rx="26" ry="10" transform="rotate(-30 32 32)" stroke="currentColor" strokeWidth="1.6" />
    <ellipse cx="32" cy="32" rx="26" ry="10" transform="rotate(30 32 32)" stroke="currentColor" strokeWidth="1.6" />
    <ellipse cx="32" cy="32" rx="26" ry="10" transform="rotate(90 32 32)" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="32" cy="32" r="4.5" fill="#FF765E" />
  </svg>
);

interface AcademyLogoProps {
  className?: string;
  tone?: 'dark' | 'light';
}

/**
 * Official geometric emblem for Abeer Omar Academy:
 * combines dual atomic orbits, coral nucleus spark, and an open discovery book
 * inside a soft-curved Midnight Navy / Cream crest.
 */
export const AcademyLogo: React.FC<AcademyLogoProps> = ({
  className = 'w-10 h-10',
  tone = 'dark',
}) => {
  const isLight = tone === 'light';
  const bgFill = isLight ? '#FFF9EF' : '#142B49';
  const borderStroke = isLight ? 'rgba(255,255,255,0.28)' : 'rgba(255,201,74,0.22)';
  const bookFill = isLight ? '#142B49' : '#FFF9EF';
  const orbitOne = '#49C6C0';
  const orbitTwo = isLight ? '#FF765E' : '#FFC94A';

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="48" height="48" rx="14" fill={bgFill} />
      <rect x="1" y="1" width="46" height="46" rx="13" stroke={borderStroke} strokeWidth="1.2" />

      <g className="logo-orbit-group">
        <ellipse
          cx="24"
          cy="20"
          rx="14.5"
          ry="6"
          transform="rotate(-28 24 20)"
          stroke={orbitOne}
          strokeWidth="2.4"
        />
        <ellipse
          cx="24"
          cy="20"
          rx="14.5"
          ry="6"
          transform="rotate(28 24 20)"
          stroke={orbitTwo}
          strokeWidth="2.4"
        />
        <circle cx="35.8" cy="13.5" r="2.2" fill={isLight ? '#49C6C0' : '#FFC94A'} />
        <circle cx="12.2" cy="13.5" r="2.2" fill="#49C6C0" />
      </g>

      {/* Nucleus & tiny discovery spark */}
      <circle cx="24" cy="20" r="4" fill="#FF765E" />
      <circle cx="22.8" cy="18.8" r="1.2" fill="#FFF9EF" />

      {/* Open science book foundation */}
      <path
        d="M11 33.2C15.4 30.8 19.9 31.5 24 34.7C28.1 31.5 32.6 30.8 37 33.2V37C32.6 34.8 28.1 35.6 24 38.6C19.9 35.6 15.4 34.8 11 37V33.2Z"
        fill={bookFill}
      />
      <path
        d="M24 34.7V38.6"
        stroke={bgFill}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
};

interface TeacherPortraitFrameProps {
  photoDataUrl: string | null;
  displayName: string;
  compact?: boolean;
  canUpload?: boolean;
  onUpload?: (dataUrl: string) => void;
}

/**
 * Editorial frame dedicated exclusively to the real photograph of Mrs. Abeer Omar.
 * Never replaces her likeness with an AI-generated portrait.
 */
export const TeacherPortraitFrame: React.FC<TeacherPortraitFrameProps> = ({
  photoDataUrl,
  displayName,
  compact = false,
  canUpload = false,
  onUpload,
}) => {
  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onUpload) return;
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpload(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      data-keep-light="true"
      className={`paper-tape relative rounded-2xl bg-white p-2.5 border border-[#142B49]/12 paper-shadow-soft ${
        compact ? 'w-full max-w-[270px]' : 'w-full max-w-[380px]'
      }`}
    >
      <div
        data-keep-light="true"
        className="relative aspect-square w-full overflow-hidden rounded-xl bg-white border border-[#142B49]/10"
      >
        {photoDataUrl ? (
          <img
            src={photoDataUrl}
            alt={`صورة ${displayName}`}
            className="w-full h-full object-contain bg-white p-1.5"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-between p-5 text-center paper-grid-notebook">
            <div className="flex items-center gap-2 text-[11px] font-medium text-[#142B49]/60">
              <span>إطار الصورة الحقيقية</span>
            </div>

            <div className="flex flex-col items-center gap-3">
              <div className="w-20 h-20 rounded-full border-2 border-dashed border-[#142B49]/25 bg-[#FFF9EF] flex items-center justify-center text-[#142B49]">
                <span className="font-display text-2xl font-extrabold tracking-tight">ع ع</span>
              </div>
              <div className="space-y-1">
                <p className="font-display font-bold text-[#142B49] text-base">{displayName}</p>
                <p className="text-xs leading-relaxed text-[#142B49]/65 max-w-[200px]">
                  مخصص للصورة الشخصية الحقيقية للأستاذة عبير عمر دون أي تعديل بالذكاء الاصطناعي.
                </p>
              </div>
            </div>

            {canUpload && onUpload ? (
              <label className="cursor-pointer inline-flex items-center gap-2 rounded-lg bg-[#142B49] text-white px-3 py-2 text-xs font-medium hover:bg-[#1E3B61] transition-colors whitespace-nowrap">
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>رفع الصورة الحقيقية</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFile}
                  className="sr-only"
                />
              </label>
            ) : (
              <div className="inline-flex items-center gap-1.5 text-[11px] text-[#142B49]/55">
                <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                <span>تُضاف من لوحة الإدارة</span>
              </div>
            )}
          </div>
        )}

        {photoDataUrl && canUpload && onUpload && (
          <label className="cursor-pointer absolute bottom-2.5 inset-x-2.5 flex items-center justify-center gap-1.5 rounded-lg bg-[#142B49]/85 text-white px-3 py-2 text-xs font-medium hover:bg-[#142B49] transition-colors">
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>تغيير الصورة</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="sr-only"
            />
          </label>
        )}
      </div>

      <div className="mt-2.5 flex items-center justify-between px-1 text-[11px] text-[#142B49]/70">
        <span className="font-display font-bold text-[#142B49]">{displayName}</span>
        <span>مؤسسة الأكاديمية</span>
      </div>
    </div>
  );
};
