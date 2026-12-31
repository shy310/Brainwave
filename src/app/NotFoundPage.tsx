import { Link } from 'react-router';
import { useT } from '@/i18n';
import { linkButton } from '@/ui/linkButton';
import { cn } from '@/lib/cn';
import { WaveHere } from '@/wave/Here';

export default function NotFoundPage() {
  const t = useT();
  return (
    <div className="mx-auto max-w-xl pt-16">
      <div className="border-t-[1.5px] border-line pt-6">
        <WaveHere at="trouble" tell="lost" />
        <h1 className="text-4xl leading-tight sm:text-5xl">{t.notFound.title}</h1>
        <p className="mt-3 text-lg text-muted">{t.notFound.body}</p>
        <Link to="/" className={cn(linkButton, 'mt-7 bg-brand-600 text-white hover:bg-brand-700')}>{t.notFound.home}</Link>
      </div>
    </div>
  );
}
