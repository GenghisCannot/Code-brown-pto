import React, { useState } from 'react';
import {
  Play,
  ArrowRight,
  RotateCcw,
  Copy,
  Check,
  CalendarX,
  MessageSquare,
  Award,
  Sliders,
  ShieldAlert,
} from 'lucide-react';
import { GameStatus, LevelId } from '../game/types';
import { LEVELS, getComedicRank } from '../game/levels';

interface OverlaysProps {
  status: GameStatus;
  levelId: LevelId;
  dignity: number;
  clockText: string;
  ptoHoursSaved: string;
  totalBlasts: number;
  onStartLevel: () => void;
  onNextLevel: () => void;
  onRetryLevel: () => void;
  onOpenSandbox: () => void;
}

export const Overlays: React.FC<OverlaysProps> = ({
  status,
  levelId,
  dignity,
  clockText,
  ptoHoursSaved,
  totalBlasts,
  onStartLevel,
  onNextLevel,
  onRetryLevel,
  onOpenSandbox,
}) => {
  const [copied, setCopied] = useState(false);

  if (status === 'playing') return null;

  const level = LEVELS[levelId];
  const rank = getComedicRank(dignity);

  const handleCopyShareCard = async () => {
    const shareText = [
      `💩 CODE BROWN: PTO PROTOCOL`,
      `📍 ${level.title}`,
      `✅ SYMPATHY EVACUATION SECURED at ${clockText} (${ptoHoursSaved} hrs Paid Leave!)`,
      `📉 Final Dignity: ${Math.round(dignity)}%`,
      `🏆 Rank: ${rank.title}`,
      `🔊 Synthesized Blasts: ${totalBlasts}`,
      `Nobody gets fired for pooping their pants.`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Clipboard fallback
      const ta = document.createElement('textarea');
      ta.value = shareText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/78 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      {/* ================================================================= */}
      {/* LEVEL INTRO / BRIEFING MODAL                                      */}
      {/* ================================================================= */}
      {status === 'intro' && (
        <div className="w-full max-w-lg rounded-2xl bg-slate-100 text-slate-900 border-2 border-slate-400 shadow-2xl overflow-hidden">
          <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between border-b-4 border-amber-500">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-amber-400 font-bold">
                SYNERGYCORP HR PROTOCOL // LEVEL {levelId} OF 3
              </div>
              <h2 className="text-lg sm:text-xl font-black tracking-tight mt-0.5">
                {level.title}
              </h2>
            </div>
            <span className="px-2.5 py-1 rounded bg-amber-500 text-slate-950 font-mono text-xs font-black">
              {level.locationTag}
            </span>
          </div>

          <div className="p-5 flex flex-col gap-3.5">
            <p className="text-sm text-slate-700 leading-relaxed font-medium">
              {level.briefing}
            </p>

            <div className="rounded-xl bg-amber-50 border border-amber-300 p-3 text-xs text-amber-950 leading-relaxed">
              <strong className="uppercase font-mono text-amber-800 block mb-1">
                Tactical Playbook:
              </strong>
              {level.objectiveTip}
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
              <div className="rounded-lg bg-white border border-slate-300 p-2">
                <div className="font-black text-emerald-700">100% BELIEVE</div>
                <div className="text-slate-500 mt-0.5">Paid Leave!</div>
              </div>
              <div className="rounded-lg bg-white border border-slate-300 p-2">
                <div className="font-black text-rose-700">100% SUSPICION</div>
                <div className="text-slate-500 mt-0.5">HR Culture Chat</div>
              </div>
              <div className="rounded-lg bg-white border border-slate-300 p-2">
                <div className="font-black text-amber-700">80% FINISHER</div>
                <div className="text-slate-500 mt-0.5">Penguin Waddle</div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <button
                id="start-level-btn"
                type="button"
                onClick={onStartLevel}
                className="flex-1 py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 font-black text-sm tracking-wide flex items-center justify-center gap-2 shadow-lg cursor-pointer transition"
              >
                <Play className="w-4 h-4 fill-amber-300" />
                CLOCK IN &amp; INITIALIZE SYNTH
              </button>
              <button
                id="intro-sandbox-btn"
                type="button"
                onClick={onOpenSandbox}
                className="py-3 px-4 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition border border-slate-300"
              >
                <Sliders className="w-3.5 h-3.5" />
                Free-Play Synth
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SYMPATHY EVACUATION VICTORY SCREEN                                */}
      {/* ================================================================= */}
      {status === 'victory' && (
        <div className="w-full max-w-lg rounded-2xl bg-[#1a1d21] text-slate-100 border-2 border-emerald-500/70 shadow-2xl overflow-hidden">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-emerald-700 to-teal-700 px-5 py-4 flex items-center justify-between">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-emerald-200 font-bold">
                MISSION ACCOMPLISHED // PAID LEAVE APPROVED
              </div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                SYMPATHY EVACUATION!
              </h2>
            </div>
            <Award className="w-9 h-9 text-amber-300 shrink-0" />
          </div>

          <div className="p-5 flex flex-col gap-4">
            {/* Awkwardly Polite Slack DM from Dave */}
            <div className="rounded-xl bg-[#222529] border border-slate-700 p-3.5 shadow-inner">
              <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono pb-2 mb-2 border-b border-slate-700/80">
                <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                <span>Direct Message — SlackCorp</span>
                <span className="ml-auto text-emerald-400">{clockText}</span>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-blue-600 text-white font-black text-xs flex items-center justify-center shrink-0">
                  DM
                </div>
                <div className="text-sm space-y-1.5">
                  <div className="flex items-baseline gap-2">
                    <span className="font-extrabold text-white">{level.victoryDm.sender}</span>
                    <span className="text-[10px] text-slate-400">{level.victoryDm.role}</span>
                  </div>
                  <p className="text-slate-200 leading-relaxed">{level.victoryDm.message}</p>
                  <p className="text-xs text-emerald-300 italic">{level.victoryDm.followup}</p>
                </div>
              </div>
            </div>

            {/* Score & Rank Card */}
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-slate-900 border border-slate-700 p-2.5 text-center">
                <div className="text-[10px] font-mono text-slate-400 uppercase">PTO Secured</div>
                <div className="text-lg font-black text-emerald-400 mt-0.5">{ptoHoursSaved} hrs</div>
              </div>
              <div className="rounded-xl bg-slate-900 border border-slate-700 p-2.5 text-center">
                <div className="text-[10px] font-mono text-slate-400 uppercase">Final Dignity</div>
                <div className="text-lg font-black text-amber-300 mt-0.5">{Math.round(dignity)}%</div>
              </div>
              <div className="rounded-xl bg-slate-900 border border-slate-700 p-2.5 text-center">
                <div className="text-[10px] font-mono text-slate-400 uppercase">Blasts</div>
                <div className="text-lg font-black text-sky-300 mt-0.5">{totalBlasts}</div>
              </div>
            </div>

            <div className="rounded-xl bg-amber-950/40 border border-amber-500/40 p-3 flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-mono font-bold text-amber-400">{rank.badge}</span>
                  <span className="text-sm font-black text-white">{rank.title}</span>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">{rank.flavor}</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-2">
              {levelId < 3 ? (
                <button
                  id="next-level-btn"
                  type="button"
                  onClick={onNextLevel}
                  className="flex-1 py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 cursor-pointer transition shadow-lg"
                >
                  NEXT LEVEL: {LEVELS[(levelId + 1) as LevelId].locationTag}
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  id="replay-campaign-btn"
                  type="button"
                  onClick={onNextLevel}
                  className="flex-1 py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm flex items-center justify-center gap-2 cursor-pointer transition shadow-lg"
                >
                  <RotateCcw className="w-4 h-4" />
                  PLAY CAMPAIGN AGAIN
                </button>
              )}

              <button
                id="copy-share-card-btn"
                type="button"
                onClick={handleCopyShareCard}
                className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs flex items-center justify-center gap-1.5 border border-slate-600 cursor-pointer transition"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    COPIED SLIP!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy Share Card
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* HR GAME OVER SCREEN                                               */}
      {/* ================================================================= */}
      {status === 'gameover' && (
        <div className="w-full max-w-lg rounded-2xl bg-slate-100 text-slate-900 border-2 border-rose-500 shadow-2xl overflow-hidden">
          <div className="bg-rose-700 text-white px-5 py-4 flex items-center justify-between">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-rose-200 font-bold">
                HR INTERVENTION TRIGGERED // SUSPICION 100%
              </div>
              <h2 className="text-xl font-black tracking-tight mt-0.5">
                {level.gameoverEvent.title}
              </h2>
            </div>
            <CalendarX className="w-9 h-9 text-rose-200 shrink-0" />
          </div>

          <div className="p-5 flex flex-col gap-4">
            <div className="rounded-xl bg-white border-l-4 border-rose-600 p-3.5 shadow-sm">
              <div className="text-xs font-mono text-slate-500 flex items-center justify-between">
                <span>ORGANIZER: {level.gameoverEvent.organizer}</span>
                <span className="font-bold text-rose-700">MANDATORY</span>
              </div>
              <div className="text-sm font-black text-slate-900 mt-1">
                Calendar Invite: "Mandatory 15-Min Culture Chat" — NOW ({clockText})
              </div>
              <p className="text-xs text-slate-700 mt-2 leading-relaxed">
                “{level.gameoverEvent.calendarNote}”
              </p>
            </div>

            <div className="rounded-lg bg-slate-200/80 p-3 text-xs text-slate-700">
              <strong className="text-slate-900">Pro Tip:</strong> Avoid blasting dry horns while
              being watched or spamming rapid blasts. Use <strong>Aggressive Chair Squeak</strong>{' '}
              immediately after a dry slip-up to slash Suspicion!
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <button
                id="retry-level-btn"
                type="button"
                onClick={onRetryLevel}
                className="flex-1 py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-sm flex items-center justify-center gap-2 cursor-pointer transition shadow-lg"
              >
                <RotateCcw className="w-4 h-4" />
                RETRY {level.locationTag}
              </button>
              <button
                id="gameover-sandbox-btn"
                type="button"
                onClick={onOpenSandbox}
                className="py-3 px-4 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition border border-slate-300"
              >
                <Sliders className="w-3.5 h-3.5" />
                Practice in Sandbox
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
