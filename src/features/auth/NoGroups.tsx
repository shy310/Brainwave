import { Link } from 'react-router';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { linkButton } from '@/ui/linkButton';
import { WaveHere } from '@/wave/Here';
import { AGE_TEXTS } from './ageTexts';

/** Instead of the study groups, for a child under 13. */
export default function NoGroups() {
  const tx = AGE_TEXTS[useI18n().locale];
  return (
    <div className="mx-auto max-w-xl pt-10">
      <div className="space-y-5 border-t-[1.5px] border-line pt-6">
        <WaveHere at="ledge" tell="hello" />
        <div><h1 className="text-3xl leading-tight">{tx.groupsTitle}</h1><p className="mt-2 text-[1.0625rem] text-muted">{tx.groupsBody}</p></div>
        <Link to="/lectures" className={cn(linkButton, 'bg-brand-600 text-white hover:bg-brand-700')}>{tx.toMaterial}</Link>
      </div>
    </div>
  );
}
