import {
  AmbientCoverState,
  BlastRecord,
  LevelId,
  LevelRuntimeState,
  SynthParams,
} from './types';
import { LEVELS } from './levels';

export interface EvaluateBlastInput {
  levelId: LevelId;
  params: SynthParams;
  durationMs: number;
  cover: AmbientCoverState;
  runtime: LevelRuntimeState;
  recentBlastTimestamps: number[];
  now: number;
}

export function evaluateBlast(input: EvaluateBlastInput): BlastRecord {
  const { levelId, params, durationMs, cover, runtime, recentBlastTimestamps, now } = input;
  const level = LEVELS[levelId];

  const isWet = params.wetness >= 56;
  const isCatastrophic = params.wetness >= 78;
  const isDry = params.wetness < 38;
  const isSustained = durationMs >= 320;
  const isLong = durationMs >= 750;
  const isShortTap = durationMs < 180;

  // Spam detection: more than 2 blasts in the last 4.5 seconds
  const recentCount = recentBlastTimestamps.filter((ts) => now - ts < 4500).length;
  const isSpamming = recentCount >= 2;

  let believabilityDelta = 0;
  let suspicionDelta = 0;
  let dignityDelta = 0;
  let wasObserved = false;
  let verdict = '';

  const durationBonus = isLong ? 1.28 : isSustained ? 1.0 : isShortTap ? 0.45 : 0.72;

  if (levelId === 1) {
    wasObserved = runtime.managerLookingAtPlayer;

    if (cover.active) {
      if (isWet) {
        believabilityDelta = (isCatastrophic ? 22 : 16) * durationBonus;
        suspicionDelta = isSpamming ? 8 : 0;
        dignityDelta = -10;
        verdict = 'COVERED RUMBLE — Foreshadowing planted!';
      } else {
        believabilityDelta = 11 * durationBonus;
        suspicionDelta = isSpamming ? 6 : 0;
        dignityDelta = -5;
        verdict = 'SAFE WARMUP under Sound Cover!';
      }
    } else if (runtime.managerNearDesk && isWet && isSustained) {
      believabilityDelta = (isCatastrophic ? 38 : 28) * durationBonus;
      suspicionDelta = wasObserved && !isCatastrophic ? 7 : 2;
      dignityDelta = isCatastrophic ? -26 : -18;
      verdict = isCatastrophic
        ? 'CODE BROWN DIRECT HIT! Dave heard EVERY wet bubble!'
        : 'CONVINCING WET BLAST right beside Dave!';
    } else if (wasObserved && isDry) {
      believabilityDelta = 2;
      suspicionDelta = 25;
      dignityDelta = -6;
      verdict = 'BUSTED! Dry fake horn in Dave’s vision cone! Hit Chair Squeak!';
    } else if (isWet) {
      believabilityDelta = (isCatastrophic ? 24 : 17) * durationBonus;
      suspicionDelta = wasObserved ? 10 : 4;
      dignityDelta = -14;
      verdict = 'Solid wet blast! Wait for Dave to walk closer for max payoff.';
    } else {
      believabilityDelta = 6 * durationBonus;
      suspicionDelta = wasObserved ? 18 : 9;
      dignityDelta = -5;
      verdict = 'Too dry! Crank up Wetness or wait for Sound Cover.';
    }
  } else if (levelId === 2) {
    wasObserved = runtime.hrScrutiny || (runtime.micUnmuted && runtime.awkwardSilence);

    if (!runtime.micUnmuted) {
      // Muted mic — practice safely, unless Brenda spots you straining weirdly
      believabilityDelta = isSustained ? 4 : 1;
      suspicionDelta = runtime.hrScrutiny ? 11 : 0;
      dignityDelta = -2;
      verdict = runtime.hrScrutiny
        ? 'MIC MUTED — Brenda noticed your strained face on webcam!'
        : 'MIC MUTED — Safe practice! Unmute during Awkward Silence!';
    } else if (runtime.awkwardSilence) {
      if (isWet && isSustained) {
        believabilityDelta = (isCatastrophic ? 42 : 30) * durationBonus;
        suspicionDelta = runtime.hrScrutiny && !isCatastrophic ? 11 : 4;
        dignityDelta = isCatastrophic ? -30 : -20;
        verdict = isCatastrophic
          ? 'HOT MIC CATASTROPHE! 142 coworkers heard the apocalypse!'
          : 'AWKWARD SILENCE HIT! Everyone is horrified!';
      } else {
        believabilityDelta = 4;
        suspicionDelta = runtime.hrScrutiny ? 32 : 22;
        dignityDelta = -8;
        verdict = 'SUSPICIOUS HOT MIC! Dry horn sounded like a prank!';
      }
    } else if (cover.active) {
      // VP Chad talking over your hot mic
      believabilityDelta = (isWet ? 18 : 11) * durationBonus;
      suspicionDelta = runtime.hrScrutiny && isDry ? 14 : 3;
      dignityDelta = -9;
      verdict = 'Hot mic bled under VP Chad’s slide deck!';
    } else {
      believabilityDelta = isWet ? 19 * durationBonus : 4;
      suspicionDelta = isDry ? 22 : 9;
      dignityDelta = -12;
      verdict = isWet ? 'Decent hot-mic panic!' : 'Too dry for All-Hands!';
    }
  } else {
    // Level 3: Glass Conference Room 1-on-1
    wasObserved = runtime.bossGaze === 'eye_contact';
    const glassBonus = params.acoustic === 'glass' ? 1.24 : 1.0;

    if (wasObserved) {
      if (isCatastrophic && isSustained) {
        believabilityDelta = 34 * durationBonus * glassBonus;
        suspicionDelta = 11;
        dignityDelta = -32;
        verdict = 'TERRIFYING EYE-CONTACT CODE BROWN! The glass vibrated!';
      } else if (isWet && isSustained) {
        believabilityDelta = 22 * durationBonus * glassBonus;
        suspicionDelta = 16;
        dignityDelta = -20;
        verdict = 'Risky eye-contact squelch! Wait for Dave to look at his laptop!';
      } else {
        believabilityDelta = 2;
        suspicionDelta = 30;
        dignityDelta = -8;
        verdict = 'RED ALERT! Dry honk during Direct Eye Contact! Squeak chair NOW!';
      }
    } else {
      // Dave is looking at laptop or sipping coffee (or HVAC cover)
      if (isWet && isSustained) {
        believabilityDelta = (isCatastrophic ? 36 : 26) * durationBonus * glassBonus;
        suspicionDelta = cover.active ? 0 : 4;
        dignityDelta = isCatastrophic ? -25 : -17;
        verdict =
          params.acoustic === 'glass'
            ? 'GLASS ECHO MASTERPIECE! Dave froze mid-sip!'
            : 'Nailed the timing! Switch to Glass Echo for max panic!';
      } else if (cover.active) {
        believabilityDelta = 12 * durationBonus;
        suspicionDelta = 2;
        dignityDelta = -6;
        verdict = 'Warmup hidden under HVAC hum.';
      } else {
        believabilityDelta = 7 * durationBonus;
        suspicionDelta = 14;
        dignityDelta = -6;
        verdict = 'Too dry for a glass room! Push Wetness into the Red Zone!';
      }
    }
  }

  // Apply spam penalty & level scaling
  if (isSpamming) {
    suspicionDelta += 14;
    verdict = `RAPID SPAM DETECTED! ${verdict}`;
  }

  believabilityDelta = Math.round(believabilityDelta * level.believabilityMultiplier);
  suspicionDelta = Math.round(suspicionDelta * level.suspicionMultiplier);
  dignityDelta = Math.round(dignityDelta);

  return {
    timestamp: now,
    durationMs,
    avgWetness: params.wetness,
    avgPitch: params.pitch,
    avgFlutter: params.flutter,
    acoustic: params.acoustic,
    wasCovered: cover.active,
    wasObserved,
    believabilityDelta,
    suspicionDelta,
    dignityDelta,
    verdict,
  };
}

export function getComicBlastText(params: SynthParams, durationMs: number): string {
  if (params.contour === 'question') return 'PRRRT?!';
  if (params.wetness >= 82) return durationMs > 450 ? 'CODE BROWN!!' : 'SPLORCH!!';
  if (params.wetness >= 58) return params.pitch < 35 ? 'BRAAAP!!' : 'SQUELCH!';
  if (params.pitch >= 78) return 'SQUEEEAK!';
  if (params.flutter <= 20) return 'PFFFFSSST...';
  return 'PRRRRT!';
}

export function getSandboxDisasterRating(params: SynthParams, durationMs: number): {
  label: string;
  score: number;
} {
  const wetPart = params.wetness * 0.55;
  const bassPart = (100 - params.pitch) * 0.18;
  const flutterPart = params.flutter * 0.12;
  const durPart = Math.min(15, (durationMs / 1200) * 15);
  const echoBonus = params.acoustic === 'glass' ? 8 : params.acoustic === 'leather' ? 4 : 0;
  const score = Math.min(100, Math.round(wetPart + bassPart + flutterPart + durPart + echoBonus));

  if (score >= 88) return { label: 'HAZMAT EVACUATION (2 DAYS PTO)', score };
  if (score >= 68) return { label: 'URGENT KHAKI REPLACEMENT', score };
  if (score >= 45) return { label: 'CONCERNING CUBICLE RUMBLE', score };
  if (score >= 25) return { label: 'PLAUSIBLE CHAIR DENIABILITY', score };
  return { label: 'HARMLESS SQUEAKY SHOE', score };
}
