import React, { useState } from 'react';
import {
  Atom,
  Beaker,
  Dna,
  Eye,
  HeartPulse,
  Orbit,
  Pause,
  Play,
  ShieldAlert,
  Sparkles,
  Zap,
} from 'lucide-react';
import { ACADEMY_IMAGES } from '../../data/seedData';
import { SafeImage, TornPaperDivider } from '../common/PaperArtwork';
import { ScienceCanvas3D, type ScienceModelType } from '../three/ScienceCanvas3D';

type LabWorld = '3d' | 'biology' | 'chemistry' | 'physics' | 'body' | 'space' | 'experiments';

const ELEMENTS = [
  { symbol: 'H', name: 'الهيدروجين', z: 1, shell: '1', role: 'غاز خفيف يشكّل وقود النجوم والماء.' },
  { symbol: 'C', name: 'الكربون', z: 6, shell: '2, 4', role: 'أساس المركبات العضوية في أجسام الكائنات الحية.' },
  { symbol: 'O', name: 'الأكسجين', z: 8, shell: '2, 6', role: 'ضروري للتنفس الخلوي والاحتراق.' },
  { symbol: 'Na', name: 'الصوديوم', z: 11, shell: '2, 8, 1', role: 'فلز نشط يتحد مع الكلور لتكوين ملح الطعام.' },
  { symbol: 'Mg', name: 'المغنيسيوم', z: 12, shell: '2, 8, 2', role: 'يدخل في تركيب الكلوروفيل الأخضر في النباتات.' },
  { symbol: 'Cl', name: 'الكلور', z: 17, shell: '2, 8, 7', role: 'لافلز نشط يستخدم في تنقية المياه.' },
];

const CELL_PARTS = [
  { name: 'النواة (Nucleus)', desc: 'مركز التحكم في الخلية وتحمل المادة الوراثية DNA المسؤولة عن الصفات.' },
  { name: 'الميتوكوندريا (Mitochondria)', desc: 'محطات توليد الطاقة داخل الخلية عبر التنفس الخلوي لإنتاج ATP.' },
  { name: 'غشاء الخلية (Cell Membrane)', desc: 'غشاء شبه نافذ ينظم دخول الماء والمغذيات وخروج الفضلات.' },
  { name: 'الشبكة الإندوبلازمية', desc: 'شبكة قنوات تنقل البروتينات والدهون وتصنع أغشية الخلية.' },
  { name: 'جهاز جولجي (Golgi)', desc: 'يعمل كمركز تغليف وتوزيع للمواد داخل الخلية وخارجها.' },
];

const BODY_SYSTEMS = [
  { title: 'الجهاز الدوري', fact: 'يضخ القلب نحو 5 لترات دم في الدقيقة لإيصال الأكسجين والغذاء إلى كل خلية.', color: '#FF765E' },
  { title: 'الجهاز التنفسي', fact: 'تحدث عملية تبادل الغازات داخل ملايين الحويصلات الهوائية الدقيقة بالرئتين.', color: '#49C6C0' },
  { title: 'الجهاز العصبي', fact: 'يرسل الدماغ والأعصاب إشارات كهربائية فائقة السرعة لتنسيق الحركة والحواس.', color: '#142B49' },
  { title: 'الجهاز الهضمي', fact: 'يحول الطعام إلى جزيئات بسيطة قابلة للامتصاص لتمد الجسم بالطاقة.', color: '#B5DCA8' },
];

const SAFE_EXPERIMENTS = [
  {
    title: 'قوس قزح الكثافة في كوب زجاجي',
    grade: 'أولى إعدادي',
    materials: 'ماء ملون بألوان طعام، زيت طعام، عسل طبيعي، كوب شفاف.',
    steps: [
      'ضع طبقة من العسل في قاع الكوب.',
      'أضف ببطء ماءً ملونًا بمحاذاة جدار الكوب.',
      'اسكب طبقة رقيقة من زيت الطعام على السطح.',
      'لاحظ ترتيب الطبقات الثلاث وفقًا لاختلاف الكثافة.',
    ],
    safety: 'آمنة تمامًا — تجنب تذوق الخليط ونظّف الأدوات بعد التجربة.',
  },
  {
    title: 'تجربة البوصلة والانحراف المغناطيسي',
    grade: 'تانية وتالتة إعدادي',
    materials: 'بوصلة صغيرة، قطعة مغناطيس بار، مسطرة بلاستيكية.',
    steps: [
      'ضع البوصلة على سطح مستوٍ بعيدًا عن المعادن.',
      'راقب اتجاه الإبرة نحو الشمال المغناطيسي للأرض.',
      'قرّب المغناطيس ببطء وسجّل زاوية انحراف الإبرة.',
    ],
    safety: 'آمنة تمامًا — أبقِ المغناطيس بعيدًا عن البطاقات البنكية والشاشات.',
  },
  {
    title: 'انكسار الضوء بالقلم في كوب ماء',
    grade: 'تالتة إعدادي',
    materials: 'كوب زجاجي شفاف مملوء نصفه بالماء، قلم رصاص.',
    steps: [
      'ضع القلم مائلًا داخل الكوب.',
      'انظر من الجانب ومن الأعلى.',
      'فسّر لماذا يبدو القلم وكأنه منكسر عند سطح الماء.',
    ],
    safety: 'آمنة تمامًا — احرص على ثبات الكوب الزجاجي على الطاولة.',
  },
];

interface ScienceLabProps {
  onBackHome: () => void;
}

export const ScienceLab: React.FC<ScienceLabProps> = ({ onBackHome }) => {
  const [world, setWorld] = useState<LabWorld>('3d');
  const [model3D, setModel3D] = useState<ScienceModelType>('dna');
  const [paused3D, setPaused3D] = useState(false);
  const [activeCellIdx, setActiveCellIdx] = useState(0);
  const [activeElement, setActiveElement] = useState(ELEMENTS[0]);
  const [voltage, setVoltage] = useState(6);
  const [resistance, setResistance] = useState(3);
  const [objectDistance, setObjectDistance] = useState(25);

  const currentAmps = +(voltage / resistance).toFixed(2);
  const focalLength = 10;
  const imageTrait =
    objectDistance > 2 * focalLength
      ? 'حقيقية، مقلوبة، مصغّرة'
      : objectDistance === 2 * focalLength
        ? 'حقيقية، مقلوبة، مساوية للجسم'
        : objectDistance > focalLength
          ? 'حقيقية، مقلوبة، مكبّرة'
          : 'تقديرية، معتدلة، مكبّرة';

  const tabs: { id: LabWorld; label: string; icon: React.ReactNode }[] = [
    { id: '3d', label: 'المجسمات 3D', icon: <Dna className="w-4 h-4" /> },
    { id: 'biology', label: 'عالم الأحياء', icon: <Eye className="w-4 h-4" /> },
    { id: 'chemistry', label: 'عالم الكيمياء', icon: <Beaker className="w-4 h-4" /> },
    { id: 'physics', label: 'عالم الفيزياء', icon: <Zap className="w-4 h-4" /> },
    { id: 'body', label: 'جسم الإنسان', icon: <HeartPulse className="w-4 h-4" /> },
    { id: 'space', label: 'استكشاف الفضاء', icon: <Orbit className="w-4 h-4" /> },
    { id: 'experiments', label: 'تجارب آمنة', icon: <ShieldAlert className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen paper-grain">
      <section className="paper-navy text-white pt-10 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-mono tracking-wide text-[#FFC94A]">
                DISCOVER SCIENCE YOURSELF
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-tight">
                المعمل العلمي التفاعلي
              </h1>
              <p className="text-base text-white/80 leading-relaxed">
                دوّر المجسمات ثلاثية الأبعاد، جرّب قوانين أوم والعدسات، واستكشف الخلية الحية والجدول الدوري وتجارب آمنة للمرحلة الإعدادية.
              </p>
            </div>
            <button
              type="button"
              onClick={onBackHome}
              className="rounded-xl border border-white/25 px-5 py-2.5 text-sm font-bold text-white hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
            >
              العودة للرئيسية
            </button>
          </div>

          <div className="mt-8 flex items-center gap-2 overflow-x-auto pb-2" role="tablist" aria-label="أقسام المعمل العلمي">
            {tabs.map((tab) => {
              const active = world === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setWorld(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#FFC94A] text-[#142B49]'
                      : 'bg-white/10 text-white/85 hover:bg-white/20'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <TornPaperDivider topColor="#142B49" bottomColor="#FFF9EF" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {world === '3d' && (
          <div className="rounded-3xl bg-[#FDF6E9] border border-[#142B49]/12 overflow-hidden paper-shadow-soft">
            <div className="relative bg-[#142B49]">
              <ScienceCanvas3D
                model={model3D}
                heightClass="h-[460px] sm:h-[520px]"
                paused={paused3D}
                backgroundHex="#142B49"
                testId="lab-3d-canvas"
              />

              <div className="p-4 sm:p-5 bg-[#142B49]/95 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { id: 'dna' as const, label: 'الحمض النووي DNA', icon: <Dna className="w-4 h-4" /> },
                    { id: 'atom' as const, label: 'الذرة ومستويات الطاقة', icon: <Atom className="w-4 h-4" /> },
                    { id: 'solar' as const, label: 'المجموعة الشمسية', icon: <Orbit className="w-4 h-4" /> },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setModel3D(m.id)}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold cursor-pointer transition-colors ${
                        model3D === m.id
                          ? 'bg-[#49C6C0] text-[#142B49]'
                          : 'bg-white/10 text-white hover:bg-white/20'
                      }`}
                    >
                      {m.icon}
                      <span>{m.label}</span>
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs text-white/70 hidden sm:inline">
                    اسحب بالماوس أو اللمس لتدوير المجسم
                  </span>
                  <button
                    type="button"
                    onClick={() => setPaused3D((p) => !p)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 hover:bg-white/22 px-4 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    {paused3D ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                    <span>{paused3D ? 'تشغيل الحركة' : 'إيقاف مؤقت'}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6 bg-white">
              <div>
                <h3 className="font-display text-lg font-extrabold text-[#142B49]">
                  {model3D === 'dna'
                    ? 'اللولب المزدوج للحمض النووي'
                    : model3D === 'atom'
                      ? 'نموذج بور الذري'
                      : 'المدارات الكوكبية'}
                </h3>
                <p className="text-sm text-[#142B49]/75 mt-2 leading-relaxed">
                  {model3D === 'dna'
                    ? 'يحمل DNA الشفرة الوراثية للكائن الحي في شريطين ملتفّين يرتبطان بقواعد نيتروجينية متقابلة.'
                    : model3D === 'atom'
                      ? 'تتركز كتلة الذرة في النواة الموجبة، وتدور حولها إلكترونات سالبة في مستويات طاقة محددة.'
                      : 'تدور الكواكب حول الشمس في مدارات بيضاوية تحت تأثير قوة الجاذبية الشمسية.'}
                </p>
              </div>
              <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-[#FFF9EF] p-4 border border-[#142B49]/10">
                  <p className="text-xs text-[#142B49]/60">الفكرة العلمية الأساسية</p>
                  <p className="text-sm font-bold text-[#142B49] mt-1">
                    {model3D === 'dna'
                      ? 'التزاوج الدقيق بين القواعد يحفظ المعلومات الوراثية عبر الأجيال.'
                      : model3D === 'atom'
                        ? 'عدد الإلكترونات في مستوى الطاقة الأخير يحدد النشاط الكيميائي.'
                        : 'كلما اقترب الكوكب من الشمس زادت سرعته المدارية وقلّ سنته الفلكية.'}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FFF9EF] p-4 border border-[#142B49]/10">
                  <p className="text-xs text-[#142B49]/60">مرتبط بمنهج</p>
                  <p className="text-sm font-bold text-[#142B49] mt-1">
                    {model3D === 'dna'
                      ? 'الصف الثالث الإعدادي — التكاثر والانقسام الخلوي'
                      : model3D === 'atom'
                        ? 'الصف الأول والثاني الإعدادي — التركيب الذري والجدول الدوري'
                        : 'الصف الثالث الإعدادي — الكون والنظام الشمسي'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {world === 'biology' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 rounded-3xl overflow-hidden border border-[#142B49]/12 bg-white paper-shadow-soft">
              <SafeImage
                src={ACADEMY_IMAGES.cell}
                alt="مقطع علمي ثلاثي الأبعاد للخلية الحية"
                className="w-full h-full min-h-[340px] object-cover"
              />
            </div>
            <div className="lg:col-span-5 paper-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs text-[#0F6E6A] font-bold">Biology World</p>
                <h2 className="font-display text-2xl font-extrabold text-[#142B49] mt-1">
                  مكونات الخلية الحية
                </h2>
                <p className="text-sm text-[#142B49]/70 mt-2">
                  اختر أي عضيّ من القائمة لاكتشاف وظيفته الحيوية داخل الخلية:
                </p>

                <div className="mt-5 space-y-2">
                  {CELL_PARTS.map((part, idx) => (
                    <button
                      key={part.name}
                      type="button"
                      onClick={() => setActiveCellIdx(idx)}
                      className={`w-full text-right px-4 py-3 rounded-xl border text-sm font-bold transition-colors cursor-pointer ${
                        activeCellIdx === idx
                          ? 'bg-[#142B49] text-white border-[#142B49]'
                          : 'bg-[#FFF9EF] text-[#142B49] border-[#142B49]/12 hover:bg-[#49C6C0]/15'
                      }`}
                    >
                      {part.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-[#B5DCA8]/28 border border-[#142B49]/10 p-4">
                <p className="text-xs font-bold text-[#142B49]/70">{CELL_PARTS[activeCellIdx].name}</p>
                <p className="text-sm font-medium text-[#142B49] mt-1 leading-relaxed">
                  {CELL_PARTS[activeCellIdx].desc}
                </p>
              </div>
            </div>
          </div>
        )}

        {world === 'chemistry' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 paper-card rounded-3xl p-6 sm:p-8">
              <p className="text-xs font-bold text-[#FF765E]">Chemistry World</p>
              <h2 className="font-display text-2xl font-extrabold text-[#142B49] mt-1">
                مستكشف العناصر والتوزيع الإلكتروني
              </h2>
              <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-4">
                {ELEMENTS.map((el) => {
                  const selected = activeElement.symbol === el.symbol;
                  return (
                    <button
                      key={el.symbol}
                      type="button"
                      onClick={() => setActiveElement(el)}
                      className={`rounded-2xl p-5 border text-right transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#142B49] text-white border-[#142B49] -translate-y-0.5 paper-shadow-soft'
                          : 'bg-[#FFF9EF] text-[#142B49] border-[#142B49]/12 hover:border-[#49C6C0]'
                      }`}
                    >
                      <span className="font-mono text-xs opacity-70 tabular-nums">{el.z}</span>
                      <div className="font-display text-3xl font-extrabold mt-1">{el.symbol}</div>
                      <div className="text-sm font-medium mt-1">{el.name}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-3xl bg-[#142B49] text-white p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs font-mono text-[#FFC94A]">ELEMENT CARD</p>
                <div className="mt-4 flex items-baseline gap-4">
                  <span className="font-display text-6xl font-extrabold text-[#49C6C0]">
                    {activeElement.symbol}
                  </span>
                  <div>
                    <h3 className="font-display text-2xl font-bold">{activeElement.name}</h3>
                    <p className="text-sm text-white/75 tabular-nums">
                      العدد الذري: {activeElement.z}
                    </p>
                  </div>
                </div>
                <p className="mt-5 text-sm text-white/85 leading-relaxed">{activeElement.role}</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4 space-y-1">
                <p className="text-xs text-white/70">التوزيع الإلكتروني في مستويات الطاقة (K, L, M)</p>
                <p className="font-mono text-xl font-semibold text-[#FFC94A] tabular-nums" dir="ltr">
                  {activeElement.shell}
                </p>
              </div>
            </div>
          </div>
        )}

        {world === 'physics' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="paper-card rounded-3xl p-6 sm:p-8 space-y-6">
              <div>
                <p className="text-xs font-bold text-[#0F6E6A]">Ohm&apos;s Law Simulator</p>
                <h2 className="font-display text-2xl font-extrabold text-[#142B49] mt-1">
                  محاكي الدائرة الكهربائية (قانون أوم)
                </h2>
                <p className="text-sm font-mono text-[#142B49]/70 mt-1" dir="ltr">
                  I = V / R
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm font-bold mb-1.5">
                    <label htmlFor="volt-range">فرق الجهد (V)</label>
                    <span className="font-mono tabular-nums">{voltage} V</span>
                  </div>
                  <input
                    id="volt-range"
                    type="range"
                    min={1}
                    max={24}
                    value={voltage}
                    onChange={(e) => setVoltage(Number(e.target.value))}
                    className="w-full accent-[#FF765E]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-sm font-bold mb-1.5">
                    <label htmlFor="res-range">المقاومة الكهربائية (R)</label>
                    <span className="font-mono tabular-nums">{resistance} Ω</span>
                  </div>
                  <input
                    id="res-range"
                    type="range"
                    min={1}
                    max={12}
                    value={resistance}
                    onChange={(e) => setResistance(Number(e.target.value))}
                    className="w-full accent-[#49C6C0]"
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-[#FFF9EF] border border-[#142B49]/12 p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-[#142B49]/65">شدة التيار الكهربائي (I)</p>
                  <p className="font-display text-3xl font-extrabold text-[#142B49] tabular-nums mt-1">
                    {currentAmps} <span className="text-base font-mono">A</span>
                  </p>
                </div>
                <Sparkles className="w-7 h-7 text-[#FFC94A]" aria-hidden="true" />
              </div>
            </div>

            <div className="paper-card rounded-3xl p-6 sm:p-8 space-y-6">
              <div>
                <p className="text-xs font-bold text-[#FF765E]">Optics Simulator</p>
                <h2 className="font-display text-2xl font-extrabold text-[#142B49] mt-1">
                  محاكي العدسة المحدبة (f = 10 cm)
                </h2>
                <p className="text-sm text-[#142B49]/70 mt-1">
                  حرّك بُعد الجسم عن المركز البصري للعدسة وشاهد صفات الصورة المتكونة.
                </p>
              </div>

              <div>
                <div className="flex justify-between text-sm font-bold mb-1.5">
                  <label htmlFor="dist-range">بُعد الجسم عن العدسة</label>
                  <span className="font-mono tabular-nums">{objectDistance} cm</span>
                </div>
                <input
                  id="dist-range"
                  type="range"
                  min={5}
                  max={35}
                  value={objectDistance}
                  onChange={(e) => setObjectDistance(Number(e.target.value))}
                  className="w-full accent-[#142B49]"
                />
                <div className="flex justify-between text-[11px] text-[#142B49]/55 mt-1 font-mono">
                  <span>5 cm</span>
                  <span>f = 10</span>
                  <span>2f = 20</span>
                  <span>35 cm</span>
                </div>
              </div>

              <div className="rounded-2xl bg-[#142B49] text-white p-5">
                <p className="text-xs text-[#FFC94A]">صفات الصورة المتكونة</p>
                <p className="font-display text-xl font-bold mt-2">{imageTrait}</p>
              </div>
            </div>
          </div>
        )}

        {world === 'body' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {BODY_SYSTEMS.map((sys) => (
              <div
                key={sys.title}
                className="paper-card rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center text-[#142B49]"
                    style={{ backgroundColor: `${sys.color}33` }}
                  >
                    <HeartPulse className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-xl font-extrabold text-[#142B49]">{sys.title}</h3>
                </div>
                <p className="text-sm leading-relaxed text-[#142B49]/80">{sys.fact}</p>
              </div>
            ))}
          </div>
        )}

        {world === 'space' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 rounded-3xl overflow-hidden bg-[#142B49] paper-shadow-soft">
              <SafeImage
                src={ACADEMY_IMAGES.cosmos}
                alt="مجسم المجموعة الشمسية على ورق داكن"
                className="w-full h-full min-h-[340px] object-cover"
              />
            </div>
            <div className="lg:col-span-5 rounded-3xl bg-[#142B49] text-white p-6 sm:p-8 space-y-5">
              <p className="text-xs font-mono text-[#FFC94A]">SPACE EXPLORATION</p>
              <h2 className="font-display text-2xl font-extrabold">رحلة في المجموعة الشمسية</h2>
              <ul className="space-y-4 text-sm text-white/85">
                <li className="border-b border-white/10 pb-3">
                  <strong className="text-[#FFC94A] block">الشمس</strong>
                  النجم المركزي الذي يشكل أكثر من 99% من كتلة المجموعة الشمسية.
                </li>
                <li className="border-b border-white/10 pb-3">
                  <strong className="text-[#49C6C0] block">كوكب الأرض</strong>
                  الكوكب الثالث من الشمس وتحيط به طبقة غلاف جوي تحمي الحياة.
                </li>
                <li className="border-b border-white/10 pb-3">
                  <strong className="text-[#FF765E] block">المريخ</strong>
                  الكوكب الأحمر بسبب وفرة أكسيد الحديد على سطحه.
                </li>
                <li>
                  <strong className="text-[#B5DCA8] block">زحل</strong>
                  يشتهر بحلقاته المكونة من الجليد والصخور المتجمعة في مداراته.
                </li>
              </ul>
            </div>
          </div>
        )}

        {world === 'experiments' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SAFE_EXPERIMENTS.map((exp) => (
              <article key={exp.title} className="paper-card rounded-3xl p-6 flex flex-col justify-between gap-5">
                <div>
                  <p className="text-xs font-bold text-[#0F6E6A]">{exp.grade}</p>
                  <h3 className="font-display text-xl font-extrabold text-[#142B49] mt-1">
                    {exp.title}
                  </h3>
                  <p className="text-xs text-[#142B49]/70 mt-3">
                    <strong>الأدوات:</strong> {exp.materials}
                  </p>
                  <ol className="mt-4 space-y-2 text-sm text-[#142B49]/85 list-decimal list-inside">
                    {exp.steps.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ol>
                </div>
                <div className="rounded-xl bg-[#B5DCA8]/25 px-3.5 py-2.5 text-xs font-medium text-[#142B49]">
                  <strong>ملاحظة أمان:</strong> {exp.safety}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
