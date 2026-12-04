import { timingSafeEqual } from "node:crypto";
import { syncInstagram } from "@/lib/instagram";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function authorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const got = Buffer.from(request.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${secret}`);
  return got.length === want.length && timingSafeEqual(got, want);
}

// GET /api/cron/instagram — called by Vercel Cron (daily) and GitHub Actions (every 4 h).
export async function GET(request: Request) {
  if (!authorized(request)) return new Response("No autorizado", { status: 401 });
  try {
    const result = await syncInstagram();
    return Response.json({ ok: true, ...result });
  } catch (e) {
    return Response.json(
      { ok: false, error: e instanceof Error ? e.message : String(e) },
      { status: 500 },
    );
  }
}
