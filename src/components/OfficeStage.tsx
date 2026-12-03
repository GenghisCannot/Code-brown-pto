import React from 'react';
import {
  Mic,
  MicOff,
  Radio,
  Volume2,
  Eye,
  Coffee,
  Laptop,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import {
  AmbientCoverState,
  CharacterMood,
  ChairAcoustic,
  GameMode,
  LevelId,
  LevelRuntimeState,
  SlackToast,
  StinkPuff,
} from '../game/types';

interface OfficeStageProps {
  mode: GameMode;
  levelId: LevelId;
  mood: CharacterMood;
  believability: number;
  suspicion: number;
  isSqueezing: boolean;
  wetness: number;
  acoustic: ChairAcoustic;
  audioRms: number;
  cover: AmbientCoverState;
  runtime: LevelRuntimeState;
  toasts: SlackToast[];
  stinkPuffs: StinkPuff[];
  chairJiggling: boolean;
  speechBubble: string | null;
  lastVerdict: string | null;
  sandboxRating: { label: string; score: number } | null;
  onToggleZoomMic: () => void;
}

/** Reusable Expressive Cartoon Character Head & Torso SVG */
const PlayerAvatarSvg: React.FC<{
  mood: CharacterMood;
  x: number;
  y: number;
  scale?: number;
  isSqueezing: boolean;
  chairJiggling: boolean;
  speechBubble: string | null;
  acoustic?: ChairAcoustic;
}> = ({ mood, x, y, scale = 1, isSqueezing, chairJiggling, speechBubble, acoustic = 'mesh' }) => {
  const isPanic = mood === 'panic' || mood === 'waddling';
  const isStraining = mood === 'straining' || isSqueezing;
  const isSweating = mood === 'sweating' || isPanic || isStraining;

  const faceColor = isStraining
    ? '#fca5a5'
    : isPanic
    ? '#fde68a'
    : '#fed7aa';

  const chairColor =
    acoustic === 'leather'
      ? '#451a03'
      : acoustic === 'cushion'
      ? '#475569'
      : acoustic === 'glass'
      ? '#334155'
      : '#1e293b';

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <g className={mood === 'waddling' ? 'animate-penguin-waddle' : chairJiggling ? 'animate-chair-jiggle' : ''}>
        {/* Office Chair Backrest */}
        <rect
          x="-32"
          y="-10"
          width="64"
          height="58"
          rx="12"
          fill={chairColor}
          stroke="#0f172a"
          strokeWidth="2.5"
        />
        {acoustic === 'mesh' && (
          <path
            d="M-24 2 H24 M-24 12 H24 M-24 22 H24 M-24 32 H24"
            stroke="#475569"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
        )}
        {/* Chair Base */}
        <line x1="0" y1="48" x2="0" y2="70" stroke="#334155" strokeWidth="6" />
        <line x1="-22" y1="70" x2="22" y2="70" stroke="#1e293b" strokeWidth="5" strokeLinecap="round" />

        {/* Torso / Corporate Shirt & Tie */}
        <path
          d="M-28 52 C-28 24, 28 24, 28 52 Z"
          fill="#e2e8f0"
          stroke="#0f172a"
          strokeWidth="2.5"
        />
        <polygon points="0,28 -5,44 0,51 5,44" fill="#d97706" stroke="#0f172a" strokeWidth="1.2" />

        {/* Hands clutching stomach if panic */}
        {isPanic && (
          <g>
            <circle cx="-12" cy="46" r="7" fill="#fed7aa" stroke="#0f172a" strokeWidth="2" />
            <circle cx="12" cy="46" r="7" fill="#fed7aa" stroke="#0f172a" strokeWidth="2" />
          </g>
        )}

        {/* Head */}
        <g transform={isStraining ? 'translate(0, 2)' : ''}>
          <circle cx="0" cy="-2" r="24" fill={faceColor} stroke="#0f172a" strokeWidth="2.5" />
          {/* Hair */}
          <path
            d="M-23 -8 C-22 -28, 22 -28, 23 -8 C16 -16, -12 -18, -23 -8 Z"
            fill="#334155"
            stroke="#0f172a"
            strokeWidth="2"
          />

          {/* Eyes */}
          {isStraining ? (
            <>
              <path d="M-13 -4 L-5 0 L-13 4" fill="none" stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M13 -4 L5 0 L13 4" fill="none" stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
            </>
          ) : isPanic ? (
            <>
              <circle cx="-9" cy="-2" r="6" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
              <circle cx="-9" cy="-2" r="2" fill="#0f172a" />
              <circle cx="9" cy="-2" r="6" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
              <circle cx="9" cy="-2" r="2" fill="#0f172a" />
              {/* Panicked eyebrows */}
              <path d="M-15 -10 Q-9 -14 -4 -9" fill="none" stroke="#0f172a" strokeWidth="2" />
              <path d="M15 -10 Q9 -14 4 -9" fill="none" stroke="#0f172a" strokeWidth="2" />
            </>
          ) : (
            <>
              <circle cx="-9" cy="-2" r="3" fill="#0f172a" />
              <circle cx="9" cy="-2" r="3" fill="#0f172a" />
              {isSweating && (
                <>
                  <line x1="-14" y1="-9" x2="-4" y2="-7" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
                  <line x1="14" y1="-9" x2="4" y2="-7" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
                </>
              )}
            </>
          )}

          {/* Mouth */}
          {isStraining ? (
            <rect x="-10" y="7" width="20" height="7" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
          ) : isPanic ? (
            <ellipse cx="0" cy="11" rx="6" ry="8" fill="#7f1d1d" stroke="#0f172a" strokeWidth="2" />
          ) : isSweating ? (
            <path d="M-9 11 Q-4 7 0 11 T9 11" fill="none" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
          ) : (
            <path d="M-8 9 Q0 14 8 9" fill="none" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
          )}

          {/* Animated Sweat Drops */}
          {isSweating && (
            <g>
              <path
                d="M21 -10 C21 -10 26 -2 21 2 C16 -2 21 -10 21 -10 Z"
                fill="#38bdf8"
                stroke="#0284c7"
                strokeWidth="1"
                className="animate-sweat"
              />
              {isPanic && (
                <path
                  d="M-22 -6 C-22 -6 -17 1 -22 5 C-27 1 -22 -6 -22 -6 Z"
                  fill="#38bdf8"
                  stroke="#0284c7"
                  strokeWidth="1"
                  className="animate-sweat"
                  style={{ animationDelay: '0.45s' }}
                />
              )}
            </g>
          )}
        </g>

        {/* Speech Bubble */}
        {speechBubble && (
          <g transform="translate(34, -44)">
            <rect
              x="0"
              y="-18"
              width={Math.max(92, speechBubble.length * 7.2)}
              height="28"
              rx="10"
              fill="#ffffff"
              stroke="#0f172a"
              strokeWidth="2"
            />
            <polygon points="8,10 18,10 6,19" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
            <text
              x="10"
              y="1"
              fill="#0f172a"
              fontSize="11"
              fontWeight="800"
              fontFamily="sans-serif"
            >
              {speechBubble}
            </text>
          </g>
        )}
      </g>
    </g>
  );
};

export const OfficeStage: React.FC<OfficeStageProps> = ({
  mode,
  levelId,
  mood,
  believability,
  suspicion,
  isSqueezing,
  wetness,
  acoustic,
  audioRms,
  cover,
  runtime,
  toasts,
  stinkPuffs,
  chairJiggling,
  speechBubble,
  lastVerdict,
  sandboxRating,
  onToggleZoomMic,
}) => {
  // Subtle screen shake proportional to live audio RMS on loud blasts
  const shakePower = isSqueezing ? Math.min(6, audioRms * (wetness >= 60 ? 8.5 : 5.2)) : 0;
  const shakeX = shakePower > 0.4 ? (Math.sin(performance.now() * 0.09) * shakePower).toFixed(1) : '0';
  const shakeY = shakePower > 0.4 ? (Math.cos(performance.now() * 0.11) * shakePower * 0.7).toFixed(1) : '0';

  const waveColor = wetness >= 75 ? '#84cc16' : wetness >= 48 ? '#f59e0b' : '#38bdf8';

  return (
    <section
      className="relative flex-1 min-h-[250px] sm:min-h-[300px] w-full overflow-hidden bg-[#161a21] flex items-center justify-center select-none"
      aria-label="Interactive Office Stage"
    >
      {/* Shakeable Stage Wrapper */}
      <div
        className="relative w-full h-full max-w-6xl mx-auto flex items-center justify-center p-2 sm:p-3 transition-transform duration-75"
        style={{
          transform: `translate(${shakeX}px, ${shakeY}px)`,
        }}
      >
        <div className="relative w-full h-full rounded-xl overflow-hidden border-2 border-slate-700/80 shadow-2xl bg-[#f8fafc]">
          {/* ============================================================== */}
          {/* LEVEL 1: OPEN-PLAN CUBICLE (or SANDBOX ACOUSTIC CHAMBER)       */}
          {/* ============================================================== */}
          {(mode === 'sandbox' || levelId === 1) && (
            <svg
              viewBox="0 0 900 380"
              preserveAspectRatio="xMidYMid slice"
              className="w-full h-full block"
            >
              {/* Office Wall & Ceiling */}
              <rect x="0" y="0" width="900" height="235" fill={mode === 'sandbox' ? '#e2e8f0' : '#f1f5f9'} />
              {/* Carpet Floor */}
              <rect x="0" y="235" width="900" height="145" fill="#cbd5e1" />
              <line x1="0" y1="235" x2="900" y2="235" stroke="#94a3b8" strokeWidth="3" />

              {/* Fluorescent Ceiling Lights */}
              <rect x="110" y="10" width="160" height="10" rx="4" fill="#ffffff" stroke="#cbd5e1" />
              <rect x="370" y="10" width="160" height="10" rx="4" fill="#ffffff" stroke="#cbd5e1" />
              <rect x="630" y="10" width="160" height="10" rx="4" fill="#ffffff" stroke="#cbd5e1" />

              {/* Office Window */}
              <rect x="40" y="42" width="145" height="110" rx="4" fill="#bae6fd" stroke="#64748b" strokeWidth="4" />
              <line x1="112" y1="42" x2="112" y2="152" stroke="#64748b" strokeWidth="3" />
              <line x1="40" y1="97" x2="185" y2="97" stroke="#64748b" strokeWidth="3" />

              {/* Motivational Poster */}
              <rect x="215" y="48" width="94" height="72" rx="3" fill="#1e293b" stroke="#475569" strokeWidth="3" />
              <rect x="223" y="55" width="78" height="36" fill="#0ea5e9" />
              <polygon points="223,91 255,66 276,82 287,72 301,91" fill="#0369a1" />
              <text x="262" y="107" textAnchor="middle" fill="#fbbf24" fontSize="9.5" fontWeight="900" fontFamily="monospace">
                SYNERGY
              </text>

              {/* Ambient Sound Cover Stations (Level 1) */}
              {mode === 'campaign' && (
                <g>
                  {/* 1. Office Printer Station */}
                  <g transform="translate(555, 138)">
                    <rect x="0" y="40" width="95" height="58" rx="4" fill="#94a3b8" stroke="#334155" strokeWidth="2.5" />
                    <rect
                      x="8"
                      y="10"
                      width="78"
                      height="38"
                      rx="5"
                      fill={cover.type === 'printer' ? '#dcfce7' : '#e2e8f0'}
                      stroke={cover.type === 'printer' ? '#16a34a' : '#334155'}
                      strokeWidth="2.5"
                    />
                    <rect x="18" y="20" width="38" height="8" rx="2" fill="#334155" />
                    <circle
                      cx="72"
                      cy="24"
                      r="4"
                      fill={cover.type === 'printer' ? '#22c55e' : '#94a3b8'}
                    />
                    {cover.type === 'printer' && (
                      <g>
                        <rect x="24" y="-8" width="34" height="20" fill="#ffffff" stroke="#16a34a" strokeWidth="1.5" className="animate-bounce" />
                        <text x="48" y="-16" textAnchor="middle" fill="#15803d" fontSize="11" fontWeight="900">
                          BRRRRT!
                        </text>
                      </g>
                    )}
                    <text x="47" y="75" textAnchor="middle" fill="#1e293b" fontSize="9" fontWeight="800">
                      PRINTER
                    </text>
                  </g>

                  {/* 2. Espresso Machine Station */}
                  <g transform="translate(682, 146)">
                    <rect x="0" y="34" width="76" height="56" rx="4" fill="#78350f" stroke="#451a03" strokeWidth="2.5" />
                    <rect
                      x="12"
                      y="2"
                      width="52"
                      height="34"
                      rx="4"
                      fill={cover.type === 'espresso' ? '#fef3c7' : '#cbd5e1'}
                      stroke={cover.type === 'espresso' ? '#d97706' : '#334155'}
                      strokeWidth="2.5"
                    />
                    <rect x="26" y="20" width="16" height="12" rx="2" fill="#f8fafc" stroke="#334155" strokeWidth="1.5" />
                    {cover.type === 'espresso' && (
                      <g>
                        <circle cx="38" cy="-10" r="10" fill="#ffffff" opacity="0.85" className="animate-ping" />
                        <text x="38" y="-22" textAnchor="middle" fill="#b45309" fontSize="11" fontWeight="900">
                          PSSSSHHH!
                        </text>
                      </g>
                    )}
                    <text x="38" y="66" textAnchor="middle" fill="#fef3c7" fontSize="9" fontWeight="800">
                      ESPRESSO
                    </text>
                  </g>

                  {/* 3. Coughing Coworker (Adjacent Cubicle) */}
                  <g transform="translate(808, 178)">
                    <rect x="-32" y="18" width="78" height="44" rx="4" fill="#94a3b8" stroke="#475569" strokeWidth="2.5" />
                    <circle cx="7" cy="2" r="17" fill="#fde68a" stroke="#0f172a" strokeWidth="2" />
                    <circle cx="2" cy="-1" r="2.2" fill="#0f172a" />
                    <circle cx="12" cy="-1" r="2.2" fill="#0f172a" />
                    <ellipse cx="7" cy="8" rx={cover.type === 'cough' ? 6 : 3} ry={cover.type === 'cough' ? 5 : 2} fill="#7f1d1d" />
                    {cover.type === 'cough' && (
                      <text x="7" y="-22" textAnchor="middle" fill="#15803d" fontSize="11" fontWeight="900">
                        *AHEM! COUGH!*
                      </text>
                    )}
                  </g>
                </g>
              )}

              {/* Player Cubicle Partition */}
              <rect x="240" y="142" width="225" height="118" rx="6" fill="#64748b" stroke="#334155" strokeWidth="3" />
              <rect x="250" y="152" width="205" height="98" rx="3" fill="#94a3b8" />
              <text x="352" y="170" textAnchor="middle" fill="#1e293b" fontSize="10" fontWeight="900" fontFamily="monospace">
                {mode === 'sandbox' ? 'ACOUSTIC LAB // FREE-PLAY' : 'CUBICLE 4B — YOUR DESK'}
              </text>

              {/* Live Audio Sound Rings behind chair */}
              {isSqueezing && audioRms > 0.04 && (
                <g transform="translate(352, 260)">
                  <circle
                    cx="0"
                    cy="0"
                    r={32 + audioRms * 65}
                    fill="none"
                    stroke={waveColor}
                    strokeWidth="4"
                    strokeDasharray="10 6"
                    opacity="0.75"
                    className="animate-pulse-ring"
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r={18 + audioRms * 45}
                    fill={wetness >= 65 ? 'rgba(132, 204, 22, 0.25)' : 'rgba(56, 189, 248, 0.18)'}
                  />
                </g>
              )}

              {/* Desk & Computer Monitor */}
              <rect x="262" y="246" width="182" height="18" rx="3" fill="#b45309" stroke="#451a03" strokeWidth="2.5" />
              <rect x="275" y="264" width="10" height="58" fill="#451a03" />
              <rect x="420" y="264" width="10" height="58" fill="#451a03" />
              {/* Monitor */}
              <rect x="282" y="198" width="66" height="42" rx="4" fill="#0f172a" stroke="#334155" strokeWidth="2.5" />
              <rect x="287" y="203" width="56" height="30" rx="2" fill="#0284c7" />
              <rect x="309" y="240" width="12" height="7" fill="#334155" />
              {/* Coffee Mug */}
              <rect x="404" y="229" width="16" height="17" rx="2" fill="#fef3c7" stroke="#0f172a" strokeWidth="2" />

              {/* PLAYER CHARACTER */}
              <PlayerAvatarSvg
                mood={mood}
                x={365}
                y={238}
                scale={1.06}
                isSqueezing={isSqueezing}
                chairJiggling={chairJiggling}
                speechBubble={speechBubble}
                acoustic={acoustic}
              />

              {/* PATROLLING MANAGER DAVE + VISION CONE (Level 1 Campaign) */}
              {mode === 'campaign' && (
                <g transform={`translate(${90 + runtime.managerX * 7.2}, 256)`}>
                  {/* Sweeping Vision Cone */}
                  <polygon
                    points={
                      runtime.managerDir === 1
                        ? '12,-28 235,-96 235,44'
                        : '-12,-28 -235,-96 -235,44'
                    }
                    fill={
                      runtime.managerLookingAtPlayer
                        ? 'rgba(239, 68, 68, 0.28)'
                        : 'rgba(245, 158, 11, 0.20)'
                    }
                    stroke={
                      runtime.managerLookingAtPlayer
                        ? 'rgba(239, 68, 68, 0.65)'
                        : 'rgba(245, 158, 11, 0.45)'
                    }
                    strokeWidth="2"
                    strokeDasharray="6 4"
                  />

                  {/* Manager Dave Body */}
                  <g transform={runtime.managerDir === -1 ? 'scale(-1, 1)' : ''}>
                    {/* Legs */}
                    <line x1="-8" y1="34" x2="-12" y2="66" stroke="#1e293b" strokeWidth="8" strokeLinecap="round" />
                    <line x1="8" y1="34" x2="14" y2="66" stroke="#1e293b" strokeWidth="8" strokeLinecap="round" />
                    {/* Suit Jacket */}
                    <rect x="-20" y="-6" width="40" height="46" rx="10" fill="#1d4ed8" stroke="#0f172a" strokeWidth="2.5" />
                    <polygon points="0,-4 -4,20 0,27 4,20" fill="#dc2626" />
                    {/* Coffee Cup in hand */}
                    <rect x="20" y="10" width="12" height="15" rx="2" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
                    {/* Head */}
                    <circle cx="0" cy="-28" r="20" fill="#fed7aa" stroke="#0f172a" strokeWidth="2.5" />
                    {/* Hair */}
                    <path d="M-19 -34 C-18 -50, 18 -50, 19 -34 Z" fill="#78350f" stroke="#0f172a" strokeWidth="2" />
                    {/* Eyes & Reaction */}
                    <circle cx="8" cy="-30" r="3" fill="#0f172a" />
                    {believability >= 65 ? (
                      <ellipse cx="8" cy="-19" rx="5" ry="6" fill="#7f1d1d" stroke="#0f172a" strokeWidth="1.5" />
                    ) : (
                      <path d="M2 -20 Q8 -17 13 -20" fill="none" stroke="#0f172a" strokeWidth="2" />
                    )}
                  </g>

                  {/* Manager Tag */}
                  <rect x="-34" y="-68" width="68" height="17" rx="4" fill="#0f172a" opacity="0.88" />
                  <text x="0" y="-56" textAnchor="middle" fill="#fbbf24" fontSize="9.5" fontWeight="900">
                    DAVE (MGR)
                  </text>
                </g>
              )}

              {/* Stink Clouds & Comic Popups */}
              {stinkPuffs.map((puff) => (
                <g key={puff.id} transform={`translate(${puff.x}, ${puff.y})`} className="animate-stink">
                  {puff.wetness >= 52 ? (
                    <>
                      <circle cx="-12" cy="4" r="18" fill="#84cc16" opacity="0.72" />
                      <circle cx="12" cy="-2" r="22" fill="#65a30d" opacity="0.72" />
                      <circle cx="0" cy="-14" r="16" fill="#a3e635" opacity="0.78" />
                    </>
                  ) : (
                    <ellipse cx="0" cy="0" rx="34" ry="18" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" opacity="0.9" />
                  )}
                  <text
                    x="0"
                    y="4"
                    textAnchor="middle"
                    fill={puff.wetness >= 52 ? '#fef08a' : '#0f172a'}
                    stroke="#0f172a"
                    strokeWidth={puff.wetness >= 52 ? '0.9' : '0'}
                    fontSize="13"
                    fontWeight="900"
                    fontFamily="sans-serif"
                  >
                    {puff.text}
                  </text>
                </g>
              ))}
            </svg>
          )}

          {/* ============================================================== */}
          {/* LEVEL 2: ALL-HANDS VIDEO CALL (6-Tile Zoom / Teams Grid)       */}
          {/* ============================================================== */}
          {mode === 'campaign' && levelId === 2 && (
            <div className="w-full h-full bg-[#11151d] flex flex-col justify-between p-2 sm:p-3">
              {/* Top Meeting Header */}
              <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10px] sm:text-[11px] font-mono text-slate-300 px-1 pb-1.5 border-b border-slate-800">
                <span className="flex items-center gap-1.5 font-bold text-slate-100">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse shrink-0" />
                  <span className="truncate">SynergyMeet — All-Hands (142)</span>
                </span>
                <div className="flex items-center gap-1.5">
                  {cover.active && !runtime.awkwardSilence && (
                    <span className="px-2 py-0.5 rounded bg-emerald-600 text-white font-black animate-pulse flex items-center gap-1">
                      <Volume2 className="w-3 h-3 shrink-0" />
                      <span>SOUND COVER</span>
                    </span>
                  )}
                  <span
                    className={`px-2 py-0.5 rounded font-bold truncate max-w-[180px] sm:max-w-none ${
                      runtime.awkwardSilence
                        ? 'bg-amber-500 text-slate-950 animate-pulse'
                        : 'bg-slate-800 text-emerald-300'
                    }`}
                  >
                    {runtime.awkwardSilence
                      ? 'AWKWARD SILENCE — UNMUTE!'
                      : `SLIDE: ${runtime.currentSlideTitle}`}
                  </span>
                </div>
              </div>

              {/* 6-Tile Grid */}
              <div className="flex-1 grid grid-cols-3 grid-rows-2 gap-1.5 sm:gap-2 py-1.5 min-h-0">
                {/* Tile 1: YOU */}
                <div
                  className={`relative rounded-lg overflow-hidden border-2 bg-slate-800 flex items-center justify-center ${
                    runtime.micUnmuted
                      ? isSqueezing
                        ? 'border-emerald-400 shadow-[0_0_16px_rgba(52,211,153,0.5)]'
                        : 'border-rose-500'
                      : 'border-slate-700'
                  }`}
                >
                  <svg viewBox="0 0 220 130" className="w-full h-full">
                    <rect width="220" height="130" fill="#cbd5e1" />
                    <rect x="14" y="16" width="52" height="36" fill="#94a3b8" rx="2" />
                    <PlayerAvatarSvg
                      mood={mood}
                      x={110}
                      y={72}
                      scale={0.86}
                      isSqueezing={isSqueezing}
                      chairJiggling={chairJiggling}
                      speechBubble={speechBubble}
                      acoustic={acoustic}
                    />
                    {stinkPuffs.slice(-2).map((puff) => (
                      <g key={puff.id} transform="translate(110, 44)" className="animate-stink">
                        <circle cx="0" cy="0" r="22" fill={puff.wetness >= 52 ? '#84cc16' : '#38bdf8'} opacity="0.72" />
                        <text x="0" y="5" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="900">
                          {puff.text}
                        </text>
                      </g>
                    ))}
                  </svg>
                  <div className="absolute bottom-1 left-1 right-1 flex items-center justify-between text-[9px] sm:text-[10px] font-bold">
                    <span className="px-1.5 py-0.5 rounded bg-black/75 text-white">You</span>
                    <span
                      className={`px-1.5 py-0.5 rounded font-mono flex items-center gap-0.5 ${
                        runtime.micUnmuted
                          ? 'bg-rose-600 text-white animate-pulse'
                          : 'bg-slate-900/80 text-slate-300'
                      }`}
                    >
                      {runtime.micUnmuted ? <Mic className="w-2.5 h-2.5" /> : <MicOff className="w-2.5 h-2.5" />}
                      {runtime.micUnmuted ? 'HOT' : 'MUTE'}
                    </span>
                  </div>
                </div>

                {/* Tile 2: VP Chad (Presenting) */}
                <div
                  className={`relative rounded-lg overflow-hidden border-2 bg-slate-900 flex flex-col items-center justify-center p-1.5 sm:p-2 ${
                    !runtime.awkwardSilence ? 'border-emerald-500' : 'border-amber-400'
                  }`}
                >
                  <div className="w-full h-full rounded bg-slate-100 text-slate-900 px-2 pt-1.5 pb-6 flex flex-col justify-center gap-1">
                    <div className="hidden sm:block text-[9px] font-mono font-bold uppercase text-blue-700 text-center">
                      Q3 EXECUTIVE DECK
                    </div>
                    <div className="text-[10px] sm:text-xs font-black leading-tight text-center text-slate-800 line-clamp-2">
                      {runtime.awkwardSilence ? '...uh, next slide please...' : runtime.currentSlideTitle}
                    </div>
                    <div className="hidden sm:flex items-center justify-center gap-1">
                      <span className={`w-8 h-1.5 rounded ${runtime.awkwardSilence ? 'bg-amber-400' : 'bg-blue-500'}`} />
                      <span className="w-5 h-1.5 rounded bg-slate-300" />
                    </div>
                  </div>
                  <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/75 text-[9px] sm:text-[10px] font-bold text-white">
                    VP Chad {!runtime.awkwardSilence && '🔊'}
                  </span>
                </div>

                {/* Tile 3: Dave (Manager) */}
                <div className="relative rounded-lg overflow-hidden border border-slate-700 bg-slate-800">
                  <svg viewBox="0 0 200 120" className="w-full h-full">
                    <rect width="200" height="120" fill="#dbeafe" />
                    <path d="M62 120 C62 82, 138 82, 138 120 Z" fill="#1d4ed8" stroke="#0f172a" strokeWidth="2" />
                    <circle cx="100" cy="54" r="24" fill="#fed7aa" stroke="#0f172a" strokeWidth="2.2" />
                    <path d="M77 48 C79 26, 121 26, 123 48 Z" fill="#78350f" />
                    <circle cx="92" cy="52" r={believability > 50 ? 4.5 : 2.8} fill="#0f172a" />
                    <circle cx="108" cy="52" r={believability > 50 ? 4.5 : 2.8} fill="#0f172a" />
                    {believability > 45 ? (
                      <ellipse cx="100" cy="66" rx="6" ry="7" fill="#7f1d1d" />
                    ) : (
                      <path d="M93 64 Q100 68 107 64" fill="none" stroke="#0f172a" strokeWidth="2" />
                    )}
                  </svg>
                  <span className="absolute bottom-1 left-1.5 px-1.5 py-0.5 rounded bg-black/75 text-[10px] font-bold text-white">
                    Dave (Manager)
                  </span>
                </div>

                {/* Tile 4: Brenda (HR) */}
                <div
                  className={`relative rounded-lg overflow-hidden border-2 bg-slate-800 transition ${
                    runtime.hrScrutiny
                      ? 'border-rose-500 shadow-[0_0_16px_rgba(244,63,94,0.65)]'
                      : 'border-slate-700'
                  }`}
                >
                  <svg viewBox="0 0 200 120" className="w-full h-full">
                    <rect width="200" height="120" fill={runtime.hrScrutiny ? '#ffe4e6' : '#fce7f3'} />
                    <path d="M64 120 C64 84, 136 84, 136 120 Z" fill="#be185d" stroke="#0f172a" strokeWidth="2" />
                    <circle cx="100" cy="54" r="23" fill="#fde68a" stroke="#0f172a" strokeWidth="2.2" />
                    <path d="M76 52 C76 22, 124 22, 124 52 C116 36, 84 36, 76 52 Z" fill="#451a03" />
                    {/* Glasses */}
                    <rect x="82" y="47" width="14" height="9" rx="2" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
                    <rect x="104" y="47" width="14" height="9" rx="2" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
                    <line x1="96" y1="51" x2="104" y2="51" stroke="#0f172a" strokeWidth="2" />
                    <circle cx="89" cy="51" r="2" fill="#0f172a" />
                    <circle cx="111" cy="51" r="2" fill="#0f172a" />
                    <line
                      x1="92"
                      y1="66"
                      x2="108"
                      y2={runtime.hrScrutiny || suspicion > 50 ? '63' : '66'}
                      stroke="#0f172a"
                      strokeWidth="2.2"
                    />
                  </svg>
                  <div className="absolute bottom-1 left-1.5 right-1.5 flex items-center justify-between text-[10px] font-bold">
                    <span className="px-1.5 py-0.5 rounded bg-black/75 text-white">Brenda (HR)</span>
                    {runtime.hrScrutiny && (
                      <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white animate-pulse">
                        SQUINTING!
                      </span>
                    )}
                  </div>
                </div>

                {/* Tile 5: Kevin (Frozen Webcam) */}
                <div className="relative rounded-lg overflow-hidden border border-slate-700 bg-slate-900">
                  <svg viewBox="0 0 200 120" className="w-full h-full opacity-75">
                    <rect width="200" height="120" fill="#334155" />
                    <circle cx="100" cy="58" r="22" fill="#fed7aa" stroke="#0f172a" strokeWidth="2" />
                    <circle cx="93" cy="54" r="2.5" fill="#0f172a" />
                    <circle cx="107" cy="54" r="2.5" fill="#0f172a" />
                    <ellipse cx="100" cy="67" rx="7" ry="4" fill="#7f1d1d" />
                    {/* Buffering Spinner */}
                    <circle cx="100" cy="58" r="32" fill="none" stroke="#94a3b8" strokeWidth="3" strokeDasharray="18 14" />
                  </svg>
                  <span className="absolute bottom-1 left-1.5 px-1.5 py-0.5 rounded bg-black/75 text-[10px] font-bold text-slate-300">
                    Kevin (Frozen)
                  </span>
                </div>

                {/* Tile 6: Sarah (Eating Salad) */}
                <div className="relative rounded-lg overflow-hidden border border-slate-700 bg-slate-800">
                  <svg viewBox="0 0 200 120" className="w-full h-full">
                    <rect width="200" height="120" fill="#fef3c7" />
                    <path d="M64 120 C64 84, 136 84, 136 120 Z" fill="#0d9488" stroke="#0f172a" strokeWidth="2" />
                    <circle cx="100" cy="54" r="22" fill="#fed7aa" stroke="#0f172a" strokeWidth="2" />
                    <circle cx="92" cy="52" r="2.5" fill="#0f172a" />
                    <circle cx="108" cy="52" r="2.5" fill="#0f172a" />
                    {/* Salad Bowl */}
                    <path d="M78 96 Q100 116 122 96 Z" fill="#16a34a" stroke="#0f172a" strokeWidth="2" />
                    {believability > 50 ? (
                      <text x="100" y="30" textAnchor="middle" fill="#dc2626" fontSize="11" fontWeight="900">
                        DID SOMEONE JUST—?!
                      </text>
                    ) : null}
                  </svg>
                  <span className="absolute bottom-1 left-1.5 px-1.5 py-0.5 rounded bg-black/75 text-[10px] font-bold text-white">
                    Sarah (PM)
                  </span>
                </div>
              </div>

              {/* Bottom Interactive Zoom Bar */}
              <div className="flex items-center justify-center gap-3 pt-1 border-t border-slate-800">
                <button
                  id="zoom-mic-toggle"
                  type="button"
                  onClick={onToggleZoomMic}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-black tracking-wide flex items-center gap-2 transition cursor-pointer shadow-md border ${
                    runtime.micUnmuted
                      ? 'bg-rose-600 hover:bg-rose-500 text-white border-rose-300 animate-pulse'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600'
                  }`}
                >
                  {runtime.micUnmuted ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
                  {runtime.micUnmuted ? 'MIC LIVE — CLICK TO MUTE' : 'MIC MUTED — CLICK TO ACCIDENTALLY UNMUTE'}
                </button>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* LEVEL 3: GLASS CONFERENCE ROOM 1-ON-1                          */}
          {/* ============================================================== */}
          {mode === 'campaign' && levelId === 3 && (
            <svg
              viewBox="0 0 900 380"
              preserveAspectRatio="xMidYMid slice"
              className="w-full h-full block"
            >
              {/* City Skyline Behind Floor-to-Ceiling Glass */}
              <rect x="0" y="0" width="900" height="235" fill="#e0f2fe" />
              <rect x="50" y="80" width="70" height="155" fill="#94a3b8" opacity="0.5" />
              <rect x="145" y="45" width="85" height="190" fill="#64748b" opacity="0.45" />
              <rect x="260" y="100" width="60" height="135" fill="#94a3b8" opacity="0.45" />
              <rect x="570" y="55" width="90" height="180" fill="#64748b" opacity="0.45" />
              <rect x="690" y="90" width="75" height="145" fill="#94a3b8" opacity="0.5" />
              <rect x="790" y="40" width="80" height="195" fill="#475569" opacity="0.4" />

              {/* Glass Wall Vertical Mullions & Reflections */}
              <line x1="225" y1="0" x2="225" y2="235" stroke="#475569" strokeWidth="5" />
              <line x1="450" y1="0" x2="450" y2="235" stroke="#475569" strokeWidth="5" />
              <line x1="675" y1="0" x2="675" y2="235" stroke="#475569" strokeWidth="5" />
              <polygon points="80,0 140,0 60,235 0,235" fill="#ffffff" opacity="0.22" />
              <polygon points="520,0 590,0 500,235 430,235" fill="#ffffff" opacity="0.22" />

              {/* Hardwood Executive Floor */}
              <rect x="0" y="235" width="900" height="145" fill="#78350f" />
              <line x1="0" y1="235" x2="900" y2="235" stroke="#334155" strokeWidth="5" />

              {/* Glass Echo Acoustic Bouncing Rings */}
              {isSqueezing && audioRms > 0.04 && (
                <g>
                  <circle
                    cx="260"
                    cy="220"
                    r={45 + audioRms * 130}
                    fill="none"
                    stroke={waveColor}
                    strokeWidth="4"
                    opacity="0.7"
                    className="animate-pulse-ring"
                  />
                  <circle
                    cx="450"
                    cy="115"
                    r={35 + audioRms * 110}
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="3"
                    strokeDasharray="8 6"
                    opacity="0.65"
                  />
                  <text x="450" y="50" textAnchor="middle" fill="#0369a1" fontSize="14" fontWeight="900" fontFamily="monospace">
                    ((( GLASS ROOM REVERB ECHO )))
                  </text>
                </g>
              )}

              {/* Player on Left of Conference Table */}
              <PlayerAvatarSvg
                mood={mood}
                x={245}
                y={220}
                scale={1.12}
                isSqueezing={isSqueezing}
                chairJiggling={chairJiggling}
                speechBubble={speechBubble}
                acoustic={acoustic}
              />

              {/* Boss Dave Across the Table on Right */}
              <g transform="translate(650, 215)">
                {/* Gaze Cone */}
                {runtime.bossGaze === 'eye_contact' && (
                  <polygon
                    points="-20,-15 -380,-45 -380,45"
                    fill="rgba(239, 68, 68, 0.28)"
                    stroke="rgba(239, 68, 68, 0.75)"
                    strokeWidth="2.5"
                    strokeDasharray="8 4"
                  />
                )}
                {runtime.bossGaze === 'laptop' && (
                  <polygon
                    points="-15,-10 -120,45 -50,70"
                    fill="rgba(16, 185, 129, 0.25)"
                    stroke="rgba(16, 185, 129, 0.6)"
                    strokeWidth="2"
                  />
                )}
                {runtime.bossGaze === 'coffee' && (
                  <polygon
                    points="15,-10 110,-30 110,45"
                    fill="rgba(16, 185, 129, 0.22)"
                    stroke="rgba(16, 185, 129, 0.55)"
                    strokeWidth="2"
                  />
                )}

                {/* Executive Leather Chair */}
                <rect x="-32" y="-12" width="66" height="66" rx="12" fill="#1e293b" stroke="#0f172a" strokeWidth="2.5" />
                {/* Dave Torso */}
                <path d="M-30 58 C-30 22, 30 22, 30 58 Z" fill="#1d4ed8" stroke="#0f172a" strokeWidth="2.5" />
                <polygon points="0,28 -5,48 0,55 5,48" fill="#dc2626" />
                {/* Dave Head */}
                <circle cx="0" cy="-6" r="26" fill="#fed7aa" stroke="#0f172a" strokeWidth="2.5" />
                <path d="M-25 -14 C-24 -36, 24 -36, 25 -14 Z" fill="#78350f" stroke="#0f172a" strokeWidth="2" />
                {/* Eyes shifting direction */}
                <circle
                  cx={runtime.bossGaze === 'eye_contact' ? -12 : runtime.bossGaze === 'coffee' ? 10 : -8}
                  cy={runtime.bossGaze === 'laptop' ? 0 : -8}
                  r="3.5"
                  fill="#0f172a"
                />
                <circle
                  cx={runtime.bossGaze === 'eye_contact' ? 4 : runtime.bossGaze === 'coffee' ? 18 : 6}
                  cy={runtime.bossGaze === 'laptop' ? 0 : -8}
                  r="3.5"
                  fill="#0f172a"
                />
                {believability >= 60 ? (
                  <ellipse cx="-2" cy="9" rx="6" ry="7" fill="#7f1d1d" />
                ) : (
                  <line x1="-10" y1="8" x2="6" y2="8" stroke="#0f172a" strokeWidth="2.5" />
                )}
              </g>

              {/* Giant Glass Conference Table */}
              <polygon
                points="170,262 730,262 780,335 120,335"
                fill="rgba(203, 213, 225, 0.88)"
                stroke="#334155"
                strokeWidth="3.5"
              />
              {/* Dave's Laptop on Table */}
              <polygon points="545,274 605,274 592,294 532,294" fill="#334155" stroke="#0f172a" strokeWidth="2" />
              <polygon points="545,274 605,274 612,244 552,244" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
              {/* Coffee Mug */}
              <rect x="655" y="272" width="18" height="20" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
              {/* Performance Review Folder */}
              <rect x="330" y="278" width="64" height="24" rx="2" fill="#fef08a" stroke="#ca8a04" strokeWidth="2" />
              <text x="362" y="294" textAnchor="middle" fill="#854d0e" fontSize="8.5" fontWeight="900">
                Q3 REVIEW
              </text>

              {/* Stink Clouds & Comic Popups */}
              {stinkPuffs.map((puff) => (
                <g key={puff.id} transform={`translate(${puff.x - 105}, ${puff.y - 10})`} className="animate-stink">
                  <circle cx="-10" cy="2" r="20" fill={puff.wetness >= 52 ? '#84cc16' : '#38bdf8'} opacity="0.75" />
                  <circle cx="14" cy="-4" r="22" fill={puff.wetness >= 52 ? '#65a30d' : '#0284c7'} opacity="0.72" />
                  <text
                    x="2"
                    y="4"
                    textAnchor="middle"
                    fill="#fef08a"
                    stroke="#0f172a"
                    strokeWidth="0.8"
                    fontSize="13"
                    fontWeight="900"
                  >
                    {puff.text}
                  </text>
                </g>
              ))}
            </svg>
          )}

          {/* ============================================================== */}
          {/* TOP-LEFT SITUATIONAL BADGES (Sound Cover / Gaze / Earshot)     */}
          {/* ============================================================== */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10 max-w-[60%]">
            {mode === 'campaign' && levelId !== 2 && cover.active && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-600 text-white text-xs font-black tracking-wide shadow-lg border border-emerald-300 animate-pulse">
                <Volume2 className="w-3.5 h-3.5 shrink-0" />
                <span>SOUND COVER: {cover.label}</span>
              </div>
            )}

            {mode === 'campaign' && levelId === 1 && runtime.managerNearDesk && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500 text-slate-950 text-xs font-black tracking-wide shadow-lg border border-amber-200">
                <Radio className="w-3.5 h-3.5 shrink-0" />
                <span>DAVE IN EARSHOT — BLAST WET NOW!</span>
              </div>
            )}

            {mode === 'campaign' && levelId === 1 && runtime.managerLookingAtPlayer && !cover.active && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-600 text-white text-xs font-black tracking-wide shadow-lg border border-rose-300">
                <Eye className="w-3.5 h-3.5 shrink-0" />
                <span>IN VISION CONE — NO DRY HORNS!</span>
              </div>
            )}

            {mode === 'campaign' && levelId === 3 && (
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-black tracking-wide shadow-lg border ${
                  runtime.bossGaze === 'eye_contact'
                    ? 'bg-rose-600 text-white border-rose-300 animate-pulse'
                    : 'bg-emerald-700 text-white border-emerald-300'
                }`}
              >
                {runtime.bossGaze === 'eye_contact' ? (
                  <>
                    <Eye className="w-3.5 h-3.5 shrink-0" />
                    <span>DIRECT EYE CONTACT — HIGH RISK!</span>
                  </>
                ) : runtime.bossGaze === 'laptop' ? (
                  <>
                    <Laptop className="w-3.5 h-3.5 shrink-0" />
                    <span>DAVE CHECKING LAPTOP — STRIKE WET!</span>
                  </>
                ) : (
                  <>
                    <Coffee className="w-3.5 h-3.5 shrink-0" />
                    <span>DAVE SIPPING COFFEE — STRIKE WET!</span>
                  </>
                )}
              </div>
            )}

            {mode === 'sandbox' && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-slate-900/90 text-emerald-300 text-xs font-mono font-bold border border-slate-700 shadow-lg">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  {sandboxRating
                    ? `DISASTER SCORE: ${sandboxRating.score}/100 — ${sandboxRating.label}`
                    : 'FREE-PLAY SANDBOX — DIAL SLIDERS & HOLD TO SQUEEZE'}
                </span>
              </div>
            )}
          </div>

          {/* ============================================================== */}
          {/* TOP-RIGHT SLIDING SLACK / TEAMS NOTIFICATION TOASTS            */}
          {/* ============================================================== */}
          <div className="absolute top-2.5 right-2.5 z-10 flex flex-col gap-1.5 w-[210px] sm:w-[275px] pointer-events-none">
            {toasts.slice(0, 2).map((toast) => (
              <div
                key={toast.id}
                className={`animate-toast-in rounded-lg p-2 sm:p-2.5 shadow-xl border backdrop-blur-md flex items-start gap-2 ${
                  toast.urgent
                    ? 'bg-rose-950/92 border-rose-500/80 text-rose-50'
                    : 'bg-slate-900/92 border-slate-600/80 text-slate-100'
                }`}
              >
                <div
                  className="w-7 h-7 rounded-md shrink-0 flex items-center justify-center text-[11px] font-black text-white shadow-sm"
                  style={{ backgroundColor: toast.avatarColor }}
                >
                  {toast.avatarInitials}
                </div>
                <div className="min-w-0 flex-1 leading-tight">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-extrabold truncate">{toast.sender}</span>
                    <span className="text-[9px] text-slate-400 font-mono shrink-0">{toast.timestamp}</span>
                  </div>
                  <p className="text-[11px] text-slate-200 mt-0.5 leading-snug">{toast.message}</p>
                </div>
              </div>
            ))}
          </div>

          {/* ============================================================== */}
          {/* BOTTOM FLOATING TACTICAL VERDICT BANNER                        */}
          {/* ============================================================== */}
          {lastVerdict && (
            <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-10 max-w-[92%] pointer-events-none">
              <div className="px-3 py-1 rounded-full bg-slate-950/88 text-amber-300 border border-amber-500/50 text-[11px] sm:text-xs font-bold shadow-lg flex items-center gap-1.5 whitespace-nowrap overflow-hidden text-ellipsis">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                <span className="truncate">{lastVerdict}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
