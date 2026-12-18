import { cn } from '@/lib/cn';

/**
 * Wave, BrainWave's mascot: a blue drop with a curled tail and a yellow sparkle,
 * the same character as the one in the logo. Each mood shows one of Wave's
 * drawn poses (public/brand/mascot/*.svg). Decorative by default (aria-hidden);
 * pass `label` when it carries meaning.
 */
export const MOODS = ['happy', 'excited', 'curious', 'thinking', 'celebrating', 'encouraging', 'confused', 'reading', 'sleeping', 'waving'] as const;
export type Mood = (typeof MOODS)[number];

/** Every drawn pose in public/brand/mascot. */
export const POSES = ['front', 'neutral', 'happy', 'wink', 'flat', 'surprised', 'sleepy', 'squish', 'waving', 'bouncing', 'peeking', 'side', 'side2', 'back'] as const;
export type Pose = (typeof POSES)[number];

const POSE: Record<Mood, Pose> = {
  happy: 'happy',
  excited: 'bouncing',
  curious: 'peeking',
  thinking: 'flat',
  celebrating: 'bouncing',
  encouraging: 'wink',
  confused: 'surprised',
  reading: 'neutral',
  sleeping: 'squish',
  waving: 'waving',
};

export const mascotSrc = (pose: Pose) => `/brand/mascot/${pose}.svg`;

export const Mascot = ({ mood = 'happy', pose, size = 96, animate = true, label, className }: {
  mood?: Mood;
  /** Show a specific drawn pose instead of the mood's pose. */
  pose?: Pose;
  size?: number | string;
  /** Idle movement (a bob, or the mood's gesture). Always off with reduced motion. */
  animate?: boolean;
  label?: string;
  className?: string;
}) => (
  <img
    src={mascotSrc(pose ?? POSE[mood])}
    width={typeof size === 'number' ? size : undefined}
    height={typeof size === 'number' ? size : undefined}
    style={typeof size === 'string' ? { width: size, height: size } : undefined}
    alt={label ?? ''}
    aria-hidden={label ? undefined : true}
    draggable={false}
    className={cn('mascot shrink-0 select-none object-contain object-bottom', animate && 'mascot-live', `mascot-${mood}`, className)}
  />
);
