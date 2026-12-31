import { useEffect, useState } from 'react';
import { Check, Share2 } from './icons';
import { useI18n } from '@/i18n';
import { copyText } from '@/lib/copyText';
import { publicUrl } from '@/lib/platform';
import { canShare, share } from '@/lib/share';
import type { Locale } from '@shared/locales';
import { useAuth } from '@/features/auth/AuthProvider';
import { Button } from './Button';

const TEXTS: Record<Locale, { send: string; copied: string; failed: string }> = {
  en: { send: 'Send to a friend', copied: 'Link copied. It opens without an account.', failed: 'Couldn’t copy the link. It’s in the address bar.' },
  he: { send: 'לשלוח לחבר או לחברה', copied: 'הקישור הועתק. הוא נפתח בלי חשבון.', failed: 'לא הצלחנו להעתיק את הקישור. הוא בשורת הכתובת.' },
  ar: { send: 'أرسل إلى صديق', copied: 'نُسخ الرابط. يُفتح بلا حساب.', failed: 'تعذّر نسخ الرابط. تجده في شريط العنوان.' },
  ru: { send: 'Отправить другу', copied: 'Ссылка скопирована. Она открывается без аккаунта.', failed: 'Не удалось скопировать ссылку. Она в адресной строке.' },
};

/** For pages that anybody can open (features/auth/visitor.ts): the phone's own way to send, or the link is copied. */
export const SendLink = ({ path, title }: { path: string; title: string }) => {
  const { locale } = useI18n();
  const tx = TEXTS[locale];
  const { child } = useAuth();
  const [said, setSaid] = useState<'copied' | 'failed' | null>(null);
  useEffect(() => { if (!said) return; const later = setTimeout(() => setSaid(null), 4000); return () => clearTimeout(later); }, [said]);
  const send = async () => {
    const url = publicUrl(path);
    if (canShare()) await share({ title, url }); else setSaid((await copyText(url)) ? 'copied' : 'failed');
  };
  if (child) return null;
  return (
    <span className="relative inline-flex">
      <Button variant="ghost" size="icon" aria-label={tx.send} title={tx.send} onClick={() => void send()}>
        {said === 'copied' ? <Check className="size-4" aria-hidden="true" /> : <Share2 className="size-4" aria-hidden="true" />}
      </Button>
      <span role="status">{said && <span className="absolute end-0 top-full z-20 mt-1 w-56 rounded-xl bg-fg px-3 py-2 text-sm text-bg shadow-[var(--shadow-float)]">{tx[said]}</span>}</span>
    </span>
  );
};
