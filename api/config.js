export const config = { runtime: "edge" };

export default function handler() {
  const supabaseUrl = process.env.SUPABASE_URL || "";
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || "";
  return new Response(
    JSON.stringify({
      supabaseUrl,
      supabaseAnonKey,
      googleEnabled: Boolean(supabaseUrl && supabaseAnonKey),
      googleScopes: process.env.GIALPRO_GOOGLE_SCOPES || "",
      whatsappEnabled: false,
      whatsappNumber: process.env.WHATSAPP_DISPLAY_NUMBER || "",
      whatsappAppUrl: process.env.GIALPRO_PUBLIC_URL || "",
    }),
    {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      },
    }
  );
}
