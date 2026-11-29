# NuggetApp 🐾 · Guía de despliegue

App web móvil para administrar las finanzas compartidas del hogar (Beatriz, Pablo y Juan), con Nugget, el gato de la familia, como mascota.
Frontend estático en **Netlify**, base de datos y usuarios en **Supabase**, lectura de comprobantes con **Claude o ChatGPT**.

```
app/                  ← sitio (lo que publica Netlify)
  index.html, styles.css, config.js, js/…, vendor/supabase.js
netlify/functions/    ← funciones seguras: ai, indicadores, notificar
netlify/lib/auth.mjs  ← verificación de sesión y membresía
supabase/schema.sql   ← tablas, reglas RLS, triggers, storage
netlify.toml          ← build + cabeceras de seguridad
```

## 0. Probar sin instalar nada (modo demo)
Haz doble clic en `app/index.html` (se abre en el navegador) **o** despliega en Netlify sin configurar Supabase.

> La app carga `js/app.bundle.js`, que reúne en un solo archivo todo el código de `js/` (así funciona también al abrirla con doble clic).
> Si modificas algún archivo de `js/`, regenera el paquete con:
> `npx esbuild app/js/app.js --bundle --format=iife --target=es2020 --outfile=app/js/app.bundle.js`
Con `config.js` vacío la app usa datos de ejemplo guardados en el navegador. Usuarios: `beatriz@demo.cl`, `pablo@demo.cl`, `juan@demo.cl` · clave `demo1234`.

## 1. Supabase
1. Crea un proyecto en supabase.com (región São Paulo es la más cercana).
2. **SQL Editor → New query** → pega todo `supabase/schema.sql` → **Run**.
3. **Authentication → Sign In / Providers → Email**: deja **activados** *"Allow new users to sign up"* y *"Confirm email"*. Cualquiera con el enlace puede crear una cuenta, pero **no ve nada** hasta que el administrador la aprueba.
4. **Tu cuenta de administrador** (una sola vez): crea tu usuario en **Authentication → Users → Add user** (marca *Auto Confirm User*) y en una nueva query ejecuta:
   ```sql
   insert into public.miembros (id, nombre, email, color, rol)
   select id, 'Juan', email, 2, 'admin' from auth.users where email = 'jjqestevez@ourland.cl'
   on conflict (id) do update set rol = 'admin', activo = true;
   ```
5. **Los demás integrantes** entran al enlace de la app, tocan **"Solicitar acceso"** y crean su cuenta. Confirman su correo, ingresan, y a ti te llega la solicitud (correo + pestaña **Aprobar**). Al aprobarla, quedan como integrantes. Desde **Configuración → Integrantes y accesos** puedes desactivar o reactivar a cualquiera.
6. **Authentication → URL Configuration**: en *Site URL* y en *Redirect URLs* pon la URL de Netlify (la usan el correo de confirmación de cuenta y el de "olvidé mi contraseña"). El correo que trae Supabase de fábrica permite pocos envíos por hora; para más, configura tu propio SMTP en *Authentication → Emails → SMTP Settings* (puede ser el mismo Resend).
7. Recomendado: **Authentication → Multi-Factor** activa TOTP.
8. Copia la **Project URL** (Settings → Data API) y la **Publishable key** `sb_publishable_…` (Settings → API Keys). También sirve la antigua *anon key* `eyJ…`.

## 2. Configurar la app
Edita `app/config.js`:
```js
SUPABASE_URL: 'https://TU-PROYECTO.supabase.co',
SUPABASE_ANON_KEY: 'sb_publishable_...',
```
La publishable key es pública por diseño; la protección real son las políticas RLS. **Nunca** pongas aquí la secret key (`sb_secret_…`) ni las API keys de IA.

## 3. Netlify
1. Sube esta carpeta a un repositorio privado de GitHub y conéctalo en Netlify (o arrastra la carpeta en *Deploys*).
   Netlify lee `netlify.toml`: publica `app/` y despliega las funciones.
2. **Site configuration → Environment variables**:

| Variable | Obligatoria | Para qué |
|---|---|---|
| `SUPABASE_URL` | Sí | Verificar sesiones en las funciones |
| `SUPABASE_ANON_KEY` | Sí | La publishable key `sb_publishable_…` (o la antigua anon key) |
| `ANTHROPIC_API_KEY` | Una de las dos | Leer comprobantes con Claude |
| `OPENAI_API_KEY` | Una de las dos | Leer comprobantes con ChatGPT |
| `AI_MODEL_ANTHROPIC` | No | Modelo por defecto (ej. `claude-haiku-5-5`) |
| `AI_MODEL_OPENAI` | No | Modelo por defecto (ej. `gpt-4o-mini`) |
| `BCCH_TOKEN` o `BCCH_USER` + `BCCH_PASS` | Recomendado | UF y dólar oficiales del Banco Central (registro gratis en si3.bcentral.cl). Sin esto se usa mindicador.cl |
| `RESEND_API_KEY` + `NOTIFY_FROM` | Para correos | Avisos y recordatorios por correo (resend.com, plan gratis). Ej.: `Finanzas Hogar <hogar@tudominio.cl>` |
| `VAPID_PUBLIC_KEY` + `VAPID_PRIVATE_KEY` | Para notificaciones al teléfono | Claves Web Push. Se generan con `npx web-push generate-vapid-keys`. Opcional `VAPID_SUBJECT` (ej. `mailto:tu@correo.cl`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Para recordatorios, avisos de acceso y notificaciones | La usan **solo** las funciones del servidor (`recordatorios`, `acceso`, `notificar`) (avisar al administrador de nuevas solicitudes y al solicitante cuando se resuelven). Es la **Secret key** `sb_secret_…` de Supabase → Settings → API Keys (o la antigua service_role). **Nunca** la pongas en `config.js` |

3. Vuelve a desplegar tras cargar las variables. Pon límites de gasto mensual en la consola de Anthropic/OpenAI.

## 4. Instalar en el celular
Abre la URL en Safari/Chrome → *Compartir → Agregar a pantalla de inicio*. Funciona como app.

## Capas de seguridad incluidas
- **RLS en todas las tablas**: solo los miembros activos leen o escriben; cada uno solo puede crear ingresos, votos y gastos a su nombre.
- **Reglas en la base de datos (no solo en la app)**: un costo o préstamo no puede marcarse como "aprobado" sin la unanimidad de su ronda, sin ser emergencia o sin plazo tácito vencido; el flag de emergencia no se puede cambiar después; los meses cerrados quedan bloqueados; el historial es inmutable.
- **API keys solo en el servidor**: la IA se llama desde una función de Netlify que verifica la sesión de Supabase y la membresía, valida el tipo y tamaño del archivo y limita a 40 lecturas/hora por persona.
- **Política CSP estricta**: solo se ejecuta código del propio sitio (sin CDNs ni scripts en línea); la librería de Supabase va incluida en `vendor/`. Además HSTS, anti-iframe (clickjacking), `nosniff`, sin referrer y permisos del navegador al mínimo.
- **Todo texto se escapa** antes de mostrarse (previene inyección de código).
- **Archivos**: se verifica la firma real del archivo (no solo la extensión); las fotos se recodifican en el teléfono, lo que elimina metadatos como el GPS y contenido incrustado. Bucket privado con URLs firmadas de 2 minutos.
- **En el dispositivo**: PIN con PBKDF2 (210.000 iteraciones), se borra tras 5 intentos fallidos; autobloqueo por inactividad; límite de intentos de login; opción "no recordarme".

## Cómo funciona el reparto
1. Cada costo se reparte entre sus beneficiarios en proporción a los ingresos líquidos del mes.
2. **Piso de equidad**: si con eso alguien que gana más termina con menos dinero libre que alguien que gana menos, se nivela el dinero libre entre ellos.
   Dinero libre = ingreso − compromisos personales declarados − aporte.
3. Los gastos anuales o semestrales (patentes, veterinario) se **provisionan** mes a mes hacia la cuenta común.
4. El balance suma pagos, depósitos a la cuenta común, gastos hechos por otro, préstamos (desembolso y cuotas) y saldos arrastrados, y propone las transferencias mínimas.
5. El último día del mes se cierra en uno de dos modos: **Liquidar** (se hacen las transferencias) o **Arrastrar** (los saldos pasan al mes siguiente).

## Recordatorios automáticos
La función `netlify/functions/recordatorios.mjs` corre **cada hora** y Nugget insiste por **correo y notificación al teléfono** a quien tenga algo pendiente. Nunca envía entre las 22:00 y las 08:00 (hora de Chile).

- **Aprobaciones:** si te falta votar un costo o préstamo (o, si eres administrador, aprobar una solicitud de acceso), te recuerda cada **N horas** hasta que lo hagas. N se ajusta en Configuración → Reglas del hogar (por defecto 6).
- **Saldos (una vez al día):** cuando se cierra un mes en modo *Liquidar*, cada transferencia queda registrada:
  1. *Pendiente* → quien paga recibe un recordatorio diario hasta que toca **"Ya transferí"**.
  2. *Por confirmar* → quien recibe recibe un recordatorio diario hasta que toca **"Confirmar recibido"** o **"No me llegó"**.
  3. *Pagada* → se acaban los recordatorios.
- **Ingresos:** los días 25 y el último de cada mes, a quien aún no registra ingresos del mes.
- **Recordar ahora:** el administrador puede disparar los recordatorios al momento (a todos o a una persona) desde Configuración → Recordatorios. Ignora el horario de silencio.
- Se pueden apagar en Configuración → Reglas del hogar → "Recordatorios automáticos".

Revisión: Netlify → Logs → Functions → `recordatorios`.

## Chat y notificaciones
- **Chat familiar** (pestaña Chat): conversación de toda la familia y mensajes privados entre dos personas, en tiempo real. Nugget publica en el chat familiar los avisos importantes (costo nuevo, emergencia, préstamo, rechazo, cierre de mes).
- **Notificaciones al teléfono:** cada persona las activa en Configuración → Notificaciones en el teléfono (puede elegir chat y/o avisos y enviarse una prueba).
  - **iPhone:** primero *Safari → Compartir → Agregar a pantalla de inicio* y abrir NuggetApp desde ese ícono (iOS 16.4 o superior).
  - **Android/computador:** basta con aceptar el permiso del navegador.

## Mantenimiento
- Supabase gratis **pausa el proyecto tras 7 días sin uso**: usarlo seguido lo evita. Para algo crítico conviene el plan Pro.
- El plan gratis no tiene respaldos automáticos: usa *Configuración → Descargar respaldo* cada mes.
