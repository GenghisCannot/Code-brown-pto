import { ChairAcoustic, LevelConfig, LevelId, SynthPreset } from './types';

export const SYNTH_PRESETS: SynthPreset[] = [
  {
    id: 'squeaky',
    name: 'Squeaky Shoe',
    shortLabel: 'SQUEAKY SHOE',
    tagline: 'Plausible footwear deniability',
    params: {
      pitch: 86,
      flutter: 18,
      wetness: 12,
      acoustic: 'mesh',
      contour: 'drop',
    },
  },
  {
    id: 'trombone',
    name: 'Wet Trombone',
    shortLabel: 'WET TROMBONE',
    tagline: 'Brassy baritone with ominous gurgle',
    params: {
      pitch: 42,
      flutter: 58,
      wetness: 74,
      acoustic: 'leather',
      contour: 'drop',
    },
  },
  {
    id: 'question',
    name: 'The Question Mark',
    shortLabel: 'QUESTION MARK?',
    tagline: 'Confused upward inflection?',
    params: {
      pitch: 62,
      flutter: 44,
      wetness: 48,
      acoustic: 'mesh',
      contour: 'question',
    },
  },
  {
    id: 'codebrown',
    name: 'Code Brown Finale',
    shortLabel: 'CODE BROWN',
    tagline: 'Catastrophic HR-proof evacuation',
    params: {
      pitch: 14,
      flutter: 84,
      wetness: 98,
      acoustic: 'glass',
      contour: 'rumble',
    },
  },
];

export const CHAIR_ACOUSTICS: {
  id: ChairAcoustic;
  name: string;
  shortName: string;
  desc: string;
}[] = [
  {
    id: 'mesh',
    name: 'Mesh Office Chair',
    shortName: 'Mesh Chair',
    desc: 'Crisp open-office ventilation',
  },
  {
    id: 'leather',
    name: 'Executive Leather Reverb',
    shortName: 'Exec Leather',
    desc: 'Warm resonant cheek-slap boost',
  },
  {
    id: 'glass',
    name: 'Glass Boardroom Echo',
    shortName: 'Glass Echo',
    desc: 'Horrifying 1.4s reflective reverb',
  },
  {
    id: 'cushion',
    name: 'Muffled Cushion',
    shortName: 'Cushion',
    desc: 'Damped highs, suspicious thud',
  },
];

export const LEVELS: Record<LevelId, LevelConfig> = {
  1: {
    id: 1,
    title: 'Level 1: Open-Plan Cubicle',
    subtitle: 'Floor 4 — Synergy Row',
    locationTag: 'CUBICLE 4B',
    recommendedAcoustic: 'mesh',
    objectiveTip:
      'Time dry warmup toots under SOUND COVER (Printer / Espresso / Cough), then unleash a wet catastrophe when Dave walks near your desk!',
    briefing:
      'Dave is patrolling Floor 4 asking for Q3 spreadsheet updates. Hide your warmups under office noise, crank up Wetness, and detonate a horrifying wet blast within earshot so he insists you go home.',
    suspicionMultiplier: 1.0,
    believabilityMultiplier: 1.0,
    victoryDm: {
      sender: 'Dave (Manager)',
      role: 'Director of Synergy',
      message:
        'Hey... I heard that from Cubicle 4A. Please don’t even worry about the Q3 pivot table. Just grab your bag—actually leave the chair—and take the rest of the day PAID.',
      followup: 'Marked you as "Wellness PTO". Please do not shake my hand on the way out.',
    },
    gameoverEvent: {
      title: 'Mandatory 15-Min Culture Chat',
      organizer: 'Brenda (HR Business Partner)',
      calendarNote:
        'Hi! Multiple coworkers reported you staring directly at Dave while making obvious brassy mouth noises. Let’s align on workplace professionalism.',
    },
  },
  2: {
    id: 2,
    title: 'Level 2: All-Hands Video Call',
    subtitle: 'Q3 Town Hall — 142 Attendees',
    locationTag: 'ZOOM / TEAMS',
    recommendedAcoustic: 'leather',
    objectiveTip:
      'Toggle your MIC LIVE right during the AWKWARD SILENCE between VP Chad’s slides and drop a wet disaster—avoid dry blasts while Brenda from HR is squinting at your tile!',
    briefing:
      'You are trapped in a 90-minute All-Hands call. Wait for VP Chad to pause between slides, make sure your mic is UNMUTED (accidental hot mic!), and deliver an unmistakable crisis before HR flags you.',
    suspicionMultiplier: 1.25,
    believabilityMultiplier: 1.15,
    victoryDm: {
      sender: 'Dave (Manager)',
      role: 'Director of Synergy',
      message:
        'OMG YOUR MIC WAS HOT. VP Chad literally froze mid-sentence. I muted you and told everyone you have violent food poisoning. Log off IMMEDIATELY. Paid leave approved through Friday.',
      followup: 'Also I deleted the cloud recording. You owe me nothing. Go shower.',
    },
    gameoverEvent: {
      title: 'Mandatory 15-Min Culture Chat',
      organizer: 'Brenda (HR Business Partner)',
      calendarNote:
        'We reviewed the All-Hands transcript. Unmuting to play a dry kazoo noise while smirking at the webcam violates Section 4.2 of the Employee Handbook.',
    },
  },
  3: {
    id: 3,
    title: 'Level 3: Glass Conference Room 1-on-1',
    subtitle: 'Executive Suite — Acoustic Nightmare',
    locationTag: 'BOARDROOM A',
    recommendedAcoustic: 'glass',
    objectiveTip:
      'Maximum glass echo & scrutiny! Never blast a dry toot during DIRECT EYE CONTACT. Strike with max Wetness + Glass Echo as Dave checks his laptop or sips coffee!',
    briefing:
      'Final Boss: A glass-walled 1-on-1 performance review. Every sound echoes for a solid second. One fake squeak during eye contact and HR gets paged—but a wet reverberating tragedy secures instant VIP PTO.',
    suspicionMultiplier: 1.5,
    believabilityMultiplier: 1.35,
    victoryDm: {
      sender: 'Dave (Manager)',
      role: 'Director of Synergy',
      message:
        'I have never heard glass vibrate like that in 14 years of middle management. Take the rest of the week off, fully paid. Facilities has already been dispatched with a hazmat mop.',
      followup: 'Honestly? Best 1-on-1 we’ve ever had. Shortest too.',
    },
    gameoverEvent: {
      title: 'Mandatory 15-Min Culture Chat',
      organizer: 'Brenda (HR Business Partner)',
      calendarNote:
        'Dave said you maintained unbroken eye contact across a glass table while forcing a dry trumpet sound. Please bring your badge to Conference Room B.',
    },
  },
};

export const SLIDE_TITLES = [
  'Q3 Synergy Alignment',
  'Optimizing Bandwidth KPIs',
  'Circling Back on Deliverables',
  'Cross-Functional Core Values',
  'Budget Cuts & Pizza Party ROI',
];

export const AMBIENT_TOASTS: {
  sender: string;
  role: string;
  avatarColor: string;
  avatarInitials: string;
  messages: string[];
}[] = [
  {
    sender: 'Dave (Manager)',
    role: 'Manager',
    avatarColor: '#2563eb',
    avatarInitials: 'DM',
    messages: [
      'Quick question about Q3 deliverables when you have 5 mins...',
      'Hey, can we circle back on that spreadsheet before lunch?',
      'Love the energy today! Let’s touch base at your desk.',
      'Did you see VP Chad’s email about mandatory fun Friday?',
    ],
  },
  {
    sender: 'Brenda (HR)',
    role: 'Human Resources',
    avatarColor: '#be185d',
    avatarInitials: 'BH',
    messages: [
      'Brenda from HR is typing...',
      'Reminder: Please log all bathroom breaks over 7 minutes in Workday.',
      'Just checking in on Floor 4 workplace vibes! 😊',
      'Who left tuna in the 3rd-floor microwave again?',
    ],
  },
  {
    sender: 'Kevin (IT)',
    role: 'IT Support',
    avatarColor: '#059669',
    avatarInitials: 'KI',
    messages: [
      'My webcam is frozen again, can anyone hear me?',
      'Please stop unplugging the office printer to charge your vape.',
      'Audio telemetry spike detected on Floor 4 conferencing mic.',
    ],
  },
];

export const REACTION_TOASTS = {
  wetHit: [
    {
      sender: 'Dave (Manager)',
      role: 'Manager',
      avatarColor: '#2563eb',
      avatarInitials: 'DM',
      message: 'Whoa... dude, was that you?? Are you alright?!',
    },
    {
      sender: 'Sarah (Product)',
      role: 'PM',
      avatarColor: '#d97706',
      avatarInitials: 'SP',
      message: 'OH NO. Someone definitely needs new khakis.',
    },
    {
      sender: 'Facilities Bot',
      role: 'Building Ops',
      avatarColor: '#475569',
      avatarInitials: 'FB',
      message: 'Air quality sensor triggered near Desk 4B. Venting HVAC.',
    },
    {
      sender: 'Dave (Manager)',
      role: 'Manager',
      avatarColor: '#2563eb',
      avatarInitials: 'DM',
      message: 'That sounded... wet. Please don’t stand up too fast.',
    },
  ],
  suspiciousDry: [
    {
      sender: 'Dave (Manager)',
      role: 'Manager',
      avatarColor: '#2563eb',
      avatarInitials: 'DM',
      message: 'Wait... was that a soundboard? Are you messing with me?',
    },
    {
      sender: 'Brenda (HR)',
      role: 'Human Resources',
      avatarColor: '#be185d',
      avatarInitials: 'BH',
      message: 'Brenda from HR is typing... (aggressively)',
    },
    {
      sender: 'Dave (Manager)',
      role: 'Manager',
      avatarColor: '#2563eb',
      avatarInitials: 'DM',
      message: 'Why did you look me in the eyes while doing that??',
    },
  ],
  chairSqueak: [
    {
      sender: 'Dave (Manager)',
      role: 'Manager',
      avatarColor: '#2563eb',
      avatarInitials: 'DM',
      message: 'Ah, yeah, these Herman Miller knockoffs really squeak.',
    },
  ],
  ohNoWhisper: [
    {
      sender: 'Dave (Manager)',
      role: 'Manager',
      avatarColor: '#2563eb',
      avatarInitials: 'DM',
      message: 'Oh god he just whispered "oh no"... CODE BROWN IN PROGRESS.',
    },
  ],
  waddle: [
    {
      sender: 'Dave (Manager)',
      role: 'Manager',
      avatarColor: '#2563eb',
      avatarInitials: 'DM',
      message: 'HE’S WADDLING! CLEAR THE HALLWAY! APPROVE THE PTO!',
    },
  ],
};

export function getComedicRank(dignity: number): {
  title: string;
  badge: string;
  flavor: string;
} {
  if (dignity <= 15) {
    return {
      title: 'Platinum Pants-Pooper (VP of Biohazard)',
      badge: 'S-TIER EVACUATION',
      flavor: 'Zero dignity left. Maximum paid time off. Legends will whisper your name near the watercooler.',
    };
  }
  if (dignity <= 40) {
    return {
      title: 'Executive Gastrointestinal Tactician',
      badge: 'A-TIER SYMPATHY',
      flavor: 'Utterly humiliating, wildly convincing, and 100% HR-compliant.',
    };
  }
  if (dignity <= 70) {
    return {
      title: 'Senior Acoustics Specialist',
      badge: 'B-TIER ESCAPE',
      flavor: 'You kept a shred of self-respect while still escaping Q3 status updates.',
    };
  }
  return {
    title: 'Silent-But-Employed',
    badge: 'C-TIER PTO',
    flavor: 'Suspiciously dignified exit, yet somehow Dave bought the crisis.',
  };
}

export function formatShiftTime(elapsedSeconds: number): {
  clockText: string;
  ptoHoursSaved: string;
} {
  // 1 real second = 2 in-game minutes starting from 9:00 AM (540 min) to 5:00 PM (1020 min)
  const totalGameMinutes = Math.min(480, Math.floor(elapsedSeconds * 2));
  const absoluteMin = 9 * 60 + totalGameMinutes;
  const hours24 = Math.floor(absoluteMin / 60);
  const mins = absoluteMin % 60;
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const clockText = `${hours12}:${mins.toString().padStart(2, '0')} ${period}`;

  const remainingHours = Math.max(0.5, (480 - totalGameMinutes) / 60);
  return {
    clockText,
    ptoHoursSaved: remainingHours.toFixed(1),
  };
}
