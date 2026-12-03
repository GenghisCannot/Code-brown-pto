import { useCallback, useEffect, useRef, useState } from 'react';
import { fartSynth } from './audio/fartSynth';
import {
  AMBIENT_TOASTS,
  LEVELS,
  REACTION_TOASTS,
  SLIDE_TITLES,
  SYNTH_PRESETS,
  formatShiftTime,
} from './game/levels';
import {
  evaluateBlast,
  getComicBlastText,
  getSandboxDisasterRating,
} from './game/scoring';
import {
  AmbientCoverState,
  AmbientCoverType,
  CharacterMood,
  GameMode,
  GameStatus,
  LevelId,
  LevelRuntimeState,
  PresetId,
  SlackToast,
  StinkPuff,
  SynthParams,
} from './game/types';
import { TopHud } from './components/TopHud';
import { OfficeStage } from './components/OfficeStage';
import { SynthDeck } from './components/SynthDeck';
import { Overlays } from './components/Overlays';

const INITIAL_PARAMS: SynthParams = { ...SYNTH_PRESETS[1].params }; // Wet Trombone default

function createInitialRuntime(levelId: LevelId): LevelRuntimeState {
  return {
    managerX: 12,
    managerDir: 1,
    managerLookingAtPlayer: false,
    managerNearDesk: false,
    micUnmuted: false,
    awkwardSilence: false,
    hrScrutiny: false,
    currentSlideTitle: SLIDE_TITLES[0],
    bossGaze: levelId === 3 ? 'laptop' : 'laptop',
    gazeProgress: 0,
  };
}

export function App() {
  const [mode, setMode] = useState<GameMode>('campaign');
  const [levelId, setLevelId] = useState<LevelId>(1);
  const [unlockedLevel, setUnlockedLevel] = useState<LevelId>(3);
  const [status, setStatus] = useState<GameStatus>('intro');

  // Synth state
  const [params, setParams] = useState<SynthParams>(INITIAL_PARAMS);
  const [activePreset, setActivePreset] = useState<PresetId | null>('trombone');
  const [muted, setMuted] = useState(false);
  const [isSqueezing, setIsSqueezing] = useState(false);
  const [squeezeDurationMs, setSqueezeDurationMs] = useState(0);
  const [audioRms, setAudioRms] = useState(0);

  // Core game meters
  const [believability, setBelievability] = useState(0);
  const [suspicion, setSuspicion] = useState(0);
  const [dignity, setDignity] = useState(100);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [totalBlasts, setTotalBlasts] = useState(0);

  // Stage & comedy feedback
  const [cover, setCover] = useState<AmbientCoverState>({
    type: 'none',
    label: '',
    active: false,
    remainingSec: 0,
  });
  const [runtime, setRuntime] = useState<LevelRuntimeState>(() => createInitialRuntime(1));
  const [toasts, setToasts] = useState<SlackToast[]>([]);
  const [stinkPuffs, setStinkPuffs] = useState<StinkPuff[]>([]);
  const [chairJiggling, setChairJiggling] = useState(false);
  const [waddling, setWaddling] = useState(false);
  const [speechBubble, setSpeechBubble] = useState<string | null>(null);
  const [lastVerdict, setLastVerdict] = useState<string | null>(null);
  const [sandboxRating, setSandboxRating] = useState<{ label: string; score: number } | null>(null);

  // Cooldowns & combo windows
  const [chairCooldownSec, setChairCooldownSec] = useState(0);
  const [whisperCooldownSec, setWhisperCooldownSec] = useState(0);
  const [waddleCooldownSec, setWaddleCooldownSec] = useState(0);
  const [chairComboUntil, setChairComboUntil] = useState(0);
  const [whisperComboUntil, setWhisperComboUntil] = useState(0);
  const [nowTs, setNowTs] = useState(() => Date.now());

  // Refs for stable access inside timers/callbacks
  const paramsRef = useRef(params);
  paramsRef.current = params;
  const coverRef = useRef(cover);
  coverRef.current = cover;
  const runtimeRef = useRef(runtime);
  runtimeRef.current = runtime;
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const levelIdRef = useRef(levelId);
  levelIdRef.current = levelId;
  const statusRef = useRef(status);
  statusRef.current = status;
  const isSqueezingRef = useRef(isSqueezing);
  isSqueezingRef.current = isSqueezing;
  const squeezeStartRef = useRef<number>(0);
  const recentBlastsRef = useRef<number[]>([]);
  const waddleTimeoutRef = useRef<number | null>(null);

  const { clockText, ptoHoursSaved } = formatShiftTime(elapsedSeconds);

  const pushToast = useCallback(
    (toast: Omit<SlackToast, 'id' | 'timestamp'>) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const entry: SlackToast = {
        ...toast,
        id,
        timestamp: clockText,
      };
      setToasts((prev) => [entry, ...prev].slice(0, 3));
      fartSynth.playSlackPing(Boolean(toast.urgent));
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 5400);
    },
    [clockText]
  );

  const showSpeech = useCallback((text: string, ms = 2000) => {
    setSpeechBubble(text);
    window.setTimeout(() => {
      setSpeechBubble((cur) => (cur === text ? null : cur));
    }, ms);
  }, []);

  const spawnStinkPuff = useCallback((wetnessVal: number, text: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const puff: StinkPuff = {
      id,
      x: 345 + (Math.random() * 55 - 25),
      y: 230 + (Math.random() * 22 - 12),
      wetness: wetnessVal,
      text,
      createdAt: Date.now(),
    };
    setStinkPuffs((prev) => [...prev.slice(-5), puff]);
    window.setTimeout(() => {
      setStinkPuffs((prev) => prev.filter((p) => p.id !== id));
    }, 1550);
  }, []);

  const resetLevelState = useCallback((targetLevel: LevelId, nextStatus: GameStatus) => {
    if (waddleTimeoutRef.current) {
      window.clearTimeout(waddleTimeoutRef.current);
      waddleTimeoutRef.current = null;
    }
    fartSynth.stopSqueeze();
    setIsSqueezing(false);
    setSqueezeDurationMs(0);
    setBelievability(0);
    setSuspicion(0);
    setDignity(100);
    setElapsedSeconds(0);
    setTotalBlasts(0);
    setChairCooldownSec(0);
    setWhisperCooldownSec(0);
    setWaddleCooldownSec(0);
    setChairComboUntil(0);
    setWhisperComboUntil(0);
    setWaddling(false);
    setChairJiggling(false);
    setSpeechBubble(null);
    setLastVerdict(null);
    setToasts([]);
    setStinkPuffs([]);
    recentBlastsRef.current = [];
    setCover({ type: 'none', label: '', active: false, remainingSec: 0 });
    setRuntime(createInitialRuntime(targetLevel));
    setLevelId(targetLevel);
    setStatus(nextStatus);

    // Pre-apply level's recommended chair acoustic for extra immersion
    const recommended = LEVELS[targetLevel].recommendedAcoustic;
    setParams((prev) => {
      const updated = { ...prev, acoustic: recommended };
      fartSynth.applyAcoustic(recommended);
      return updated;
    });
  }, []);

  // Trigger Victory
  const triggerVictory = useCallback(() => {
    if (statusRef.current !== 'playing') return;
    fartSynth.stopSqueeze();
    setIsSqueezing(false);
    setBelievability(100);
    setStatus('victory');
    fartSynth.playVictoryJingle();
    setUnlockedLevel((prev) => (levelIdRef.current < 3 ? (Math.max(prev, levelIdRef.current + 1) as LevelId) : 3));
  }, []);

  // Trigger Game Over
  const triggerGameOver = useCallback(() => {
    if (statusRef.current !== 'playing') return;
    fartSynth.stopSqueeze();
    setIsSqueezing(false);
    setSuspicion(100);
    setStatus('gameover');
    fartSynth.playGameOverTrombone();
  }, []);

  // Synth Param Updates
  const handleChangeParams = useCallback((next: Partial<SynthParams>) => {
    fartSynth.unlock();
    setActivePreset(null);
    setParams((prev) => {
      const updated = { ...prev, ...next };
      fartSynth.updateParams(updated);
      return updated;
    });
  }, []);

  const handleSelectPreset = useCallback((presetId: PresetId) => {
    fartSynth.unlock();
    const preset = SYNTH_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePreset(presetId);
    const next = { ...preset.params };
    setParams(next);
    fartSynth.updateParams(next);
  }, []);

  const handleToggleMute = useCallback(() => {
    fartSynth.unlock();
    setMuted((prev) => {
      const next = !prev;
      fartSynth.setMuted(next);
      return next;
    });
  }, []);

  // Squeeze Start & Stop
  const handleStartSqueeze = useCallback(() => {
    if (statusRef.current !== 'playing' || isSqueezingRef.current) return;
    fartSynth.unlock();
    isSqueezingRef.current = true;
    squeezeStartRef.current = performance.now();
    setIsSqueezing(true);
    setSqueezeDurationMs(0);
    fartSynth.startSqueeze(paramsRef.current);

    // Immediate opening comic puff
    spawnStinkPuff(paramsRef.current.wetness, getComicBlastText(paramsRef.current, 150));
  }, [spawnStinkPuff]);

  const handleStopSqueeze = useCallback(() => {
    if (!isSqueezingRef.current) return;
    isSqueezingRef.current = false;
    setIsSqueezing(false);

    const durationMs = Math.max(80, fartSynth.stopSqueeze());
    setSqueezeDurationMs(0);
    setTotalBlasts((n) => n + 1);

    const p = paramsRef.current;
    const comicText = getComicBlastText(p, durationMs);
    spawnStinkPuff(p.wetness, comicText);

    // Sandbox mode: calculate funny disaster score and update playful meters without Game Over
    if (modeRef.current === 'sandbox') {
      const rating = getSandboxDisasterRating(p, durationMs);
      setSandboxRating(rating);
      setLastVerdict(`${comicText} (${(durationMs / 1000).toFixed(2)}s) — ${rating.label}`);
      setBelievability((b) => Math.min(100, b + Math.round(rating.score * 0.25)));
      setDignity((d) => Math.max(0, d - Math.round(p.wetness * 0.12)));
      return;
    }

    if (statusRef.current !== 'playing') return;

    const now = Date.now();
    const record = evaluateBlast({
      levelId: levelIdRef.current,
      params: p,
      durationMs,
      cover: coverRef.current,
      runtime: runtimeRef.current,
      recentBlastTimestamps: recentBlastsRef.current,
      now,
    });

    recentBlastsRef.current = [...recentBlastsRef.current.filter((t) => now - t < 6000), now];
    setLastVerdict(record.verdict);

    // Set tactical combo windows
    if (record.suspicionDelta >= 14 && p.wetness < 45) {
      setChairComboUntil(now + 4500);
    }
    if (record.believabilityDelta >= 16 && p.wetness >= 56) {
      setWhisperComboUntil(now + 4500);
    }

    // Contextual Slack reactions
    if (record.believabilityDelta >= 24) {
      const pool = REACTION_TOASTS.wetHit;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      pushToast({ ...pick, urgent: false });
    } else if (record.suspicionDelta >= 20) {
      const pool = REACTION_TOASTS.suspiciousDry;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      pushToast({ ...pick, urgent: true });
    }

    // Apply meter deltas & check win/lose
    setDignity((prev) => Math.max(0, Math.min(100, prev + record.dignityDelta)));

    setSuspicion((prevSusp) => {
      const nextSusp = Math.max(0, Math.min(100, prevSusp + record.suspicionDelta));
      if (nextSusp >= 100) {
        window.setTimeout(triggerGameOver, 220);
      }
      return nextSusp;
    });

    setBelievability((prevBel) => {
      const nextBel = Math.max(0, Math.min(100, prevBel + record.believabilityDelta));
      if (nextBel >= 100) {
        window.setTimeout(triggerVictory, 280);
      }
      return nextBel;
    });
  }, [pushToast, spawnStinkPuff, triggerGameOver, triggerVictory]);

  // 3 "Commit to the Bit" Comedy Actions
  const handleTriggerChairSqueak = useCallback(() => {
    if (chairCooldownSec > 0 || statusRef.current !== 'playing') return;
    fartSynth.unlock();
    fartSynth.playChairSqueak();
    setChairCooldownSec(8);
    setChairJiggling(true);
    window.setTimeout(() => setChairJiggling(false), 520);
    showSpeech('Stupid chair!!', 1900);

    const isCombo = Date.now() < chairComboUntil;
    setChairComboUntil(0);
    const cut = isCombo ? 32 : 20;
    setSuspicion((s) => Math.max(0, s - cut));
    setLastVerdict(
      isCombo
        ? `CLUTCH CHAIR SQUEAK! Suspicion slashed by -${cut}%!`
        : `Aggressive Chair Squeak! Suspicion reduced by -${cut}%.`
    );
    if (modeRef.current === 'campaign') {
      pushToast(REACTION_TOASTS.chairSqueak[0]);
    }
  }, [chairCooldownSec, chairComboUntil, pushToast, showSpeech]);

  const handleTriggerOhNoWhisper = useCallback(() => {
    if (whisperCooldownSec > 0 || statusRef.current !== 'playing') return;
    fartSynth.unlock();
    fartSynth.playOhNoWhisper();
    setWhisperCooldownSec(10);
    showSpeech('...oh no...', 2100);

    const isCombo = Date.now() < whisperComboUntil;
    setWhisperComboUntil(0);
    const boost = isCombo ? 24 : 9;
    setDignity((d) => Math.max(0, d - (isCombo ? 16 : 8)));
    setLastVerdict(
      isCombo
        ? `OSCAR-WORTHY "OH NO..." COMBO! Believability +${boost}%!`
        : `Audible "Oh No..." Whisper (+${boost}% Believability). Time after a wet blast for x1.5!`
    );

    if (modeRef.current === 'campaign') {
      if (isCombo) {
        pushToast(REACTION_TOASTS.ohNoWhisper[0]);
      }
      setBelievability((prev) => {
        const next = Math.min(100, prev + boost);
        if (next >= 100) {
          window.setTimeout(triggerVictory, 320);
        }
        return next;
      });
    }
  }, [pushToast, showSpeech, triggerVictory, whisperComboUntil, whisperCooldownSec]);

  const handleTriggerPenguinWaddle = useCallback(() => {
    if (waddleCooldownSec > 0 || statusRef.current !== 'playing') return;
    if (modeRef.current === 'campaign' && believability < 80) return;

    fartSynth.unlock();
    fartSynth.playPenguinWaddle();
    setWaddleCooldownSec(12);
    setWaddling(true);
    showSpeech('EXCUSE ME!!', 1800);
    setDignity((d) => Math.max(0, d - 22));
    setLastVerdict('THE AWKWARD PENGUIN WADDLE! Sealing the Sympathy Evacuation!');

    if (modeRef.current === 'campaign') {
      pushToast({ ...REACTION_TOASTS.waddle[0], urgent: true });
      waddleTimeoutRef.current = window.setTimeout(() => {
        setBelievability(100);
        triggerVictory();
      }, 1150);
    } else {
      window.setTimeout(() => setWaddling(false), 1600);
    }
  }, [believability, pushToast, showSpeech, triggerVictory, waddleCooldownSec]);

  // Toggle Zoom Mic in Level 2
  const handleToggleZoomMic = useCallback(() => {
    fartSynth.unlock();
    setRuntime((prev) => ({
      ...prev,
      micUnmuted: !prev.micUnmuted,
    }));
  }, []);

  // Keyboard controls: Spacebar to Squeeze (with clean repeat guard & blur cleanup)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' && (e.target as HTMLInputElement).type !== 'range') return;
        if (statusRef.current === 'playing') {
          e.preventDefault();
          if (!e.repeat) {
            handleStartSqueeze();
          }
        }
      } else if (e.code === 'KeyM' && levelIdRef.current === 2 && modeRef.current === 'campaign' && statusRef.current === 'playing') {
        handleToggleZoomMic();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        handleStopSqueeze();
      }
    };

    const onBlur = () => {
      handleStopSqueeze();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [handleStartSqueeze, handleStopSqueeze, handleToggleZoomMic]);

  // Live Squeeze Duration & Sustained Stink Puffs
  useEffect(() => {
    if (!isSqueezing) return;
    let lastPuffAt = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const held = now - squeezeStartRef.current;
      setSqueezeDurationMs(held);
      if (now - lastPuffAt > 440) {
        lastPuffAt = now;
        spawnStinkPuff(paramsRef.current.wetness, getComicBlastText(paramsRef.current, held));
      }
    }, 55);
    return () => window.clearInterval(timer);
  }, [isSqueezing, spawnStinkPuff]);

  // Main Game Loop (100ms ticks)
  useEffect(() => {
    if (status !== 'playing') return;

    let coverCooldown = 2.6;
    let l2PhaseTimer = 4.6;
    let l2SlideIndex = 0;
    let l2HrTimer = 5.5;
    let l3GazeTimer = 3.6;
    let l3HvacTimer = 8.0;
    let toastTimer = 4.5;

    const tick = window.setInterval(() => {
      const dt = 0.1;
      setNowTs(Date.now());
      setElapsedSeconds((s) => s + dt);

      // Cooldown countdowns
      setChairCooldownSec((c) => (c > 0 ? Math.max(0, c - dt) : 0));
      setWhisperCooldownSec((c) => (c > 0 ? Math.max(0, c - dt) : 0));
      setWaddleCooldownSec((c) => (c > 0 ? Math.max(0, c - dt) : 0));

      if (modeRef.current !== 'campaign') return;

      // Gentle suspicion decay when staying calm
      if (!isSqueezingRef.current) {
        setSuspicion((s) => (s > 0 ? Math.max(0, s - 0.18) : 0));
      }

      // Ambient Slack Toasts
      toastTimer -= dt;
      if (toastTimer <= 0) {
        toastTimer = 11 + Math.random() * 6;
        const senderObj = AMBIENT_TOASTS[Math.floor(Math.random() * AMBIENT_TOASTS.length)];
        const msg = senderObj.messages[Math.floor(Math.random() * senderObj.messages.length)];
        pushToast({
          sender: senderObj.sender,
          role: senderObj.role,
          avatarColor: senderObj.avatarColor,
          avatarInitials: senderObj.avatarInitials,
          message: msg,
        });
      }

      const curLevel = levelIdRef.current;

      // LEVEL 1: Patrolling Manager Dave + Office Noise Cover
      if (curLevel === 1) {
        setRuntime((prev) => {
          let nextX = prev.managerX + prev.managerDir * 1.45;
          let nextDir = prev.managerDir;
          if (nextX >= 92) {
            nextX = 92;
            nextDir = -1;
          } else if (nextX <= 8) {
            nextX = 8;
            nextDir = 1;
          }
          const nearDesk = Math.abs(nextX - 38) <= 22;
          const lookingAtPlayer =
            (nextDir === 1 && nextX >= 10 && nextX <= 38) ||
            (nextDir === -1 && nextX >= 38 && nextX <= 68);
          return {
            ...prev,
            managerX: nextX,
            managerDir: nextDir,
            managerNearDesk: nearDesk,
            managerLookingAtPlayer: lookingAtPlayer,
          };
        });

        setCover((prev) => {
          if (prev.active) {
            const rem = prev.remainingSec - dt;
            if (rem <= 0) {
              coverCooldown = 3.8 + Math.random() * 2.5;
              return { type: 'none', label: '', active: false, remainingSec: 0 };
            }
            return { ...prev, remainingSec: rem };
          }
          coverCooldown -= dt;
          if (coverCooldown <= 0) {
            const choices: { type: AmbientCoverType; label: string }[] = [
              { type: 'printer', label: 'PRINTER PRINTING' },
              { type: 'espresso', label: 'ESPRESSO MACHINE' },
              { type: 'cough', label: 'COWORKER COUGH' },
            ];
            const pick = choices[Math.floor(Math.random() * choices.length)];
            fartSynth.playAmbientCoverCue(pick.type);
            return {
              type: pick.type,
              label: pick.label,
              active: true,
              remainingSec: 3.6,
            };
          }
          return prev;
        });
      }

      // LEVEL 2: All-Hands Video Call Slide Silence & Brenda HR Scrutiny
      if (curLevel === 2) {
        l2PhaseTimer -= dt;
        if (l2PhaseTimer <= 0) {
          setRuntime((prev) => {
            const enteringSilence = !prev.awkwardSilence;
            if (enteringSilence) {
              l2PhaseTimer = 4.2;
              setCover({ type: 'none', label: '', active: false, remainingSec: 0 });
              return { ...prev, awkwardSilence: true };
            } else {
              l2PhaseTimer = 5.0;
              l2SlideIndex = (l2SlideIndex + 1) % SLIDE_TITLES.length;
              setCover({
                type: 'vp_talking',
                label: 'VP CHAD TALKING',
                active: true,
                remainingSec: 5.0,
              });
              return {
                ...prev,
                awkwardSilence: false,
                currentSlideTitle: SLIDE_TITLES[l2SlideIndex],
              };
            }
          });
        }

        l2HrTimer -= dt;
        if (l2HrTimer <= 0) {
          setRuntime((prev) => {
            const nextScrutiny = !prev.hrScrutiny;
            l2HrTimer = nextScrutiny ? 3.2 : 5.4;
            return { ...prev, hrScrutiny: nextScrutiny };
          });
        }
      }

      // LEVEL 3: Glass Conference Room Boss Gaze Sweep + Occasional HVAC Cover
      if (curLevel === 3) {
        l3GazeTimer -= dt;
        if (l3GazeTimer <= 0) {
          setRuntime((prev) => {
            const nextGaze =
              prev.bossGaze === 'laptop'
                ? 'eye_contact'
                : prev.bossGaze === 'eye_contact'
                ? 'coffee'
                : 'laptop';
            l3GazeTimer = nextGaze === 'eye_contact' ? 3.0 : 3.6;
            return { ...prev, bossGaze: nextGaze };
          });
        }

        setCover((prev) => {
          if (prev.active) {
            const rem = prev.remainingSec - dt;
            if (rem <= 0) {
              l3HvacTimer = 7.5;
              return { type: 'none', label: '', active: false, remainingSec: 0 };
            }
            return { ...prev, remainingSec: rem };
          }
          l3HvacTimer -= dt;
          if (l3HvacTimer <= 0) {
            fartSynth.playAmbientCoverCue('hvac');
            return { type: 'hvac', label: 'HVAC VENT HUM', active: true, remainingSec: 3.2 };
          }
          return prev;
        });
      }
    }, 100);

    return () => window.clearInterval(tick);
  }, [status, pushToast]);

  // Derived character mood
  const mood: CharacterMood = waddling
    ? 'waddling'
    : isSqueezing
    ? 'straining'
    : believability >= 65 || suspicion >= 70
    ? 'panic'
    : believability >= 25 || suspicion >= 35
    ? 'sweating'
    : 'calm';

  const handleSelectMode = (nextMode: GameMode) => {
    fartSynth.unlock();
    setMode(nextMode);
    if (nextMode === 'sandbox') {
      fartSynth.stopSqueeze();
      setIsSqueezing(false);
      setStatus('playing');
      setLastVerdict('Sandbox Ready — Dial any filth level & Hold to Squeeze!');
    } else {
      resetLevelState(levelId, 'intro');
    }
  };

  const handleSelectLevel = (target: LevelId) => {
    fartSynth.unlock();
    setMode('campaign');
    resetLevelState(target, 'intro');
  };

  const handleStartLevel = () => {
    fartSynth.unlock();
    setStatus('playing');
    if (levelId === 2) {
      setCover({ type: 'vp_talking', label: 'VP CHAD TALKING', active: true, remainingSec: 4.6 });
    }
  };

  const handleNextLevel = () => {
    fartSynth.unlock();
    const next: LevelId = levelId < 3 ? ((levelId + 1) as LevelId) : 1;
    resetLevelState(next, 'intro');
  };

  const handleRetryLevel = () => {
    fartSynth.unlock();
    resetLevelState(levelId, 'playing');
    if (levelId === 2) {
      setCover({ type: 'vp_talking', label: 'VP CHAD TALKING', active: true, remainingSec: 4.6 });
    }
  };

  return (
    <div className="min-h-[100dvh] lg:h-[100dvh] w-full flex flex-col bg-[#161a21] lg:overflow-hidden">
      <TopHud
        mode={mode}
        levelId={levelId}
        unlockedLevel={unlockedLevel}
        clockText={clockText}
        believability={believability}
        suspicion={suspicion}
        dignity={dignity}
        muted={muted}
        onToggleMute={handleToggleMute}
        onSelectMode={handleSelectMode}
        onSelectLevel={handleSelectLevel}
      />

      <OfficeStage
        mode={mode}
        levelId={levelId}
        mood={mood}
        believability={believability}
        suspicion={suspicion}
        isSqueezing={isSqueezing}
        wetness={params.wetness}
        acoustic={params.acoustic}
        audioRms={audioRms}
        cover={cover}
        runtime={runtime}
        toasts={toasts}
        stinkPuffs={stinkPuffs}
        chairJiggling={chairJiggling}
        speechBubble={speechBubble}
        lastVerdict={lastVerdict}
        sandboxRating={sandboxRating}
        onToggleZoomMic={handleToggleZoomMic}
      />

      <SynthDeck
        mode={mode}
        params={params}
        activePreset={activePreset}
        isSqueezing={isSqueezing}
        squeezeDurationMs={squeezeDurationMs}
        believability={believability}
        suspicion={suspicion}
        chairCooldownSec={chairCooldownSec}
        whisperCooldownSec={whisperCooldownSec}
        waddleCooldownSec={waddleCooldownSec}
        chairComboReady={nowTs < chairComboUntil}
        whisperComboReady={nowTs < whisperComboUntil}
        disabled={status !== 'playing'}
        onChangeParams={handleChangeParams}
        onSelectPreset={handleSelectPreset}
        onStartSqueeze={handleStartSqueeze}
        onStopSqueeze={handleStopSqueeze}
        onTriggerChairSqueak={handleTriggerChairSqueak}
        onTriggerOhNoWhisper={handleTriggerOhNoWhisper}
        onTriggerPenguinWaddle={handleTriggerPenguinWaddle}
        onRmsUpdate={setAudioRms}
      />

      {mode === 'campaign' && (
        <Overlays
          status={status}
          levelId={levelId}
          dignity={dignity}
          clockText={clockText}
          ptoHoursSaved={ptoHoursSaved}
          totalBlasts={totalBlasts}
          onStartLevel={handleStartLevel}
          onNextLevel={handleNextLevel}
          onRetryLevel={handleRetryLevel}
          onOpenSandbox={() => handleSelectMode('sandbox')}
        />
      )}
    </div>
  );
}

export default App;
