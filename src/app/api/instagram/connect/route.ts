import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { igAuthorizeUrl, instagramConfigured } from "@/lib/instagram";
import { isAdmin, siteOrigin } from "@/lib/isAdmin";

export const dynamic = "force-dynamic";

// GET /api/instagram/connect → Instagram login (admin only).
export async function GET(request: Request) {
  if (!(await isAdmin())) return new Response("No autorizado", { status: 403 });
  const origin = siteOrigin(request);
  if (!instagramConfigured()) {
    return Response.redirect(
      `${origin}/admin/galeria?error=${encodeURIComponent("Faltan las claves de la app de Instagram en Vercel.")}`,
    );
  }
  const state = randomBytes(16).toString("hex");
  (await cookies()).set("ig_oauth_state", state, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/api/instagram",
    maxAge: 600,
  });
  return Response.redirect(igAuthorizeUrl(origin, state));
}
