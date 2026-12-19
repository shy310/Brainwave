import { cn } from '@/lib/cn';
import { LiveWave, type Expression, type WaveProp } from './LiveWave';

/**
 * Wave, BrainWave's mascot: a blue drop with a curled tail and a yellow sparkle,
 * the same character as the one in the logo. Most moods are a face, drawn live
 * (LiveWave) so Wave blinks, glances and changes expression; the full-body
 * gestures (waving, side, back...) show Wave's drawn poses in
 * public/brand/mascot/*.svg. Decorative by default (aria-hidden); pass `label`
 * when it carries meaning.
 */
export const MOODS = ['happy', 'excited', 'curious', 'thinking', 'celebrating', 'encouraging', 'confused', 'reading', 'sleeping', 'waving', 'love', 'sad', 'determined', 'surprised'] as const;
export type Mood = (typeof MOODS)[number];

/** Every drawn pose in public/brand/mascot. */
export const POSES = ['front', 'neutral', 'happy', 'wink', 'flat', 'surprised', 'sleepy', 'squish', 'waving', 'bouncing', 'peeking', 'side', 'side2', 'back'] as const;
export type Pose = (typeof POSES)[number];

const FACE: Record<Exclude<Mood, 'waving'>, Expression> = {
  happy: 'happy',
  excited: 'starry',
  curious: 'neutral',
  thinking: 'thinking',
  celebrating: 'laughing',
  encouraging: 'wink',
  confused: 'confused',
  reading: 'neutral',
  sleeping: 'sleepy',
  love: 'love',
  sad: 'sad',
  determined: 'determined',
  surprised: 'surprised',
};

export const mascotSrc = (pose: Pose) => `/brand/mascot/${pose}.svg`;

export const Mascot = ({ mood = 'happy', pose, size = 96, animate = true, follow, interactive, doing, label, className }: {
  mood?: Mood;
  /** Show a specific drawn pose instead of the live face. */
  pose?: Pose;
  size?: number | string;
  /** Idle movement (settling in, the mood's gesture, blinks). Always off with reduced motion. */
  animate?: boolean;
  /** Eyes follow the mouse. */
  follow?: boolean;
  /** Tap Wave and it reacts. */
  interactive?: boolean;
  /** Wave works with this prop (reading takes out a book by itself). */
  doing?: WaveProp;
  label?: string;
  className?: string;
}) => {
  const cls = cn('mascot shrink-0 select-none', animate && 'mascot-live', `mascot-${mood}`, className);
  if (!pose && mood !== 'waving') {
    return <LiveWave expression={FACE[mood]} doing={doing ?? (mood === 'reading' ? 'book' : undefined)} cheer={mood === 'excited' || mood === 'celebrating'}
      size={size} animate={animate}
      follow={follow} interactive={interactive} label={label} className={cls} />;
  }
  return (
    <img
      src={mascotSrc(pose ?? 'waving')}
      width={typeof size === 'number' ? size : undefined}
      height={typeof size === 'number' ? size : undefined}
      style={typeof size === 'string' ? { width: size, height: size } : undefined}
      alt={label ?? ''}
      aria-hidden={label ? undefined : true}
      draggable={false}
      className={cn(cls, 'object-contain object-bottom')}
    />
  );
};

/** A flat scene of Wave with a prop (public/brand/scenes), for empty states and moments. */
export const SCENES = ['listen', 'record', 'read', 'search', 'win', 'lost'] as const;
export type Scene = (typeof SCENES)[number];
export const WaveScene = ({ scene, size = 160, className }: { scene: Scene; size?: number; className?: string }) => (
  <img src={`/brand/scenes/${scene}.webp`} alt="" aria-hidden width={size} height={size} draggable={false}
    className={cn('wave-scene shrink-0 select-none object-contain', className)} />
);
