# Instagram → Galería sync

New posts, reels and (when Meta allows it) stories from **@faji_cat** are copied
to Vercel Blob and queued in **Admin → Galería → Por revisar**. Nothing appears
on `/galeria` until someone taps **Publicar**.

## How it works

| Piece | Where |
| --- | --- |
| Sync logic (fetch, copy to Blob, queue) | `src/lib/instagram.ts` |
| Admin screen (connect, sync now, approve/hide) | `src/app/admin/galeria/` |
| OAuth connect / callback | `src/app/api/instagram/connect`, `.../callback` |
| Scheduled run | `src/app/api/cron/instagram` — Vercel Cron daily (`vercel.json`) + GitHub Actions every 4 h (`.github/workflows/instagram-sync.yml`) |
| Tables | `instagram_media`, `instagram_account` (`supabase/migrations/0005_instagram_gallery.sql`) |

- The access token lasts 60 days; every sync refreshes it once fewer than 30 days remain.
- Stories live only 24 h, hence the 4-hourly run. Meta documents the stories
  endpoint for *Facebook Login* only. If it refuses our Instagram-Login token,
  posts and reels still sync and stories are skipped.
- Videos whose audio is copyrighted come without a file from Instagram and are skipped.

## Environment variables (Vercel → Production)

| Name | Set by |
| --- | --- |
| `INSTAGRAM_APP_ID`, `INSTAGRAM_APP_SECRET` | You, from the Meta app (below) |
| `BLOB_READ_WRITE_TOKEN` | Vercel, when the Blob store is connected to the project |
| `CRON_SECRET` | Random string; also saved as GitHub repo secret `CRON_SECRET` |

## One-time setup

1. **Instagram app → Settings → Account type**: switch @faji_cat to *Business* or *Creator* (free).
2. **developers.facebook.com → My Apps → Create app** → type *Business*.
3. Add the **Instagram** product → *API setup with Instagram business login*.
   - **Business login settings → OAuth redirect URIs**: `https://fajicat.com/api/instagram/callback`
   - **Generate access tokens → Add account**: log in as @faji_cat. This gives the
     app *Standard Access* to the account you own, so no App Review is needed.
4. Copy the **Instagram App ID** and **Instagram App Secret** (not the Facebook
   app ID) into Vercel as `INSTAGRAM_APP_ID` / `INSTAGRAM_APP_SECRET`, then redeploy.
5. On the site: **Admin → Galería → Conectar Instagram**, log in as @faji_cat,
   then **Sincronizar ahora**. The first run pulls up to ~200 recent posts in
   batches of 25 (tap again, or let the scheduler continue).

If the token ever expires (no sync for 60 days), tap **Volver a conectar**.
