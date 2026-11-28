// Lectura de comprobantes con IA (Claude o ChatGPT).
// La API key NUNCA llega al navegador: vive en las variables de entorno de Netlify.
import { json, requireMember, rateLimit, sameOrigin, env, httpError } from '../lib/auth.mjs';

const MAX_B64 = 11_000_000; // ~8 MB de archivo
const TIPOS_OK = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

const PROMPTS = {
  ingreso: `Eres un asistente contable chileno. Analiza el comprobante (liquidación de sueldo, boleta de honorarios, comprobante de transferencia, pago de arriendo, retiro o dividendo de empresa, bono, etc.).
Devuelve SOLO un JSON válido, sin texto adicional, con esta forma:
{"monto": number (monto LÍQUIDO recibido; en boletas de honorarios usa el líquido después de retención),
 "moneda": "CLP"|"UF"|"USD",
 "fecha": "YYYY-MM-DD" o null,
 "tipo": "sueldo"|"honorarios"|"retiro_empresa"|"dividendo"|"arriendo"|"bono"|"variable"|"otro",
 "emisor": string o null,
 "descripcion": string corto (máx 80 caracteres),
 "confianza": number entre 0 y 1}
Los montos chilenos usan punto como separador de miles. No inventes datos: si algo no se ve, usa null.`,
  pago: `Eres un asistente contable chileno. Analiza el comprobante de pago o boleta (cuenta de luz, agua, gas, gastos comunes, arriendo, seguro, patente, supermercado, suscripción, veterinaria, etc.).
Devuelve SOLO un JSON válido, sin texto adicional, con esta forma:
{"monto": number (total pagado),
 "moneda": "CLP"|"UF"|"USD",
 "fecha": "YYYY-MM-DD" o null,
 "emisor": string o null,
 "categoria_sugerida": string o null,
 "descripcion": string corto (máx 80 caracteres),
 "confianza": number entre 0 y 1}
Los montos chilenos usan punto como separador de miles. No inventes datos: si algo no se ve, usa null.`,
  cartola: `Eres un asistente contable chileno. Analiza esta cartola o estado de cuenta bancario (por ejemplo Mercado Pago).
Devuelve SOLO un JSON válido, sin texto adicional:
{"movimientos": [{"fecha":"YYYY-MM-DD","descripcion":string,"monto":number}]}
"monto" es negativo para cargos/egresos y positivo para abonos/ingresos. Incluye todos los movimientos visibles. No inventes datos.`,
};

function extraerJSON(texto) {
  const i = texto.indexOf('{');
  const f = texto.lastIndexOf('}');
  if (i < 0 || f < i) throw httpError(502, 'La IA no devolvió un resultado legible');
  return JSON.parse(texto.slice(i, f + 1));
}

async function llamarClaude({ modelo, prompt, media, data }) {
  const key = env('ANTHROPIC_API_KEY');
  const bloque = media === 'application/pdf'
    ? { type: 'document', source: { type: 'base64', media_type: media, data } }
    : { type: 'image', source: { type: 'base64', media_type: media, data } };
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({
      model: modelo || env('AI_MODEL_ANTHROPIC', 'claude-haiku-5-5'),
      max_tokens: 4000,
      messages: [{ role: 'user', content: [bloque, { type: 'text', text: prompt }] }],
    }),
  });
  if (!r.ok) throw httpError(502, `Error del proveedor IA (${r.status})`);
  const j = await r.json();
  return (j.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('\n');
}

async function llamarOpenAI({ modelo, prompt, media, data }) {
  const key = env('OPENAI_API_KEY');
  const parte = media === 'application/pdf'
    ? { type: 'file', file: { filename: 'documento.pdf', file_data: `data:${media};base64,${data}` } }
    : { type: 'image_url', image_url: { url: `data:${media};base64,${data}` } };
  const r = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      model: modelo || env('AI_MODEL_OPENAI', 'gpt-4o-mini'),
      response_format: { type: 'json_object' },
      messages: [{ role: 'user', content: [{ type: 'text', text: prompt }, parte] }],
    }),
  });
  if (!r.ok) throw httpError(502, `Error del proveedor IA (${r.status})`);
  const j = await r.json();
  return j.choices?.[0]?.message?.content || '';
}

export default async (req) => {
  try {
    if (req.method !== 'POST') return json(405, { error: 'Método no permitido' });
    sameOrigin(req);
    const { yo } = await requireMember(req);
    rateLimit(`ai:${yo.id}`, 40, 60 * 60 * 1000);

    const body = await req.json().catch(() => null);
    if (!body) throw httpError(400, 'Solicitud inválida');
    const { tipo, media, data } = body;
    let { proveedor, modelo } = body;
    if (!PROMPTS[tipo]) throw httpError(400, 'Tipo no soportado');
    if (!TIPOS_OK.includes(media)) throw httpError(400, 'Formato de archivo no permitido');
    if (typeof data !== 'string' || data.length > MAX_B64 || !/^[A-Za-z0-9+/=]+$/.test(data)) {
      throw httpError(400, 'Archivo inválido o demasiado grande');
    }
    if (modelo && !/^[a-zA-Z0-9.\-_:]{2,60}$/.test(modelo)) modelo = '';

    proveedor = proveedor === 'openai' ? 'openai' : 'claude';
    const hayClaude = !!env('ANTHROPIC_API_KEY');
    const hayOpenAI = !!env('OPENAI_API_KEY');
    if (!hayClaude && !hayOpenAI) throw httpError(503, 'No hay API key de IA configurada en Netlify');
    if (proveedor === 'openai' && !hayOpenAI) proveedor = 'claude';
    if (proveedor !== 'openai' && !hayClaude) proveedor = 'openai';

    const args = { modelo, prompt: PROMPTS[tipo], media, data };
    const texto = proveedor === 'openai' ? await llamarOpenAI(args) : await llamarClaude(args);
    const resultado = extraerJSON(texto);
    return json(200, { ok: true, proveedor, resultado });
  } catch (e) {
    return json(e.status || 500, { error: e.status ? e.message : 'Error interno' });
  }
};
