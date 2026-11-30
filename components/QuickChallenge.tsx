"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Sparkles, Flame, Shuffle, CheckCircle2, XCircle } from "lucide-react";
import { RawQuestion } from "@/data/questions";
import { PART1 } from "@/data/questionsPart1";
import { PART2 } from "@/data/questionsPart2";
import { PART3 } from "@/data/questionsPart3";
import { RoadSign } from "@/components/RoadSign";

const ALL_QUIZ_QUESTIONS: RawQuestion[] = [...PART1, ...PART2, ...PART3];

interface ActiveQuiz {
  question: RawQuestion;
  options: { text: string; isCorrect: boolean }[];
}

export function QuickChallenge() {
  const [quiz, setQuiz] = useState<ActiveQuiz | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [streak, setStreak] = useState<number>(0);

  const loadNext = useCallback(() => {
    const q =
      ALL_QUIZ_QUESTIONS[Math.floor(Math.random() * ALL_QUIZ_QUESTIONS.length)];

    const correctOpt = q.opts[q.ans];
    const wrongOpts = q.opts
      .filter((_, i) => i !== q.ans)
      .sort(() => Math.random() - 0.5)
      .slice(0, 2);

    const options = [
      { text: correctOpt, isCorrect: true },
      ...wrongOpts.map((text) => ({ text, isCorrect: false })),
    ].sort(() => Math.random() - 0.5);

    setQuiz({ question: q, options });
    setPicked(null);
  }, []);

  useEffect(() => {
    loadNext();
  }, [loadNext]);

  if (!quiz) return null;

  const handleAnswer = (index: number) => {
    if (picked !== null) return;
    setPicked(index);
    if (quiz.options[index].isCorrect) {
      setStreak((prev) => prev + 1);
    } else {
      setStreak(0);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-[#13171f] p-5 text-slate-100">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2 font-semibold text-slate-100">
          <Sparkles className="h-4 w-4 text-amber-400" />
          <span>ක්ෂණික දැනුම අභියෝගය</span>
        </div>

        <div className="flex items-center gap-3">
          {streak > 0 && (
            <span className="flex items-center gap-1 text-sm font-bold text-orange-400">
              <Flame className="h-4 w-4 fill-orange-400" />
              {streak}
            </span>
          )}
          <button
            onClick={loadNext}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
          >
            <Shuffle className="h-3.5 w-3.5" />
            ඊළඟ
          </button>
        </div>
      </div>

      {/* Question & Optional Sign */}
      <div className="mb-4 rounded-xl border border-slate-800/80 bg-[#1a1f29] p-5">
        <p className="text-center text-base font-medium leading-relaxed text-white">
          {quiz.question.q}
        </p>

        {quiz.question.sign && (
          <div className="mt-4">
            <RoadSign type={quiz.question.sign} />
          </div>
        )}
      </div>

      {/* 3 Shuffled Options */}
      <div className="space-y-2.5">
        {quiz.options.map((opt, idx) => {
          const answered = picked !== null;
          const isSelected = picked === idx;

          let btnClass =
            "border-slate-800 bg-[#1a1f29] text-slate-200 hover:border-slate-700";

          if (answered) {
            if (opt.isCorrect) {
              btnClass =
                "border-emerald-500/70 bg-emerald-950/40 text-emerald-300";
            } else if (isSelected) {
              btnClass = "border-rose-500/70 bg-rose-950/40 text-rose-300";
            } else {
              btnClass = "border-slate-800/50 bg-[#1a1f29]/50 text-slate-500";
            }
          }

          return (
            <button
              key={idx}
              onClick={() => handleAnswer(idx)}
              disabled={answered}
              className={`flex w-full items-center justify-between rounded-xl border px-4 py-3.5 text-left text-sm transition ${btnClass}`}
            >
              <span>{opt.text}</span>
              {answered && opt.isCorrect && (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
              )}
              {answered && isSelected && !opt.isCorrect && (
                <XCircle className="h-5 w-5 shrink-0 text-rose-400" />
              )}
            </button>
          );
        })}
      </div>

      {/* Explanation after answering */}
      {picked !== null && (
        <div className="mt-3 rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs leading-relaxed text-slate-300">
          {quiz.question.exp}
        </div>
      )}
    </div>
  );
}