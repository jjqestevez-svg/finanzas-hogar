// Utilidades compartidas por las funciones serverless.
// Verifica que quien llama tenga una sesión válida de Supabase Y sea miembro activo.

const env = (k, d = '') => (process.env[k] ?? d).trim();

export function json(status, body, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      ...extra,
    },
  });
}

export async function requireMember(req) {
  const SUPABASE_URL = env('SUPABASE_URL');
  const ANON = env('SUPABASE_ANON_KEY');
  if (!SUPABASE_URL || !ANON) throw httpError(500, 'Faltan SUPABASE_URL / SUPABASE_ANON_KEY en Netlify');

  const auth = req.headers.get('authorization') || '';
  const m = auth.match(/^Bearer\s+([A-Za-z0-9\-_.]+)$/);
  if (!m) throw httpError(401, 'Sesión requerida');
  const token = m[1];

  // 1) ¿token válido?
  const u = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: ANON, authorization: `Bearer ${token}` },
  });
  if (!u.ok) throw httpError(401, 'Sesión inválida o expirada');
  const user = await u.json();

  // 2) ¿miembro activo? (la RLS solo devuelve filas a miembros)
  const r = await fetch(
    `${SUPABASE_URL}/rest/v1/miembros?select=id,nombre,email,activo,rol&activo=eq.true`,
    { headers: { apikey: ANON, authorization: `Bearer ${token}` } }
  );
  if (!r.ok) throw httpError(403, 'No autorizado');
  const miembros = await r.json();
  const yo = miembros.find((x) => x.id === user.id);
  if (!yo) throw httpError(403, 'No eres miembro del hogar');
  return { user, yo, miembros, token };
}

export function httpError(status, message) {
  const e = new Error(message);
  e.status = status;
  return e;
}

// Límite simple de solicitudes por usuario (por instancia de la función).
const buckets = new Map();
export function rateLimit(key, max, windowMs) {
  const now = Date.now();
  const b = buckets.get(key) || { n: 0, t: now };
  if (now - b.t > windowMs) { b.n = 0; b.t = now; }
  b.n += 1;
  buckets.set(key, b);
  if (b.n > max) throw httpError(429, 'Demasiadas solicitudes, espera un momento');
}

export function sameOrigin(req) {
  const site = env('URL'); // Netlify define URL con el dominio del sitio
  const origin = req.headers.get('origin');
  if (site && origin && origin !== site && origin !== env('DEPLOY_PRIME_URL')) {
    throw httpError(403, 'Origen no permitido');
  }
}

// Cabeceras para usar la clave secreta de Supabase (solo en el servidor).
// Claves nuevas (sb_secret_...): van SOLO en "apikey" (no son JWT).
// Claves antiguas (service_role, eyJ...): van en "apikey" y en "Authorization".
export function claveServicio() {
  const k = env('SUPABASE_SERVICE_ROLE_KEY');
  return k.startsWith('eyJ') ? { apikey: k, authorization: `Bearer ${k}` } : { apikey: k };
}

// Remitente de los correos: siempre con el nombre "NuggetApp" y la dirección de NOTIFY_FROM
export function remitente() {
  const v = env('NOTIFY_FROM');
  const m = v.match(/<([^>]+)>/);
  return `NuggetApp <${m ? m[1] : v}>`;
}

export { env };
