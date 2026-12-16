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

const reply = (status: number, body: { ok: boolean; error?: string }) => Response.json(body, { status });

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

export async function onRequestPost({ request, env }: { request: Request; env: Env }): Promise<Response> {
  // Solo desde la propia web
  if (request.headers.get('Origin') !== new URL(request.url).origin) return reply(403, { ok: false, error: 'origin' });

  let data: Record<string, unknown>;
  try {
    data = Object(await request.json());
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
