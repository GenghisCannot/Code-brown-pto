import React from 'react';
import {
  Briefcase,
  Clock,
  Volume2,
  VolumeX,
  Sliders,
  Trophy,
  AlertTriangle,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { GameMode, LevelId } from '../game/types';
import { LEVELS } from '../game/levels';

interface TopHudProps {
  mode: GameMode;
  levelId: LevelId;
  unlockedLevel: LevelId;
  clockText: string;
  believability: number;
  suspicion: number;
  dignity: number;
  muted: boolean;
  onToggleMute: () => void;
  onSelectMode: (mode: GameMode) => void;
  onSelectLevel: (level: LevelId) => void;
}

export const TopHud: React.FC<TopHudProps> = ({
  mode,
  levelId,
  unlockedLevel,
  clockText,
  believability,
  suspicion,
  dignity,
  muted,
  onToggleMute,
  onSelectMode,
  onSelectLevel,
}) => {
  const level = LEVELS[levelId];

  return (
    <header className="corp-header text-slate-900 select-none z-20 shrink-0">
      {/* Upper Intranet Utility Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 pt-2 pb-1.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-300/80">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-md bg-slate-900 text-amber-400 flex items-center justify-center shadow-inner border border-slate-700 shrink-0">
            <Briefcase className="w-4 h-4" />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-black tracking-tight text-slate-900">
                CODE BROWN: <span className="text-amber-700">PTO PROTOCOL</span>
              </h1>
              <span className="hidden md:inline-block text-[10px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-800 text-slate-200">
                SynergyCorp Intranet v4.2
              </span>
            </div>
            <p className="text-[11px] font-medium text-slate-600">
              {mode === 'campaign'
                ? `${level.title} — ${level.subtitle}`
                : 'Free-Play Synth Sandbox — Unlimited Acoustic Testing'}
            </p>
          </div>
        </div>

        {/* Mode & Level Switcher + Clock + Mute */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          {/* Campaign / Sandbox Toggle */}
          <div className="flex items-center bg-slate-300/80 p-0.5 rounded-md border border-slate-400/70">
            <button
              id="mode-campaign-btn"
              type="button"
              onClick={() => onSelectMode('campaign')}
              className={`px-2 py-1 rounded text-[11px] font-bold flex items-center gap-1 transition cursor-pointer ${
                mode === 'campaign'
                  ? 'bg-slate-900 text-amber-300 shadow-sm'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              <Trophy className="w-3 h-3" />
              Campaign
            </button>
            <button
              id="mode-sandbox-btn"
              type="button"
              onClick={() => onSelectMode('sandbox')}
              className={`px-2 py-1 rounded text-[11px] font-bold flex items-center gap-1 transition cursor-pointer ${
                mode === 'sandbox'
                  ? 'bg-slate-900 text-emerald-300 shadow-sm'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              <Sliders className="w-3 h-3" />
              Sandbox
            </button>
          </div>

          {/* Level Selector Pills (Campaign) */}
          {mode === 'campaign' && (
            <div className="flex items-center gap-1">
              {([1, 2, 3] as LevelId[]).map((id) => {
                const isActive = levelId === id;
                const isUnlocked = id <= unlockedLevel;
                return (
                  <button
                    key={id}
                    id={`level-select-${id}`}
                    type="button"
                    onClick={() => onSelectLevel(id)}
                    title={LEVELS[id].title}
                    className={`w-6 h-6 rounded text-[11px] font-black transition cursor-pointer border ${
                      isActive
                        ? 'bg-amber-600 text-white border-amber-800 shadow-sm'
                        : isUnlocked
                        ? 'bg-white text-slate-800 border-slate-400 hover:bg-amber-50'
                        : 'bg-slate-200 text-slate-500 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {id}
                  </button>
                );
              })}
            </div>
          )}

          {/* 9-to-5 Live Shift Timer */}
          <div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900 text-emerald-300 font-mono text-xs font-bold border border-slate-700 shadow-inner"
            title="Live 9-to-5 Shift Clock"
          >
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>{clockText}</span>
            <span className="hidden sm:inline text-[10px] text-slate-400 font-normal">/ 5:00 PM</span>
          </div>

          {/* Mute Toggle */}
          <button
            id="audio-mute-btn"
            type="button"
            onClick={onToggleMute}
            title={muted ? 'Unmute Audio' : 'Mute Audio'}
            className={`p-1.5 rounded-md border transition cursor-pointer ${
              muted
                ? 'bg-rose-100 border-rose-400 text-rose-700'
                : 'bg-white border-slate-400 text-slate-800 hover:bg-slate-100'
            }`}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Lower 3-Meter Strip */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-1.5 grid grid-cols-3 gap-2 sm:gap-4">
        {/* Meter 1: Believability (0 -> 100%) */}
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center justify-between text-[11px] font-extrabold tracking-tight">
            <span className="flex items-center gap-1 text-emerald-900">
              <Sparkles className="w-3 h-3 text-emerald-600" />
              <span className="hidden sm:inline">BELIEVABILITY</span>
              <span className="sm:hidden">BELIEVE</span>
            </span>
            <span className="font-mono text-emerald-800">{Math.round(believability)}%</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-300 border border-slate-400/80 overflow-hidden shadow-inner">
            <div
              className="h-full rounded-full transition-all duration-300 ease-out"
              style={{
                width: `${Math.max(0, Math.min(100, believability))}%`,
                background:
                  believability >= 80
                    ? 'linear-gradient(90deg, #059669, #10b981, #34d399)'
                    : 'linear-gradient(90deg, #047857, #10b981)',
              }}
            />
          </div>
        </div>

        {/* Meter 2: Suspicion (0 -> 100%) */}
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center justify-between text-[11px] font-extrabold tracking-tight">
            <span className="flex items-center gap-1 text-rose-900">
              <AlertTriangle
                className={`w-3 h-3 ${
                  suspicion >= 70 ? 'text-rose-600 animate-pulse' : 'text-rose-500'
                }`}
              />
              <span className="hidden sm:inline">HR SUSPICION</span>
              <span className="sm:hidden">SUSPICION</span>
            </span>
            <span
              className={`font-mono ${
                suspicion >= 70 ? 'text-rose-700 animate-pulse' : 'text-rose-800'
              }`}
            >
              {Math.round(suspicion)}%
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-300 border border-slate-400/80 overflow-hidden shadow-inner">
            <div
              className="h-full rounded-full transition-all duration-300 ease-out"
              style={{
                width: `${Math.max(0, Math.min(100, suspicion))}%`,
                background:
                  suspicion >= 70
                    ? 'linear-gradient(90deg, #dc2626, #ef4444, #f97316)'
                    : 'linear-gradient(90deg, #d97706, #ef4444)',
              }}
            />
          </div>
        </div>

        {/* Meter 3: Dignity (100% -> 0%) */}
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center justify-between text-[11px] font-extrabold tracking-tight">
            <span className="flex items-center gap-1 text-slate-800">
              <ShieldAlert className="w-3 h-3 text-amber-600" />
              <span>DIGNITY</span>
            </span>
            <span className="font-mono text-slate-800">{Math.round(dignity)}%</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-300 border border-slate-400/80 overflow-hidden shadow-inner">
            <div
              className="h-full rounded-full transition-all duration-300 ease-out"
              style={{
                width: `${Math.max(0, Math.min(100, dignity))}%`,
                background:
                  dignity <= 25
                    ? 'linear-gradient(90deg, #78350f, #b45309)'
                    : 'linear-gradient(90deg, #0284c7, #38bdf8)',
              }}
            />
          </div>
        </div>
      </div>
    </header>
  );
};
