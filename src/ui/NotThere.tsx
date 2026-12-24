import { Link } from 'react-router';
import { linkButton } from './linkButton';
import { WaveScene } from './Mascot';
import { cn } from '@/lib/cn';

/** Instead of a page about something that is gone (deleted, or an old link): what is missing, and the way back to the list. */
export const NotThere = ({ message, to, label }: { message: string; to: string; label: string }) => (
  <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
    <WaveScene scene="lost" size={150} />
    <h1 className="font-display text-xl font-bold">{message}</h1>
    <Link to={to} className={cn(linkButton, 'bg-brand-600 text-white hover:bg-brand-700')}><bdi>{label}</bdi></Link>
  </div>
);
