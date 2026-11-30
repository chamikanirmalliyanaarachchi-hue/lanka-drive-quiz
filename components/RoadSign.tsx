"use client";

import React, { useState } from "react";

interface RoadSignProps {
  type?: string;
}

const PDF_KEY_MAP: Record<string, string> = {
  pdf_q1: "no-parking-even",
  pdf_q2: "roundabout-ahead",
  pdf_q3: "give-way",
  pdf_q4: "cattle-ahead",
  pdf_q5: "hairpin-right",
  pdf_q6: "priority-road",
  pdf_q7: "side-road-left",
  pdf_q8: "children-crossing",
  pdf_q9: "parking",
  pdf_q10: "bend-left",
  pdf_q11: "weight-5t",
  pdf_q12: "no-parking",
  pdf_q13: "narrow-bridge",
  pdf_q14: "slippery-road",
  pdf_q15: "narrow-road-left",
  pdf_q16: "dual-carriageway-ends",
  pdf_q17: "lane-arrows-17",
  pdf_q18: "pedestrian-crossing-ahead",
  pdf_q19: "traffic-light-red",
  pdf_q20: "y-junction",
  pdf_q21: "road-double-line",
  pdf_q22: "road-give-way-line",
  pdf_q23: "police-stop-both",
  pdf_q24: "no-u-turn",
  pdf_q25: "turn-left-mandatory",
  pdf_q26: "crossroads",
  pdf_q27: "no-entry",
  pdf_q28: "no-overtaking",
  pdf_q29: "railway-unprotected",
  pdf_q30: "railway-protected",
  pdf_q31: "stop",
  pdf_q32: "roundabout-mandatory",
  pdf_q33: "narrow-road",
  pdf_q34: "keep-left",
  pdf_q35: "road-closed",
  pdf_q36: "turn-right-mandatory",
  pdf_q37: "ahead-only",
  pdf_q38: "no-right-turn",
  pdf_q39: "no-left-turn",
  pdf_q40: "no-horn",
  pdf_q41: "bend-right",
  pdf_q42: "hairpin-left",
  pdf_q43: "double-bend-right",
  pdf_q44: "double-bend-left",
  pdf_q45: "t-junction",
  pdf_q46: "staggered-junction",
  pdf_q47: "road-works",
  pdf_q48: "traffic-signals-ahead",
  pdf_q49: "falling-rocks",
  pdf_q50: "steep-hill-down",
  pdf_q51: "steep-hill-up",
  pdf_q52: "two-way-traffic",
  pdf_q53: "speed-50",
  pdf_q54: "speed-limit-ends",
  pdf_q55: "no-heavy-vehicles",
  pdf_q56: "pass-either-side",
  pdf_q57: "hospital",
  pdf_q58: "pedestrian-crossing-info",
  pdf_q59: "road-single-line",
  pdf_q60: "box-junction",
  pdf_q61: "roundabout-ahead",
  pdf_q62: "traffic-light-amber",
  pdf_q63: "traffic-light-green",
};

export function RoadSign({ type }: RoadSignProps) {
  if (!type) return null;
  const key = type.toLowerCase().trim();
  return <SignRenderer key={key} signKey={key} />;
}

function SignRenderer({ signKey }: { signKey: string }) {
  const [imgFailed, setImgFailed] = useState(false);
  const resolvedKey = PDF_KEY_MAP[signKey] || signKey;

  if (!imgFailed) {
    return (
      <div className="w-32 h-32 sm:w-40 sm:h-40 mx-auto flex items-center justify-center bg-white rounded-xl p-2 shadow-sm border border-slate-200">
        <img
          src={`/signs/${signKey}.png`}
          alt={resolvedKey}
          className="w-full h-full object-contain select-none"
          draggable={false}
          onError={() => setImgFailed(true)}
        />
      </div>
    );
  }

  return (
    <div className="w-32 h-32 sm:w-40 sm:h-40 mx-auto flex items-center justify-center bg-white rounded-xl p-2 shadow-sm border border-slate-200">
      <SriLankaDmtSvg signKey={resolvedKey} />
    </div>
  );
}

function WarningDiamond({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 120 120" className="w-full h-full">
      <polygon
        points="60,6 114,60 60,114 6,60"
        fill="#FFE600"
        stroke="#111111"
        strokeWidth="5.5"
        strokeLinejoin="round"
      />
      {children}
    </svg>
  );
}

function RedBorderCircle({
  children,
  slash = false,
  fill = "#FFFFFF",
}: {
  children?: React.ReactNode;
  slash?: boolean;
  fill?: string;
}) {
  return (
    <svg viewBox="0 0 120 120" className="w-full h-full">
      <circle cx="60" cy="60" r="52" fill={fill} stroke="#DC2626" strokeWidth="11" />
      {children}
      {slash && (
        <line
          x1="25"
          y1="25"
          x2="95"
          y2="95"
          stroke="#DC2626"
          strokeWidth="9.5"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

function BlueMandatoryCircle({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 120 120" className="w-full h-full">
      <circle cx="60" cy="60" r="53" fill="#1D4ED8" />
      <circle cx="60" cy="60" r="49" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
      {children}
    </svg>
  );
}

function SriLankaDmtSvg({ signKey }: { signKey: string }) {
  // --- PROHIBITORY & RESTRICTIVE SIGNS ---
  if (signKey === "no-entry") {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <circle cx="60" cy="60" r="53" fill="#DC2626" />
        <rect x="22" y="50" width="76" height="20" rx="2" fill="#FFFFFF" />
      </svg>
    );
  }

  if (signKey === "road-closed") {
    return <RedBorderCircle />;
  }

  if (signKey === "stop") {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <polygon
          points="38,8 82,8 112,38 112,82 82,112 38,112 8,82 8,38"
          fill="#DC2626"
          stroke="#FFFFFF"
          strokeWidth="4"
        />
        <polygon
          points="40,12 80,12 108,40 108,80 80,108 40,108 12,80 12,40"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="3"
        />
        <text
          x="60"
          y="69"
          textAnchor="middle"
          fontSize="27"
          fontWeight="900"
          fill="#FFFFFF"
          letterSpacing="1"
        >
          STOP
        </text>
      </svg>
    );
  }

  if (signKey === "give-way") {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <polygon
          points="10,18 110,18 60,106"
          fill="#FFFFFF"
          stroke="#DC2626"
          strokeWidth="12"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (signKey === "no-parking") {
    return <RedBorderCircle fill="#1D4ED8" slash />;
  }

  if (signKey === "no-parking-odd") {
    return (
      <RedBorderCircle fill="#1D4ED8" slash>
        <rect x="55" y="34" width="10" height="52" rx="1.5" fill="#FFFFFF" />
      </RedBorderCircle>
    );
  }

  if (signKey === "no-parking-even") {
    return (
      <RedBorderCircle fill="#1D4ED8" slash>
        <rect x="44" y="34" width="9" height="52" rx="1.5" fill="#FFFFFF" />
        <rect x="67" y="34" width="9" height="52" rx="1.5" fill="#FFFFFF" />
      </RedBorderCircle>
    );
  }

  if (signKey === "no-stopping") {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <circle cx="60" cy="60" r="52" fill="#1D4ED8" stroke="#DC2626" strokeWidth="11" />
        <line x1="25" y1="25" x2="95" y2="95" stroke="#DC2626" strokeWidth="9.5" strokeLinecap="round" />
        <line x1="95" y1="25" x2="25" y2="95" stroke="#DC2626" strokeWidth="9.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (signKey === "no-right-turn") {
    return (
      <RedBorderCircle slash>
        <path
          d="M48 82 L48 56 C48 48, 53 44, 62 44 L73 44"
          fill="none"
          stroke="#111111"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <polygon points="85,44 70,34 70,54" fill="#111111" />
      </RedBorderCircle>
    );
  }

  if (signKey === "no-left-turn") {
    return (
      <RedBorderCircle slash>
        <path
          d="M72 82 L72 56 C72 48, 67 44, 58 44 L47 44"
          fill="none"
          stroke="#111111"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <polygon points="35,44 50,34 50,54" fill="#111111" />
      </RedBorderCircle>
    );
  }

  if (signKey === "no-u-turn") {
    return (
      <RedBorderCircle slash>
        <path
          d="M72 82 L72 48 C72 36, 48 36, 48 48 L48 68"
          fill="none"
          stroke="#111111"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <polygon points="48,82 38,66 58,66" fill="#111111" />
      </RedBorderCircle>
    );
  }

  if (signKey === "no-overtaking") {
    return (
      <RedBorderCircle>
        <path d="M31 61 L35 50 L53 50 L57 61 L59 61 L59 70 L29 70 L29 61 Z" fill="#DC2626" />
        <rect x="33" y="70" width="6" height="5" fill="#DC2626" />
        <rect x="49" y="70" width="6" height="5" fill="#DC2626" />
        <path d="M63 61 L67 50 L85 50 L89 61 L91 61 L91 70 L61 70 L61 61 Z" fill="#111111" />
        <rect x="65" y="70" width="6" height="5" fill="#111111" />
        <rect x="81" y="70" width="6" height="5" fill="#111111" />
      </RedBorderCircle>
    );
  }

  if (signKey === "no-heavy-vehicles") {
    return (
      <RedBorderCircle slash>
        <rect x="30" y="45" width="40" height="26" rx="2" fill="#111111" />
        <path d="M72 52 L84 52 L89 61 L89 71 L72 71 Z" fill="#111111" />
        <rect x="75" y="55" width="10" height="7" fill="#FFFFFF" />
        <circle cx="42" cy="74" r="5.5" fill="#111111" />
        <circle cx="80" cy="74" r="5.5" fill="#111111" />
      </RedBorderCircle>
    );
  }

  if (signKey === "no-horn") {
    return (
      <RedBorderCircle slash>
        <path d="M34 56 L46 56 L68 42 L68 78 L46 64 L34 64 Z" fill="#111111" />
        <path d="M74 52 Q81 60 74 68" fill="none" stroke="#111111" strokeWidth="4" strokeLinecap="round" />
        <path d="M80 46 Q90 60 80 74" fill="none" stroke="#111111" strokeWidth="4" strokeLinecap="round" />
      </RedBorderCircle>
    );
  }

  if (signKey === "speed-50" || signKey === "speed-40") {
    const num = signKey === "speed-40" ? "40" : "50";
    return (
      <RedBorderCircle>
        <text x="60" y="73" textAnchor="middle" fontSize="38" fontWeight="900" fill="#111111">
          {num}
        </text>
      </RedBorderCircle>
    );
  }

  if (signKey === "speed-limit-ends") {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <circle cx="60" cy="60" r="52" fill="#FFFFFF" stroke="#111111" strokeWidth="5" />
        <line x1="26" y1="94" x2="94" y2="26" stroke="#111111" strokeWidth="10" />
      </svg>
    );
  }

  if (signKey === "weight-5t") {
    return (
      <RedBorderCircle>
        <text x="60" y="72" textAnchor="middle" fontSize="34" fontWeight="900" fill="#111111">
          5T
        </text>
      </RedBorderCircle>
    );
  }

  if (signKey === "width-limit") {
    return (
      <RedBorderCircle>
        <polygon points="27,60 15,51 15,69" fill="#111111" />
        <polygon points="93,60 105,51 105,69" fill="#111111" />
        <text x="60" y="68" textAnchor="middle" fontSize="23" fontWeight="900" fill="#111111">
          2.3m
        </text>
      </RedBorderCircle>
    );
  }

  if (signKey === "height-limit") {
    return (
      <RedBorderCircle>
        <polygon points="60,27 51,15 69,15" fill="#111111" />
        <polygon points="60,93 51,105 69,105" fill="#111111" />
        <text x="60" y="68" textAnchor="middle" fontSize="23" fontWeight="900" fill="#111111">
          4.2m
        </text>
      </RedBorderCircle>
    );
  }

  // --- MANDATORY BLUE SIGNS ---
  if (signKey === "ahead-only") {
    return (
      <BlueMandatoryCircle>
        <rect x="54" y="46" width="12" height="44" rx="2" fill="#FFFFFF" />
        <polygon points="60,24 41,50 79,50" fill="#FFFFFF" />
      </BlueMandatoryCircle>
    );
  }

  if (signKey === "turn-left-mandatory") {
    return (
      <BlueMandatoryCircle>
        <path
          d="M72 84 L72 56 C72 48, 67 44, 58 44 L46 44"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <polygon points="32,44 50,32 50,56" fill="#FFFFFF" />
      </BlueMandatoryCircle>
    );
  }

  if (signKey === "turn-right-mandatory") {
    return (
      <BlueMandatoryCircle>
        <path
          d="M48 84 L48 56 C48 48, 53 44, 62 44 L74 44"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <polygon points="88,44 70,32 70,56" fill="#FFFFFF" />
      </BlueMandatoryCircle>
    );
  }

  if (signKey === "keep-left") {
    return (
      <BlueMandatoryCircle>
        <line x1="78" y1="42" x2="46" y2="74" stroke="#FFFFFF" strokeWidth="11" strokeLinecap="round" />
        <polygon points="34,86 60,82 38,60" fill="#FFFFFF" />
      </BlueMandatoryCircle>
    );
  }

  if (signKey === "keep-right") {
    return (
      <BlueMandatoryCircle>
        <line x1="42" y1="42" x2="74" y2="74" stroke="#FFFFFF" strokeWidth="11" strokeLinecap="round" />
        <polygon points="86,86 60,82 82,60" fill="#FFFFFF" />
      </BlueMandatoryCircle>
    );
  }

  if (signKey === "pass-either-side") {
    return (
      <BlueMandatoryCircle>
        <line x1="52" y1="42" x2="34" y2="72" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" />
        <polygon points="27,83 47,76 31,64" fill="#FFFFFF" />
        <line x1="68" y1="42" x2="86" y2="72" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" />
        <polygon points="93,83 89,64 73,76" fill="#FFFFFF" />
      </BlueMandatoryCircle>
    );
  }

  if (signKey === "roundabout-mandatory") {
    return (
      <BlueMandatoryCircle>
        <path d="M60 30 A30 30 0 0 1 88 50" fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" />
        <polygon points="90,56 79,46 93,43" fill="#FFFFFF" />
        <path d="M84 76 A30 30 0 0 1 45 86" fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" />
        <polygon points="38,83 52,82 44,94" fill="#FFFFFF" />
        <path d="M32 68 A30 30 0 0 1 48 33" fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" />
        <polygon points="54,29 45,40 40,27" fill="#FFFFFF" />
      </BlueMandatoryCircle>
    );
  }

  // --- WARNING DIAMONDS ---
  if (signKey === "roundabout-ahead") {
    return (
      <WarningDiamond>
        <path d="M60 32 A28 28 0 0 1 86 50" fill="none" stroke="#111111" strokeWidth="6.5" strokeLinecap="round" />
        <polygon points="88,56 77,46 91,43" fill="#111111" />
        <path d="M82 74 A28 28 0 0 1 46 84" fill="none" stroke="#111111" strokeWidth="6.5" strokeLinecap="round" />
        <polygon points="39,81 53,80 45,92" fill="#111111" />
        <path d="M34 67 A28 28 0 0 1 49 35" fill="none" stroke="#111111" strokeWidth="6.5" strokeLinecap="round" />
        <polygon points="55,31 46,42 41,29" fill="#111111" />
      </WarningDiamond>
    );
  }

  if (signKey === "stop-ahead") {
    return (
      <WarningDiamond>
        <polygon
          points="49,34 71,34 86,49 86,71 71,86 49,86 34,71 34,49"
          fill="#DC2626"
          stroke="#111111"
          strokeWidth="2.5"
        />
        <text x="60" y="65" textAnchor="middle" fontSize="15" fontWeight="900" fill="#FFFFFF">
          STOP
        </text>
      </WarningDiamond>
    );
  }

  if (signKey === "give-way-ahead") {
    return (
      <WarningDiamond>
        <polygon
          points="36,42 84,42 60,86"
          fill="#FFFFFF"
          stroke="#DC2626"
          strokeWidth="7"
          strokeLinejoin="round"
        />
      </WarningDiamond>
    );
  }

  if (signKey === "bend-right") {
    return (
      <WarningDiamond>
        <path
          d="M48 86 L48 62 C48 50, 55 44, 67 44 L73 44"
          fill="none"
          stroke="#111111"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <polygon points="85,44 69,33 69,55" fill="#111111" />
      </WarningDiamond>
    );
  }

  if (signKey === "bend-left") {
    return (
      <WarningDiamond>
        <path
          d="M72 86 L72 62 C72 50, 65 44, 53 44 L47 44"
          fill="none"
          stroke="#111111"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <polygon points="35,44 51,33 51,55" fill="#111111" />
      </WarningDiamond>
    );
  }

  if (signKey === "hairpin-right") {
    return (
      <WarningDiamond>
        <path
          d="M44 86 L44 50 C44 36, 72 36, 72 50 L72 72"
          fill="none"
          stroke="#111111"
          strokeWidth="8.5"
          strokeLinecap="round"
        />
        <polygon points="72,85 62,69 82,69" fill="#111111" />
      </WarningDiamond>
    );
  }

  if (signKey === "hairpin-left") {
    return (
      <WarningDiamond>
        <path
          d="M76 86 L76 50 C76 36, 48 36, 48 50 L48 72"
          fill="none"
          stroke="#111111"
          strokeWidth="8.5"
          strokeLinecap="round"
        />
        <polygon points="48,85 38,69 58,69" fill="#111111" />
      </WarningDiamond>
    );
  }

  if (signKey === "double-bend-right") {
    return (
      <WarningDiamond>
        <path
          d="M 40,86 L 40,50 L 74,69 L 74,41"
          fill="none"
          stroke="#111111"
          strokeWidth="12"
          strokeLinecap="butt"
          strokeLinejoin="round"
        />
        <polygon points="74,27 65,42 83,42" fill="#111111" />
        <polygon points="34,87 40,82 46,87" fill="#FFE600" />
      </WarningDiamond>
    );
  }

  if (signKey === "double-bend-left") {
    return (
      <WarningDiamond>
        <path
          d="M 80,86 L 80,50 L 46,69 L 46,41"
          fill="none"
          stroke="#111111"
          strokeWidth="12"
          strokeLinecap="butt"
          strokeLinejoin="round"
        />
        <polygon points="46,27 37,42 55,42" fill="#111111" />
        <polygon points="74,87 80,82 86,87" fill="#FFE600" />
      </WarningDiamond>
    );
  }

  if (signKey === "crossroads") {
    return (
      <WarningDiamond>
        <rect x="54" y="32" width="12" height="56" rx="2" fill="#111111" />
        <rect x="32" y="54" width="56" height="12" rx="2" fill="#111111" />
      </WarningDiamond>
    );
  }

  if (signKey === "t-junction") {
    return (
      <WarningDiamond>
        <rect x="32" y="42" width="56" height="12" rx="2" fill="#111111" />
        <rect x="54" y="46" width="12" height="42" rx="2" fill="#111111" />
      </WarningDiamond>
    );
  }

  if (signKey === "y-junction") {
    return (
      <WarningDiamond>
        <path
          d="M60 88 L60 60 L38 38 M60 60 L82 38"
          fill="none"
          stroke="#111111"
          strokeWidth="11"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </WarningDiamond>
    );
  }

  if (signKey === "staggered-junction") {
    return (
      <WarningDiamond>
        <rect x="55" y="30" width="10" height="60" rx="2" fill="#111111" />
        <rect x="34" y="62" width="24" height="9" rx="1.5" fill="#111111" />
        <rect x="62" y="44" width="24" height="9" rx="1.5" fill="#111111" />
      </WarningDiamond>
    );
  }

  if (signKey === "side-road-left") {
    return (
      <WarningDiamond>
        <polygon
          points="69,26 60,40 64,40 64,88 69,83 74,88 74,40 78,40"
          fill="#111111"
        />
        <line x1="44" y1="82" x2="65" y2="52" stroke="#111111" strokeWidth="6.5" />
      </WarningDiamond>
    );
  }

  if (signKey === "side-road-right") {
    return (
      <WarningDiamond>
        <polygon
          points="51,26 42,40 46,40 46,88 51,83 56,88 56,40 60,40"
          fill="#111111"
        />
        <line x1="76" y1="82" x2="55" y2="52" stroke="#111111" strokeWidth="6.5" />
      </WarningDiamond>
    );
  }

  if (signKey === "narrow-road") {
    return (
      <WarningDiamond>
        <path
          d="M42 86 L42 66 L51 52 L51 34 M78 86 L78 66 L69 52 L69 34"
          fill="none"
          stroke="#111111"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </WarningDiamond>
    );
  }

  if (signKey === "narrow-road-left") {
    return (
      <WarningDiamond>
        <path
          d="M42 86 L42 66 L51 52 L51 34 M74 86 L74 34"
          fill="none"
          stroke="#111111"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </WarningDiamond>
    );
  }

  if (signKey === "narrow-bridge") {
    return (
      <WarningDiamond>
        <path
          d="M43 86 L43 72 L51 60 L43 48 L43 34 M77 86 L77 72 L69 60 L77 48 L77 34"
          fill="none"
          stroke="#111111"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </WarningDiamond>
    );
  }

  if (signKey === "dual-carriageway-ends") {
    return (
      <WarningDiamond>
        <path
          d="M42 86 L42 64 L52 50 L52 34 M78 86 L78 64 L68 50 L68 34"
          fill="none"
          stroke="#111111"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="57" y="62" width="6" height="24" rx="3" fill="#111111" />
      </WarningDiamond>
    );
  }

  if (signKey === "two-way-traffic") {
    return (
      <WarningDiamond>
        <line x1="46" y1="82" x2="46" y2="44" stroke="#111111" strokeWidth="6.5" strokeLinecap="round" />
        <polygon points="46,32 37,46 55,46" fill="#111111" />
        <line x1="74" y1="38" x2="74" y2="76" stroke="#111111" strokeWidth="6.5" strokeLinecap="round" />
        <polygon points="74,88 65,74 83,74" fill="#111111" />
      </WarningDiamond>
    );
  }

  if (signKey === "slippery-road") {
    return (
      <WarningDiamond>
        <path d="M46 46 L50 37 L70 37 L74 46 L76 46 L76 54 L44 54 L44 46 Z" fill="#111111" />
        <path
          d="M48 58 Q40 68 52 74 Q62 80 46 88 M72 58 Q60 68 70 74 Q78 80 66 88"
          fill="none"
          stroke="#111111"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
      </WarningDiamond>
    );
  }

  if (signKey === "falling-rocks") {
    return (
      <WarningDiamond>
        <polygon points="84,32 84,84 58,84 68,54" fill="#111111" />
        <circle cx="52" cy="52" r="4.5" fill="#111111" />
        <circle cx="44" cy="66" r="5" fill="#111111" />
        <circle cx="50" cy="79" r="4" fill="#111111" />
        <circle cx="38" cy="80" r="3.5" fill="#111111" />
      </WarningDiamond>
    );
  }

  if (signKey === "steep-hill-up") {
    return (
      <WarningDiamond>
        <polygon points="86,46 86,78 34,78" fill="#111111" />
        <text x="54" y="54" textAnchor="middle" fontSize="14" fontWeight="900" fill="#111111">
          10%
        </text>
      </WarningDiamond>
    );
  }

  if (signKey === "steep-hill-down") {
    return (
      <WarningDiamond>
        <polygon points="34,46 34,78 86,78" fill="#111111" />
        <text x="66" y="54" textAnchor="middle" fontSize="14" fontWeight="900" fill="#111111">
          10%
        </text>
      </WarningDiamond>
    );
  }

  if (signKey === "road-works") {
    return (
      <WarningDiamond>
        <circle cx="54" cy="37" r="4.5" fill="#111111" />
        <path
          d="M52 43 L60 46 L65 56 L58 62 L63 79 L58 80 L53 65 L47 79 L42 78 L49 58 L46 47 Z"
          fill="#111111"
        />
        <line x1="57" y1="50" x2="73" y2="74" stroke="#111111" strokeWidth="3.5" />
        <path d="M62 80 Q73 65 84 80 Z" fill="#111111" />
      </WarningDiamond>
    );
  }

  if (signKey === "traffic-signals-ahead") {
    return (
      <WarningDiamond>
        <rect x="48" y="29" width="24" height="62" rx="6" fill="#111111" />
        <circle cx="60" cy="41" r="6.5" fill="#EF4444" />
        <circle cx="60" cy="60" r="6.5" fill="#F59E0B" />
        <circle cx="60" cy="79" r="6.5" fill="#22C55E" />
      </WarningDiamond>
    );
  }

  if (signKey === "railway-protected") {
    return (
      <WarningDiamond>
        <rect x="33" y="48" width="54" height="5" fill="#111111" />
        <rect x="33" y="67" width="54" height="5" fill="#111111" />
        <rect x="37" y="43" width="5" height="34" fill="#111111" />
        <rect x="49" y="43" width="5" height="34" fill="#111111" />
        <rect x="66" y="43" width="5" height="34" fill="#111111" />
        <rect x="78" y="43" width="5" height="34" fill="#111111" />
      </WarningDiamond>
    );
  }

  if (signKey === "railway-unprotected") {
    return (
      <WarningDiamond>
        <rect x="40" y="52" width="42" height="16" rx="2" fill="#111111" />
        <rect x="64" y="42" width="16" height="14" fill="#111111" />
        <rect x="44" y="42" width="6" height="11" fill="#111111" />
        <circle cx="48" cy="72" r="5" fill="#111111" />
        <circle cx="60" cy="72" r="5" fill="#111111" />
        <circle cx="74" cy="72" r="5" fill="#111111" />
        <path d="M46 39 Q54 32 64 35" fill="none" stroke="#111111" strokeWidth="3.5" strokeLinecap="round" />
      </WarningDiamond>
    );
  }

  if (signKey === "pedestrian-crossing-ahead") {
    return (
      <WarningDiamond>
        <circle cx="58" cy="36" r="4.5" fill="#111111" />
        <path
          d="M55 43 L63 45 L68 55 L63 57 L59 49 L56 57 L64 73 L59 75 L53 62 L47 75 L42 73 L50 56 L50 47 Z"
          fill="#111111"
        />
        <rect x="36" y="78" width="10" height="4" fill="#111111" />
        <rect x="55" y="78" width="10" height="4" fill="#111111" />
        <rect x="74" y="78" width="10" height="4" fill="#111111" />
      </WarningDiamond>
    );
  }

  if (signKey === "children-crossing") {
    return (
      <WarningDiamond>
        <circle cx="51" cy="39" r="4.5" fill="#111111" />
        <path d="M47 46 L55 46 L58 61 L55 77 L50 77 L50 63 L46 77 L41 77 L45 61 Z" fill="#111111" />
        <circle cx="69" cy="45" r="4" fill="#111111" />
        <path d="M65 51 L73 51 L76 64 L73 77 L68 77 L68 65 L65 77 L61 77 L64 64 Z" fill="#111111" />
      </WarningDiamond>
    );
  }

  if (signKey === "cattle-ahead") {
    return (
      <WarningDiamond>
        <path
          d="M42 52 L68 52 L75 45 L82 48 L80 55 L74 58 L73 74 L68 74 L68 63 L49 63 L48 74 L43 74 L43 58 Z"
          fill="#111111"
        />
      </WarningDiamond>
    );
  }

  if (signKey === "wild-animals") {
    return (
      <WarningDiamond>
        <path
          d="M66 31 L69 38 L74 33 M69 38 L76 43 L73 47 L67 47 L63 55 L74 66 L72 68 L61 59 L49 61 L42 74 L39 72 L45 58 L41 53 L44 50 L50 53 L62 45 L64 38 Z"
          fill="#111111"
        />
      </WarningDiamond>
    );
  }

  // --- INFORMATION & PRIORITY SIGNS ---
  if (signKey === "priority-road") {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <polygon points="60,6 114,60 60,114 6,60" fill="#FFFFFF" stroke="#111111" strokeWidth="4" />
        <polygon points="60,24 96,60 60,96 24,60" fill="#FFE600" stroke="#111111" strokeWidth="3.5" />
      </svg>
    );
  }

  if (signKey === "priority-road-ends") {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <polygon points="60,6 114,60 60,114 6,60" fill="#FFFFFF" stroke="#111111" strokeWidth="4" />
        <polygon points="60,24 96,60 60,96 24,60" fill="#FFE600" stroke="#111111" strokeWidth="3.5" />
        <line x1="30" y1="90" x2="90" y2="30" stroke="#111111" strokeWidth="8" />
      </svg>
    );
  }

  if (signKey === "parking") {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <rect x="10" y="10" width="100" height="100" rx="10" fill="#1D4ED8" />
        <text x="60" y="84" textAnchor="middle" fontSize="72" fontWeight="900" fill="#FFFFFF">
          P
        </text>
      </svg>
    );
  }

  if (signKey === "hospital") {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <rect x="10" y="10" width="100" height="100" rx="10" fill="#1D4ED8" />
        <text x="60" y="64" textAnchor="middle" fontSize="48" fontWeight="900" fill="#FFFFFF">
          H
        </text>
        <rect x="34" y="82" width="52" height="5" fill="#FFFFFF" />
        <rect x="34" y="75" width="4" height="16" fill="#FFFFFF" />
        <rect x="82" y="78" width="4" height="13" fill="#FFFFFF" />
        <circle cx="43" cy="76" r="3.5" fill="#FFFFFF" />
        <rect x="49" y="76" width="32" height="5" rx="2" fill="#FFFFFF" />
      </svg>
    );
  }

  if (signKey === "pedestrian-crossing-info") {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <rect x="10" y="10" width="100" height="100" rx="10" fill="#1D4ED8" />
        <polygon points="60,22 100,94 20,94" fill="#FFFFFF" />
        <circle cx="58" cy="52" r="4" fill="#111111" />
        <path
          d="M55 58 L62 60 L66 68 L62 70 L58 63 L56 70 L63 83 L58 85 L53 74 L48 85 L44 83 L51 69 L51 61 Z"
          fill="#111111"
        />
      </svg>
    );
  }

  // --- ROAD MARKINGS, TRAFFIC LIGHTS & SIGNALS ---
  if (signKey === "road-broken-line") {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <rect x="24" y="10" width="72" height="100" rx="10" fill="#1E293B" />
        <line
          x1="60"
          y1="16"
          x2="60"
          y2="104"
          stroke="#FFFFFF"
          strokeWidth="5.5"
          strokeDasharray="14 10"
        />
      </svg>
    );
  }

  if (signKey === "road-single-line") {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <rect x="24" y="10" width="72" height="100" rx="10" fill="#1E293B" />
        <line x1="60" y1="16" x2="60" y2="104" stroke="#FFFFFF" strokeWidth="5.5" />
      </svg>
    );
  }

  if (signKey === "road-double-line") {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <rect x="24" y="10" width="72" height="100" rx="10" fill="#1E293B" />
        <line x1="54" y1="16" x2="54" y2="104" stroke="#FFFFFF" strokeWidth="4.5" />
        <line x1="66" y1="16" x2="66" y2="104" stroke="#FFFFFF" strokeWidth="4.5" />
      </svg>
    );
  }

  if (signKey === "road-stop-line") {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <rect x="18" y="10" width="84" height="100" rx="10" fill="#1E293B" />
        <line x1="24" y1="54" x2="96" y2="54" stroke="#FFFFFF" strokeWidth="5" />
        <line x1="24" y1="66" x2="96" y2="66" stroke="#FFFFFF" strokeWidth="5" />
      </svg>
    );
  }

  if (signKey === "road-give-way-line") {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <rect x="18" y="10" width="84" height="100" rx="10" fill="#1E293B" />
        <line x1="24" y1="54" x2="96" y2="54" stroke="#FFFFFF" strokeWidth="5" strokeDasharray="10 7" />
        <line x1="24" y1="66" x2="96" y2="66" stroke="#FFFFFF" strokeWidth="5" strokeDasharray="10 7" />
      </svg>
    );
  }

  if (signKey === "box-junction") {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <rect x="10" y="10" width="100" height="100" rx="10" fill="#1E293B" />
        <rect x="34" y="34" width="52" height="52" fill="none" stroke="#FACC15" strokeWidth="3.5" />
        <line x1="34" y1="34" x2="86" y2="86" stroke="#FACC15" strokeWidth="2.5" />
        <line x1="86" y1="34" x2="34" y2="86" stroke="#FACC15" strokeWidth="2.5" />
        <line x1="60" y1="34" x2="86" y2="60" stroke="#FACC15" strokeWidth="2.5" />
        <line x1="34" y1="60" x2="60" y2="86" stroke="#FACC15" strokeWidth="2.5" />
        <line x1="60" y1="34" x2="34" y2="60" stroke="#FACC15" strokeWidth="2.5" />
        <line x1="86" y1="60" x2="60" y2="86" stroke="#FACC15" strokeWidth="2.5" />
      </svg>
    );
  }

  if (signKey === "lane-arrows-17") {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <rect x="14" y="10" width="92" height="100" rx="10" fill="#1E293B" />
        <line x1="60" y1="14" x2="60" y2="106" stroke="#FFFFFF" strokeWidth="3" strokeDasharray="8 6" />
        {/* Left lane straight arrow */}
        <line x1="38" y1="54" x2="38" y2="28" stroke="#FFFFFF" strokeWidth="4" />
        <polygon points="38,20 31,31 45,31" fill="#FFFFFF" />
        <rect x="29" y="66" width="18" height="28" rx="4" fill="#38BDF8" />
        {/* Right lane right-turn arrow */}
        <path d="M80 54 L80 36 L94 36" fill="none" stroke="#FFFFFF" strokeWidth="4" />
        <polygon points="101,36 91,29 91,43" fill="#FFFFFF" />
        <rect x="71" y="66" width="18" height="28" rx="4" fill="#FACC15" />
      </svg>
    );
  }

  if (signKey === "traffic-light-red") {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <rect x="38" y="10" width="44" height="100" rx="12" fill="#111827" />
        <circle cx="60" cy="30" r="12" fill="#EF4444" />
        <circle cx="60" cy="60" r="12" fill="#1E293B" />
        <circle cx="60" cy="90" r="12" fill="#1E293B" />
      </svg>
    );
  }

  if (signKey === "traffic-light-amber") {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <rect x="38" y="10" width="44" height="100" rx="12" fill="#111827" />
        <circle cx="60" cy="30" r="12" fill="#1E293B" />
        <circle cx="60" cy="60" r="12" fill="#F59E0B" />
        <circle cx="60" cy="90" r="12" fill="#1E293B" />
      </svg>
    );
  }

  if (signKey === "traffic-light-green") {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <rect x="38" y="10" width="44" height="100" rx="12" fill="#111827" />
        <circle cx="60" cy="30" r="12" fill="#1E293B" />
        <circle cx="60" cy="60" r="12" fill="#1E293B" />
        <circle cx="60" cy="90" r="12" fill="#22C55E" />
      </svg>
    );
  }

  if (signKey === "traffic-light-red-amber") {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <rect x="38" y="10" width="44" height="100" rx="12" fill="#111827" />
        <circle cx="60" cy="30" r="12" fill="#EF4444" />
        <circle cx="60" cy="60" r="12" fill="#F59E0B" />
        <circle cx="60" cy="90" r="12" fill="#1E293B" />
      </svg>
    );
  }

  if (signKey === "police-stop-both") {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <rect x="10" y="10" width="100" height="100" rx="12" fill="#EFF6FF" />
        <circle cx="60" cy="28" r="10" fill="#1E3A8A" />
        <rect x="46" y="42" width="28" height="36" rx="6" fill="#1E3A8A" />
        <rect x="16" y="44" width="88" height="9" rx="4.5" fill="#1E3A8A" />
        <rect x="48" y="78" width="10" height="28" rx="3" fill="#0F172A" />
        <rect x="62" y="78" width="10" height="28" rx="3" fill="#0F172A" />
      </svg>
    );
  }

  if (signKey === "police-stop") {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <rect x="10" y="10" width="100" height="100" rx="12" fill="#EFF6FF" />
        <circle cx="60" cy="30" r="10" fill="#1E3A8A" />
        <rect x="46" y="44" width="28" height="36" rx="6" fill="#1E3A8A" />
        <rect x="74" y="24" width="10" height="28" rx="4" fill="#1E3A8A" />
        <circle cx="79" cy="21" r="6" fill="#DC2626" />
        <rect x="48" y="80" width="10" height="26" rx="3" fill="#0F172A" />
        <rect x="62" y="80" width="10" height="26" rx="3" fill="#0F172A" />
      </svg>
    );
  }

  return (
    <span className="text-xs font-mono text-slate-500 text-center break-all">{signKey}</span>
  );
}