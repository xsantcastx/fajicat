// Server only: uses the service-role client and app secret.
import { put } from "@vercel/blob";
import { createAdminClient } from "@/lib/supabase/admin";

// Instagram API with Instagram Login (Business/Creator accounts).
// Docs: developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login
const GRAPH = "https://graph.instagram.com";
const API = `${GRAPH}/v27.0`;
export const IG_SCOPE = "instagram_business_basic";

/** New items copied per run; keeps each run well inside the function time limit. */
const MAX_NEW_PER_RUN = 25;

/**
 * System-user mode (Meta apps created since 2025 only offer "unified login"):
 * a never-expiring System User token from Business Settings plus the
 * Instagram account's ID. No OAuth, no refresh; reads via graph.facebook.com.
 */
export function systemTokenMode() {
  return Boolean(process.env.INSTAGRAM_ACCESS_TOKEN && process.env.INSTAGRAM_USER_ID);
}
const FB_API = "https://graph.facebook.com/v27.0";

export function instagramConfigured() {
  return (
    systemTokenMode() ||
    Boolean(process.env.INSTAGRAM_APP_ID && process.env.INSTAGRAM_APP_SECRET)
  );
}

export function blobConfigured() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export function igRedirectUri(origin: string) {
  return `${origin}/api/instagram/callback`;
}

export function igAuthorizeUrl(origin: string, state: string) {
  const p = new URLSearchParams({
    client_id: process.env.INSTAGRAM_APP_ID!,
    redirect_uri: igRedirectUri(origin),
    response_type: "code",
    scope: IG_SCOPE,
    state,
  });
  return `https://www.instagram.com/oauth/authorize?${p}`;
}

async function igJson<T>(res: Response): Promise<T> {
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body?.error) {
    const msg = body?.error?.message ?? body?.error_message ?? `HTTP ${res.status}`;
    throw new Error(`Instagram: ${msg}`);
  }
  return body as T;
}

/** OAuth code → long-lived (60-day) token, saved to instagram_account. */
export async function connectWithCode(code: string, origin: string) {
  const form = new URLSearchParams({
    client_id: process.env.INSTAGRAM_APP_ID!,
    client_secret: process.env.INSTAGRAM_APP_SECRET!,
    grant_type: "authorization_code",
    redirect_uri: igRedirectUri(origin),
    code: code.replace(/#_$/, ""),
  });
  const short = await igJson<{
    data?: { access_token: string; user_id: string | number }[];
    access_token?: string;
    user_id?: string | number;
  }>(await fetch("https://api.instagram.com/oauth/access_token", { method: "POST", body: form }));
  const shortToken = short.data?.[0]?.access_token ?? short.access_token;
  if (!shortToken) throw new Error("Instagram no devolvió un token.");

  const long = await igJson<{ access_token: string; expires_in: number }>(
    await fetch(
      `${GRAPH}/access_token?${new URLSearchParams({
        grant_type: "ig_exchange_token",
        client_secret: process.env.INSTAGRAM_APP_SECRET!,
        access_token: shortToken,
      })}`,
    ),
  );

  const me = await igJson<{ user_id?: string; id?: string; username?: string }>(
    await fetch(`${API}/me?fields=user_id,username&access_token=${encodeURIComponent(long.access_token)}`),
  );

  const db = createAdminClient();
  const { error } = await db.from("instagram_account").upsert({
    id: 1,
    ig_user_id: String(me.user_id ?? me.id ?? ""),
    username: me.username ?? null,
    access_token: long.access_token,
    token_expires_at: new Date(Date.now() + long.expires_in * 1000).toISOString(),
    last_sync_error: null,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);
  return me.username ?? "";
}

type Account = {
  access_token: string;
  token_expires_at: string | null;
  updated_at: string;
};

/** Refresh when < 30 days remain (Meta requires the token to be ≥ 24 h old). */
async function maybeRefresh(acc: Account): Promise<string> {
  const expires = acc.token_expires_at ? Date.parse(acc.token_expires_at) : 0;
  const age = Date.now() - Date.parse(acc.updated_at);
  if (expires - Date.now() > 30 * 864e5 || age < 864e5) return acc.access_token;
  try {
    const r = await igJson<{ access_token: string; expires_in: number }>(
      await fetch(
        `${GRAPH}/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(acc.access_token)}`,
      ),
    );
    await createAdminClient()
      .from("instagram_account")
      .update({
        access_token: r.access_token,
        token_expires_at: new Date(Date.now() + r.expires_in * 1000).toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);
    return r.access_token;
  } catch {
    return acc.access_token; // still valid; try again next run
  }
}

type IgMedia = {
  id: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url?: string;
  thumbnail_url?: string;
  permalink?: string;
  caption?: string;
  timestamp?: string;
  children?: { data: IgMedia[] };
};

type Candidate = {
  ig_id: string;
  source: "post" | "story";
  type: "image" | "video";
  media_url: string;
  thumbnail_url?: string;
  caption?: string;
  permalink?: string;
  timestamp?: string;
};

function flatten(items: IgMedia[], source: Candidate["source"]): Candidate[] {
  const out: Candidate[] = [];
  for (const m of items) {
    const parts = m.media_type === "CAROUSEL_ALBUM" ? m.children?.data ?? [] : [m];
    for (const c of parts) {
      if (!c.media_url) continue; // omitted for copyrighted audio etc.
      out.push({
        ig_id: c.id,
        source,
        type: c.media_type === "VIDEO" ? "video" : "image",
        media_url: c.media_url,
        thumbnail_url: c.thumbnail_url,
        caption: m.caption,
        permalink: m.permalink,
        timestamp: m.timestamp,
      });
    }
  }
  return out;
}

const FIELDS = "id,media_type,media_url,thumbnail_url,permalink,caption,timestamp";

async function fetchPosts(base: string, token: string, pages: number): Promise<IgMedia[]> {
  const all: IgMedia[] = [];
  let url: string | undefined =
    `${base}/media?fields=${FIELDS},children{id,media_type,media_url,thumbnail_url}&limit=50&access_token=${encodeURIComponent(token)}`;
  for (let i = 0; i < pages && url; i++) {
    const page: { data: IgMedia[]; paging?: { next?: string } } = await igJson(await fetch(url));
    all.push(...page.data);
    url = page.paging?.next;
  }
  return all;
}

/** Live stories (24 h). Meta documents this edge for Facebook Login only; it may be refused. */
async function fetchStories(base: string, token: string): Promise<{ items: IgMedia[]; note?: string }> {
  try {
    const page: { data: IgMedia[] } = await igJson(
      await fetch(`${base}/stories?fields=${FIELDS}&access_token=${encodeURIComponent(token)}`),
    );
    return { items: page.data ?? [] };
  } catch (e) {
    return { items: [], note: e instanceof Error ? e.message : String(e) };
  }
}

async function download(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Descarga falló (${res.status})`);
  return {
    buf: Buffer.from(await res.arrayBuffer()),
    type: res.headers.get("content-type") ?? "application/octet-stream",
  };
}

/** Width/height from a JPEG, PNG or WebP header. */
export function imageSize(b: Buffer): { w: number; h: number } | null {
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) {
    return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  }
  if (b.length > 30 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
    const chunk = b.toString("ascii", 12, 16);
    if (chunk === "VP8X") return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
    if (chunk === "VP8 ") return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
    if (chunk === "VP8L") {
      const bits = b.readUInt32LE(21);
      return { w: (bits & 0x3fff) + 1, h: ((bits >> 14) & 0x3fff) + 1 };
    }
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i < b.length - 9) {
      if (b[i] !== 0xff) { i++; continue; }
      const marker = b[i + 1];
      const len = b.readUInt16BE(i + 2);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
      }
      i += 2 + len;
    }
  }
  return null;
}

function ext(type: string, fallback: string) {
  if (type.includes("png")) return "png";
  if (type.includes("webp")) return "webp";
  if (type.includes("mp4") || type.includes("video")) return "mp4";
  if (type.includes("jpeg") || type.includes("jpg")) return "jpg";
  return fallback;
}

async function store(c: Candidate) {
  const media = await download(c.media_url);
  const file = await put(
    `instagram/${c.ig_id}.${ext(media.type, c.type === "video" ? "mp4" : "jpg")}`,
    media.buf,
    { access: "public", contentType: media.type, allowOverwrite: true },
  );

  let posterUrl: string | null = null;
  let size = c.type === "image" ? imageSize(media.buf) : null;
  if (c.type === "video" && c.thumbnail_url) {
    const thumb = await download(c.thumbnail_url);
    posterUrl = (
      await put(`instagram/${c.ig_id}-poster.${ext(thumb.type, "jpg")}`, thumb.buf, {
        access: "public",
        contentType: thumb.type,
        allowOverwrite: true,
      })
    ).url;
    size = imageSize(thumb.buf);
  }

  return {
    ig_id: c.ig_id,
    source: c.source,
    media_type: c.type,
    url: file.url,
    poster_url: posterUrl,
    width: size?.w ?? 1080,
    height: size?.h ?? (c.type === "video" ? 1920 : 1350),
    caption: c.caption?.slice(0, 2000) ?? null,
    permalink: c.permalink ?? null,
    taken_at: c.timestamp ?? null,
    status: "pending" as const,
  };
}

export type SyncResult = {
  added: number;
  remaining: number;
  failed: number;
  storiesNote?: string;
};

/** Pull new posts/reels/stories, copy them to Blob, queue them as pending. */
export async function syncInstagram(): Promise<SyncResult> {
  if (!instagramConfigured()) throw new Error("Faltan las variables de Instagram en Vercel.");
  if (!blobConfigured()) throw new Error("Falta BLOB_READ_WRITE_TOKEN (Vercel Blob).");

  const db = createAdminClient();
  if (systemTokenMode()) {
    // Bookkeeping row only (last sync, errors). The token stays in the env.
    const { data: row } = await db.from("instagram_account").select("id").eq("id", 1).maybeSingle();
    if (!row) {
      const token = process.env.INSTAGRAM_ACCESS_TOKEN!;
      const igId = process.env.INSTAGRAM_USER_ID!;
      const me = await igJson<{ username?: string }>(
        await fetch(`${FB_API}/${igId}?fields=username&access_token=${encodeURIComponent(token)}`),
      );
      await db.from("instagram_account").upsert({
        id: 1,
        ig_user_id: igId,
        username: me.username ?? null,
        access_token: "env:INSTAGRAM_ACCESS_TOKEN",
        token_expires_at: null,
        updated_at: new Date().toISOString(),
      });
    }
  }
  const { data: acc } = await db
    .from("instagram_account")
    .select("access_token, token_expires_at, updated_at")
    .eq("id", 1)
    .maybeSingle();
  if (!acc) throw new Error("Instagram no está conectado.");

  try {
    const system = systemTokenMode();
    const token = system ? process.env.INSTAGRAM_ACCESS_TOKEN! : await maybeRefresh(acc);
    const base = system ? `${FB_API}/${process.env.INSTAGRAM_USER_ID}` : `${API}/me`;
    const { count } = await db.from("instagram_media").select("id", { count: "exact", head: true });
    const firstRun = !count;

    const [posts, stories] = await Promise.all([fetchPosts(base, token, firstRun ? 4 : 1), fetchStories(base, token)]);
    const candidates = [...flatten(stories.items, "story"), ...flatten(posts, "post")];

    const ids = candidates.map((c) => c.ig_id);
    const { data: existing } = ids.length
      ? await db.from("instagram_media").select("ig_id").in("ig_id", ids)
      : { data: [] };
    const seen = new Set((existing ?? []).map((r) => r.ig_id));
    const fresh = candidates.filter((c) => !seen.has(c.ig_id));

    let added = 0;
    let failed = 0;
    for (const c of fresh.slice(0, MAX_NEW_PER_RUN)) {
      try {
        const row = await store(c);
        const { error } = await db.from("instagram_media").insert(row);
        if (error && error.code !== "23505") throw new Error(error.message);
        if (!error) added++;
      } catch {
        failed++;
      }
    }

    await db
      .from("instagram_account")
      .update({ last_sync_at: new Date().toISOString(), last_sync_error: null })
      .eq("id", 1);

    return {
      added,
      failed,
      remaining: Math.max(0, fresh.length - MAX_NEW_PER_RUN),
      storiesNote: stories.note,
    };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    await db.from("instagram_account").update({ last_sync_error: msg }).eq("id", 1);
    throw e;
  }
}
