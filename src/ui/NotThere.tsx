import { Link } from 'react-router';
import { WaveHere } from '@/wave/Here';
import { linkButton } from './linkButton';
import { cn } from '@/lib/cn';

/** Instead of a page about something that is gone (deleted, or an old link): what is missing, and the way back to the list. */
export const NotThere = ({ message, to, label }: { message: string; to: string; label: string }) => (
  <div className="mx-auto max-w-xl px-4 pt-16 text-center">
    <div className="space-y-4 pt-6">
      <WaveHere at="trouble" tell="lost" />
      <h1 className="text-title">{message}</h1>
      <Link to={to} className={cn(linkButton, 'bg-brand-600 text-white hover:bg-brand-700 max-sm:w-full')}><bdi>{label}</bdi></Link>
    </div>
  </div>
);
