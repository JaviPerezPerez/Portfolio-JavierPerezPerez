import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { profile } from '@/data/profile';
import { ExternalIcon } from '../icons';

/**
 * Contacto. El formulario compone un mailto: (sin backend).
 * Para envío directo, sustituir `onSubmit` por Formspree / EmailJS / endpoint propio.
 */
export function ContactRaven() {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Portfolio · ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name}`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  };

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
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder={t('contact.name')} autoComplete="name" className={field} />
        </label>
        <label className="block">
          <span className="sr-only">{t('contact.message')}</span>
          <textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={t('contact.message')} className={`${field} resize-none`} />
        </label>
        <button
          type="submit"
          className="w-full rounded-sm border border-gold bg-gold/15 px-4 py-2.5 font-display text-sm font-bold tracking-widest text-gold uppercase transition hover:bg-gold hover:text-night"
        >
          {t('contact.send')}
        </button>
        <p className="text-center text-[11px] text-parchment/45">{t('contact.note')}</p>
      </form>
    </div>
  );
}
