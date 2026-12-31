import { WaveHere } from '@/wave/Here';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useI18n } from '@/i18n';
import { Alert } from '@/ui/Alert';
import { Loading } from '@/ui/WaveLoader';
import { Button } from '@/ui/Button';
import { useAuth } from '@/features/auth/AuthProvider';
import { isConnectionError } from '@/lib/connection';
import { useFailed } from '@/lib/useFailed';
import { NoConnection } from '@/ui/NoConnection';
import { groupsRepo } from './groupsRepo';

/** An invite link: see the group's name, then join. */
export default function JoinGroupPage() {
  const { code = '' } = useParams();
  const { t } = useI18n();
  const tg = t.groups;
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [preview, setPreview] = useState<{ name: string; members: number } | null | undefined>(undefined);
  const { failed, failOr, attempt, retry } = useFailed();
  const [busy, setBusy] = useState(false);
  /** Joining didn't get through; the invitation itself is fine. */
  const [offline, setOffline] = useState(false);

  useEffect(() => { groupsRepo.preview(code).then(setPreview).catch(failOr(() => setPreview(null))); }, [code, attempt, failOr]);

  const join = async () => {
    if (!user) return;
    setBusy(true); setOffline(false);
    try { navigate(`/groups/${await groupsRepo.join(code, profile?.display_name ?? '', user.id)}`, { replace: true }); }
    catch (err) { setBusy(false); if (isConnectionError(err)) setOffline(true); else setPreview(null); }
  };

  if (failed) return <NoConnection onRetry={retry} />;
  if (preview === undefined) return <Loading label={t.common.loading} />;
  if (!preview) return <div className="mx-auto max-w-md"><Alert tone="error">{tg.badInvite}</Alert></div>;
  return (
    <div className="mx-auto max-w-xl space-y-5 pt-10">
      <WaveHere at="ledge" tell="hello" />
      <h1 className="border-t-[1.5px] border-line pt-6 text-[2rem] font-extrabold leading-[1.08] tracking-tight sm:text-[2.6rem]" dir="auto">{tg.joinTitle(preview.name)}</h1>
      <p className="text-lg text-muted">{tg.joinBody(preview.members)}</p>
      {offline && <Alert tone="error">{t.errors.noConnection}</Alert>}
      <Button size="lg" loading={busy} onClick={() => void join()}>{tg.joinButton}</Button>
    </div>
  );
}
