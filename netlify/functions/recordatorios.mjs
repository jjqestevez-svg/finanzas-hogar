// =====================================================================
//  Recordatorios automáticos (función programada de Netlify)
//  Corre cada hora. La lógica (qué, a quién y cada cuánto) está en
//  ../lib/recordatorios-core.mjs. Entre 22:00 y 08:00 (Chile) no envía nada.
//  Variables: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY y, para avisar,
//  RESEND_API_KEY + NOTIFY_FROM (correo) y/o VAPID_PUBLIC_KEY + VAPID_PRIVATE_KEY (push)
// =====================================================================
import { servicioListo } from '../lib/servicio.mjs';
import { ejecutarRecordatorios } from '../lib/recordatorios-core.mjs';

export const config = { schedule: '0 * * * *' };

export default async () => {
  if (!servicioListo()) {
    console.log('Recordatorios desactivados: faltan SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY');
    return new Response('omitido');
  }
  const r = await ejecutarRecordatorios();
  console.log('Recordatorios:', JSON.stringify(r));
  return new Response(`ok ${r.enviados}`);
};
