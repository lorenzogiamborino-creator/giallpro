<div align="center">

<img src="static/logo.svg" width="96" alt="giallpro" />

# giallpro

**by lologiambo** · Tu asistente personal con IA, gratis para todos.

[![Abrir la app](https://img.shields.io/badge/%E2%96%B6%20Abrir%20la%20app-work--1-f7ce5b?style=for-the-badge&labelColor=0b0c0f)](https://work-1-mhwekukfytrpxosp.prod-runtime.all-hands.dev/)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Florenzogiamborino-creator%2Fgiallpro&project-name=giallpro&repository-name=giallpro&env=GIALPRO_LLM_URL,GIALPRO_LLM_MODEL,GIALPRO_LLM_API_KEY,SUPABASE_URL,SUPABASE_ANON_KEY&envDescription=Opcional:%20endpoint%20OpenAI-compatible,%20modelo%20y%20API%20key%20gratuita%20(p.%20ej.%20Gemini).%20Sin%20variables%20usa%20Pollinations.)

![Python](https://img.shields.io/badge/python-3.10%2B-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-instalable-5A0FC8)
![License](https://img.shields.io/badge/license-MIT-f7ce5b)

<sub>Chat · Buscar · Artefactos · Rutinas · Radar · Conectores · PWA instalable</sub>

</div>

---

> **Este repositorio contiene el código.** Para *usar* la app, abre el botón **Abrir la app** o despliégala en Vercel (1 clic). La página del repo solo muestra esta documentación.

## ▶️ Abrir la app

- **Demo en vivo:** <https://work-1-mhwekukfytrpxosp.prod-runtime.all-hands.dev/> *(temporal)*
- **Tu dominio corto en Vercel:** pulsa **Deploy with Vercel** y el proyecto quedará en `https://giallpro.vercel.app` (o `tu-proyecto.vercel.app`).

**¿Dónde está el chat?** Al abrir la app, el chat es la caja de abajo: escribe y pulsa Enter. Las funciones están en la barra lateral izquierda y, en el inicio, como botones bajo las sugerencias. En móvil, abre el menú con **☰**.

## 📸 Capturas

![Inicio de giallpro](docs/preview.png)
![Chat con personalidad Coach y bloque de código](docs/chat.png)

## ✨ Funciones

- **Chat con IA en streaming** y historial guardado en tu navegador.
- **Personalidades**: General, Coach, Código, Creativo y Estudio (se envían como *system prompt*).
- **Regenerar** la última respuesta sin duplicar el mensaje del usuario.
- **Descargar** la conversación completa o una respuesta suelta en Markdown.
- **Bloques de código** con etiqueta de lenguaje y botón **Copiar**.
- **Buscar** en conversaciones y artefactos, con **resaltado** de coincidencias.
- **Artefactos**: guarda respuestas como documentos, descárgalos o expórtalos a JSON.
- **Rutinas**: tareas manuales, diarias o semanales; se ejecutan al abrir la app.
- **Radar**: sugerencias proactivas generadas por la IA.
- **Conectores**: panel de WhatsApp, Gmail, Calendar, Drive y Contactos (estado local, listo para OAuth propio).
- **PWA instalable**: manifest, iconos, modo *standalone* y service worker con shell offline.
- **Dictado por voz** y **adjuntar archivos de texto** como contexto.
- **Atajos**: `Ctrl/Cmd+K` buscar, `/` enfocar el chat, `Esc` cerrar el menú.
- **Enlaces directos**: `?new=1`, `?view=search&q=coach`, `?persona=code`.
- **Animaciones y microinteracciones** con respeto a `prefers-reduced-motion`.
- **100% gratis y sin registro**. Tus datos viven en tu navegador.
- **Cuenta con Google + Supabase (opcional)**: chats, artefactos, rutinas, radar y conectores en la nube, con RLS por usuario.
- **Tres temas**: Noche (dorado), Marfil (claro) y Neón (cian/violeta), con persistencia y sincronización.

## 🌐 Demo pública (GitHub Pages)

<https://lorenzogiamborino-creator.github.io/giallpro/>

- Es la misma app en modo estático: chats, artefactos, rutinas, radar, temas y conectores funcionan en el navegador.
- El chat usa Pollinations gratis cuando no hay backend (`/api/chat`).
- La cuenta también funciona aquí: abre **Conectar → Cuenta y nube**, pega la URL y la anon key de tu proyecto Supabase y pulsa **Guardar y activar**. Después entra con Google o con un enlace por email.
- Para regenerar la carpeta `docs/` después de cambiar `static/`: `python3 scripts/build_pages.py`.

## 🚀 Desplegar en Vercel (recomendado)

El repo ya incluye lo necesario para Vercel:

- `api/chat.js` → **Edge Function** con streaming SSF hacia cualquier endpoint OpenAI-compatible.
- `api/health.js`, `api/models.js`.
- `vercel.json` → rewrites de `/`, `/manifest.webmanifest`, `/sw.js`, `/favicon.ico`.
- `static/` → SPA, iconos, logo y manifest.

**Pasos**

1. Entra en <https://vercel.com/new> e importa `lorenzogiamborino-creator/giallpro`.
2. Framework preset: **Other**. Sin build command. Output: déjalo vacío.
3. (Opcional, recomendado) Variables de entorno:
   - `GIALPRO_LLM_URL` = `https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`
   - `GIALPRO_LLM_MODEL` = `gemini-flash-latest`
   - `GIALPRO_LLM_API_KEY` = tu clave gratuita de Gemini
4. **Deploy**. Si el proyecto se llama `giallpro`, el dominio será `https://giallpro.vercel.app`.

> Sin variables de entorno funciona igual con Pollinations (sin clave, límite ~45 s por IP). Con Gemini la experiencia es mucho más rápida y fiable.

### CLI

```bash
npm i -g vercel
vercel link          # conecta el repo
vercel env add GIALPRO_LLM_API_KEY
vercel --prod
```

## 🔐 Cuenta con Google + Supabase (opcional)

giallpro funciona sin cuenta, pero si activas Supabase podrás **entrar con Google** y **guardar chats, artefactos, rutinas, radar y conectores en la nube**, sincronizados entre dispositivos.

### 1. Crear el proyecto y la tabla

1. Crea un proyecto gratis en <https://supabase.com>.
2. Abre **SQL Editor → New query**, pega el contenido de [`supabase/schema.sql`](supabase/schema.sql) y pulsa **Run**.
   Crea `giallpro_state` con **RLS**: cada usuario solo puede leer y escribir su propia fila.

### 2. Activar Google

1. En **Google Cloud Console** crea un **OAuth client** de tipo *Web application*:
   - *Authorized JavaScript origins*: `http://localhost:12000`, `https://giallpro.vercel.app` (y tu dominio real).
   - *Authorized redirect URI*: `https://<TU-REF>.supabase.co/auth/v1/callback`.
2. En Supabase → **Authentication → Providers → Google**: activa el proveedor y pega el Client ID y el Client Secret.
3. En Supabase → **Authentication → URL Configuration**:
   - **Site URL**: `https://giallpro.vercel.app`
   - **Redirect URLs**: `http://localhost:12000/**` y `https://giallpro.vercel.app/**`.

> Mientras la app de Google esté en modo *Testing*, añade tu correo en **Test users** para poder entrar.

### 3. Activar desde la app (recomendado)

Abre **Conectar → Cuenta y nube**, pega la **URL del proyecto** y la **anon public key** y pulsa **Guardar y activar**. Se guardan en `localStorage` y funcionan también en la demo de GitHub Pages, sin tocar código ni reiniciar nada.

Si prefieres configurarlo por entorno:

```bash
SUPABASE_URL=https://<TU-REF>.supabase.co
SUPABASE_ANON_KEY=<anon public key>
```

- En local: añádelas a `.env` y reinicia `python3 app.py`.
- En Vercel: **Project → Settings → Environment Variables** y vuelve a desplegar.

> La **anon key** es pública por diseño; la seguridad la aportan las políticas RLS. **Nunca** pongas la `service_role` en el frontend.

### 4. Entrar con email (sin Google)

Si todavía no has activado Google, en **Cuenta y nube** escribe tu correo y pulsa **Enviar enlace**. Supabase envía un enlace mágico; al abrirlo vuelves a giallpro con la sesión iniciada. Revisa spam. Para producción configura SMTP en Supabase → Authentication → Emails.

### 5. Qué se sincroniza

- Conversaciones y mensajes, artefactos, rutinas, radar, conectores y personalidad.
- Al entrar por primera vez se **fusionan** los datos locales con los de la nube (los chats se deduplican por `id` y se conserva el que más mensajes tiene).
- `localStorage` sigue siendo la caché offline: si cierras sesión o no hay red, todo sigue funcionando en local.
- Cada cambio se guarda con *debounce* (~1 s) y puedes forzar **Sincronizar ahora** desde **Conectar → Cuenta y nube**.

### 6. Conectores

Los conectores se pueden activar **sin cuenta** y se guardan en `localStorage`. Con la sesión iniciada, su estado se sincroniza en tu cuenta. El botón **Probar conexiones** consulta tus datos reales de Gmail, Calendar, Drive y Contactos usando el token de Google. Para **leer datos reales** de Gmail, Calendar, Drive o Contactos:

1. Activa las APIs correspondientes en Google Cloud.
2. Añade los scopes a `GIALPRO_GOOGLE_SCOPES` (separados por espacios), por ejemplo:
   `https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/calendar.readonly`
3. Tras el login, `GiallproCloud.getProviderToken()` devuelve el token de Google para llamar a esas APIs (mejor desde tu backend).

### Solución de problemas

- **“Supabase sin configurar”**: abre **Conectar → Cuenta y nube**, pega la URL y la anon key, o define `SUPABASE_URL`/`SUPABASE_ANON_KEY` y reinicia el servidor.
- **“La anon key no pertenece a ese proyecto”**: copia la clave de **Project Settings → API** del mismo proyecto que la URL.
- **Google no abre o da error**: revisa que el proveedor esté activo en Supabase y que el redirect URI sea exactamente `https://<ref>.supabase.co/auth/v1/callback`. Mientras tanto usa el enlace por email.
- **“No se pudo cargar la nube”**: no ejecutaste `supabase/schema.sql` o falta la política RLS.
- **No aparece la cuenta**: activa el proveedor Google en Supabase → Authentication → Providers.


## 💻 Ejecutar en local

```bash
git clone https://github.com/lorenzogiamborino-creator/giallpro.git
cd giallpro
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env     # edita y pon tu clave (opcional)
python3 app.py           # http://localhost:12000
```

`.env` (no se sube al repo):

```bash
GIALPRO_LLM_URL=https://generativelanguage.googleapis.com/v1beta/openai/chat/completions
GIALPRO_LLM_MODEL=gemini-flash-latest
GIALPRO_LLM_API_KEY=tu-clave
```

## 🐳 Docker

```bash
docker build -t giallpro .
docker run --rm -p 12000:12000 --env-file .env giallpro
```

## 🧠 Cómo funciona

```
static/index.html ── SPA (sin frameworks)
static/app.js     ── estado, Markdown, streaming, PWA, atajos
static/styles.css ── diseño oscuro + animaciones
app.py            ── FastAPI: estáticos + /api/chat (streaming SSE)
api/*.js          ── Edge Functions para Vercel (mismo contrato)
```

El frontend habla con `POST /api/chat` (`messages` + `system` opcional). El backend añade su *system prompt* y hace streaming SSE con deltas. Cualquier proveedor compatible con OpenAI sirve (Gemini, Groq, OpenRouter, Pollinations…).

## 🔐 Privacidad y seguridad

- Conversaciones, artefactos y rutinas se guardan **solo en `localStorage`** mientras no inicies sesión.
- Si entras con Google, se sincronizan en **tu proyecto de Supabase** con RLS: solo tu usuario puede leerlos.
- `.env` y `.env.example` están preparados para no filtrar claves; `.env` está en `.gitignore`.
- La API key se usa **solo en el servidor/Edge**; nunca llega al navegador.
- Los conectores son un panel de estado: para sincronización real hacen falta credenciales OAuth en tu backend.

## 🗺️ Roadmap

- OAuth real para Gmail/Calendar/Drive.
- Planificador 24/7 de rutinas en servidor.
- Exportar/importar copia de seguridad completa.
- Llamadas de voz y respuestas habladas.
- App móvil nativa y traducción multi-idioma.

## 📄 Licencia

MIT. Proyecto **original** inspirado en la idea de “asistente personal con IA”. No está afiliado, asociado ni respaldado por Zapia ni por ninguna otra marca. Todo el código, el diseño y la identidad visual son propios.

Hecho con cariño por **lologiambo**.
