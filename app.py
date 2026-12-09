"""giallpro by lologiambo — free, open AI personal assistant.

Backend: serves the single-page frontend and proxies chat requests to any
OpenAI-compatible LLM endpoint. Works out of the box with a free key-less
endpoint (Pollinations), and scales with a free-tier API key if you set one.
"""
from __future__ import annotations

import asyncio
import json
import os
import re
from pathlib import Path
from typing import Any, AsyncIterator

import httpx
from fastapi import FastAPI, Request
from fastapi.responses import FileResponse, JSONResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"


def _load_dotenv(path: Path) -> None:
    """Load KEY=VALUE pairs from a local .env file (never committed)."""
    if not path.exists():
        return
    for raw in path.read_text().splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


_load_dotenv(BASE_DIR / ".env")

# Any OpenAI-compatible endpoint works. Default is free and needs no API key.
# For production scale, set GIALPRO_LLM_API_KEY (almost every provider has a
# free tier: Pollinations, Groq, Google Gemini's OpenAI-compat API, OpenRouter...).
LLM_URL = os.getenv("GIALPRO_LLM_URL", "https://text.pollinations.ai/openai")
LLM_MODEL = os.getenv("GIALPRO_LLM_MODEL", "openai")
LLM_API_KEY = os.getenv("GIALPRO_LLM_API_KEY", "")

# Supabase: login con Google + sincronización de datos. La anon key es pública
# por diseño; la protección real la dan las políticas RLS de la tabla.
SUPABASE_URL = os.getenv("SUPABASE_URL", "").strip()
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY", "").strip()
GOOGLE_SCOPES = os.getenv("GIALPRO_GOOGLE_SCOPES", "").strip()

SYSTEM_PROMPT = (
    "Eres giallpro, el asistente personal con IA de lologiambo. Eres gratuito, "
    "cercano, directo y servicial. Ayudas a organizar la agenda, escribir y "
    "resumir textos, traducir, crear ideas, planificar rutinas y resolver tareas "
    "del día a día. Responde en el idioma del usuario, con claridad y formato "
    "Markdown cuando aporte valor. No inventes datos verificables; si no sabes "
    "algo, dilo."
)

MAX_MESSAGES = 40
MAX_CHARS = 24000
CHUNK_DELAY = float(os.getenv("GIALPRO_CHUNK_DELAY", "0.012"))

app = FastAPI(title="giallpro by lologiambo", docs_url=None, redoc_url=None)


class ProviderError(Exception):
    pass


class RateLimitError(ProviderError):
    pass


@app.get("/api/health")
async def health() -> dict[str, Any]:
    return {"status": "ok", "app": "giallpro", "free": True}


@app.get("/api/models")
async def models() -> dict[str, Any]:
    return {"default": LLM_MODEL, "provider": LLM_URL, "has_key": bool(LLM_API_KEY)}


@app.get("/api/config")
async def config() -> dict[str, Any]:
    return {
        "supabaseUrl": SUPABASE_URL,
        "supabaseAnonKey": SUPABASE_ANON_KEY,
        "googleEnabled": bool(SUPABASE_URL and SUPABASE_ANON_KEY),
        "googleScopes": GOOGLE_SCOPES,
    }


def _clean_messages(raw: Any) -> list[dict[str, str]]:
    if not isinstance(raw, list):
        return []
    cleaned: list[dict[str, str]] = []
    for item in raw[-MAX_MESSAGES:]:
        if not isinstance(item, dict):
            continue
        role = item.get("role")
        content = item.get("content")
        if role not in ("user", "assistant") or not isinstance(content, str):
            continue
        content = content.strip()[:MAX_CHARS]
        if content:
            cleaned.append({"role": role, "content": content})
    return cleaned


def _headers() -> dict[str, str]:
    headers = {"Content-Type": "application/json"}
    if LLM_API_KEY:
        headers["Authorization"] = f"Bearer {LLM_API_KEY}"
    return headers


async def _complete(
    messages: list[dict[str, str]], model: str, system_extra: str = ""
) -> str:
    system = SYSTEM_PROMPT + (f"\n\n{system_extra}" if system_extra else "")
    payload = {
        "model": model,
        "messages": [{"role": "system", "content": system}, *messages],
    }
    async with httpx.AsyncClient(timeout=httpx.Timeout(120.0, connect=20.0)) as client:
        resp = await client.post(LLM_URL, json=payload, headers=_headers())

    if resp.status_code in (402, 429):
        detail = ""
        try:
            detail = (resp.json().get("error") or {}).get("message", "")
        except Exception:
            pass
        raise RateLimitError(detail or f"HTTP {resp.status_code}")
    try:
        resp.raise_for_status()
    except httpx.HTTPStatusError as exc:
        raise ProviderError(f"HTTP {exc.response.status_code}") from exc

    try:
        data = resp.json()
        message = data["choices"][0]["message"]
        content = message.get("content") or ""
    except (ValueError, KeyError, IndexError) as exc:
        raise ProviderError("respuesta no válida del proveedor") from exc

    if not content.strip():
        raise ProviderError("respuesta vacía del proveedor")
    return content


def _tokens(text: str) -> list[str]:
    return re.findall(r"\S+\s*", text) or [text]


async def _emit(content: str) -> AsyncIterator[str]:
    for token in _tokens(content):
        yield f"data: {json.dumps({'delta': token}, ensure_ascii=False)}\n\n"
        if CHUNK_DELAY:
            await asyncio.sleep(CHUNK_DELAY)


@app.post("/api/chat")
async def chat(request: Request):
    try:
        body = await request.json()
    except Exception:
        return JSONResponse({"error": "JSON inválido"}, status_code=400)

    messages = _clean_messages(body.get("messages"))
    if not messages:
        return JSONResponse({"error": "Sin mensajes"}, status_code=400)
    model = body.get("model") or LLM_MODEL
    system_extra = body.get("system")
    system_extra = system_extra.strip()[:4000] if isinstance(system_extra, str) else ""

    async def event_stream():
        try:
            content = await _complete(messages, model, system_extra)
            async for chunk in _emit(content):
                yield chunk
        except RateLimitError:
            msg = (
                "El proveedor gratuito alcanzó su límite temporal (1 respuesta cada 45 s "
                "por IP). Espera un momento y vuelve a intentarlo, o configura una API "
                "key gratuita en el servidor con GIALPRO_LLM_API_KEY."
            )
            yield f"data: {json.dumps({'error': msg}, ensure_ascii=False)}\n\n"
        except ProviderError as exc:
            msg = f"No se pudo obtener respuesta de la IA ({exc}). Inténtalo de nuevo."
            yield f"data: {json.dumps({'error': msg}, ensure_ascii=False)}\n\n"
        except Exception:
            yield f"data: {json.dumps({'error': 'No se pudo contactar con la IA. Inténtalo de nuevo.'}, ensure_ascii=False)}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@app.get("/")
async def index():
    return FileResponse(STATIC_DIR / "index.html")


@app.get("/manifest.webmanifest")
async def manifest():
    return FileResponse(
        STATIC_DIR / "manifest.webmanifest",
        media_type="application/manifest+json",
    )


@app.get("/sw.js")
async def service_worker():
    return FileResponse(
        STATIC_DIR / "sw.js",
        media_type="application/javascript",
        headers={"Cache-Control": "no-cache", "Service-Worker-Allowed": "/"},
    )


@app.get("/favicon.ico", include_in_schema=False)
async def favicon():
    ico = STATIC_DIR / "icons" / "favicon.ico"
    if ico.exists():
        return FileResponse(ico, media_type="image/x-icon")
    return FileResponse(STATIC_DIR / "logo.svg", media_type="image/svg+xml")


app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", "12000")))
