// ============================================================
//  CONFIGURACIÓN PÚBLICA DE LA APP
//  - Si dejas SUPABASE_URL vacío, la app funciona en MODO DEMO
//    (datos de ejemplo guardados solo en este navegador).
//  - La publishable key de Supabase ES PÚBLICA por diseño: la
//    seguridad real está en las políticas RLS de la base de datos.
//  - NUNCA pongas aquí la secret key (sb_secret_...) ni API keys de IA.
// ============================================================
window.FH_CONFIG = Object.freeze({
  SUPABASE_URL: 'https://nzyplpuasrmsbjqoubwn.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_p5au-C2gYvSZfaV_Myg-8Q_2-e1BbcP',
  NOMBRE_HOGAR: 'Familia Quintana',
});
