'use client';

import { useState, useRef, useCallback } from 'react';

interface Problem {
  question: string;
  options?: string[];
  answer: string;
  explanation: string;
}

interface FillInBlank {
  sentence: string;
  answer: string;
}

interface GeneratedResult {
  topic: string;
  unit: string;
  concepts: string[];
  conceptSummary: string;
  problems: Problem[];
  fillInBlanks: FillInBlank[];
}

const SUBJECTS = [
  { name: '국어', emoji: '📖', gradient: 'from-rose-600 to-pink-500', border: 'border-rose-500', glow: 'shadow-rose-500/50', light: 'from-rose-900/40 to-pink-900/30', textLight: 'text-rose-200', borderLight: 'border-rose-800' },
  { name: '영어', emoji: '🌍', gradient: 'from-fuchsia-600 to-purple-500', border: 'border-fuchsia-500', glow: 'shadow-fuchsia-500/50', light: 'from-fuchsia-900/40 to-purple-900/30', textLight: 'text-fuchsia-200', borderLight: 'border-fuchsia-800' },
  { name: '수학', emoji: '📐', gradient: 'from-pink-600 to-rose-500', border: 'border-pink-500', glow: 'shadow-pink-500/50', light: 'from-pink-900/40 to-rose-900/30', textLight: 'text-pink-200', borderLight: 'border-pink-800' },
  { name: '과학', emoji: '🔬', gradient: 'from-violet-600 to-purple-500', border: 'border-violet-500', glow: 'shadow-violet-500/50', light: 'from-violet-900/40 to-purple-900/30', textLight: 'text-violet-200', borderLight: 'border-violet-800' },
  { name: '역사', emoji: '🏛️', gradient: 'from-amber-600 to-rose-600', border: 'border-amber-500', glow: 'shadow-amber-500/50', light: 'from-amber-900/40 to-rose-900/30', textLight: 'text-amber-200', borderLight: 'border-amber-800' },
];

const COUNT_OPTIONS = [1, 3, 5, 10];

const GEMS = ['💎', '✨', '💍', '✨', '👑', '✨', '💎', '✨', '🌸', '✨'];

export default function Home() {
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [imageBase64, setImageBase64] = useState<string>('');
  const [imagePreview, setImagePreview] = useState<string>('');
  const [problemCount, setProblemCount] = useState<number>(3);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<GeneratedResult | null>(null);
  const [error, setError] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);
  const [revealedAnswers, setRevealedAnswers] = useState<Set<number>>(new Set());
  const [revealedBlanks, setRevealedBlanks] = useState<Set<number>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const handleImageUpload = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('이미지 파일만 업로드 가능합니다.');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setImagePreview(base64);
      setImageBase64(base64.split(',')[1]);
      setError('');
    };
    reader.readAsDataURL(file);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleImageUpload(file);
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) handleImageUpload(file);
    },
    [handleImageUpload]
  );

  const handleGenerate = async () => {
    if (!selectedSubject) { setError('과목을 선택해주세요.'); return; }
    if (!imageBase64) { setError('문제 사진을 업로드해주세요.'); return; }

    setIsLoading(true);
    setError('');
    setResult(null);
    setRevealedAnswers(new Set());
    setRevealedBlanks(new Set());

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64, subject: selectedSubject, count: problemCount }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || '문제 생성에 실패했습니다.');
      setResult(data);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : '오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleAnswer = (i: number) =>
    setRevealedAnswers(prev => { const n = new Set(prev); n.has(i) ? n.delete(i) : n.add(i); return n; });

  const toggleBlank = (i: number) =>
    setRevealedBlanks(prev => { const n = new Set(prev); n.has(i) ? n.delete(i) : n.add(i); return n; });

  const subjectInfo = SUBJECTS.find(s => s.name === selectedSubject);

  return (
    <main className="queen-bg min-h-screen">
      {/* Floating gems background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none select-none" aria-hidden="true">
        {GEMS.map((gem, i) => (
          <span
            key={i}
            className="absolute gem-float"
            style={{
              left: `${4 + i * 9.5}%`,
              top: `${5 + (i % 5) * 8}%`,
              fontSize: `${0.9 + (i % 3) * 0.35}rem`,
              animationDuration: `${3 + i * 0.5}s`,
              animationDelay: `${i * 0.4}s`,
              opacity: 0.3,
            }}
          >
            {gem}
          </span>
        ))}
        {/* Gold dust particles */}
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={`dust-${i}`}
            className="absolute w-1 h-1 rounded-full glitter"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              background: i % 3 === 0 ? '#f5c842' : i % 3 === 1 ? '#e8457a' : '#fff',
              animationDuration: `${2 + (i % 4)}s`,
              animationDelay: `${i * 0.3}s`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 max-w-3xl mx-auto px-4 py-10">

        {/* Header */}
        <header className="text-center mb-10">
          {/* Crown */}
          <div className="flex justify-center mb-3">
            <span className="text-5xl crown-bounce">👑</span>
          </div>

          {/* Title */}
          <h1 className="text-5xl font-black tracking-tight mb-2 gold-text">
            채이의 오답노트
          </h1>
          <div className="flex justify-center gap-2 mb-3">
            {['💎', '✨', '💍', '✨', '💎'].map((g, i) => (
              <span key={i} className="sparkle-pulse text-sm" style={{ animationDelay: `${i * 0.2}s` }}>{g}</span>
            ))}
          </div>
          <p className="text-rose-300 text-base font-medium tracking-wide">
            ✨ 문제 사진을 올리면 AI가 유사 문제를 만들어줘요 ✨
          </p>
        </header>

        {/* Nail hand illustration + upload zone */}
        <div className="flex items-stretch gap-4 mb-6">
          {/* Nail Hand SVG */}
          <div className="flex-shrink-0 flex items-center justify-center w-36">
            <NailHand />
          </div>

          {/* Upload zone */}
          <div
            className={`flex-1 border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-300 ${
              isDragging
                ? 'border-rose-400 bg-rose-900/30 scale-[1.01]'
                : 'border-rose-700 hover:border-rose-400 hover:bg-rose-900/20'
            }`}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            {imagePreview ? (
              <div className="space-y-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imagePreview} alt="업로드된 문제" className="max-h-48 mx-auto rounded-xl shadow-md object-contain" />
                <p className="text-rose-300 text-xs font-medium">클릭하여 다른 사진으로 변경</p>
              </div>
            ) : (
              <div className="space-y-2 py-4">
                <div className="text-4xl">💅</div>
                <p className="text-rose-300 font-semibold text-sm">사진을 여기에 드래그하거나<br />클릭하여 업로드</p>
                <p className="text-rose-700 text-xs">JPG, PNG, WEBP, HEIC 지원</p>
              </div>
            )}
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-gradient-to-br from-[#1e0714] to-[#0d0508] rounded-3xl royal-glow border border-rose-800/50 p-8 space-y-8">

          {/* Decorative top line */}
          <div className="flex items-center gap-3 -mb-2">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-yellow-500/50 to-transparent" />
            <span className="text-yellow-500/70 text-xs">✦ ✦ ✦</span>
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-yellow-500/50 to-transparent" />
          </div>

          {/* Step 1: Subject */}
          <section>
            <StepLabel num={1} text="과목 선택" />
            <div className="flex flex-wrap gap-3 mt-4">
              {SUBJECTS.map(s => (
                <button
                  key={s.name}
                  onClick={() => setSelectedSubject(s.name)}
                  className={`px-5 py-3 rounded-2xl border font-bold text-sm transition-all duration-300 flex items-center gap-2 ${
                    selectedSubject === s.name
                      ? `bg-gradient-to-r ${s.gradient} text-white ${s.border} shadow-lg ${s.glow} scale-105`
                      : `bg-gradient-to-br ${s.light} ${s.textLight} ${s.borderLight} hover:scale-105 hover:shadow-md hover:${s.glow}`
                  }`}
                >
                  <span>{s.emoji}</span>
                  <span>{s.name}</span>
                  {selectedSubject === s.name && <span className="text-xs">👑</span>}
                </button>
              ))}
            </div>
          </section>

          {/* Step 2: Count */}
          <section>
            <StepLabel num={2} text="생성할 문제 개수" />
            <div className="flex items-center gap-3 mt-4">
              {COUNT_OPTIONS.map(n => (
                <button
                  key={n}
                  onClick={() => setProblemCount(n)}
                  className={`w-14 h-14 rounded-2xl font-black text-lg transition-all duration-300 border ${
                    problemCount === n
                      ? 'bg-gradient-to-br from-rose-500 to-pink-600 text-white border-rose-400 shadow-lg shadow-rose-500/40 scale-110'
                      : 'bg-rose-900/20 text-rose-300 border-rose-800 hover:border-rose-500 hover:bg-rose-900/40 hover:scale-105'
                  }`}
                >
                  {n}
                </button>
              ))}
              <span className="text-rose-400 font-medium ml-1 text-sm">문제</span>
            </div>
          </section>

          {/* Decorative divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-rose-800/60 to-transparent" />
            <span className="text-rose-600/60 text-xs">♛</span>
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-rose-800/60 to-transparent" />
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-900/30 border border-red-700 text-red-300 rounded-2xl px-5 py-4 text-sm font-medium">
              💅 {error}
            </div>
          )}

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className={`w-full py-5 rounded-2xl font-black text-xl text-white transition-all duration-300 relative overflow-hidden ${
              isLoading
                ? 'bg-rose-900/50 cursor-not-allowed text-rose-400'
                : 'bg-gradient-to-r from-rose-600 via-pink-500 to-fuchsia-600 hover:from-rose-500 hover:via-pink-400 hover:to-fuchsia-500 shadow-xl shadow-rose-500/30 hover:shadow-rose-500/50 hover:scale-[1.02] active:scale-[0.98]'
            }`}
          >
            {!isLoading && (
              <span className="absolute inset-0 overflow-hidden rounded-2xl">
                <span className="absolute top-0 left-0 w-full h-full nail-shine bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              </span>
            )}
            <span className="relative flex items-center justify-center gap-3">
              {isLoading ? (
                <>
                  <LoadingSpinner />
                  AI 여왕이 문제를 만들고 있어요...
                </>
              ) : (
                <>
                  👑 문제 생성하기 👑
                </>
              )}
            </span>
          </button>
        </div>

        {/* Results */}
        {result && (
          <div ref={resultRef} className="mt-10 space-y-6 fade-in">

            {/* Topic & Concepts */}
            <div className="bg-gradient-to-br from-[#1e0714] to-[#150510] rounded-3xl p-8 border border-yellow-700/40 royal-glow">
              <div className="flex items-center gap-2 mb-4">
                <div className="flex-1 h-px bg-gradient-to-r from-transparent via-yellow-600/50 to-transparent" />
                <span className="text-yellow-500 text-sm">✦ 분석 결과 ✦</span>
                <div className="flex-1 h-px bg-gradient-to-r from-transparent via-yellow-600/50 to-transparent" />
              </div>
              <div className="flex items-start gap-3 mb-5">
                <span className="text-3xl">{subjectInfo?.emoji ?? '📚'}</span>
                <div>
                  <h2 className="text-2xl font-black gold-text">{result.topic}</h2>
                  <p className="text-rose-300 font-semibold mt-0.5 text-sm">📌 {result.unit}</p>
                </div>
              </div>

              <h3 className="font-bold text-yellow-400/80 mb-3 flex items-center gap-2 text-sm">
                <span>💎</span> 핵심 개념
              </h3>
              <div className="flex flex-wrap gap-2 mb-5">
                {result.concepts.map((c, i) => (
                  <span key={i} className="bg-rose-900/40 text-rose-200 border border-rose-700 rounded-full px-4 py-1.5 text-xs font-semibold">
                    {c}
                  </span>
                ))}
              </div>
              <div className="bg-black/30 rounded-2xl p-5 border border-rose-900/50">
                <p className="text-rose-100/80 leading-relaxed text-sm">{result.conceptSummary}</p>
              </div>
            </div>

            {/* Generated Problems */}
            <div className="bg-gradient-to-br from-[#1e0714] to-[#150510] rounded-3xl p-8 border border-rose-800/40">
              <h2 className="text-xl font-black text-rose-200 mb-6 flex items-center gap-2">
                <span className="gold-text text-2xl">👑</span>
                유사 문제 ({result.problems.length}문제)
              </h2>
              <div className="space-y-5">
                {result.problems.map((p, i) => (
                  <div key={i} className="bg-rose-900/20 rounded-2xl p-6 border border-rose-800/40">
                    <p className="font-bold text-rose-100 mb-4 leading-relaxed flex items-start gap-2">
                      <span className="inline-flex items-center justify-center w-7 h-7 bg-gradient-to-br from-rose-500 to-pink-600 text-white rounded-full text-sm font-black shrink-0">
                        {i + 1}
                      </span>
                      <span>{p.question}</span>
                    </p>
                    {p.options && (
                      <div className="space-y-2 mb-4 ml-9">
                        {p.options.map((opt, j) => (
                          <div
                            key={j}
                            className={`flex items-start gap-2 text-sm ${
                              revealedAnswers.has(i) && opt === p.answer
                                ? 'text-green-400 font-bold'
                                : 'text-rose-200/70'
                            }`}
                          >
                            <span className="font-semibold text-rose-500 shrink-0">{'①②③④⑤'[j]}</span>
                            <span>{opt}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    <button
                      onClick={() => toggleAnswer(i)}
                      className="ml-9 text-sm font-semibold text-yellow-400 hover:text-yellow-300 underline underline-offset-2 transition-colors"
                    >
                      {revealedAnswers.has(i) ? '✨ 정답 숨기기' : '💍 정답 보기'}
                    </button>
                    {revealedAnswers.has(i) && (
                      <div className="mt-3 ml-9 bg-green-900/20 rounded-xl p-4 border border-green-800/40 fade-in">
                        <p className="text-green-400 font-bold text-sm mb-1">✅ 정답: {p.answer}</p>
                        <p className="text-rose-200/60 text-sm leading-relaxed">{p.explanation}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Fill in the blanks */}
            <div className="bg-gradient-to-br from-[#150510] to-[#1a0a1f] rounded-3xl p-8 border border-fuchsia-800/40">
              <h2 className="text-xl font-black text-fuchsia-200 mb-6 flex items-center gap-2">
                <span className="text-2xl">💅</span>
                핵심 개념 빈칸 채우기 (10문제)
              </h2>
              <div className="space-y-4">
                {result.fillInBlanks.map((item, i) => (
                  <div key={i} className="bg-fuchsia-900/20 rounded-2xl p-5 border border-fuchsia-800/30">
                    <p className="text-fuchsia-100 font-medium leading-relaxed mb-3 flex items-start gap-2">
                      <span className="inline-flex items-center justify-center w-6 h-6 bg-gradient-to-br from-fuchsia-500 to-purple-600 text-white rounded-full text-xs font-black shrink-0">
                        {i + 1}
                      </span>
                      <span>{item.sentence}</span>
                    </p>
                    <button
                      onClick={() => toggleBlank(i)}
                      className="text-sm font-semibold text-yellow-400 hover:text-yellow-300 underline underline-offset-2 ml-8 transition-colors"
                    >
                      {revealedBlanks.has(i) ? '✨ 정답 숨기기' : '💍 정답 보기'}
                    </button>
                    {revealedBlanks.has(i) && (
                      <div className="mt-2 ml-8 fade-in">
                        <span className="bg-fuchsia-900/40 text-fuchsia-300 font-bold text-sm rounded-xl px-4 py-1.5 border border-fuchsia-700 inline-block">
                          정답: {item.answer}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <p className="text-center text-rose-800 text-xs pb-6">
              👑 채이의 오답노트 — AI가 만든 문제입니다. 정확도를 꼭 확인하세요 👑
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

function NailHand() {
  return (
    <div className="relative flex flex-col items-center">
      <svg width="120" height="180" viewBox="0 0 120 180" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Wrist / palm */}
        <rect x="28" y="120" width="64" height="55" rx="18" fill="#f4c2b0" />
        <rect x="32" y="118" width="56" height="30" rx="10" fill="#f8d4c4" />

        {/* Thumb */}
        <rect x="10" y="100" width="22" height="46" rx="11" fill="#f8d4c4" />
        {/* Thumb nail */}
        <rect x="13" y="102" width="16" height="22" rx="8" fill="#e8457a" />
        <rect x="15" y="104" width="5" height="8" rx="3" fill="rgba(255,255,255,0.5)" />
        {/* Thumb nail shine */}
        <rect x="21" y="105" width="6" height="16" rx="3" fill="rgba(255,255,255,0.15)" />

        {/* Index finger */}
        <rect x="34" y="48" width="18" height="76" rx="9" fill="#f8d4c4" />
        {/* Index nail */}
        <rect x="36" y="50" width="14" height="24" rx="7" fill="#e8457a" />
        <rect x="38" y="52" width="5" height="9" rx="2.5" fill="rgba(255,255,255,0.5)" />
        <rect x="44" y="53" width="4" height="16" rx="2" fill="rgba(255,255,255,0.15)" />

        {/* Middle finger */}
        <rect x="54" y="38" width="18" height="84" rx="9" fill="#f8d4c4" />
        {/* Middle nail */}
        <rect x="56" y="40" width="14" height="26" rx="7" fill="#c2185b" />
        <rect x="58" y="42" width="5" height="10" rx="2.5" fill="rgba(255,255,255,0.5)" />
        <rect x="64" y="43" width="4" height="18" rx="2" fill="rgba(255,255,255,0.15)" />
        {/* Gem on middle nail */}
        <polygon points="63,44 66,46 67,50 63,52 60,50 61,46" fill="#f5c842" opacity="0.9" />
        <polygon points="63,45 65,47 66,50 63,51 61,50 62,47" fill="white" opacity="0.4" />

        {/* Ring finger */}
        <rect x="74" y="44" width="18" height="78" rx="9" fill="#f8d4c4" />
        {/* Ring nail */}
        <rect x="76" y="46" width="14" height="24" rx="7" fill="#e8457a" />
        <rect x="78" y="48" width="5" height="9" rx="2.5" fill="rgba(255,255,255,0.5)" />
        <rect x="84" y="49" width="4" height="16" rx="2" fill="rgba(255,255,255,0.15)" />

        {/* Pinky finger */}
        <rect x="93" y="60" width="16" height="64" rx="8" fill="#f8d4c4" />
        {/* Pinky nail */}
        <rect x="95" y="62" width="12" height="20" rx="6" fill="#e8457a" />
        <rect x="97" y="64" width="4" height="8" rx="2" fill="rgba(255,255,255,0.5)" />
        <rect x="102" y="65" width="3" height="12" rx="1.5" fill="rgba(255,255,255,0.15)" />

        {/* Knuckle lines */}
        <path d="M36 105 Q43 107 52 105" stroke="#e8b4a0" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.6" />
        <path d="M56 112 Q63 114 72 112" stroke="#e8b4a0" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.6" />
        <path d="M76 108 Q83 110 92 108" stroke="#e8b4a0" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.6" />
        <path d="M95 114 Q101 116 109 114" stroke="#e8b4a0" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.6" />

        {/* Ring on ring finger */}
        <rect x="73" y="96" width="20" height="8" rx="4" fill="#f5c842" opacity="0.9" />
        <circle cx="83" cy="100" r="4" fill="#c2185b" />
        <circle cx="83" cy="100" r="2" fill="#ff6b9d" />
        <circle cx="82" cy="99" r="0.8" fill="white" opacity="0.7" />

        {/* Nail polish brush */}
        <g transform="translate(0, 5)">
          <rect x="-8" y="42" width="5" height="32" rx="2.5" fill="#8B4513" transform="rotate(-30 10 60)" />
          <rect x="-6" y="70" width="4" height="12" rx="2" fill="#e8457a" transform="rotate(-30 10 60)" opacity="0.9" />
        </g>

        {/* Sparkles around nails */}
        <text x="18" y="38" fontSize="10" fill="#f5c842" opacity="0.9">✦</text>
        <text x="100" y="52" fontSize="8" fill="#f5c842" opacity="0.8">✦</text>
        <text x="8" y="82" fontSize="7" fill="#e8457a" opacity="0.7">✦</text>
      </svg>

      {/* Nail polish bottle */}
      <div className="mt-1 flex items-center gap-1">
        <span className="text-xl">💅</span>
        <span className="text-xs text-rose-400 font-bold">Queen Pink</span>
      </div>
    </div>
  );
}

function StepLabel({ num, text }: { num: number; text: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="inline-flex items-center justify-center w-7 h-7 bg-gradient-to-br from-rose-500 to-pink-600 text-white rounded-full text-sm font-black shadow-md shadow-rose-500/30">
        {num}
      </span>
      <span className="font-bold text-rose-200 text-base tracking-wide">{text}</span>
    </div>
  );
}

function LoadingSpinner() {
  return (
    <svg className="animate-spin w-5 h-5 text-white" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  );
}
