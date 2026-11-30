"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { QUESTIONS, Question } from "@/data/questions";
import { RoadSign } from "@/components/RoadSign";
import {
  Car,
  Truck,
  Clock,
  CheckCircle2,
  XCircle,
  Share2,
  RotateCcw,
  Compass,
  Bookmark,
  Lightbulb,
  Volume2,
  VolumeX,
  Square,
  ChevronLeft,
  ChevronRight,
  Search,
  LayoutGrid,
  X,
  Sun,
  Moon,
  Award,
  Shuffle,
  Play,
  Flame,
  ArrowUpRight,
  Sparkles,
  FileText,
  AlertCircle,
  CheckSquare,
  HelpCircle,
} from "lucide-react";

type Mode = "home" | "quiz" | "result" | "signs-guide" | "saved" | "exam-info";
type SignGroup = "mandatory" | "warning" | "info";

function classifySign(signType?: string): SignGroup {
  if (!signType) return "warning";
  const s = signType.toLowerCase();
  if (
    s.startsWith("no-") ||
    s.includes("limit") ||
    s.includes("ahead-only") ||
    s.includes("keep-") ||
    s.includes("pass-") ||
    s.includes("stop") ||
    s.includes("give-way") ||
    s.includes("priority")
  ) {
    return "mandatory";
  }
  if (
    s.includes("line") ||
    s.includes("junction") ||
    s.includes("light") ||
    s.includes("hospital")
  ) {
    return "info";
  }
  return "warning";
}

function getSignShapeMeta(signType?: string) {
  const group = classifySign(signType);
  if (group === "mandatory") {
    return {
      text: "නීති / තහනම් සංඥාවක් — අනිවාර්යයෙන් පිළිපැදිය යුතුය",
      dot: "bg-rose-600",
      pill: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25",
    };
  }
  if (group === "info") {
    return {
      text: "මාර්ග සලකුණක් / තොරතුරු සංඥාවක්",
      dot: "bg-sky-600",
      pill: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/25",
    };
  }
  return {
    text: "අනතුරු ඇඟවීමේ සංඥාවක් — වේගය අඩු කර අවධානයෙන් යන්න",
    dot: "bg-amber-500",
    pill: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25",
  };
}

export default function LankaDriveStudioApp() {
  const [mode, setMode] = useState<Mode>("home");
  const [examTitle, setExamTitle] = useState("");
  const [passScore, setPassScore] = useState(30);
  const [quizQuestions, setQuizQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [completedIds, setCompletedIds] = useState<number[]>([]);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60 * 60);
  const [largeText, setLargeText] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(true);

  // Interactive Home States
  const signQuestions = useMemo(() => QUESTIONS.filter((q) => q.signType), []);
  const [miniIdx, setMiniIdx] = useState(0);
  const [miniPicked, setMiniPicked] = useState<number | null>(null);
  const [miniCombo, setMiniCombo] = useState(0);
  const [anatomyTab, setAnatomyTab] = useState<SignGroup>("mandatory");

  // Mobile Nav Drawer & Search
  const [showMobileNavGrid, setShowMobileNavGrid] = useState(false);
  const [signSearch, setSignSearch] = useState("");
  const [reviewWrongOnly, setReviewWrongOnly] = useState(true);

  // Audio / TTS States
  const [speakingTarget, setSpeakingTarget] = useState<"question" | "explanation" | null>(null);
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [voiceGender, setVoiceGender] = useState<"female" | "male">("female");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const feedbackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const rawSaved = localStorage.getItem("lankadrive_saved_ids");
      if (rawSaved) setSavedIds(JSON.parse(rawSaved));
      const rawDone = localStorage.getItem("lankadrive_completed_ids");
      if (rawDone) setCompletedIds(JSON.parse(rawDone));
      const savedTheme = localStorage.getItem("lankadrive_theme");
      if (savedTheme === "dark") setDarkMode(true);
    } catch {}
    if (signQuestions.length > 0) {
      setMiniIdx(Math.floor(Math.random() * signQuestions.length));
    }
  }, [signQuestions.length]);

  useEffect(() => {
    try {
      localStorage.setItem("lankadrive_saved_ids", JSON.stringify(savedIds));
    } catch {}
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem("lankadrive_completed_ids", JSON.stringify(completedIds));
    } catch {}
  }, [completedIds]);

  // Tactile Web Audio Micro-Feedback
  const playMicroSound = (type: "tick" | "correct" | "wrong") => {
    if (!sfxEnabled || typeof window === "undefined") return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      const now = ctx.currentTime;
      if (type === "tick") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(520, now);
        gain.gain.setValueAtTime(0.03, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        osc.start(now);
        osc.stop(now + 0.04);
      } else if (type === "correct") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.setValueAtTime(880, now + 0.08);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now);
        osc.stop(now + 0.22);
      } else {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(210, now);
        osc.frequency.linearRampToValueAtTime(160, now + 0.16);
        gain.gain.setValueAtTime(0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.start(now);
        osc.stop(now + 0.18);
      }
    } catch {}
  };

  const toggleTheme = () => {
    playMicroSound("tick");
    setDarkMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("lankadrive_theme", next ? "dark" : "light");
      } catch {}
      return next;
    });
  };

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingTarget(null);
    setLoadingAudio(false);
  };

  useEffect(() => {
    stopAudio();
    setShowMobileNavGrid(false);
  }, [currentIdx, mode]);

  useEffect(() => {
    return () => stopAudio();
  }, []);

  useEffect(() => {
    if (mode !== "quiz") return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setMode("result");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [mode]);

  const trueShuffle = <T,>(array: T[]): T[] => {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  const resetSession = (selected: Question[], title: string, mins: number, exactPassMarks: number) => {
    playMicroSound("tick");
    stopAudio();
    setQuizQuestions(selected);
    setExamTitle(title);
    setPassScore(Math.min(selected.length, exactPassMarks));
    setTimeLeft(mins * 60);
    setAnswers({});
    setStreak(0);
    setBestStreak(0);
    setCurrentIdx(0);
    setReviewWrongOnly(true);
    setMode("quiz");
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // DMT Official Light Vehicle Exam: 40 Questions | 60 Minutes | Pass: 30
  const startLightVehicleExam = () => {
    const pool = QUESTIONS.filter((q) => q.category !== "mechanical");
    const selected = trueShuffle(pool).slice(0, Math.min(40, pool.length));
    resetSession(selected, "සැහැල්ලු වාහන විභාගය", 60, 30);
  };

  // DMT Official Heavy Vehicle Exam: 45 Questions (40 General + 5 Mechanical) | 60 Minutes | Pass: 35
  const startHeavyVehicleExam = () => {
    const general = trueShuffle(QUESTIONS.filter((q) => q.category !== "mechanical")).slice(0, 40);
    const mech = trueShuffle(QUESTIONS.filter((q) => q.category === "mechanical")).slice(0, 5);
    resetSession([...general, ...mech], "බර වාහන විභාගය", 60, 35);
  };

  const startCategoryPractice = (cat: "signs" | "rules" | "mechanical", title: string) => {
    const pool = trueShuffle(QUESTIONS.filter((q) => q.category === cat));
    resetSession(pool, title, 60, Math.max(1, Math.ceil(pool.length * 0.75)));
  };

  const toggleSaveQuestion = (id: number) => {
    playMicroSound("tick");
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSelectOption = (optionIdx: number) => {
    if (answers[currentIdx] !== undefined) return;
    stopAudio();
    const q = quizQuestions[currentIdx];
    const isRight = optionIdx === q.correctIndex;
    setAnswers((prev) => ({ ...prev, [currentIdx]: optionIdx }));

    if (isRight) {
      playMicroSound("correct");
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      if (nextStreak > bestStreak) setBestStreak(nextStreak);
      if (!completedIds.includes(q.id)) {
        setCompletedIds((prev) => [...prev, q.id]);
      }
    } else {
      playMicroSound("wrong");
      setStreak(0);
    }

    setTimeout(() => {
      feedbackRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 120);
  };

  useEffect(() => {
    if (mode !== "quiz") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (["1", "2", "3", "4"].includes(e.key)) {
        const idx = parseInt(e.key, 10) - 1;
        if (quizQuestions[currentIdx]?.options[idx]) {
          handleSelectOption(idx);
        }
      } else if (e.key === "ArrowRight" && currentIdx < quizQuestions.length - 1) {
        setCurrentIdx((i) => i + 1);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (e.key === "ArrowLeft" && currentIdx > 0) {
        setCurrentIdx((i) => i - 1);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const playSinhalaSpeech = async (text: string, target: "question" | "explanation") => {
    if (speakingTarget === target) {
      stopAudio();
      return;
    }

    stopAudio();
    setSpeakingTarget(target);
    setLoadingAudio(true);

    try {
      const res = await fetch(
        `/api/tts?text=${encodeURIComponent(text)}&voice=${voiceGender}`
      );

      if (!res.ok) {
        setSpeakingTarget(null);
        setLoadingAudio(false);
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;

      audio.oncanplaythrough = () => setLoadingAudio(false);
      audio.onended = () => {
        URL.revokeObjectURL(url);
        setSpeakingTarget(null);
        setLoadingAudio(false);
      };
      audio.onerror = () => {
        URL.revokeObjectURL(url);
        setSpeakingTarget(null);
        setLoadingAudio(false);
      };

      await audio.play();
    } catch {
      setSpeakingTarget(null);
      setLoadingAudio(false);
    }
  };

  const handleListenQuestion = (q: Question) => {
    const fullText = `${q.question}. පළමු පිළිතුර: ${q.options[0]}. දෙවන පිළිතුර: ${q.options[1]}. තෙවන පිළිතුර: ${q.options[2]}. සිව්වන පිළිතුර: ${q.options[3]}.`;
    playSinhalaSpeech(fullText, "question");
  };

  const handleListenExplanation = (q: Question, userAnsIdx: number) => {
    const isRight = userAnsIdx === q.correctIndex;
    const prefix = isRight
      ? "ඔබේ පිළිතුර නිවැරදියි."
      : `ඔබ තෝරාගත් ${q.options[userAnsIdx]} වැරදියි. නිවැරදි පිළිතුර වන්නේ ${q.options[q.correctIndex]}.`;
    const fullText = `${prefix} ${q.simpleSummary}. මතක තබා ගැනීමේ ක්‍රමය: ${q.memoryTrick}`;
    playSinhalaSpeech(fullText, "explanation");
  };

  const score = quizQuestions.reduce(
    (acc, q, i) => (answers[i] === q.correctIndex ? acc + 1 : acc),
    0
  );
  const answeredCount = Object.keys(answers).length;
  const passed = score >= passScore;

  const catStats = useMemo(() => {
    const calc = (cat: "signs" | "rules" | "mechanical") => {
      const list = QUESTIONS.filter((q) => q.category === cat);
      const done = list.filter((q) => completedIds.includes(q.id)).length;
      return { total: list.length, done, pct: Math.round((done / Math.max(1, list.length)) * 100) };
    };
    return {
      signs: calc("signs"),
      rules: calc("rules"),
      mechanical: calc("mechanical"),
    };
  }, [completedIds]);

  const miniQ = signQuestions[miniIdx];
  const miniChoices = useMemo(() => {
    if (!miniQ) return [];
    const correctOpt = miniQ.options[miniQ.correctIndex];
    const distractors = miniQ.options.filter((_, i) => i !== miniQ.correctIndex).slice(0, 2);
    const combined = [
      { text: correctOpt, isCorrect: true },
      ...distractors.map((d) => ({ text: d, isCorrect: false })),
    ];
    const shift = miniIdx % combined.length;
    return [...combined.slice(shift), ...combined.slice(0, shift)];
  }, [miniQ, miniIdx]);

  const anatomySamples = useMemo(() => {
    return signQuestions.filter((q) => classifySign(q.signType) === anatomyTab).slice(0, 3);
  }, [signQuestions, anatomyTab]);

  const filteredSigns = useMemo(() => {
    if (!signSearch.trim()) return signQuestions;
    const term = signSearch.trim().toLowerCase();
    return signQuestions.filter(
      (q) =>
        q.options[q.correctIndex].toLowerCase().includes(term) ||
        q.simpleSummary.toLowerCase().includes(term) ||
        String(q.id) === term
    );
  }, [signSearch, signQuestions]);

  const shareWhatsApp = () => {
    const text = `🚦 *LankaDrive — රියදුරු බලපත්‍ර විභාග පෙරහුරුව*\n\nමම *${examTitle}* වලින් *${score}/${quizQuestions.length}* ක් ලබාගෙන *${passed ? "සමත් (PASS) 🏆" : "පුහුණු වුණා 💪"}*!\n\nඔයත් පුහුණු වෙන්න 👇\n${typeof window !== "undefined" ? window.location.origin : ""}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const currentQ = quizQuestions[currentIdx];
  const selectedAns = answers[currentIdx];
  const isAnswered = selectedAns !== undefined;
  const isUserCorrect = isAnswered && selectedAns === currentQ?.correctIndex;
  const signMeta = getSignShapeMeta(currentQ?.signType);

  const overallMasteryPct = Math.round((completedIds.length / Math.max(1, QUESTIONS.length)) * 100);
  const driverRank =
    overallMasteryPct >= 75
      ? "විභාගයට සූදානම් (EXAM READY)"
      : overallMasteryPct >= 30
      ? "පුහුණු රියදුරු (ACTIVE LEARNER)"
      : "ආධුනික රියදුරු (NOVICE)";

  // Architectural Studio Surfaces
  const pageBg = darkMode
    ? "bg-[#0C0D10] text-zinc-100"
    : "bg-[#F3F2EE] text-zinc-900";
  const surfaceBg = darkMode
    ? "bg-[#15171C] border-zinc-800"
    : "bg-white border-zinc-200/90 shadow-[0_2px_12px_-4px_rgba(0,0,0,0.05)]";
  const subtleBg = darkMode
    ? "bg-[#1E2128] border-zinc-800"
    : "bg-[#F7F6F2] border-zinc-200/80";
  const muted = darkMode ? "text-zinc-400" : "text-zinc-500";
  const strongText = darkMode ? "text-zinc-100" : "text-zinc-900";

  return (
    <div
      className={`min-h-screen ${pageBg} font-sans antialiased transition-colors pb-24 lg:pb-10 ${
        largeText ? "text-lg" : "text-[15px] sm:text-base"
      }`}
    >
      <style>{`
        .studio-grid {
          background-size: 28px 28px;
          background-image: radial-gradient(
            circle,
            ${darkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"} 1px,
            transparent 1px
          );
        }
        @keyframes eqWave {
          0%, 100% { transform: scaleY(0.3); }
          50% { transform: scaleY(1); }
        }
        .eq-1 { animation: eqWave 0.65s ease-in-out infinite; }
        .eq-2 { animation: eqWave 0.45s ease-in-out infinite 0.15s; }
        .eq-3 { animation: eqWave 0.75s ease-in-out infinite 0.25s; }
      `}</style>

      {/* ================= TOP HEADER ================= */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md ${
          darkMode
            ? "bg-[#0C0D10]/90 border-zinc-800"
            : "bg-[#F3F2EE]/90 border-zinc-200"
        }`}
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-6">
            <button
              onClick={() => {
                playMicroSound("tick");
                setMode("home");
              }}
              className="flex items-center gap-2.5 text-left group"
            >
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-amber-400 text-zinc-950 flex items-center justify-center font-black text-lg tracking-tighter group-hover:scale-105 transition-transform">
                L
              </div>
              <div>
                <div className="font-black text-base sm:text-lg tracking-tight leading-none">
                  LankaDrive
                </div>
                <div className={`text-[10px] font-bold tracking-widest uppercase mt-0.5 ${muted}`}>
                  DMT EXAM STUDIO
                </div>
              </div>
            </button>

            {/* Desktop Navigation Tabs */}
            <nav className="hidden lg:flex items-center gap-1 border-l border-zinc-300/60 dark:border-zinc-800 pl-6">
              <button
                onClick={() => {
                  playMicroSound("tick");
                  setMode("home");
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-extrabold transition ${
                  mode === "home"
                    ? darkMode
                      ? "bg-white text-zinc-950"
                      : "bg-zinc-900 text-white"
                    : `${muted} hover:text-amber-500`
                }`}
              >
                විභාග පුවරුව
              </button>

              <button
                onClick={() => {
                  playMicroSound("tick");
                  setMode("exam-info");
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-extrabold transition flex items-center gap-1.5 ${
                  mode === "exam-info"
                    ? darkMode
                      ? "bg-white text-zinc-950"
                      : "bg-zinc-900 text-white"
                    : `${muted} hover:text-amber-500`
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>විභාග නීති හා ලකුණු ක්‍රමය</span>
              </button>

              <button
                onClick={() => {
                  playMicroSound("tick");
                  setMode("signs-guide");
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-extrabold transition flex items-center gap-1.5 ${
                  mode === "signs-guide"
                    ? darkMode
                      ? "bg-white text-zinc-950"
                      : "bg-zinc-900 text-white"
                    : `${muted} hover:text-amber-500`
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>සංඥා මාලාව ({signQuestions.length})</span>
              </button>

              <button
                onClick={() => {
                  playMicroSound("tick");
                  setMode("saved");
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-extrabold transition flex items-center gap-1.5 ${
                  mode === "saved"
                    ? darkMode
                      ? "bg-white text-zinc-950"
                      : "bg-zinc-900 text-white"
                    : `${muted} hover:text-amber-500`
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>Save කළ ප්‍රශ්න ({savedIds.length})</span>
              </button>
            </nav>
          </div>

          {/* Right Utility Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => setSfxEnabled((v) => !v)}
              title="ශබ්ද ප්‍රයෝග (Sound FX)"
              className={`w-9 h-9 rounded-lg border flex items-center justify-center transition touch-manipulation ${subtleBg} ${
                sfxEnabled ? "text-amber-500" : muted
              }`}
            >
              {sfxEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              onClick={() => {
                playMicroSound("tick");
                setLargeText((v) => !v);
              }}
              className={`h-9 px-2.5 sm:px-3 rounded-lg border text-xs font-extrabold transition touch-manipulation ${
                largeText
                  ? "bg-amber-400 text-zinc-950 border-amber-400"
                  : `${subtleBg} ${strongText}`
              }`}
            >
              {largeText ? "A-" : "A+"}
            </button>

            <button
              onClick={toggleTheme}
              aria-label="Theme Switch"
              className={`w-9 h-9 rounded-lg border flex items-center justify-center transition touch-manipulation ${subtleBg}`}
            >
              {darkMode ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-zinc-700" />
              )}
            </button>

            {mode === "quiz" && (
              <div
                className={`h-9 px-3 rounded-lg border font-mono text-xs sm:text-sm font-black flex items-center gap-1.5 ${
                  timeLeft < 180
                    ? "bg-rose-500/15 border-rose-500/40 text-rose-500"
                    : `${subtleBg} ${strongText}`
                }`}
              >
                <Clock className="w-3.5 h-3.5 text-amber-500" />
                {formatTime(timeLeft)}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ================= HOME: FULL-VIEWPORT EDITORIAL & INTERACTIVE STUDIO ================= */}
      {mode === "home" && (
        <div className="studio-grid">
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 pt-5 sm:pt-7">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              {/* LEFT ZONE (7 Cols) */}
              <div className="lg:col-span-7 flex flex-col justify-between gap-5">
                {/* 1. Editorial Hero + Vehicle Modes */}
                <div className={`${surfaceBg} border rounded-2xl p-5 sm:p-7`}>
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-zinc-200/70 dark:border-zinc-800">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                      ශ්‍රී ලංකා මෝටර් රථ ප්‍රවාහන දෙපාර්තමේන්තු විභාග පෙරහුරුව
                    </span>
                    <button
                      onClick={() => {
                        playMicroSound("tick");
                        setMode("exam-info");
                      }}
                      className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-600 dark:text-amber-400 hover:underline"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>විභාග කාලය හා ලකුණු ක්‍රමය →</span>
                    </button>
                  </div>

                  <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-[1.2]">
                    රියදුරු බලපත්‍ර ලිඛිත විභාගය{" "}
                    <span className="underline decoration-amber-400 decoration-4 underline-offset-4">
                      පළමු පාරින්ම
                    </span>{" "}
                    සමත් වෙමු.
                  </h1>
                  <p className={`text-xs sm:text-sm mt-3 leading-relaxed max-w-2xl ${muted}`}>
                    සිංහල කටහඬින් ප්‍රශ්න අසමින්, පිළිතුරක් වැරදුණොත් ඒ පිළිතුරට අදාළ සංඥාවත් නිවැරදි සංඥාවත් එක ළඟ සංසන්දනය කරමින් පහසුවෙන් ඉගෙන ගන්න.
                  </p>

                  {/* 2 Primary Vehicle Exam Launchers (Official DMT Times & Pass Marks) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-6">
                    <button
                      onClick={startLightVehicleExam}
                      className="group text-left bg-amber-400 hover:bg-amber-300 text-zinc-950 rounded-xl p-4 sm:p-5 transition-all active:scale-[0.99] flex items-center justify-between gap-3 shadow-sm touch-manipulation"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-lg bg-zinc-950 text-amber-400 flex items-center justify-center shrink-0">
                          <Car className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="font-black text-base sm:text-lg leading-tight">
                            සැහැල්ලු වාහන
                          </div>
                          <div className="text-xs font-bold text-zinc-950/80 mt-0.5">
                            ප්‍රශ්න 40 • පැය 1 (විනාඩි 60) • සමත්: 30
                          </div>
                        </div>
                      </div>
                      <ArrowUpRight className="w-5 h-5 shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </button>

                    <button
                      onClick={startHeavyVehicleExam}
                      className={`group text-left rounded-xl p-4 sm:p-5 border-2 transition-all active:scale-[0.99] flex items-center justify-between gap-3 touch-manipulation ${
                        darkMode
                          ? "bg-zinc-900 border-zinc-700 hover:border-emerald-400 text-white"
                          : "bg-zinc-900 border-zinc-900 hover:bg-zinc-800 text-white"
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-lg bg-emerald-400 text-zinc-950 flex items-center justify-center shrink-0">
                          <Truck className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="font-black text-base sm:text-lg leading-tight">
                            බර වාහන විභාගය
                          </div>
                          <div className="text-xs font-bold text-zinc-300 mt-0.5">
                            ප්‍රශ්න 45 • පැය 1 (විනාඩි 60) • සමත්: 35
                          </div>
                        </div>
                      </div>
                      <ArrowUpRight className="w-5 h-5 shrink-0 text-emerald-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </button>
                  </div>
                </div>

                {/* 2. Topic Drills Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <button
                    onClick={() => startCategoryPractice("signs", "මාර්ග සංඥා පුහුණුව")}
                    className={`${surfaceBg} border hover:border-amber-500 rounded-2xl p-4 text-left transition active:scale-[0.99] flex flex-col justify-between gap-3 touch-manipulation`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
                        01 • සංඥා
                      </span>
                      <Play className="w-3.5 h-3.5 text-amber-500 fill-current" />
                    </div>
                    <div>
                      <div className="font-extrabold text-base">මාර්ග සංඥා</div>
                      <div className={`text-xs mt-0.5 ${muted}`}>
                        {catStats.signs.done} / {catStats.signs.total} සම්පූර්ණයි
                      </div>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                      <div
                        className="h-full bg-amber-400 rounded-full"
                        style={{ width: `${catStats.signs.pct}%` }}
                      />
                    </div>
                  </button>

                  <button
                    onClick={() => startCategoryPractice("rules", "මාර්ග නීති පුහුණුව")}
                    className={`${surfaceBg} border hover:border-sky-500 rounded-2xl p-4 text-left transition active:scale-[0.99] flex flex-col justify-between gap-3 touch-manipulation`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black uppercase tracking-wider text-sky-600 dark:text-sky-400">
                        02 • නීති
                      </span>
                      <Play className="w-3.5 h-3.5 text-sky-500 fill-current" />
                    </div>
                    <div>
                      <div className="font-extrabold text-base">මාර්ග නීති</div>
                      <div className={`text-xs mt-0.5 ${muted}`}>
                        {catStats.rules.done} / {catStats.rules.total} සම්පූර්ණයි
                      </div>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                      <div
                        className="h-full bg-sky-500 rounded-full"
                        style={{ width: `${catStats.rules.pct}%` }}
                      />
                    </div>
                  </button>

                  <button
                    onClick={() => startCategoryPractice("mechanical", "වාහන කාර්මික දැනුම")}
                    className={`${surfaceBg} border hover:border-emerald-500 rounded-2xl p-4 text-left transition active:scale-[0.99] flex flex-col justify-between gap-3 touch-manipulation`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                        03 • කාර්මික
                      </span>
                      <Play className="w-3.5 h-3.5 text-emerald-500 fill-current" />
                    </div>
                    <div>
                      <div className="font-extrabold text-base">කාර්මික දැනුම</div>
                      <div className={`text-xs mt-0.5 ${muted}`}>
                        {catStats.mechanical.done} / {catStats.mechanical.total} සම්පූර්ණයි
                      </div>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${catStats.mechanical.pct}%` }}
                      />
                    </div>
                  </button>
                </div>

                {/* 3. Interactive Sign Shape & Color Decoder */}
                <div className={`${surfaceBg} border rounded-2xl p-4 sm:p-5`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3.5">
                    <div>
                      <div className="font-black text-sm">
                        සංඥා හැඩයෙන් හඳුනාගැනීමේ රහස
                      </div>
                      <div className={`text-xs ${muted}`}>
                        හැඩය අනුව සංඥා වර්ග 3 ක්ලික් කර උදාහරණ බලන්න
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          playMicroSound("tick");
                          setAnatomyTab("mandatory");
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-extrabold border transition ${
                          anatomyTab === "mandatory"
                            ? "bg-rose-600 text-white border-rose-600"
                            : `${subtleBg} ${strongText}`
                        }`}
                      >
                        🔴 රවුම (නීති)
                      </button>
                      <button
                        onClick={() => {
                          playMicroSound("tick");
                          setAnatomyTab("warning");
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-extrabold border transition ${
                          anatomyTab === "warning"
                            ? "bg-amber-400 text-zinc-950 border-amber-400"
                            : `${subtleBg} ${strongText}`
                        }`}
                      >
                        🟡 ත්‍රිකෝණය
                      </button>
                      <button
                        onClick={() => {
                          playMicroSound("tick");
                          setAnatomyTab("info");
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-extrabold border transition ${
                          anatomyTab === "info"
                            ? "bg-sky-600 text-white border-sky-600"
                            : `${subtleBg} ${strongText}`
                        }`}
                      >
                        🔵 සලකුණු
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    {anatomySamples.map((item) => (
                      <div
                        key={item.id}
                        className={`${subtleBg} border rounded-xl p-2.5 flex flex-col items-center justify-between text-center`}
                      >
                        <div className="scale-75 origin-center -my-3">
                          <RoadSign type={item.signType} />
                        </div>
                        <div className="text-[11px] font-bold leading-snug line-clamp-2 mt-1">
                          {item.options[item.correctIndex]}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* RIGHT ZONE (5 Cols) */}
              <div className="lg:col-span-5 flex flex-col justify-between gap-5">
                {/* 1. Virtual Sri Lankan "L" Learner Card */}
                <div
                  className={`rounded-2xl border-2 p-5 sm:p-6 relative overflow-hidden ${
                    darkMode
                      ? "bg-gradient-to-br from-[#191C24] to-[#111318] border-zinc-700"
                      : "bg-gradient-to-br from-white to-[#ECEAE2] border-zinc-300 shadow-sm"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-rose-600 dark:text-rose-400">
                        <span className="w-2 h-2 rounded-full bg-rose-600" />
                        SRI LANKA LEARNER PERMIT
                      </div>
                      <h2 className="text-lg sm:text-xl font-black mt-1">
                        ආධුනික රියදුරු ප්‍රගති කාඩ්පත
                      </h2>
                      <div className="mt-1 inline-block px-2.5 py-0.5 rounded bg-amber-400/20 text-amber-700 dark:text-amber-300 text-[11px] font-extrabold">
                        {driverRank}
                      </div>
                    </div>

                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-white border-2 border-zinc-300 shadow-sm flex items-center justify-center shrink-0">
                      <span className="text-4xl sm:text-5xl font-black text-red-600 leading-none select-none">
                        L
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 mt-5 pt-4 border-t border-zinc-300/60 dark:border-zinc-800">
                    <div>
                      <div className={`text-[10px] font-bold uppercase ${muted}`}>සූදානම</div>
                      <div className="text-xl sm:text-2xl font-black text-amber-500">
                        {overallMasteryPct}%
                      </div>
                    </div>
                    <div>
                      <div className={`text-[10px] font-bold uppercase ${muted}`}>ප්‍රගුණ කළ</div>
                      <div className="text-xl sm:text-2xl font-black">
                        {completedIds.length}
                        <span className={`text-xs font-bold ${muted}`}>/{QUESTIONS.length}</span>
                      </div>
                    </div>
                    <div>
                      <div className={`text-[10px] font-bold uppercase ${muted}`}>Saved</div>
                      <div className="text-xl sm:text-2xl font-black">{savedIds.length}</div>
                    </div>
                  </div>
                </div>

                {/* 2. Interactive 3-Choice Sign Reflex Mini-Challenge */}
                {miniQ && (
                  <div className={`${surfaceBg} border rounded-2xl p-5 flex-1 flex flex-col justify-between gap-3.5`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-amber-500" />
                        <span className="text-xs font-black uppercase tracking-wider">
                          ක්ෂණික සංඥා අභියෝගය
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {miniCombo > 0 && (
                          <span className="text-xs font-black text-orange-500 flex items-center gap-0.5">
                            <Flame className="w-3.5 h-3.5 fill-orange-500" /> {miniCombo}
                          </span>
                        )}
                        <button
                          onClick={() => {
                            playMicroSound("tick");
                            setMiniPicked(null);
                            setMiniIdx((prev) => (prev + 1) % signQuestions.length);
                          }}
                          className={`h-7 px-2.5 rounded-lg border text-[11px] font-extrabold flex items-center gap-1 hover:border-amber-400 transition touch-manipulation ${subtleBg}`}
                        >
                          <Shuffle className="w-3 h-3" />
                          <span>ඊළඟ</span>
                        </button>
                      </div>
                    </div>

                    <div className={`${subtleBg} border rounded-xl py-3 flex items-center justify-center`}>
                      <RoadSign type={miniQ.signType} />
                    </div>

                    <div className="space-y-2">
                      {miniChoices.map((choice, idx) => {
                        const isPicked = miniPicked === idx;
                        const hasPicked = miniPicked !== null;

                        let btnClass = `${subtleBg} hover:border-amber-400`;
                        if (hasPicked) {
                          if (choice.isCorrect) {
                            btnClass =
                              "bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300";
                          } else if (isPicked) {
                            btnClass =
                              "bg-rose-500/15 border-rose-500 text-rose-700 dark:text-rose-300";
                          } else {
                            btnClass = `${subtleBg} opacity-50`;
                          }
                        }

                        return (
                          <button
                            key={idx}
                            disabled={hasPicked}
                            onClick={() => {
                              setMiniPicked(idx);
                              if (choice.isCorrect) {
                                playMicroSound("correct");
                                setMiniCombo((c) => c + 1);
                              } else {
                                playMicroSound("wrong");
                                setMiniCombo(0);
                              }
                            }}
                            className={`w-full px-3.5 py-2.5 rounded-xl border text-left text-xs sm:text-[13px] font-bold transition flex items-center justify-between gap-2 touch-manipulation ${btnClass}`}
                          >
                            <span className="leading-snug">{choice.text}</span>
                            {hasPicked && choice.isCorrect && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                            )}
                            {hasPicked && isPicked && !choice.isCorrect && (
                              <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= DETAILED DMT EXAM GUIDE & RULES ================= */}
      {mode === "exam-info" && (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-5">
          {/* Header Banner */}
          <div className={`${surfaceBg} border rounded-2xl p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                OFFICIAL DMT SRI LANKA EXAM STRUCTURE
              </div>
              <h2 className="text-xl sm:text-3xl font-black mt-1">
                රියදුරු බලපත්‍ර ලිඛිත විභාගයේ සම්පූර්ණ විස්තරය
              </h2>
              <p className={`text-xs sm:text-sm mt-1.5 ${muted}`}>
                ශ්‍රී ලංකා මෝටර් රථ ප්‍රවාහන දෙපාර්තමේන්තුවේ (DMT) ප්‍රශ්න පත්‍ර ව්‍යුහය, කාලය සහ සමත් වීමේ ලකුණු ක්‍රමය
              </p>
            </div>
            <button
              onClick={() => setMode("home")}
              className={`self-start sm:self-center text-xs font-extrabold px-4 py-2.5 rounded-xl border shrink-0 ${subtleBg}`}
            >
              ← මුල් පිටුව
            </button>
          </div>

          {/* 2 Main Comparison Cards (Light vs Heavy Vehicles) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {/* Card 1: Light Vehicles */}
            <div className={`${surfaceBg} border-2 border-amber-400/50 rounded-2xl p-5 sm:p-6 flex flex-col justify-between space-y-4`}>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-amber-400 text-zinc-950 flex items-center justify-center">
                      <Car className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-black text-lg">සැහැල්ලු වාහන විභාගය</h3>
                      <span className={`text-xs font-semibold ${muted}`}>
                        පන්ති: A1, A, B1, B, G1, J
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className={`${subtleBg} border rounded-xl p-3 text-center`}>
                    <div className={`text-[11px] font-bold ${muted}`}>මුළු ප්‍රශ්න</div>
                    <div className="text-xl font-black mt-0.5">40</div>
                  </div>
                  <div className={`${subtleBg} border rounded-xl p-3 text-center`}>
                    <div className={`text-[11px] font-bold ${muted}`}>කාලය</div>
                    <div className="text-xl font-black text-amber-500 mt-0.5">විනාඩි 60</div>
                  </div>
                  <div className={`${subtleBg} border rounded-xl p-3 text-center`}>
                    <div className={`text-[11px] font-bold ${muted}`}>සමත් ලකුණු</div>
                    <div className="text-xl font-black text-emerald-500 mt-0.5">30 (75%)</div>
                  </div>
                </div>

                <div className="space-y-2 text-xs sm:text-sm leading-relaxed">
                  <div className="font-extrabold">ප්‍රශ්න පත්‍රය සැකසී ඇති ආකාරය:</div>
                  <ul className={`space-y-1.5 list-disc pl-5 ${muted}`}>
                    <li>
                      <strong className={strongText}>මාර්ග සංඥා සහ මාර්ග සලකුණු:</strong> ප්‍රශ්න 20ක්
                    </li>
                    <li>
                      <strong className={strongText}>මාර්ග නීති, රියදුරු විනය සහ ආරක්ෂාව:</strong> ප්‍රශ්න 20ක්
                    </li>
                    <li>
                      සෑම ප්‍රශ්නයකටම බහුවරණ (MCQ) පිළිතුරු 4 බැගින් ලැබේ. එක් ප්‍රශ්නයකට සාමාන්‍යයෙන් <strong className={strongText}>තත්පර 90ක</strong> කාලයක් හිමිවේ.
                    </li>
                  </ul>
                </div>
              </div>

              <button
                onClick={startLightVehicleExam}
                className="w-full h-11 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 transition"
              >
                <span>සැහැල්ලු වාහන පෙරහුරුව අරඹන්න</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>

            {/* Card 2: Heavy Vehicles */}
            <div className={`${surfaceBg} border-2 border-emerald-500/40 rounded-2xl p-5 sm:p-6 flex flex-col justify-between space-y-4`}>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-emerald-500 text-zinc-950 flex items-center justify-center">
                      <Truck className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-black text-lg">බර වාහන විභාගය</h3>
                      <span className={`text-xs font-semibold ${muted}`}>
                        පන්ති: C1, C, CE, D1, D, DE
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className={`${subtleBg} border rounded-xl p-3 text-center`}>
                    <div className={`text-[11px] font-bold ${muted}`}>මුළු ප්‍රශ්න</div>
                    <div className="text-xl font-black mt-0.5">45</div>
                  </div>
                  <div className={`${subtleBg} border rounded-xl p-3 text-center`}>
                    <div className={`text-[11px] font-bold ${muted}`}>කාලය</div>
                    <div className="text-xl font-black text-amber-500 mt-0.5">විනාඩි 60</div>
                  </div>
                  <div className={`${subtleBg} border rounded-xl p-3 text-center`}>
                    <div className={`text-[11px] font-bold ${muted}`}>සමත් ලකුණු</div>
                    <div className="text-xl font-black text-emerald-500 mt-0.5">35 (78%)</div>
                  </div>
                </div>

                <div className="space-y-2 text-xs sm:text-sm leading-relaxed">
                  <div className="font-extrabold">ප්‍රශ්න පත්‍රය සැකසී ඇති ආකාරය:</div>
                  <ul className={`space-y-1.5 list-disc pl-5 ${muted}`}>
                    <li>
                      <strong className={strongText}>සාමාන්‍ය මාර්ග සංඥා සහ මාර්ග නීති:</strong> ප්‍රශ්න 40ක්
                    </li>
                    <li>
                      <strong className={strongText}>වාහන කාර්මික හා තාක්ෂණික දැනුම:</strong> ප්‍රශ්න 5ක්
                    </li>
                    <li>
                      <span className="text-amber-600 dark:text-amber-400 font-semibold">
                        විශේෂ සටහන:
                      </span>{" "}
                      දැනටමත් සැහැල්ලු වාහන බලපත්‍රය ලබා වසර 2ක් සම්පූර්ණ වී බර වාහන සඳහා පමණක් පෙනී සිටින අයට DMT කාර්යාලයේදී <strong className={strongText}>කාර්මික ප්‍රශ්න 20ක විශේෂ පත්‍රයක්</strong> (විනාඩි 30 / සමත් ලකුණු 15) ලැබෙන අවස්ථාද ඇත.
                    </li>
                  </ul>
                </div>
              </div>

              <button
                onClick={startHeavyVehicleExam}
                className="w-full h-11 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 transition"
              >
                <span>බර වාහන පෙරහුරුව අරඹන්න</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Exam Hall Rules & Practical Tips */}
          <div className={`${surfaceBg} border rounded-2xl p-5 sm:p-6 space-y-4`}>
            <h3 className="font-black text-base sm:text-lg flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-amber-500" />
              <span>විභාග ශාලාවේදී අනිවාර්යයෙන් දැනගත යුතු කරුණු</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs sm:text-sm">
              <div className={`${subtleBg} border rounded-xl p-4 space-y-1.5`}>
                <div className="font-extrabold text-emerald-600 dark:text-emerald-400">
                  1. වැරදි පිළිතුරු වලට ලකුණු කැපෙන්නේ නැත
                </div>
                <p className={`leading-relaxed ${muted}`}>
                  Negative Marking නොමැති නිසා කිසිදු ප්‍රශ්නයක් හිස්ව තබන්න එපා. නොදන්නා ප්‍රශ්නයකට වුවද වඩාත් සුදුසු පිළිතුර තෝරන්න.
                </p>
              </div>

              <div className={`${subtleBg} border rounded-xl p-4 space-y-1.5`}>
                <div className="font-extrabold text-sky-600 dark:text-sky-400">
                  2. පරිගණක විභාගය (Computer Test)
                </div>
                <p className={`leading-relaxed ${muted}`}>
                  වේරහැර සහ ප්‍රධාන දිස්ත්‍රික් කාර්යාලවල පැවැත්වෙන්නේ ස්පර්ශ තිර (Touch Screen) පරිගණක විභාගයකි. විභාගය අවසන් වූ සැණින් ප්‍රතිඵලය තිරයේ දිස්වේ.
                </p>
              </div>

              <div className={`${subtleBg} border rounded-xl p-4 space-y-1.5`}>
                <div className="font-extrabold text-amber-600 dark:text-amber-400">
                  3. රැගෙන යා යුතු ලියකියවිලි
                </div>
                <p className={`leading-relaxed ${muted}`}>
                  ජාතික හැඳුනුම්පත (NIC), වෛද්‍ය සහතිකය (NTMI Medical), විභාග ප්‍රවේශ පත්‍රය සහ මුදල් ගෙවූ රිසිට්පත අනිවාර්යයෙන් රැගෙන යන්න.
                </p>
              </div>

              <div className={`${subtleBg} border rounded-xl p-4 space-y-1.5`}>
                <div className="font-extrabold text-rose-600 dark:text-rose-400">
                  4. සමත් වූ පසු L-පුවරුව (Learner Permit)
                </div>
                <p className={`leading-relaxed ${muted}`}>
                  ලිඛිත විභාගය සමත් වූ පසු ඔබට තාවකාලික පුහුණුවන්නන්ගේ බලපත්‍රය (Learner Permit) හිමිවන අතර, ඉන් මාස 3කට පසු ප්‍රායෝගික පරීක්ෂණයට (Trial) පෙනී සිටිය හැක.
                </p>
              </div>
            </div>

            <div className={`p-3.5 rounded-xl border flex items-start gap-2.5 text-xs ${subtleBg} ${muted}`}>
              <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <span>
                සැ.යු: ඇතැම් ප්‍රාදේශීය ලේකම් කාර්යාල හරහා පැවැත්වෙන මුද්‍රිත ප්‍රශ්න පත්‍ර විභාගවලදී කාලය විනාඩි 60 සිට 75 දක්වා සුළු වශයෙන් වෙනස් විය හැකි නමුත් ප්‍රශ්න සංඛ්‍යාව (40 / 45) සහ සමත් ලකුණු (30 / 35) සෑම විටම සමාන වේ.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ================= QUIZ MODE (Split-Screen Studio) ================= */}
      {mode === "quiz" && currentQ && (
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 pt-4 sm:pt-6">
          <div className="flex items-center justify-between text-xs mb-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-black px-2 py-0.5 rounded bg-amber-400 text-zinc-950">
                #{currentQ.id}
              </span>
              <span className={`font-bold truncate ${muted}`}>{examTitle}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {streak >= 2 && (
                <span className="text-orange-500 font-black flex items-center gap-0.5">
                  <Flame className="w-3.5 h-3.5 fill-orange-500" /> {streak}x
                </span>
              )}
              <span className="font-black">
                {currentIdx + 1} / {quizQuestions.length}
              </span>
            </div>
          </div>

          <div className="w-full h-1.5 rounded-full bg-zinc-300/70 dark:bg-zinc-800 overflow-hidden mb-5">
            <div
              className="h-full bg-amber-400 transition-all duration-300"
              style={{ width: `${((currentIdx + 1) / quizQuestions.length) * 100}%` }}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* LEFT COLUMN (5 Cols) */}
            <div className={`lg:col-span-5 ${surfaceBg} border rounded-2xl p-4 sm:p-6 space-y-4`}>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleListenQuestion(currentQ)}
                  className={`flex-1 h-11 px-4 rounded-xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2.5 transition active:scale-[0.99] touch-manipulation ${
                    speakingTarget === "question"
                      ? "bg-rose-600 text-white"
                      : darkMode
                      ? "bg-amber-400 text-zinc-950 hover:bg-amber-300"
                      : "bg-zinc-900 text-white hover:bg-zinc-800"
                  }`}
                >
                  {speakingTarget === "question" ? (
                    <>
                      <div className="flex items-end gap-0.5 h-3.5">
                        <span className="w-1 h-full bg-white rounded-full eq-1" />
                        <span className="w-1 h-full bg-white rounded-full eq-2" />
                        <span className="w-1 h-full bg-white rounded-full eq-3" />
                      </div>
                      <span>{loadingAudio ? "සූදානම් වෙමින්..." : "නවත්වන්න"}</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4 text-amber-400" />
                      <span>සිංහලෙන් අසන්න</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => {
                    stopAudio();
                    playMicroSound("tick");
                    setVoiceGender((v) => (v === "female" ? "male" : "female"));
                  }}
                  className={`h-11 px-3 rounded-xl border text-xs font-extrabold shrink-0 touch-manipulation ${subtleBg}`}
                >
                  {voiceGender === "female" ? "👩 තිළිණි" : "👨 සමීර"}
                </button>

                <button
                  onClick={() => toggleSaveQuestion(currentQ.id)}
                  aria-label="Save Question"
                  className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 touch-manipulation ${
                    savedIds.includes(currentQ.id)
                      ? "bg-amber-400/20 border-amber-400 text-amber-500"
                      : `${subtleBg} ${muted}`
                  }`}
                >
                  <Bookmark
                    className={`w-4 h-4 ${savedIds.includes(currentQ.id) ? "fill-amber-500" : ""}`}
                  />
                </button>
              </div>

              {currentQ.signType && (
                <div className={`${subtleBg} border rounded-xl py-4 px-3 flex flex-col items-center`}>
                  <RoadSign type={currentQ.signType} />
                  {signMeta && (
                    <span
                      className={`mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-bold ${signMeta.pill}`}
                    >
                      <span className={`w-2 h-2 rounded-full ${signMeta.dot}`} />
                      {signMeta.text}
                    </span>
                  )}
                </div>
              )}

              <h2
                className={`${
                  largeText ? "text-xl sm:text-2xl" : "text-base sm:text-xl"
                } font-black leading-[1.6] pt-1`}
              >
                {currentQ.question}
              </h2>

              <div className="hidden lg:block pt-4 border-t border-zinc-200/70 dark:border-zinc-800 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className={`font-extrabold ${muted}`}>ප්‍රශ්න අංක පුවරුව</span>
                  <span className="font-black">
                    {answeredCount} / {quizQuestions.length}
                  </span>
                </div>
                <div className="grid grid-cols-10 gap-1.5">
                  {quizQuestions.map((q, i) => {
                    const ans = answers[i];
                    const isCurr = i === currentIdx;
                    let cell = `${subtleBg} ${strongText}`;
                    if (ans !== undefined) {
                      cell =
                        ans === q.correctIndex
                          ? "bg-emerald-500 text-white border-emerald-500"
                          : "bg-rose-500 text-white border-rose-500";
                    }
                    if (isCurr) cell += " ring-2 ring-amber-400";

                    return (
                      <button
                        key={q.id}
                        onClick={() => {
                          playMicroSound("tick");
                          setCurrentIdx(i);
                        }}
                        className={`h-7 rounded-md border text-[11px] font-extrabold flex items-center justify-center transition ${cell}`}
                      >
                        {i + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN (7 Cols) */}
            <div className="lg:col-span-7 space-y-4">
              <div className={`${surfaceBg} border rounded-2xl p-4 sm:p-6 space-y-3`}>
                {currentQ.options.map((opt, idx) => {
                  const isThisSelected = selectedAns === idx;
                  const isThisCorrect = idx === currentQ.correctIndex;

                  let cardStyle = `${subtleBg} hover:border-amber-500`;
                  let badgeStyle = darkMode
                    ? "bg-zinc-800 text-zinc-200"
                    : "bg-white border border-zinc-300 text-zinc-800";

                  if (isAnswered) {
                    if (isThisCorrect) {
                      cardStyle =
                        "bg-emerald-500/15 border-emerald-500 text-emerald-950 dark:text-white";
                      badgeStyle = "bg-emerald-500 text-white border-transparent";
                    } else if (isThisSelected && !isThisCorrect) {
                      cardStyle =
                        "bg-rose-500/15 border-rose-500 text-rose-950 dark:text-rose-100";
                      badgeStyle = "bg-rose-500 text-white border-transparent";
                    } else {
                      cardStyle = `${subtleBg} opacity-45`;
                    }
                  }

                  return (
                    <button
                      key={idx}
                      disabled={isAnswered}
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full min-h-[58px] text-left p-4 rounded-xl border-2 transition-all flex items-center justify-between gap-3 active:scale-[0.99] touch-manipulation ${cardStyle}`}
                    >
                      <div className="flex items-start gap-3.5">
                        <span
                          className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs sm:text-sm font-black shrink-0 ${badgeStyle}`}
                        >
                          {idx + 1}
                        </span>
                        <span
                          className={`${
                            largeText ? "text-lg" : "text-sm sm:text-base"
                          } font-bold leading-[1.55] pt-0.5`}
                        >
                          {opt}
                        </span>
                      </div>

                      {isAnswered && isThisCorrect && (
                        <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" />
                      )}
                      {isAnswered && isThisSelected && !isThisCorrect && (
                        <XCircle className="w-6 h-6 text-rose-500 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && selectedAns !== undefined && (
                <div
                  ref={feedbackRef}
                  className={`${surfaceBg} border rounded-2xl p-4 sm:p-6 space-y-4 scroll-mt-20`}
                >
                  <button
                    onClick={() => handleListenExplanation(currentQ, selectedAns)}
                    className={`w-full h-11 px-4 rounded-xl border font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition touch-manipulation ${
                      speakingTarget === "explanation"
                        ? "bg-rose-600 border-rose-600 text-white"
                        : "bg-amber-400/15 hover:bg-amber-400/25 border-amber-500/40 text-amber-700 dark:text-amber-300"
                    }`}
                  >
                    {speakingTarget === "explanation" ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-current" />
                        <span>පැහැදිලි කිරීම නවත්වන්න</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4" />
                        <span>පැහැදිලි කිරීම සිංහලෙන් අසන්න</span>
                      </>
                    )}
                  </button>

                  {!isUserCorrect && (
                    <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/35 space-y-3">
                      <div className="font-black text-sm text-rose-600 dark:text-rose-400 flex items-center gap-2">
                        <XCircle className="w-5 h-5 shrink-0" />
                        <span>
                          ඔබ තෝරාගත් (#{selectedAns + 1}) &ldquo;{currentQ.options[selectedAns]}&rdquo; වැරදියි!
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm leading-relaxed">
                        {currentQ.optionExplanations[selectedAns].meaning}
                      </p>

                      {currentQ.optionExplanations[selectedAns].signType && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                          <div className={`${surfaceBg} border border-rose-500/35 rounded-xl p-3 text-center`}>
                            <div className="text-[11px] font-black text-rose-600 dark:text-rose-400 mb-1.5">
                              ✗ ඔබ තෝරාගත් සංඥාව
                            </div>
                            <RoadSign type={currentQ.optionExplanations[selectedAns].signType} />
                          </div>

                          {currentQ.signType && (
                            <div className={`${surfaceBg} border border-emerald-500/35 rounded-xl p-3 text-center`}>
                              <div className="text-[11px] font-black text-emerald-600 dark:text-emerald-400 mb-1.5">
                                ✓ ප්‍රශ්නයේ නිවැරදි සංඥාව
                              </div>
                              <RoadSign type={currentQ.signType} />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/35 space-y-2.5">
                    <div className="font-black text-sm text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 shrink-0" />
                      <span>
                        නිවැරදි පිළිතුර: (#{currentQ.correctIndex + 1}){" "}
                        {currentQ.options[currentQ.correctIndex]}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed">{currentQ.simpleSummary}</p>
                    <div className="p-3 rounded-lg bg-amber-400/15 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs sm:text-sm font-bold flex items-start gap-2">
                      <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
                      <span>මතක තියාගන්න කෙටි ක්‍රමය: {currentQ.memoryTrick}</span>
                    </div>
                  </div>

                  <details className={`${subtleBg} border rounded-xl p-3.5`}>
                    <summary className="text-xs font-extrabold cursor-pointer select-none">
                      පිළිතුරු 4ම පිළිබඳ සම්පූර්ණ විග්‍රහය බලන්න
                    </summary>
                    <div className="mt-3 space-y-2">
                      {currentQ.optionExplanations.map((exp, idx) => (
                        <div
                          key={idx}
                          className={`p-3 rounded-lg text-xs leading-relaxed border ${
                            idx === currentQ.correctIndex
                              ? "bg-emerald-500/15 border-emerald-500/35 font-bold"
                              : `${surfaceBg}`
                          }`}
                        >
                          <span className="font-black mr-1">
                            {idx + 1}. {currentQ.options[idx]} —
                          </span>
                          {exp.meaning}
                        </div>
                      ))}
                    </div>
                  </details>
                </div>
              )}

              <div className="hidden lg:flex items-center justify-between gap-3 pt-1">
                <button
                  disabled={currentIdx === 0}
                  onClick={() => {
                    playMicroSound("tick");
                    setCurrentIdx((i) => i - 1);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className={`h-12 px-5 rounded-xl border text-sm font-extrabold disabled:opacity-30 flex items-center gap-1.5 transition ${surfaceBg}`}
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>පෙර ප්‍රශ්නය</span>
                </button>

                {currentIdx < quizQuestions.length - 1 ? (
                  <button
                    onClick={() => {
                      playMicroSound("tick");
                      setCurrentIdx((i) => i + 1);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className={`h-12 px-7 rounded-xl font-black text-sm flex items-center gap-1.5 transition ${
                      isAnswered
                        ? "bg-amber-400 hover:bg-amber-300 text-zinc-950 shadow-md"
                        : `${surfaceBg} border`
                    }`}
                  >
                    <span>ඊළඟ ප්‍රශ්නය</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      playMicroSound("correct");
                      stopAudio();
                      setMode("result");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="h-12 px-7 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-black text-sm shadow-md"
                  >
                    ප්‍රතිඵලය බලන්න 🏆
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= VISUAL SIGNS DIRECTORY ================= */}
      {mode === "signs-guide" && (
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 pt-5 space-y-5">
          <div className={`${surfaceBg} border rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
            <div>
              <h2 className="text-xl sm:text-2xl font-black">ශ්‍රී ලංකා මාර්ග සංඥා මාලාව</h2>
              <p className={`text-xs ${muted}`}>සංඥා {filteredSigns.length} ක් පෙන්වයි</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-80">
                <Search className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${muted}`} />
                <input
                  type="text"
                  value={signSearch}
                  onChange={(e) => setSignSearch(e.target.value)}
                  placeholder="සංඥාවේ නම හෝ අංකය සොයන්න..."
                  className={`w-full pl-10 pr-8 py-2.5 rounded-xl border text-xs sm:text-sm outline-none ${subtleBg} focus:border-amber-400`}
                />
                {signSearch && (
                  <button
                    onClick={() => setSignSearch("")}
                    className={`absolute right-3 top-1/2 -translate-y-1/2 ${muted}`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <button
                onClick={() => setMode("home")}
                className={`text-xs font-extrabold px-4 py-2.5 rounded-xl border shrink-0 ${subtleBg}`}
              >
                ← ආපසු
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredSigns.map((q) => (
              <div key={q.id} className={`${surfaceBg} border rounded-2xl p-4 flex flex-col justify-between`}>
                <div>
                  <div className={`text-[11px] font-mono font-bold mb-1 ${muted}`}>#{q.id}</div>
                  <RoadSign type={q.signType} />
                  <div className="font-black text-sm text-center mt-3">
                    {q.options[q.correctIndex]}
                  </div>
                  <p className={`text-xs mt-1.5 leading-relaxed ${muted}`}>{q.simpleSummary}</p>
                </div>
                <p className={`text-[11px] mt-3 p-2.5 rounded-xl border font-semibold ${subtleBg}`}>
                  💡 {q.memoryTrick}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= SAVED QUESTIONS ================= */}
      {mode === "saved" && (
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 pt-5 space-y-5">
          <div className={`${surfaceBg} border rounded-2xl p-4 sm:p-6 flex items-center justify-between`}>
            <h2 className="text-xl font-black">Save කළ ප්‍රශ්න ({savedIds.length})</h2>
            <button
              onClick={() => setMode("home")}
              className={`text-xs font-extrabold px-4 py-2 rounded-xl border ${subtleBg}`}
            >
              ← මුල් පිටුව
            </button>
          </div>

          {savedIds.length === 0 ? (
            <div className={`${surfaceBg} border rounded-2xl p-12 text-center text-sm ${muted}`}>
              තවම කිසිදු ප්‍රශ්නයක් Save කර නැත.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {QUESTIONS.filter((q) => savedIds.includes(q.id)).map((q) => (
                <div key={q.id} className={`${surfaceBg} border rounded-2xl p-5 space-y-3`}>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-mono font-bold ${muted}`}>#{q.id}</span>
                    <button
                      onClick={() => toggleSaveQuestion(q.id)}
                      className="text-xs text-rose-500 font-bold"
                    >
                      ඉවත් කරන්න
                    </button>
                  </div>
                  <RoadSign type={q.signType} />
                  <h3 className="font-extrabold text-sm">{q.question}</h3>
                  <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                    ✓ {q.options[q.correctIndex]}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= RESULT SCREEN ================= */}
      {mode === "result" && (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 space-y-5">
          <div className={`${surfaceBg} border rounded-2xl p-6 sm:p-8 text-center`}>
            <div
              className={`w-20 h-20 rounded-2xl mx-auto flex items-center justify-center mb-4 ${
                passed
                  ? "bg-emerald-500/15 text-emerald-500"
                  : "bg-rose-500/15 text-rose-500"
              }`}
            >
              {passed ? <Award className="w-11 h-11" /> : <XCircle className="w-11 h-11" />}
            </div>
            <h2 className="text-2xl sm:text-3xl font-black">
              {passed ? "සුභ පැතුම්! ඔබ විභාගය සමත් 🎉" : "තව ටිකක් පුහුණු වෙමු 💪"}
            </h2>
            <p className={`text-xs sm:text-sm mt-1.5 ${muted}`}>
              සමත් වීමට අවශ්‍ය ලකුණු: {passScore} / {quizQuestions.length} • Best Streak: 🔥 {bestStreak}
            </p>
            <div className="text-5xl font-black text-amber-500 my-5">
              {score} <span className={`text-xl ${muted}`}>/ {quizQuestions.length}</span>
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-3 mt-6">
              <button
                onClick={shareWhatsApp}
                className="h-12 px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-black text-sm flex items-center justify-center gap-2 shadow-md touch-manipulation"
              >
                <Share2 className="w-4 h-4" />
                WhatsApp Share
              </button>
              <button
                onClick={() => setMode("home")}
                className={`h-12 px-6 rounded-xl border font-extrabold text-sm flex items-center justify-center gap-2 touch-manipulation ${subtleBg}`}
              >
                <RotateCcw className="w-4 h-4" />
                මුල් පිටුවට
              </button>
            </div>
          </div>

          {quizQuestions.some((q, i) => answers[i] !== undefined && answers[i] !== q.correctIndex) && (
            <div className={`${surfaceBg} border rounded-2xl p-5 space-y-3`}>
              <div className="flex items-center justify-between">
                <h3 className="font-black text-sm text-rose-500">
                  වැරදුණු ප්‍රශ්න නැවත පරීක්ෂා කරන්න
                </h3>
                <button
                  onClick={() => setReviewWrongOnly((v) => !v)}
                  className={`text-xs font-extrabold px-3 py-1.5 rounded-lg border ${subtleBg}`}
                >
                  {reviewWrongOnly ? "හංගන්න" : "පෙන්වන්න"}
                </button>
              </div>

              {reviewWrongOnly && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {quizQuestions.map((q, i) => {
                    const userAns = answers[i];
                    if (userAns === undefined || userAns === q.correctIndex) return null;
                    return (
                      <div key={q.id} className={`${subtleBg} border rounded-xl p-4 space-y-2`}>
                        <div className={`text-xs font-bold ${muted}`}>ප්‍රශ්නය #{q.id}</div>
                        <RoadSign type={q.signType} />
                        <div className="font-bold text-xs sm:text-sm">{q.question}</div>
                        <div className="text-xs text-rose-500">
                          ✗ ඔබේ පිළිතුර: {q.options[userAns]}
                        </div>
                        <div className="text-xs text-emerald-600 dark:text-emerald-400 font-bold">
                          ✓ නිවැරදි පිළිතුර: {q.options[q.correctIndex]}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* MOBILE QUESTION JUMP MODAL */}
      {showMobileNavGrid && mode === "quiz" && (
        <div className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs flex items-end justify-center p-3 lg:hidden">
          <div className={`${surfaceBg} border rounded-2xl p-5 w-full max-w-md shadow-2xl space-y-4`}>
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-black text-sm">ප්‍රශ්න අංක පුවරුව</h4>
                <p className={`text-xs ${muted}`}>
                  පිළිතුරු දුන්: {answeredCount} / {quizQuestions.length}
                </p>
              </div>
              <button
                onClick={() => setShowMobileNavGrid(false)}
                className={`p-2 rounded-lg border ${subtleBg}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-8 gap-1.5 max-h-60 overflow-y-auto">
              {quizQuestions.map((q, i) => {
                const ans = answers[i];
                const isCurr = i === currentIdx;
                let cellStyle = `${subtleBg} ${strongText}`;
                if (ans !== undefined) {
                  cellStyle =
                    ans === q.correctIndex
                      ? "bg-emerald-500 text-white border-emerald-500"
                      : "bg-rose-500 text-white border-rose-500";
                }
                if (isCurr) cellStyle += " ring-2 ring-amber-400";

                return (
                  <button
                    key={q.id}
                    onClick={() => {
                      setCurrentIdx(i);
                      setShowMobileNavGrid(false);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className={`h-8 rounded-lg border text-xs font-black flex items-center justify-center ${cellStyle}`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* MOBILE STICKY BOTTOM BAR */}
      <div
        className={`lg:hidden fixed bottom-0 inset-x-0 z-30 backdrop-blur-md border-t px-3 py-2.5 ${
          darkMode
            ? "bg-[#0C0D10]/95 border-zinc-800"
            : "bg-[#F3F2EE]/95 border-zinc-200"
        }`}
      >
        {mode === "quiz" ? (
          <div className="flex items-center justify-between gap-2">
            <button
              disabled={currentIdx === 0}
              onClick={() => {
                playMicroSound("tick");
                setCurrentIdx((i) => i - 1);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={`h-11 px-4 rounded-xl border text-xs font-extrabold disabled:opacity-30 flex items-center gap-1 touch-manipulation ${subtleBg}`}
            >
              <ChevronLeft className="w-4 h-4" />
              <span>පෙර</span>
            </button>

            <button
              onClick={() => setShowMobileNavGrid((v) => !v)}
              className={`h-11 px-3.5 rounded-xl border text-xs font-black flex items-center gap-1.5 touch-manipulation ${subtleBg}`}
            >
              <LayoutGrid className="w-3.5 h-3.5 text-amber-500" />
              <span>
                {currentIdx + 1} / {quizQuestions.length}
              </span>
            </button>

            {currentIdx < quizQuestions.length - 1 ? (
              <button
                onClick={() => {
                  playMicroSound("tick");
                  setCurrentIdx((i) => i + 1);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className={`h-11 flex-1 max-w-[190px] px-4 rounded-xl font-black text-xs flex items-center justify-center gap-1 touch-manipulation ${
                  isAnswered
                    ? "bg-amber-400 text-zinc-950 shadow-sm"
                    : `${subtleBg} border`
                }`}
              >
                <span>ඊළඟ</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => {
                  playMicroSound("correct");
                  stopAudio();
                  setMode("result");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="h-11 flex-1 max-w-[200px] px-4 rounded-xl bg-emerald-500 text-white font-black text-xs flex items-center justify-center touch-manipulation"
              >
                ප්‍රතිඵලය 🏆
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-1.5">
            <button
              onClick={() => {
                playMicroSound("tick");
                setMode("home");
              }}
              className={`h-11 rounded-xl text-[11px] font-extrabold flex items-center justify-center touch-manipulation ${
                mode === "home"
                  ? darkMode
                    ? "bg-white text-zinc-950"
                    : "bg-zinc-900 text-white"
                  : `${subtleBg} border`
              }`}
            >
              මුල් පිටුව
            </button>
            <button
              onClick={() => {
                playMicroSound("tick");
                setMode("exam-info");
              }}
              className={`h-11 rounded-xl text-[11px] font-extrabold flex items-center justify-center touch-manipulation ${
                mode === "exam-info"
                  ? darkMode
                    ? "bg-white text-zinc-950"
                    : "bg-zinc-900 text-white"
                  : `${subtleBg} border`
              }`}
            >
              විභාග නීති
            </button>
            <button
              onClick={() => {
                playMicroSound("tick");
                setMode("signs-guide");
              }}
              className={`h-11 rounded-xl text-[11px] font-extrabold flex items-center justify-center touch-manipulation ${
                mode === "signs-guide"
                  ? darkMode
                    ? "bg-white text-zinc-950"
                    : "bg-zinc-900 text-white"
                  : `${subtleBg} border`
              }`}
            >
              සංඥා ({signQuestions.length})
            </button>
            <button
              onClick={() => {
                playMicroSound("tick");
                setMode("saved");
              }}
              className={`h-11 rounded-xl text-[11px] font-extrabold flex items-center justify-center touch-manipulation ${
                mode === "saved"
                  ? darkMode
                    ? "bg-white text-zinc-950"
                    : "bg-zinc-900 text-white"
                  : `${subtleBg} border`
              }`}
            >
              Saved ({savedIds.length})
            </button>
          </div>
        )}
      </div>
    </div>
  );
}