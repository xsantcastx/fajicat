import { cookies } from "next/headers";
import { connectWithCode } from "@/lib/instagram";
import { isAdmin, siteOrigin } from "@/lib/isAdmin";

export const dynamic = "force-dynamic";

// GET /api/instagram/callback?code=…&state=… (Instagram redirects here).
export async function GET(request: Request) {
  const origin = siteOrigin(request);
  const back = (key: "saved" | "error", msg: string) =>
    Response.redirect(`${origin}/admin/galeria?${key}=${encodeURIComponent(msg)}`);

  if (!(await isAdmin())) return new Response("No autorizado", { status: 403 });

  const url = new URL(request.url);
  const jar = await cookies();
  const expected = jar.get("ig_oauth_state")?.value;
  jar.delete({ name: "ig_oauth_state", path: "/api/instagram" });

  if (url.searchParams.get("error")) return back("error", "Cancelaste la conexión con Instagram.");
  const code = url.searchParams.get("code");
  if (!code || !expected || url.searchParams.get("state") !== expected) {
    return back("error", "El enlace de Instagram no es válido. Intenta conectar de nuevo.");
  }

  try {
    const username = await connectWithCode(code, origin);
    return back("saved", `Instagram conectado${username ? ` (@${username})` : ""}. Toca “Sincronizar ahora”.`);
  } catch (e) {
    return back("error", e instanceof Error ? e.message : "No se pudo conectar Instagram.");
  }
}
