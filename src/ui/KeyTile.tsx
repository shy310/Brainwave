import type { IconType } from '@/ui/icons';
import { cn } from '@/lib/cn';

const SIZES = {
  sm: 'size-10 rounded-[12px]',
  md: 'size-12 rounded-[14px]',
  lg: 'size-14 rounded-2xl',
  xl: 'size-[72px] rounded-[22px]',
  '2xl': 'size-24 rounded-[28px]',
} as const;

/**
 * A flat tile of colour: the middle of `tint` (a two-stop gradient,
 * e.g. TOOL_META.x.tile) as one solid fill, see `.key-tile`. The icon tilts
 * under the pointer and squeezes when its `.group` is pressed.
 * Decorative: the label next to it carries the meaning.
 */
export const KeyTile = ({ icon: Icon, tint, size = 'md', className }: {
  icon: IconType; tint: string; size?: keyof typeof SIZES; className?: string;
}) => (
  <span aria-hidden="true" className={cn('key-tile relative flex shrink-0 items-center justify-center bg-gradient-to-br text-white', SIZES[size], tint, className)}>
    {/* Half the tile, also when a page makes the tile bigger on wide screens. */}
    <Icon className="relative size-1/2" weight="duotone" />
  </span>
);
