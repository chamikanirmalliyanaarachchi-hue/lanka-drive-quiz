export interface OptionExplanation {
  meaning: string;
  signType?: string;
}

export interface Question {
  id: number;
  category: "signs" | "rules" | "mechanical";
  signType?: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  simpleSummary: string;
  memoryTrick: string;
  optionExplanations: [
    OptionExplanation,
    OptionExplanation,
    OptionExplanation,
    OptionExplanation
  ];
}

export interface RawQuestion {
  id: number;
  cat: "signs" | "rules" | "mechanical";
  sign?: string;
  q: string;
  opts: [string, string, string, string];
  ans: number;
  exp: string;
  tip?: string;
  optNotes: [string, string, string, string];
  optSigns?: [string?, string?, string?, string?];
}

import { PART1 } from "./questionsPart1";
import { PART2 } from "./questionsPart2";
import { PART3 } from "./questionsPart3";

function mapQuestion(raw: RawQuestion): Question {
  return {
    id: raw.id,
    category: raw.cat,
    signType: raw.sign,
    question: raw.q,
    options: raw.opts,
    correctIndex: raw.ans,
    simpleSummary: raw.exp,
    memoryTrick: raw.tip || raw.exp,
    optionExplanations: [
      { meaning: raw.optNotes[0], signType: raw.optSigns?.[0] },
      { meaning: raw.optNotes[1], signType: raw.optSigns?.[1] },
      { meaning: raw.optNotes[2], signType: raw.optSigns?.[2] },
      { meaning: raw.optNotes[3], signType: raw.optSigns?.[3] },
    ],
  };
}

export const QUESTIONS: Question[] = [...PART1, ...PART2, ...PART3].map(mapQuestion);