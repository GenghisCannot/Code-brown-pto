import React from 'react';
import {
  Flame,
  Footprints,
  MessageSquareWarning,
  Armchair,
  Lock,
  Zap,
} from 'lucide-react';
import {
  ChairAcoustic,
  GameMode,
  PresetId,
  SynthParams,
} from '../game/types';
import { CHAIR_ACOUSTICS, SYNTH_PRESETS } from '../game/levels';
import { Oscilloscope } from './Oscilloscope';

interface SynthDeckProps {
  mode: GameMode;
  params: SynthParams;
  activePreset: PresetId | null;
  isSqueezing: boolean;
  squeezeDurationMs: number;
  believability: number;
  suspicion: number;
  chairCooldownSec: number;
  whisperCooldownSec: number;
  waddleCooldownSec: number;
  chairComboReady: boolean;
  whisperComboReady: boolean;
  disabled: boolean;
  onChangeParams: (next: Partial<SynthParams>) => void;
  onSelectPreset: (presetId: PresetId) => void;
  onStartSqueeze: () => void;
  onStopSqueeze: () => void;
  onTriggerChairSqueak: () => void;
  onTriggerOhNoWhisper: () => void;
  onTriggerPenguinWaddle: () => void;
  onRmsUpdate: (rms: number) => void;
}

export const SynthDeck: React.FC<SynthDeckProps> = ({
  mode,
  params,
  activePreset,
  isSqueezing,
  squeezeDurationMs,
  believability,
  suspicion,
  chairCooldownSec,
  whisperCooldownSec,
  waddleCooldownSec,
  chairComboReady,
  whisperComboReady,
  disabled,
  onChangeParams,
  onSelectPreset,
  onStartSqueeze,
  onStopSqueeze,
  onTriggerChairSqueak,
  onTriggerOhNoWhisper,
  onTriggerPenguinWaddle,
  onRmsUpdate,
}) => {
  const pitchLabel =
    params.pitch >= 72
      ? 'HIGH SQUEAKER'
      : params.pitch >= 32
      ? 'BARITONE HORN'
      : 'SUB-BASS RUMBLE';

  const flutterLabel =
    params.flutter >= 70
      ? 'MACHINE-GUN FLAP'
      : params.flutter >= 30
      ? 'BRASSY FLUTTER'
      : 'SMOOTH HISS';

  const wetnessLabel =
    params.wetness >= 78
      ? 'NEED NEW PANTS'
      : params.wetness >= 48
      ? 'DAMP & RISKY'
      : 'DRY INNOCENT TOOT';

  const waddleUnlocked = mode === 'sandbox' || believability >= 80;
  const pressurePct = Math.min(100, (squeezeDurationMs / 1500) * 100);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (disabled) return;
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture unsupported
    }
    onStartSqueeze();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
    onStopSqueeze();
  };

  return (
    <section
      className="brushed-metal border-t-2 border-slate-600/80 text-slate-100 px-2.5 sm:px-4 py-2.5 sm:py-3 shrink-0 select-none z-20"
      aria-label="Sphincter Synth 3000 Hardware Deck"
    >
      <div className="max-w-7xl mx-auto flex flex-col gap-2.5">
        {/* Hardware Chassis Nameplate + Preset Pads */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-slate-700/70">
          <div className="flex items-center gap-2">
            {/* Corner Screw Decor */}
            <span className="w-2.5 h-2.5 rounded-full bg-slate-500 border border-slate-900 shadow-inner hidden sm:inline-block" />
            <span className="font-mono text-xs sm:text-sm font-black tracking-[0.14em] text-amber-400 uppercase">
              SPHINCTER SYNTH 3000
            </span>
            <span className="hidden md:inline-block text-[10px] font-mono text-slate-400 border border-slate-600/80 rounded px-1.5 py-0.5 bg-slate-900/60">
              WEB AUDIO DSP // SPACEBAR TO SQUEEZE
            </span>
          </div>

          {/* 4 Quick Presets */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] font-mono font-bold uppercase text-slate-400 hidden sm:inline mr-0.5">
              PRESETS:
            </span>
            {SYNTH_PRESETS.map((preset) => {
              const isSelected = activePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  id={`preset-${preset.id}`}
                  type="button"
                  onClick={() => onSelectPreset(preset.id)}
                  title={`${preset.name}: ${preset.tagline}`}
                  className={`px-2 py-1 rounded text-[10px] sm:text-[11px] font-mono font-bold tracking-tight flex items-center gap-1.5 border transition cursor-pointer ${
                    isSelected
                      ? 'bg-slate-950 text-amber-300 border-amber-500/80 shadow-[0_0_10px_rgba(245,158,11,0.25)]'
                      : 'bg-slate-800/90 text-slate-300 border-slate-600 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isSelected
                        ? preset.id === 'codebrown'
                          ? 'bg-rose-500 shadow-[0_0_6px_#f43f5e]'
                          : 'bg-amber-400 shadow-[0_0_6px_#fbbf24]'
                        : 'bg-slate-600'
                    }`}
                  />
                  <span>{preset.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 3-Column Hardware Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
          {/* LEFT COLUMN (5 cols): Sliders */}
          <div className="lg:col-span-5 bg-[#171a20]/85 rounded-lg p-2.5 sm:p-3 border border-slate-700/80 shadow-inner flex flex-col justify-between gap-2.5">
            {/* Slider 1: Pitch / Tension */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <label htmlFor="slider-pitch" className="font-bold text-slate-200">
                  PITCH / TENSION
                </label>
                <span className="text-[10px] font-bold text-sky-300">
                  {pitchLabel} ({params.pitch})
                </span>
              </div>
              <input
                id="slider-pitch"
                type="range"
                min={0}
                max={100}
                value={params.pitch}
                onChange={(e) =>
                  onChangeParams({ pitch: Number(e.target.value), contour: 'drop' })
                }
                className="synth-slider"
              />
              <div className="flex justify-between text-[9px] font-mono text-slate-400">
                <span>Sub-Bass Rumble</span>
                <span>Baritone Horn</span>
                <span>High Squeaker</span>
              </div>
            </div>

            {/* Slider 2: Flutter / Flap Rate */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <label htmlFor="slider-flutter" className="font-bold text-slate-200">
                  FLUTTER / FLAP RATE
                </label>
                <span className="text-[10px] font-bold text-amber-300">
                  {flutterLabel} ({params.flutter})
                </span>
              </div>
              <input
                id="slider-flutter"
                type="range"
                min={0}
                max={100}
                value={params.flutter}
                onChange={(e) => onChangeParams({ flutter: Number(e.target.value) })}
                className="synth-slider"
              />
              <div className="flex justify-between text-[9px] font-mono text-slate-400">
                <span>Smooth Hiss</span>
                <span>Brassy Raspberry</span>
                <span>Rapid Stutter</span>
              </div>
            </div>

            {/* Slider 3: Wetness / Danger Level */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <label htmlFor="slider-wetness" className="font-bold text-slate-200 flex items-center gap-1.5">
                  WETNESS / DANGER
                  {params.wetness >= 78 && (
                    <span className="px-1 py-0.2 rounded bg-rose-600 text-[9px] text-white animate-pulse">
                      BIOHAZARD
                    </span>
                  )}
                </label>
                <span
                  className={`text-[10px] font-bold ${
                    params.wetness >= 78
                      ? 'text-rose-400'
                      : params.wetness >= 48
                      ? 'text-amber-300'
                      : 'text-emerald-400'
                  }`}
                >
                  {wetnessLabel} ({params.wetness}%)
                </span>
              </div>
              <input
                id="slider-wetness"
                type="range"
                min={0}
                max={100}
                value={params.wetness}
                onChange={(e) => onChangeParams({ wetness: Number(e.target.value) })}
                className="synth-slider"
              />
              {/* Danger LED Bar */}
              <div className="grid grid-cols-10 gap-1 pt-0.5">
                {Array.from({ length: 10 }).map((_, idx) => {
                  const threshold = (idx + 1) * 10;
                  const lit = params.wetness >= threshold - 4;
                  const color =
                    idx >= 7
                      ? lit
                        ? 'bg-rose-500 shadow-[0_0_6px_#f43f5e]'
                        : 'bg-rose-950/60'
                      : idx >= 4
                      ? lit
                        ? 'bg-amber-400 shadow-[0_0_6px_#fbbf24]'
                        : 'bg-amber-950/60'
                      : lit
                      ? 'bg-emerald-400 shadow-[0_0_6px_#34d399]'
                      : 'bg-emerald-950/60';
                  return <div key={idx} className={`h-1.5 rounded-sm ${color}`} />;
                })}
              </div>
            </div>
          </div>

          {/* CENTER COLUMN (4 cols): Oscilloscope + Chair Acoustics */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-2.5 bg-[#171a20]/85 rounded-lg p-2.5 sm:p-3 border border-slate-700/80 shadow-inner">
            <Oscilloscope
              wetness={params.wetness}
              isSqueezing={isSqueezing}
              onRmsUpdate={onRmsUpdate}
            />

            {/* Chair Acoustics Matrix */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-slate-400">
                <span>CHAIR ACOUSTICS / ROOM DSP</span>
                <span className="text-amber-300 font-bold">
                  {CHAIR_ACOUSTICS.find((c) => c.id === params.acoustic)?.shortName}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {CHAIR_ACOUSTICS.map((ac) => {
                  const selected = params.acoustic === ac.id;
                  return (
                    <button
                      key={ac.id}
                      id={`acoustic-${ac.id}`}
                      type="button"
                      onClick={() => onChangeParams({ acoustic: ac.id as ChairAcoustic })}
                      title={ac.desc}
                      className={`px-2 py-1.5 rounded text-left border transition cursor-pointer flex items-center gap-1.5 ${
                        selected
                          ? 'bg-slate-950 border-emerald-400/80 text-emerald-300 shadow-[inset_0_0_10px_rgba(16,185,129,0.18)]'
                          : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700/90'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          selected
                            ? 'bg-emerald-400 shadow-[0_0_6px_#34d399]'
                            : 'bg-slate-600'
                        }`}
                      />
                      <span className="text-[11px] font-bold leading-tight truncate">
                        {ac.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (3 cols): HOLD TO SQUEEZE + 3 Comedy Cooldown Actions */}
          <div className="lg:col-span-3 flex flex-col justify-between gap-2">
            {/* Big Tactile HOLD TO SQUEEZE Pad */}
            <button
              id="hold-to-squeeze-btn"
              type="button"
              disabled={disabled}
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onContextMenu={(e) => e.preventDefault()}
              className={`squeeze-btn relative w-full rounded-xl py-3.5 sm:py-4 px-3 flex flex-col items-center justify-center gap-1 border border-orange-300/40 cursor-pointer disabled:opacity-50 ${
                isSqueezing ? 'is-pressed' : ''
              }`}
            >
              <div className="flex items-center gap-2 text-white font-black tracking-wider text-sm sm:text-base drop-shadow">
                <Flame className={`w-5 h-5 ${isSqueezing ? 'animate-bounce text-yellow-200' : 'text-amber-200'}`} />
                <span>{isSqueezing ? 'SQUEEZING!!' : 'HOLD TO SQUEEZE'}</span>
              </div>
              <span className="text-[10px] font-mono font-bold text-orange-100/90 tracking-wide">
                {isSqueezing
                  ? `PRESSURE: ${(squeezeDurationMs / 1000).toFixed(2)}s`
                  : 'CLICK, TOUCH, OR HOLD [SPACE]'}
              </span>
              {/* Pressure progress strip */}
              <div className="w-full h-1.5 rounded-full bg-black/40 overflow-hidden mt-1">
                <div
                  className="h-full rounded-full bg-amber-300 transition-all duration-75"
                  style={{ width: `${isSqueezing ? pressurePct : 0}%` }}
                />
              </div>
            </button>

            {/* 3 "Commit to the Bit" Cooldown Buttons */}
            <div className="grid grid-cols-3 lg:grid-cols-1 gap-1.5">
              {/* 1. Aggressive Chair Squeak */}
              <button
                id="action-chair-squeak"
                type="button"
                disabled={disabled || chairCooldownSec > 0}
                onClick={onTriggerChairSqueak}
                title="Cuts HR Suspicion — extra effective right after a dry slip-up!"
                className={`relative overflow-hidden rounded-lg px-2 py-1.5 border text-left transition cursor-pointer flex items-center justify-between gap-1.5 disabled:opacity-55 disabled:cursor-not-allowed ${
                  chairComboReady && chairCooldownSec <= 0
                    ? 'bg-emerald-950/90 border-emerald-400 text-emerald-100 shadow-[0_0_12px_rgba(16,185,129,0.35)]'
                    : 'bg-slate-800/90 border-slate-600 text-slate-200 hover:bg-slate-700'
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <Armchair className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <div className="min-w-0 leading-tight">
                    <div className="text-[10px] sm:text-[11px] font-extrabold truncate">
                      Chair Squeak
                    </div>
                    <div className="text-[9px] text-slate-400 truncate hidden lg:block">
                      {chairComboReady
                        ? 'SAVE READY! Cuts Suspicion!'
                        : suspicion > 0
                        ? 'Cuts Suspicion (-22%)'
                        : 'Use after dry slip-up'}
                    </div>
                  </div>
                </div>
                <span className="font-mono text-[10px] font-bold shrink-0 px-1.5 py-0.5 rounded bg-slate-950/80 text-emerald-300">
                  {chairCooldownSec > 0 ? `${Math.ceil(chairCooldownSec)}s` : chairComboReady ? 'SAVE!' : 'READY'}
                </span>
              </button>

              {/* 2. Audible "Oh No..." Whisper */}
              <button
                id="action-oh-no-whisper"
                type="button"
                disabled={disabled || whisperCooldownSec > 0}
                onClick={onTriggerOhNoWhisper}
                title="Multiplies Believability right after a wet blast!"
                className={`relative overflow-hidden rounded-lg px-2 py-1.5 border text-left transition cursor-pointer flex items-center justify-between gap-1.5 disabled:opacity-55 disabled:cursor-not-allowed ${
                  whisperComboReady && whisperCooldownSec <= 0
                    ? 'bg-amber-950/90 border-amber-400 text-amber-100 shadow-[0_0_12px_rgba(245,158,11,0.4)] animate-pulse'
                    : 'bg-slate-800/90 border-slate-600 text-slate-200 hover:bg-slate-700'
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <MessageSquareWarning className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <div className="min-w-0 leading-tight">
                    <div className="text-[10px] sm:text-[11px] font-extrabold truncate">
                      "Oh No..." Whisper
                    </div>
                    <div className="text-[9px] text-slate-400 truncate hidden lg:block">
                      {whisperComboReady
                        ? 'COMBO WINDOW! Huge Believability!'
                        : 'Use right after a wet blast'}
                    </div>
                  </div>
                </div>
                <span className="font-mono text-[10px] font-bold shrink-0 px-1.5 py-0.5 rounded bg-slate-950/80 text-amber-300">
                  {whisperCooldownSec > 0
                    ? `${Math.ceil(whisperCooldownSec)}s`
                    : whisperComboReady
                    ? 'x1.5!'
                    : 'READY'}
                </span>
              </button>

              {/* 3. The Awkward Penguin Waddle */}
              <button
                id="action-penguin-waddle"
                type="button"
                disabled={disabled || !waddleUnlocked || waddleCooldownSec > 0}
                onClick={onTriggerPenguinWaddle}
                title="Dramatic finisher unlockable at Believability >= 80% to seal the PTO escape!"
                className={`relative overflow-hidden rounded-lg px-2 py-1.5 border text-left transition cursor-pointer flex items-center justify-between gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed ${
                  waddleUnlocked && waddleCooldownSec <= 0
                    ? 'bg-gradient-to-r from-amber-600 to-orange-600 border-yellow-300 text-white shadow-[0_0_16px_rgba(251,191,36,0.55)] animate-pulse'
                    : 'bg-slate-900/90 border-slate-700 text-slate-400'
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  {waddleUnlocked ? (
                    <Footprints className="w-3.5 h-3.5 text-yellow-200 shrink-0" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  )}
                  <div className="min-w-0 leading-tight">
                    <div className="text-[10px] sm:text-[11px] font-extrabold truncate">
                      Penguin Waddle
                    </div>
                    <div className="text-[9px] opacity-85 truncate hidden lg:block">
                      {waddleUnlocked
                        ? 'FINISHER READY! Seal the PTO!'
                        : 'Unlocks at 80% Believability'}
                    </div>
                  </div>
                </div>
                <span className="font-mono text-[10px] font-bold shrink-0 px-1.5 py-0.5 rounded bg-black/45 flex items-center gap-0.5">
                  {!waddleUnlocked ? (
                    '80%'
                  ) : waddleCooldownSec > 0 ? (
                    `${Math.ceil(waddleCooldownSec)}s`
                  ) : (
                    <>
                      <Zap className="w-2.5 h-2.5 text-yellow-300" />
                      GO!
                    </>
                  )}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
