import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Users } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { Alert } from '@/ui/Alert';
import { Loading } from '@/ui/WaveLoader';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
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
    <Card className="mx-auto max-w-md space-y-4 p-8 text-center">
      <Users className="mx-auto size-10 text-brand-700 dark:text-brand-300" aria-hidden="true" />
      <h1 className="text-2xl font-bold" dir="auto">{tg.joinTitle(preview.name)}</h1>
      <p className="text-muted">{tg.joinBody(preview.members)}</p>
      {offline && <Alert tone="error">{t.errors.noConnection}</Alert>}
      <Button size="lg" loading={busy} onClick={() => void join()}>{tg.joinButton}</Button>
    </Card>
  );
}
