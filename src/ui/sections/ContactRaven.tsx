import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { profile } from '@/data/profile';
import { EMPTY_DRAFT, useSceneStore } from '@/store/useSceneStore';
import { ExternalIcon } from '../icons';

/**
 * Contacto. El formulario se envía a /api/contact (functions/api/contact.ts).
 * Si falla, se conserva el texto y se ofrece un mailto: ya relleno.
 * El borrador vive en el store para no perderse al cerrar el panel.
 */
export function ContactRaven() {
  const { t } = useTranslation();
  const draft = useSceneStore((s) => s.contactDraft);
  const setDraft = useSceneStore((s) => s.setContactDraft);
  const { name, email, message } = draft;
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'sending') return;
    const website = new FormData(e.currentTarget).get('website');
    setStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...draft, website }),
        signal: AbortSignal.timeout(15_000),
      });
      const result = (await res.json()) as { ok?: boolean };
      if (!res.ok || !result.ok) throw new Error(`contact ${res.status}`);
      // Si ha seguido escribiendo mientras se enviaba, no se lo borramos
      if (useSceneStore.getState().contactDraft === draft) setDraft(EMPTY_DRAFT);
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  const subject = encodeURIComponent(`Portfolio · ${name}`);
  const body = encodeURIComponent(`${message}\n\n— ${name}`);
  const mailto = `mailto:${profile.email}?subject=${subject}&body=${body}`;

  const field =
    'w-full rounded-sm border border-parchment/20 bg-night/60 px-3 py-2 text-sm text-parchment placeholder:text-parchment/35 focus:border-gold focus:outline-none';

  return (
    <div className="space-y-5">
      <p data-reveal className="text-sm text-parchment/75">
        {t('contact.intro')}
      </p>

      <ul data-reveal className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
        <li>
          <a href={`mailto:${profile.email}`} className="flex flex-col rounded-sm border border-gold/30 bg-gold/[0.05] p-3 transition hover:border-gold hover:bg-gold/10">
            <span className="font-mono text-[11px] tracking-widest text-gold uppercase">{t('contact.email')}</span>
            <span className="truncate text-sm text-parchment">{profile.email}</span>
          </a>
        </li>
        <li>
          <a
            href={profile.github}
            target="_blank"
            rel="noreferrer"
            className="flex flex-col rounded-sm border border-gold/30 bg-gold/[0.05] p-3 transition hover:border-gold hover:bg-gold/10"
          >
            <span className="flex items-center gap-1 font-mono text-[11px] tracking-widest text-gold uppercase">
              {t('contact.github')} <ExternalIcon />
            </span>
            <span className="truncate text-sm text-parchment">{profile.github.replace('https://', '')}</span>
          </a>
        </li>
      </ul>

      <form data-reveal onSubmit={onSubmit} className="space-y-3">
        <h3 className="font-display text-sm tracking-widest text-gold uppercase">{t('contact.formTitle')}</h3>
        <label className="block">
          <span className="sr-only">{t('contact.name')}</span>
          <input required maxLength={100} value={name} onChange={(e) => setDraft({ name: e.target.value })} placeholder={t('contact.name')} autoComplete="name" className={field} />
        </label>
        <label className="block">
          <span className="sr-only">{t('contact.replyTo')}</span>
          <input required type="email" maxLength={254} value={email} onChange={(e) => setDraft({ email: e.target.value })} placeholder={t('contact.replyTo')} autoComplete="email" className={field} />
        </label>
        {/* Campo trampa para bots */}
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
        <label className="block">
          <span className="sr-only">{t('contact.message')}</span>
          <textarea required rows={4} maxLength={5000} value={message} onChange={(e) => setDraft({ message: e.target.value })} placeholder={t('contact.message')} className={`${field} resize-none`} />
        </label>
        <button
          type="submit"
          disabled={status === 'sending'}
          className="w-full rounded-sm border border-gold bg-gold/15 px-4 py-2.5 font-display text-sm font-bold tracking-widest text-gold uppercase transition hover:bg-gold hover:text-night disabled:pointer-events-none disabled:opacity-50"
        >
          {t(status === 'sending' ? 'contact.sending' : 'contact.send')}
        </button>
        <div role="status" className="text-center text-sm">
          {status === 'sent' && <p className="text-arcane">{t('contact.sent')}</p>}
          {status === 'error' && (
            <p className="text-parchment/85">
              {t('contact.error')}{' '}
              <a href={mailto} className="text-gold underline underline-offset-2">
                {t('contact.fallback')}
              </a>
            </p>
          )}
        </div>
        <p className="text-center text-[11px] text-parchment/45">{t('contact.note')}</p>
      </form>
    </div>
  );
}
