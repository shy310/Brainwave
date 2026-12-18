import { cn } from '@/lib/cn';
import { KeyTile } from './KeyTile';
import { TOOL_META, type Tool } from './tools';

/** Flat illustrated icons (Higgsfield, public/brand/icons) for the big tools. */
const ART: Partial<Record<Tool, string>> = {
  lectures: 'record', learn: 'learn', videos: 'videos', podcasts: 'podcasts', review: 'review', exams: 'exams',
};

export const hasArt = (tool: Tool) => tool in ART;

/**
 * A tool's picture: its illustrated icon when it has one, otherwise its flat
 * colour tile with the line icon. Decorative: the label beside it carries the meaning.
 */
export const ToolArt = ({ tool, size = 56, className }: { tool: Tool; size?: number; className?: string }) => {
  const name = ART[tool];
  if (name) {
    return <img src={`/brand/icons/${name}.webp`} alt="" aria-hidden="true" width={size} height={size} draggable={false}
      className={cn('tool-art shrink-0 select-none object-contain', className)} style={{ width: size, height: size }} />;
  }
  const meta = TOOL_META[tool];
  return <KeyTile icon={meta.icon} tint={meta.tile} size={size >= 96 ? '2xl' : size >= 72 ? 'xl' : size >= 56 ? 'lg' : 'md'} className={className} />;
};
