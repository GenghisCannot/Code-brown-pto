export type ChairAcoustic = 'mesh' | 'leather' | 'glass' | 'cushion';

export type PitchContour = 'drop' | 'question' | 'rumble';

export interface SynthParams {
  /** 0 = Sub-bass rumble, 50 = Baritone horn, 100 = High squeaker */
  pitch: number;
  /** 0 = Smooth leaky hiss, 100 = Rapid stuttering flap */
  flutter: number;
  /** 0 = Dry innocent toot, 100 = Catastrophic need-new-pants squelch */
  wetness: number;
  /** Acoustic room/seat processor */
  acoustic: ChairAcoustic;
  /** Pitch envelope contour (used especially by "The Question Mark") */
  contour: PitchContour;
}

export type PresetId = 'squeaky' | 'trombone' | 'question' | 'codebrown';

export interface SynthPreset {
  id: PresetId;
  name: string;
  shortLabel: string;
  tagline: string;
  params: SynthParams;
}

export type LevelId = 1 | 2 | 3;

export type GameMode = 'campaign' | 'sandbox';

export type GameStatus = 'intro' | 'playing' | 'victory' | 'gameover';

export type CharacterMood = 'calm' | 'sweating' | 'straining' | 'panic' | 'waddling';

export type AmbientCoverType = 'none' | 'printer' | 'espresso' | 'cough' | 'vp_talking' | 'hvac';

export interface AmbientCoverState {
  type: AmbientCoverType;
  label: string;
  active: boolean;
  /** Seconds remaining in current cover phase */
  remainingSec: number;
}

export interface SlackToast {
  id: string;
  sender: string;
  role: string;
  avatarColor: string;
  avatarInitials: string;
  message: string;
  timestamp: string;
  urgent?: boolean;
}

export interface BlastRecord {
  timestamp: number;
  durationMs: number;
  avgWetness: number;
  avgPitch: number;
  avgFlutter: number;
  acoustic: ChairAcoustic;
  wasCovered: boolean;
  wasObserved: boolean;
  believabilityDelta: number;
  suspicionDelta: number;
  dignityDelta: number;
  verdict: string;
}

export interface StinkPuff {
  id: string;
  x: number;
  y: number;
  wetness: number;
  text: string;
  createdAt: number;
}

export interface LevelConfig {
  id: LevelId;
  title: string;
  subtitle: string;
  locationTag: string;
  recommendedAcoustic: ChairAcoustic;
  objectiveTip: string;
  briefing: string;
  suspicionMultiplier: number;
  believabilityMultiplier: number;
  victoryDm: {
    sender: string;
    role: string;
    message: string;
    followup: string;
  };
  gameoverEvent: {
    title: string;
    organizer: string;
    calendarNote: string;
  };
}

export interface LevelRuntimeState {
  /** Level 1: 0..100 X position of patrolling Dave */
  managerX: number;
  /** Level 1: 1 = walking right, -1 = walking left */
  managerDir: 1 | -1;
  /** Level 1: whether player desk is inside Dave's vision cone */
  managerLookingAtPlayer: boolean;
  /** Level 1: whether Dave is close enough to clearly hear catastrophe */
  managerNearDesk: boolean;
  /** Level 2: whether user's Zoom mic is unmuted */
  micUnmuted: boolean;
  /** Level 2: whether VP is between slides in awkward silence */
  awkwardSilence: boolean;
  /** Level 2: whether Brenda from HR is actively spotlighting/scrutinizing your tile */
  hrScrutiny: boolean;
  /** Level 2: current slide title on VP Chad's deck */
  currentSlideTitle: string;
  /** Level 3: Dave's gaze across table ('laptop' | 'eye_contact' | 'coffee') */
  bossGaze: 'laptop' | 'eye_contact' | 'coffee';
  /** Level 3: seconds until next gaze shift */
  gazeProgress: number;
}
