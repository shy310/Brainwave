import { Link } from 'react-router';
import { useI18n } from '@/i18n';
import { Logo } from '@/ui/Logo';
import { LanguageToggle } from '@/app/LanguageToggle';
import { supportEmail } from './AccountSection';
import { PARENTS, PRIVACY } from './privacyText';

/** Public: how BrainWave handles a student's data (linked from Settings, sign-in and the Google Play listing). */
export default function PrivacyPage() {
  const { locale } = useI18n();
  const p = PRIVACY[locale];
  const email = supportEmail();
  return (
    <div className="min-h-dvh bg-ground pb-6 print:bg-white print:pb-0">
      <header>
        <div className="mx-auto flex h-16 max-w-2xl items-center px-4">
          <Link to="/" aria-label="BrainWave"><Logo /></Link>
          <div className="ms-auto"><LanguageToggle /></div>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-2xl rounded-[1.75rem] bg-surface p-5 sm:p-9 max-sm:mx-3">
        <h1 className="text-[2rem] font-extrabold leading-[1.08] tracking-tight sm:text-[2.6rem]">{p.title}</h1>
        <p className="mt-2 text-lg text-muted">{p.intro}</p>
        <div className="mt-8 divide-y-[1.5px] divide-line border-t-[1.5px] border-line">
          {p.sections.map((s) => (
            <section key={s.q} id={s.child ? 'children' : undefined} className="space-y-2 py-6">
              <h2 className="text-xl font-extrabold tracking-tight">{s.q}</h2>
              {s.a.map((line) => (line === PARENTS ? (email ? p.parents(`\u2066${email}\u2069`) : p.parentsNoEmail) : line)).map((line) => <p key={line} className="leading-relaxed">{line}</p>)}
            </section>
          ))}
        </div>
        <p className="mt-6">{email ? p.contact(email) : p.noContact}</p>
        <p className="mt-2"><Link to="/delete-account" className="font-medium text-link underline underline-offset-4 ">{p.howToDelete}</Link></p>
      </main>
    </div>
  );
}
