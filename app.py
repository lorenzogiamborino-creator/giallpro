"""giallpro by lologiambo — free, open AI personal assistant.

Backend: serves the single-page frontend and proxies chat requests to any
OpenAI-compatible LLM endpoint. Works out of the box with a free key-less
endpoint (Pollinations), and scales with a free-tier API key if you set one.
"""
from __future__ import annotations

import asyncio
import hashlib
import hmac
import json
import os
import re
import secrets
import time
import urllib.parse
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, AsyncIterator

import httpx
from fastapi import BackgroundTasks, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse, PlainTextResponse, StreamingResponse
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
SUPABASE_URL = os.getenv("SUPABASE_URL", "").strip().rstrip("/")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY", "").strip()
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()
GOOGLE_SCOPES = os.getenv("GIALPRO_GOOGLE_SCOPES", "").strip()

# WhatsApp Cloud API (Meta). El backend recibe el webhook y responde en nombre
# de cada usuario vinculado. Sin estas variables la app sigue funcionando.
WHATSAPP_TOKEN = os.getenv("WHATSAPP_TOKEN", "").strip()
WHATSAPP_PHONE_NUMBER_ID = os.getenv("WHATSAPP_PHONE_NUMBER_ID", "").strip()
WHATSAPP_VERIFY_TOKEN = os.getenv("WHATSAPP_VERIFY_TOKEN", "").strip()
WHATSAPP_APP_SECRET = os.getenv("WHATSAPP_APP_SECRET", "").strip()
WHATSAPP_DISPLAY_NUMBER = os.getenv("WHATSAPP_DISPLAY_NUMBER", "").strip()
WHATSAPP_API_VERSION = os.getenv("WHATSAPP_API_VERSION", "v20.0").strip()
PUBLIC_APP_URL = os.getenv("GIALPRO_PUBLIC_URL", "https://lorenzogiamborino-creator.github.io/giallpro/").strip()
if PUBLIC_APP_URL and not PUBLIC_APP_URL.endswith("/"):
    PUBLIC_APP_URL += "/"
WHATSAPP_ENABLED = bool(
    SUPABASE_URL
    and SUPABASE_ANON_KEY
    and SUPABASE_SERVICE_ROLE_KEY
    and WHATSAPP_TOKEN
    and WHATSAPP_PHONE_NUMBER_ID
)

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

# La app puede servirse desde este backend o desde otro origen (por ejemplo,
# GitHub Pages). Las rutas de WhatsApp exigen un token de Supabase, así que
# permitir CORS no da acceso a datos de nadie.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept"],
    max_age=86400,
)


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
        "whatsappEnabled": WHATSAPP_ENABLED,
        "whatsappNumber": WHATSAPP_DISPLAY_NUMBER,
        "whatsappAppUrl": PUBLIC_APP_URL,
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
    async with httpx.AsyncClient(timeout=httpx.Timeout(float(os.getenv("GIALPRO_LLM_TIMEOUT", "20")), connect=8.0)) as client:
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


async def _complete_pollinations(messages: list[dict[str, str]], system_extra: str = "") -> str:
    payload = {
        "model": "openai",
        "messages": ([{"role": "system", "content": SYSTEM_PROMPT + (f"\n\n{system_extra}" if system_extra else "")}] + messages),
    }
    async with httpx.AsyncClient(timeout=httpx.Timeout(70.0, connect=15.0)) as client:
        resp = await client.post("https://text.pollinations.ai/openai", json=payload)
    if resp.status_code >= 400:
        raise ProviderError(f"fallback HTTP {resp.status_code}")
    try:
        content = resp.json()["choices"][0]["message"].get("content") or ""
    except (ValueError, KeyError, IndexError) as exc:
        raise ProviderError("respuesta no válida del fallback") from exc
    if not content.strip():
        raise ProviderError("respuesta vacía del fallback")
    return content


async def _generate(messages: list[dict[str, str]], model: str, system_extra: str = "") -> str:
    global _llm_down_until
    if time.time() < _llm_down_until:
        return await _complete_pollinations(messages, system_extra)
    try:
        return await _complete(messages, model, system_extra)
    except (httpx.TimeoutException, httpx.ConnectError) as primary:
        _llm_down_until = time.time() + 300
        try:
            return await _complete_pollinations(messages, system_extra)
        except Exception:
            raise primary
    except Exception as primary:
        try:
            return await _complete_pollinations(messages, system_extra)
        except Exception:
            raise primary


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
            content = await _generate(messages, model, system_extra)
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


# ---------------------------------------------------------------------------
# WhatsApp Cloud API
# ---------------------------------------------------------------------------
# Cada teléfono se vincula a un único usuario de Supabase con un código de un
# solo uso. El backend usa la service_role key y nunca devuelve teléfonos ni
# datos de otras personas al navegador.

WA_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
_wa_link_hits: dict[str, list[float]] = defaultdict(list)
_wa_message_hits: dict[str, list[float]] = defaultdict(list)
_wa_locks: dict[str, asyncio.Lock] = {}
_llm_down_until = 0.0


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _digits(value: str) -> str:
    return re.sub(r"\D", "", value or "")


def _mask_phone(phone: str) -> str:
    digits = _digits(phone)
    if len(digits) < 6:
        return "••••"
    return "+" + digits[:2] + " ••• ••• " + digits[-3:]


def _wa_link(code: str = "") -> str:
    digits = _digits(WHATSAPP_DISPLAY_NUMBER)
    if not digits:
        return ""
    text = "Hola, quiero vincular mi cuenta de giallpro. Código: " + code if code else "Hola, quiero usar giallpro."
    return "https://wa.me/" + digits + "?text=" + urllib.parse.quote(text)


def _whatsapp_missing() -> str:
    if not SUPABASE_URL:
        return "Falta SUPABASE_URL en el servidor."
    if not SUPABASE_ANON_KEY:
        return "Falta SUPABASE_ANON_KEY en el servidor."
    if not SUPABASE_SERVICE_ROLE_KEY:
        return "Falta SUPABASE_SERVICE_ROLE_KEY en el servidor."
    if not WHATSAPP_TOKEN or not WHATSAPP_PHONE_NUMBER_ID:
        return "Falta WHATSAPP_TOKEN o WHATSAPP_PHONE_NUMBER_ID en el servidor."
    return ""


def _rate_ok(bucket: dict[str, list[float]], key: str, limit: int, window: float) -> bool:
    now = time.time()
    hits = bucket[key]
    hits[:] = [t for t in hits if now - t < window]
    if len(hits) >= limit:
        return False
    hits.append(now)
    return True


def _sb_headers(prefer: str | None = None) -> dict[str, str]:
    headers = {
        "apikey": SUPABASE_SERVICE_ROLE_KEY,
        "Authorization": f"Bearer {SUPABASE_SERVICE_ROLE_KEY}",
        "Content-Type": "application/json",
    }
    if prefer:
        headers["Prefer"] = prefer
    return headers


async def _sb(
    method: str,
    table: str,
    *,
    params: dict[str, str] | None = None,
    body: Any = None,
    prefer: str | None = None,
) -> Any:
    if not SUPABASE_URL or not SUPABASE_SERVICE_ROLE_KEY:
        raise ProviderError("Supabase service_role no configurada")
    async with httpx.AsyncClient(timeout=25.0) as client:
        resp = await client.request(
            method,
            f"{SUPABASE_URL}/rest/v1/{table}",
            params=params,
            json=body,
            headers=_sb_headers(prefer),
        )
    if resp.status_code >= 400:
        raise ProviderError(f"supabase {resp.status_code}: {resp.text[:200]}")
    if not resp.content:
        return []
    try:
        return resp.json()
    except ValueError:
        return []


async def _supabase_user_id(request: Request) -> str:
    if not SUPABASE_URL or not SUPABASE_ANON_KEY:
        return ""
    header = request.headers.get("authorization", "")
    if not header.lower().startswith("bearer "):
        return ""
    token = header.split(" ", 1)[1].strip()
    if not token:
        return ""
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.get(
                f"{SUPABASE_URL}/auth/v1/user",
                headers={"apikey": SUPABASE_ANON_KEY, "Authorization": f"Bearer {token}"},
            )
    except httpx.HTTPError:
        return ""
    if resp.status_code != 200:
        return ""
    try:
        return str(resp.json().get("id") or "")
    except ValueError:
        return ""


async def _require_uid(request: Request) -> str:
    if not SUPABASE_URL or not SUPABASE_ANON_KEY:
        raise HTTPException(status_code=503, detail="Supabase no configurado")
    uid = await _supabase_user_id(request)
    if not uid:
        raise HTTPException(status_code=401, detail="Inicia sesión para continuar")
    return uid


def _wa_system_extra(data: dict[str, Any]) -> str:
    profile = data.get("profile") if isinstance(data.get("profile"), dict) else {}
    tones = {
        "cercano": "cercano y cálido",
        "profesional": "profesional y claro",
        "directo": "directo y breve",
        "divertido": "divertido y desenfadado",
    }
    langs = {
        "es": "español",
        "en": "inglés",
        "fr": "francés",
        "de": "alemán",
        "it": "italiano",
        "pt": "portugués",
    }
    bits: list[str] = []
    if profile.get("name"):
        bits.append(f"El usuario se llama {profile['name']}. Trátalo por su nombre cuando sea natural.")
    if tones.get(str(profile.get("tone"))):
        bits.append("Usa un tono " + tones[str(profile.get("tone"))] + ".")
    if langs.get(str(profile.get("language"))):
        bits.append("Responde en " + langs[str(profile.get("language"))] + " salvo que pida otro idioma.")
    if profile.get("about"):
        bits.append("Contexto sobre el usuario: " + str(profile["about"]))
    if profile.get("instructions"):
        bits.append("Instrucciones personales: " + str(profile["instructions"]))
    bits.append(
        "Estás respondiendo por WhatsApp: sé breve (máximo ~900 caracteres), "
        "sin tablas ni Markdown, con saltos de línea claros."
    )
    return "\n".join(bits)[:4000]


def _plain_text(text: str) -> str:
    text = re.sub(r"```[\s\S]*?```", " ", text)
    text = re.sub(r"`([^`]+)`", r"\1", text)
    text = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", text)
    text = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", text)
    text = re.sub(r"^[#>*\-]+\s*", "", text, flags=re.M)
    text = text.replace("**", "").replace("__", "").replace("*", "").replace("_", "")
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


async def _wa_send(phone: str, text: str) -> None:
    if not WHATSAPP_TOKEN or not WHATSAPP_PHONE_NUMBER_ID:
        return
    payload = {
        "messaging_product": "whatsapp",
        "to": phone,
        "type": "text",
        "text": {"preview_url": False, "body": text[:4096]},
    }
    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            resp = await client.post(
                f"https://graph.facebook.com/{WHATSAPP_API_VERSION}/{WHATSAPP_PHONE_NUMBER_ID}/messages",
                headers={"Authorization": f"Bearer {WHATSAPP_TOKEN}", "Content-Type": "application/json"},
                json=payload,
            )
        if resp.status_code >= 400:
            print("whatsapp send failed", resp.status_code)
    except httpx.HTTPError:
        print("whatsapp send failed (network)")


async def _wa_link_phone(phone: str, code: str) -> None:
    rows = await _sb(
        "GET",
        "giallpro_whatsapp_codes",
        params={"code": f"eq.{code}", "select": "user_id,expires_at"},
    )
    if not rows:
        await _wa_send(
            phone,
            "Ese código no es válido. Abre giallpro → Conectar → WhatsApp y genera uno nuevo.",
        )
        return
    try:
        expires = datetime.fromisoformat(str(rows[0]["expires_at"]).replace("Z", "+00:00"))
    except (KeyError, ValueError):
        expires = None
    if not expires or expires < _now():
        await _sb("DELETE", "giallpro_whatsapp_codes", params={"code": f"eq.{code}"})
        await _wa_send(phone, "Ese código ha caducado. Genera uno nuevo en giallpro → Conectar → WhatsApp.")
        return
    uid = str(rows[0]["user_id"])
    await _sb("DELETE", "giallpro_whatsapp_links", params={"user_id": f"eq.{uid}"})
    await _sb("DELETE", "giallpro_whatsapp_links", params={"phone": f"eq.{phone}"})
    await _sb(
        "POST",
        "giallpro_whatsapp_links",
        body={"phone": phone, "user_id": uid, "last_seen_at": _now().isoformat()},
        prefer="return=minimal",
    )
    await _sb("DELETE", "giallpro_whatsapp_codes", params={"code": f"eq.{code}"})
    await _wa_send(
        phone,
        "✅ Tu WhatsApp ya está vinculado a giallpro.\n\n"
        "Escríbeme cuando quieras. Puedes empezar con @giallpro o hablar directamente.\n"
        "Ejemplo: @giallpro organízame el día de mañana.",
    )


async def _wa_unlink_phone(phone: str) -> None:
    await _sb("DELETE", "giallpro_whatsapp_links", params={"phone": f"eq.{phone}"})
    await _wa_send(phone, "He desvinculado este WhatsApp. Puedes volver a vincularte desde giallpro → Conectar → WhatsApp.")


async def _handle_whatsapp_message(phone: str, text: str, wa_message_id: str) -> None:
    if _whatsapp_missing():
        return
    lock = _wa_locks.setdefault(phone, asyncio.Lock())
    async with lock:
        try:
            await _handle_whatsapp_message_locked(phone, text, wa_message_id)
        except ProviderError as exc:
            print("whatsapp handler error", str(exc)[:200])
            await _wa_send(phone, "No he podido acceder a tu cuenta ahora mismo. Inténtalo en unos segundos.")


async def _handle_whatsapp_message_locked(phone: str, text: str, wa_message_id: str) -> None:
    lower = text.strip().lower()
    link_match = re.match(r"^(?:@?giallpro[\s,:]+)?vincular\s+([a-z0-9]{4,12})\b", lower)
    unlink_match = re.match(r"^(?:@?giallpro[\s,:]+)?(desvincular|desconectar)\b", lower)
    if link_match or unlink_match:
        if not _rate_ok(_wa_link_hits, "wa:" + phone, 10, 900):
            return
    if link_match:
        await _wa_link_phone(phone, link_match.group(1).upper())
        return
    if unlink_match:
        await _wa_unlink_phone(phone)
        return

    rows = await _sb(
        "GET",
        "giallpro_whatsapp_links",
        params={"phone": f"eq.{phone}", "select": "user_id"},
    )
    if not rows:
        await _wa_send(
            phone,
            "Para usar giallpro por WhatsApp:\n"
            "1. Abre " + PUBLIC_APP_URL + "\n"
            "2. Inicia sesión.\n"
            "3. Entra en Conectar → WhatsApp y genera tu código.\n"
            "4. Envíame: vincular TUCODIGO",
        )
        return

    uid = str(rows[0]["user_id"])
    await _sb(
        "PATCH",
        "giallpro_whatsapp_links",
        params={"phone": f"eq.{phone}"},
        body={"last_seen_at": _now().isoformat()},
        prefer="return=minimal",
    )

    body = re.sub(r"^@?giallpro[\s,:]+", "", text, flags=re.I).strip()
    if not body:
        await _wa_send(phone, "Dime qué necesitas. Ejemplo: @giallpro resúmeme este texto o planifícame el día.")
        return
    if not _rate_ok(_wa_message_hits, phone, 20, 600):
        return

    if wa_message_id:
        seen = await _sb(
            "GET",
            "giallpro_whatsapp_messages",
            params={"wa_message_id": f"eq.{wa_message_id}", "select": "id"},
        )
        if seen:
            return

    await _sb(
        "POST",
        "giallpro_whatsapp_messages",
        body={
            "user_id": uid,
            "phone": phone,
            "wa_message_id": wa_message_id or None,
            "role": "user",
            "content": body[:4000],
        },
        prefer="return=minimal",
    )
    history_rows = await _sb(
        "GET",
        "giallpro_whatsapp_messages",
        params={
            "user_id": f"eq.{uid}",
            "select": "role,content",
            "order": "created_at.desc",
            "limit": "8",
        },
    )
    history = [
        {"role": row["role"], "content": row["content"]}
        for row in reversed(history_rows)
        if row.get("role") in ("user", "assistant") and row.get("content")
    ]

    data: dict[str, Any] = {}
    state_rows = await _sb("GET", "giallpro_state", params={"user_id": f"eq.{uid}", "select": "data"})
    if state_rows and isinstance(state_rows[0].get("data"), dict):
        data = state_rows[0]["data"]

    try:
        answer = await _generate(history or [{"role": "user", "content": body}], LLM_MODEL, _wa_system_extra(data))
    except (ProviderError, RateLimitError):
        answer = "Ahora mismo la IA está ocupada. Inténtalo de nuevo en unos segundos."
    answer = _plain_text(answer)[:3500].strip()
    if not answer:
        answer = "No he podido generar una respuesta. Inténtalo de nuevo."

    await _sb(
        "POST",
        "giallpro_whatsapp_messages",
        body={"user_id": uid, "phone": phone, "role": "assistant", "content": answer},
        prefer="return=minimal",
    )
    await _wa_send(phone, answer)


@app.post("/api/whatsapp/link-code")
async def whatsapp_link_code(request: Request) -> Any:
    uid = await _require_uid(request)
    missing = _whatsapp_missing()
    if missing:
        return JSONResponse({"enabled": False, "linked": False, "error": missing}, status_code=503)
    if not _rate_ok(_wa_link_hits, uid, 5, 3600):
        return JSONResponse({"enabled": True, "linked": False, "error": "Demasiados códigos. Espera un rato."}, status_code=429)

    linked = await _sb(
        "GET",
        "giallpro_whatsapp_links",
        params={"user_id": f"eq.{uid}", "select": "phone,linked_at"},
    )
    if linked:
        return {
            "enabled": True,
            "linked": True,
            "phone": _mask_phone(str(linked[0].get("phone", ""))),
            "linkedAt": linked[0].get("linked_at"),
            "number": WHATSAPP_DISPLAY_NUMBER,
            "waLink": _wa_link(),
        }

    await _sb("DELETE", "giallpro_whatsapp_codes", params={"user_id": f"eq.{uid}"})
    code = "".join(secrets.choice(WA_ALPHABET) for _ in range(6))
    expires = (_now() + timedelta(minutes=15)).isoformat()
    await _sb(
        "POST",
        "giallpro_whatsapp_codes",
        body={"code": code, "user_id": uid, "expires_at": expires},
        prefer="return=minimal",
    )
    return {
        "enabled": True,
        "linked": False,
        "code": code,
        "expiresAt": expires,
        "number": WHATSAPP_DISPLAY_NUMBER,
        "waLink": _wa_link(code),
    }


@app.get("/api/whatsapp/status")
async def whatsapp_status(request: Request) -> Any:
    uid = await _require_uid(request)
    missing = _whatsapp_missing()
    if missing:
        return {"enabled": False, "linked": False, "number": WHATSAPP_DISPLAY_NUMBER, "error": missing}
    linked = await _sb(
        "GET",
        "giallpro_whatsapp_links",
        params={"user_id": f"eq.{uid}", "select": "phone,linked_at"},
    )
    if linked:
        return {
            "enabled": True,
            "linked": True,
            "phone": _mask_phone(str(linked[0].get("phone", ""))),
            "linkedAt": linked[0].get("linked_at"),
            "number": WHATSAPP_DISPLAY_NUMBER,
        }
    return {
        "enabled": True,
        "linked": False,
        "number": WHATSAPP_DISPLAY_NUMBER,
        "waLink": _wa_link(),
    }


@app.post("/api/whatsapp/unlink")
async def whatsapp_unlink(request: Request) -> Any:
    uid = await _require_uid(request)
    missing = _whatsapp_missing()
    if missing:
        return JSONResponse({"linked": False, "error": missing}, status_code=503)
    await _sb("DELETE", "giallpro_whatsapp_links", params={"user_id": f"eq.{uid}"})
    await _sb("DELETE", "giallpro_whatsapp_codes", params={"user_id": f"eq.{uid}"})
    return {"linked": False}


@app.get("/api/whatsapp/webhook")
async def whatsapp_verify(request: Request) -> Any:
    params = request.query_params
    if (
        WHATSAPP_VERIFY_TOKEN
        and params.get("hub.mode") == "subscribe"
        and params.get("hub.verify_token") == WHATSAPP_VERIFY_TOKEN
    ):
        return PlainTextResponse(params.get("hub.challenge", ""))
    raise HTTPException(status_code=403, detail="Verificación fallida")


@app.post("/api/whatsapp/webhook")
async def whatsapp_webhook(request: Request, background: BackgroundTasks) -> Any:
    if not WHATSAPP_APP_SECRET:
        return JSONResponse({"error": "Falta WHATSAPP_APP_SECRET"}, status_code=503)
    raw = await request.body()
    signature = request.headers.get("x-hub-signature-256", "")
    expected = "sha256=" + hmac.new(WHATSAPP_APP_SECRET.encode(), raw, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(signature, expected):
        raise HTTPException(status_code=403, detail="Firma inválida")
    try:
        payload = json.loads(raw)
    except ValueError:
        return {"ok": True}

    for entry in payload.get("entry", []) if isinstance(payload, dict) else []:
        if not isinstance(entry, dict):
            continue
        for change in entry.get("changes", []):
            if not isinstance(change, dict):
                continue
            value = change.get("value", {})
            if not isinstance(value, dict):
                continue
            for message in value.get("messages", []):
                if not isinstance(message, dict) or message.get("type") != "text":
                    continue
                text_obj = message.get("text")
                if not isinstance(text_obj, dict):
                    continue
                phone = _digits(str(message.get("from", "")))
                text = str(text_obj.get("body", "")).strip()
                if phone and text:
                    background.add_task(_handle_whatsapp_message, phone, text, str(message.get("id", "")))
    return {"ok": True}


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
