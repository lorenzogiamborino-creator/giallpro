# giallpro — by lologiambo

**Asistente personal con IA, gratis para todos.** Una app de chat con todo lo que necesitas para organizar tu día, crear contenido y automatizar lo repetido. Interfaz oscura, marca propia y **sin registro, sin pagos y sin llaves de API**.

> giallpro es un proyecto original inspirado en la idea de "asistente personal con IA". No está afiliado, asociado ni respaldado por Zapia ni por ninguna otra marca. Todo el código, el diseño y la identidad visual son originales.

## Funciones

- **Chat con IA** en streaming, con historial de conversaciones guardado en tu navegador.
- **Buscar** en conversaciones y artefactos guardados.
- **Artefactos**: guarda cualquier respuesta como documento reutilizable (copiar / eliminar).
- **Rutinas**: crea tareas recurrentes (manual / diaria / semanal) y ejecútalas con un clic. Las rutinas diarias/semanales pendientes se ejecutan al abrir la app.
- **Radar**: sugerencias proactivas generadas por la IA.
- **Conectar**: panel de conectores (WhatsApp, Gmail, Google Calendar, Drive, Contactos) listo para engancharse a un backend OAuth propio.
- **Dictado por voz** (Web Speech API) y **adjuntar archivos de texto** como contexto.
- **100% gratis**: usa un endpoint de IA gratuito y sin API key (Pollinations, formato OpenAI) desde el backend.

## Cómo funciona la IA gratuita

El backend (`app.py`) expone `POST /api/chat` y hace streaming hacia **cualquier endpoint compatible con OpenAI**. Hay dos formas de configurarlo:

**Opción A — sin clave (por defecto):** `https://text.pollinations.ai/openai`. Es gratis y no pide API key, pero limita a ~1 respuesta cada 45 s por IP.

**Opción B — recomendada (capa gratuita de Google Gemini):**

```bash
# crea un archivo .env (NO se sube al repo, ya está en .gitignore)
GIALPRO_LLM_URL=https://generativelanguage.googleapis.com/v1beta/openai/chat/completions
GIALPRO_LLM_MODEL=gemini-flash-latest
GIALPRO_LLM_API_KEY=tu-clave-de-gemini
```

El backend carga automáticamente `.env` al arrancar. También puedes usar variables de entorno normales. Sirve cualquier proveedor compatible (Groq, OpenRouter, Pollinations con clave, etc.):

```bash
export GIALPRO_LLM_URL="https://tu-proveedor/v1/chat/completions"
export GIALPRO_LLM_MODEL="tu-modelo"
export GIALPRO_LLM_API_KEY="..."   # opcional
```

Nunca subas tu `.env` real ni tu clave al repositorio: usa `.env.example` como plantilla.

## Ejecutar en local

```bash
pip install -r requirements.txt
PORT=12000 python app.py
# abre http://localhost:12000
```

## Desplegar

Es una app FastAPI + estáticos. Sirve en cualquier host que ejecute Python:

- **Render / Railway / Fly.io**: comando `uvicorn app:app --host 0.0.0.0 --port $PORT`.
- **Docker** (opcional): `pip install -r requirements.txt` y arranca `app.py`.
- **Vercel/Netlify**: no aplica directamente porque hay proxy de streaming; usa un host con Python.

## Estructura

```
app.py              Backend FastAPI + proxy de IA con streaming
static/index.html   Interfaz (SPA)
static/styles.css   Diseño (tema oscuro, acento dorado)
static/app.js       Lógica: chat, artefactos, rutinas, radar, conectores, búsqueda
static/logo.svg     Logo original de giallpro
```

## Privacidad

Tus conversaciones, artefactos y rutinas se guardan **solo en el almacenamiento local de tu navegador** (`localStorage`). Nada se envía a un servidor propio más allá del texto que mandas al proveedor de IA para generar la respuesta.

## Sobre los conectores

El panel **Conectar** guarda el estado de cada conector localmente. Para sincronización real con WhatsApp/Gmail/Calendar/Drive se necesitan credenciales OAuth y endpoints propios; la interfaz ya está preparada para engancharlos.

## Licencia

MIT — ver [LICENSE](LICENSE).

Hecho con cariño por **lologiambo**.
