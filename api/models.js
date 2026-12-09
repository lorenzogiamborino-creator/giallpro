export const config = { runtime: "edge" };

export default function handler() {
  return new Response(
    JSON.stringify({
      default: process.env.GIALPRO_LLM_MODEL || "openai",
      provider: process.env.GIALPRO_LLM_URL || "https://text.pollinations.ai/openai",
      has_key: Boolean(process.env.GIALPRO_LLM_API_KEY),
    }),
    { headers: { "Content-Type": "application/json; charset=utf-8" } }
  );
}
