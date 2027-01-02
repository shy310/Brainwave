import { useEffect, useRef, useState, type FormEvent } from 'react';
import { isConnectionError, isOffline } from '@/lib/connection';
import { useFailed } from '@/lib/useFailed';
import { GlideList } from '@/ui/GlideList';
import { NoConnection } from '@/ui/NoConnection';
import { ToolHero } from '@/ui/PageHeader';
import { Loading } from '@/ui/WaveLoader';
import { Link, useNavigate } from 'react-router';
import { ChevronRight, Plus } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { Input } from '@/ui/Field';
import { useAuth } from '@/features/auth/AuthProvider';
import { groupsRepo, type Group } from './groupsRepo';
import { EmptyState } from '@/ui/EmptyState';

/** An invite link (…/join/CODE) or just the code → the code. */
export const inviteCodeFrom = (text: string) => {
  const m = text.trim().match(/(?:\/join\/)?([A-Za-z0-9]{10,32})\/?$/);
  return m ? m[1] : '';
};

export default function GroupsPage() {
  const { t } = useI18n();
  const tg = t.groups;
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [groups, setGroups] = useState<(Group & { members: number })[] | null>(null);
  const [name, setName] = useState('');
  const [invite, setInvite] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const making = useRef(false);
  const [busy, setBusy] = useState(false);

  const { failed, fail, attempt, retry } = useFailed({ fresh: true });
  useEffect(() => { groupsRepo.list().then(setGroups).catch(fail); }, [attempt, fail]);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    // Two taps are one group.
    if (!name.trim() || !user || making.current) return;
    making.current = true; setBusy(true); setError('');
    try { navigate(`/groups/${await groupsRepo.create(name, profile?.display_name ?? '', user.id)}`); }
    catch (err) { setError(isOffline() || isConnectionError(err) ? t.errors.offline : t.auth.errors.generic); making.current = false; setBusy(false); }
  };

  const join = (e: FormEvent) => {
    e.preventDefault();
    const c = inviteCodeFrom(invite);
    if (c) navigate(`/join/${c}`); else setError(tg.badInvite);
  };

  const newGroup = <Button className="max-sm:w-full" icon={<Plus className="size-4" />} onClick={() => setCreating(true)}>{tg.create}</Button>;

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <ToolHero tool="groups" back={{ to: '/study', label: t.nav.study }} title={tg.title} subtitle={tg.subtitle} />
      {error && <Alert tone="error">{error}</Alert>}
      {!groups && (failed ? <NoConnection onRetry={retry} /> : <Loading label={t.common.loading} />)}
      {groups?.length === 0 && <EmptyState body={tg.empty} action={creating ? undefined : newGroup} />}
      {groups && groups.length > 0 && (
        <GlideList className="cards">
          {groups.map((g) => (
            <li key={g.id}>
              <Link to={`/groups/${g.id}`} className="group flex min-h-16 items-center gap-3 rounded-md py-3">
                <span className="min-w-0 flex-1"><span className="line-clamp-2 [overflow-wrap:anywhere] text-lg font-bold group-hover:text-link" dir="auto">{g.name}</span><span className="block text-muted">{tg.members(g.members)}{g.owner_id === user?.id ? ` · ${tg.owner}` : ''}</span></span>
                <ChevronRight className="size-5 shrink-0 text-muted rtl:rotate-180" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </GlideList>
      )}

      {creating ? (
        <form onSubmit={create} className="flex flex-col gap-2 sm:flex-row">
          <Input aria-label={tg.name} placeholder={tg.namePlaceholder} value={name} maxLength={80} autoFocus dir="auto" onChange={(e) => setName(e.target.value)} />
          <Button data-main type="submit" loading={busy} disabled={!name.trim()}>{tg.make}</Button>
          <Button variant="secondary" onClick={() => setCreating(false)}>{t.common.cancel}</Button>
        </form>
      ) : (
        !!groups?.length && newGroup
      )}

      <section aria-labelledby="join-group" className="space-y-3 pt-6">
        <h2 id="join-group" className="text-xl font-extrabold">{tg.join}</h2>
        <form onSubmit={join} className="flex flex-col gap-2 sm:flex-row">
          <Input aria-label={tg.join} placeholder={tg.joinPlaceholder} value={invite} dir="ltr" onChange={(e) => { setInvite(e.target.value); setError(''); }} />
          <Button data-main type="submit" variant="secondary" disabled={!invite.trim()}>{tg.joinGo}</Button>
        </form>
      </section>
    </div>
  );
}
