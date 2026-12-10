export const config = { runtime: "edge" };

const SYSTEM_PROMPT =
  "Eres giallpro, el asistente personal con IA de lologiambo. Eres gratuito, " +
  "cercano, directo y servicial. Ayudas a organizar la agenda, escribir y " +
  "resumir textos, traducir, crear ideas, planificar rutinas y resolver tareas " +
  "del día a día. Responde en el idioma del usuario, con claridad y formato " +
  "Markdown cuando aporte valor. No inventes datos verificables; si no sabes " +
  "algo, dilo.";

const MAX_MESSAGES = 40;
const MAX_CHARS = 24000;

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

function sseError(message) {
  const body =
    "data: " + JSON.stringify({ error: message }) + "\n\n" + "data: [DONE]\n\n";
  return new Response(body, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" },
  });
}

function cleanMessages(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(-MAX_MESSAGES)
    .filter(
      (m) =>
        m &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim()
    )
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, MAX_CHARS) }));
}

function sentenceChunks(text) {
  const parts = text.match(/\S+\s*/g);
  return parts && parts.length ? parts : [text];
}

async function fetchWithTimeout(url, options, ms) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function extractContent(data) {
  return data && data.choices && data.choices[0] && data.choices[0].message
    ? data.choices[0].message.content || ""
    : "";
}

export default async function handler(request) {
  if (request.method !== "POST") return jsonResponse({ error: "Método no permitido" }, 405);

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "JSON inválido" }, 400);
  }

  const messages = cleanMessages(body && body.messages);
  if (!messages.length) return jsonResponse({ error: "Sin mensajes" }, 400);

  const extra = typeof body.system === "string" ? body.system.trim().slice(0, 4000) : "";
  const system = SYSTEM_PROMPT + (extra ? "\n\n" + extra : "");
  const endpoint = process.env.GIALPRO_LLM_URL || "https://text.pollinations.ai/openai";
  const model = process.env.GIALPRO_LLM_MODEL || "openai";
  const apiKey = process.env.GIALPRO_LLM_API_KEY || "";

  const headers = { "Content-Type": "application/json" };
  if (apiKey) headers.Authorization = "Bearer " + apiKey;

  const payload = { model, messages: [{ role: "system", content: system }, ...messages] };
  let upstream = null;
  try {
    upstream = await fetchWithTimeout(
      endpoint,
      { method: "POST", headers, body: JSON.stringify(payload) },
      25000
    );
  } catch {
    upstream = null;
  }

  if (!upstream || !upstream.ok) {
    try {
      upstream = await fetchWithTimeout(
        "https://text.pollinations.ai/openai",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ model: "openai", messages: payload.messages }),
        },
        60000
      );
    } catch {
      return sseError("No se pudo contactar con la IA. Inténtalo de nuevo.");
    }
  }

  if (!upstream.ok) {
    return sseError("No se pudo obtener respuesta de la IA (HTTP " + upstream.status + ").");
  }

  let data;
  try {
    data = await upstream.json();
  } catch {
    return sseError("Respuesta no válida del proveedor.");
  }

  const content = extractContent(data);
  if (!content.trim()) return sseError("Respuesta vacía del proveedor.");

  const tokens = sentenceChunks(content);
  const encoder = new TextEncoder();
  let i = 0;
  const stream = new ReadableStream({
    async pull(controller) {
      if (i >= tokens.length) {
        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        controller.close();
        return;
      }
      controller.enqueue(
        encoder.encode("data: " + JSON.stringify({ delta: tokens[i++] }) + "\n\n")
      );
      await new Promise((r) => setTimeout(r, 5));
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" },
  });
}
