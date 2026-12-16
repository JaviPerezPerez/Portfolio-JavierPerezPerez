import { Fragment, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { profile } from '@/data/profile';
import { EMPTY_DRAFT, useSceneStore, type ContactDraft } from '@/store/useSceneStore';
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
        {/* LinkedIn muestra el nombre: su URL acaba en un código poco legible. */}
        {(['linkedin', 'github'] as const).map((id) => (
          <li key={id}>
            <a
              href={profile[id]}
              target="_blank"
              rel="noreferrer"
              className="flex flex-col rounded-sm border border-gold/30 bg-gold/[0.05] p-3 transition hover:border-gold hover:bg-gold/10"
            >
              <span className="flex items-center gap-1 font-mono text-[11px] tracking-widest text-gold uppercase">
                {t(`contact.${id}`)} <ExternalIcon />
              </span>
              <span className="truncate text-sm text-parchment">{id === 'linkedin' ? profile.name : profile[id].replace('https://', '')}</span>
            </a>
          </li>
        ))}
      </ul>

      <form data-reveal onSubmit={onSubmit} className="space-y-3">
        <h3 className="font-display text-sm tracking-widest text-gold uppercase">{t('contact.formTitle')}</h3>
        <p className="text-xs leading-relaxed text-parchment/70">{t('contact.how')}</p>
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
        <MessagePreview name={name} email={email} message={message} />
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

/** Réplica del correo que recibe Javier (mismo formato que functions/api/contact.ts). */
function MessagePreview({ name, email, message }: ContactDraft) {
  const { t } = useTranslation();
  const who = name.trim() || t('contact.name');
  const address = email.trim() || t('contact.replyTo');
  const rows = [
    [t('contact.previewFrom'), `Portfolio (${t('contact.previewAuto')})`],
    [t('contact.previewReplyTo'), address],
    [t('contact.previewSubject'), `Portfolio · ${who}`],
  ];
  return (
    <figure className="rounded-sm border border-dashed border-parchment/25 bg-white/[0.03] p-3 text-xs">
      <figcaption className="mb-2 font-mono text-[11px] tracking-widest text-gold uppercase">{t('contact.previewTitle')}</figcaption>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
        {rows.map(([label, value]) => (
          <Fragment key={label}>
            <dt className="text-parchment/55">{label}</dt>
            <dd className="truncate text-parchment/90">{value}</dd>
          </Fragment>
        ))}
      </dl>
      <p className="thin-scroll mt-2 max-h-28 overflow-y-auto border-t border-parchment/15 pt-2 break-words whitespace-pre-wrap text-parchment/90">
        {message.trim() || t('contact.previewMessage')}
        {`\n\n— ${who} <${address}>`}
      </p>
    </figure>
  );
}
