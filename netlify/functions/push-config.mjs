// Entrega la clave PÚBLICA de notificaciones (VAPID) para que cada teléfono se suscriba.
import { json, env } from '../lib/auth.mjs';

export default async () => {
  const publicKey = env('VAPID_PUBLIC_KEY');
  if (!publicKey) return json(503, { error: 'Notificaciones no configuradas (falta VAPID_PUBLIC_KEY en Netlify)' });
  return json(200, { publicKey }, { 'cache-control': 'public, max-age=3600' });
};
