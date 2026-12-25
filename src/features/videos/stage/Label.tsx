import { RichInline } from '@/ui/Rich';
import { cn } from '@/lib/cn';

/** Words on a picture: real text over the drawing (maths included), centred on a spot in board units. */
export const Label = ({ x, y, w, text, color, still, lit, className }: {
  x: number; y: number; w?: number; text: string; color: string; still?: boolean; lit?: boolean; className?: string;
}) => (
  <span className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y * 2}%`, width: w ? `${w}cqw` : 'max-content', maxWidth: '60cqw' }}>
    <span className={cn('block text-center text-[4.2cqw] font-semibold leading-[1.2]', !still && 'stage-pop', lit && 'stage-lit', className)} style={{ color }} dir="auto"><RichInline text={text.replace(/\\frac/g, '\\dfrac')} /></span>
  </span>
);
