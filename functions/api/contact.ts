/**
 * Cloudflare Pages Function · POST /api/contact
 * Envía el formulario de contacto por correo con Resend (https://resend.com).
 *
 * Variables en Cloudflare Pages → Settings → Variables and Secrets:
 *   RESEND_API_KEY  (secreto)   clave de API de Resend
 *   CONTACT_TO                  correo que recibe los mensajes
 *   CONTACT_FROM    (opcional)  remitente de un dominio verificado en Resend
 */
interface Env {
  RESEND_API_KEY?: string;
  CONTACT_TO?: string;
  CONTACT_FROM?: string;
}

const LIMITS = { name: 100, email: 254, message: 5000 };
const EMAIL = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/;

/** Tope del cuerpo en bytes: sobra para un mensaje de 5000 caracteres. */
const MAX_BODY = 40_000;

/**
 * Freno a los envíos repetidos desde una IP. Vive en la memoria de cada instancia de Cloudflare,
 * así que corta ráfagas, pero no es un límite global.
 */
const WINDOW_MS = 10 * 60_000;
const MAX_SENDS = 3;
const sends = new Map<string, number[]>();

function tooMany(ip: string): boolean {
  const now = Date.now();
  for (const [key, times] of sends) if (now - times[times.length - 1] > WINDOW_MS) sends.delete(key);
  const recent = (sends.get(ip) ?? []).filter((time) => now - time <= WINDOW_MS);
  if (recent.length >= MAX_SENDS) return true;
  sends.set(ip, [...recent, now]);
  return false;
}

// public/_headers no se aplica a las funciones: sus cabeceras van aquí
const reply = (status: number, body: { ok: boolean; error?: string }) =>
  Response.json(body, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
      'X-Content-Type-Options': 'nosniff',
    },
  });

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

export async function onRequestPost({ request, env }: { request: Request; env: Env }): Promise<Response> {
  // Solo desde la propia web
  if (request.headers.get('Origin') !== new URL(request.url).origin) return reply(403, { ok: false, error: 'origin' });

  if (!request.headers.get('Content-Type')?.startsWith('application/json')) return reply(415, { ok: false, error: 'type' });
  if (Number(request.headers.get('Content-Length')) > MAX_BODY) return reply(413, { ok: false, error: 'size' });

  let data: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) return reply(413, { ok: false, error: 'size' });
    data = Object(JSON.parse(raw));
  } catch {
    return reply(400, { ok: false, error: 'json' });
  }

  // Campo trampa: las personas no lo ven; si llega relleno es un bot
  if (text(data.website)) return reply(200, { ok: true });

  const name = text(data.name).replace(/\s+/g, ' ');
  const email = text(data.email);
  const message = text(data.message);
  const valid =
    name && name.length <= LIMITS.name && email.length <= LIMITS.email && EMAIL.test(email) && message && message.length <= LIMITS.message;
  if (!valid) return reply(400, { ok: false, error: 'invalid' });

  if (!env.RESEND_API_KEY || !env.CONTACT_TO) return reply(503, { ok: false, error: 'not-configured' });
  if (tooMany(request.headers.get('CF-Connecting-IP') ?? '')) return reply(429, { ok: false, error: 'rate' });

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.CONTACT_FROM || 'Portfolio <onboarding@resend.dev>',
        to: [env.CONTACT_TO],
        reply_to: email,
        subject: `Portfolio · ${name}`,
        text: `${message}\n\n— ${name} <${email}>`,
      }),
    });
    if (res.ok) return reply(200, { ok: true });
    console.error('Resend', res.status, await res.text());
  } catch (err) {
    console.error('Resend', err);
  }
  return reply(502, { ok: false, error: 'provider' });
}
