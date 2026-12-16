/* Connexió a Supabase (mode núvol).
   Omple-ho amb les dades de Supabase › Project Settings › API:
     url: "Project URL"   ·   key: "anon public" o "publishable" key
   Aquesta clau és pública per disseny: la seguretat la donen les funcions i
   els permisos de supabase/esquema.sql. NO hi posis mai la "service_role"/"secret" key.
   Si es deixa buit, la web funciona en mode local (dades només al navegador). */
const SUPABASE = { url: 'https://koangnejgknosqcwwntw.supabase.co', key: 'sb_publishable_lD3mHYY2a6KuxF61vl1Znw_CHSURvCx' };
