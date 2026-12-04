# Instagram → Galería sync

New posts, reels and stories from **@faji_cat** are copied to Vercel Blob and
queued in **Admin → Galería → Por revisar**. Nothing appears on `/galeria`
until someone taps **Publicar**.

## How it works

| Piece | Where |
| --- | --- |
| Sync logic (fetch, copy to Blob, queue) | `src/lib/instagram.ts` |
| Admin screen (sync now, approve/hide) | `src/app/admin/galeria/` |
| Scheduled run | `src/app/api/cron/instagram` — Vercel Cron daily (`vercel.json`) + GitHub Actions every 4 h (`.github/workflows/instagram-sync.yml`) |
| Tables | `instagram_media`, `instagram_account` (`supabase/migrations/0005_instagram_gallery.sql`) |

- Uses a **System User token** (never expires) and reads through
  `graph.facebook.com/v27.0/{INSTAGRAM_USER_ID}/media` and `/stories`.
- Stories live only 24 h, hence the 4-hourly run.
- Videos whose audio is copyrighted come without a file from Instagram and are skipped.

## Environment variables (Vercel → Production)

| Name | Value |
| --- | --- |
| `INSTAGRAM_ACCESS_TOKEN` | System User token (mark **Sensitive**) |
| `INSTAGRAM_USER_ID` | Instagram business account ID of @faji_cat (numeric, starts with `1784…`) |
| `BLOB_READ_WRITE_TOKEN` | Set by Vercel when the Blob store is connected |
| `CRON_SECRET` | Random string; also saved as GitHub repo secret `CRON_SECRET` |

## One-time setup

Meta app **Fajicat Web** (1188991747041246) in business portfolio **Fajicat**
(1391269199601025). Apps created since 2025 only offer "unified login", so we
use a System User instead of the old Instagram-login OAuth.

1. @faji_cat must be a *Business* or *Creator* account.
2. **business.facebook.com → Settings → Accounts → Instagram accounts → Add**:
   log in as @faji_cat.
3. **Settings → Users → System users → Add**: name `fajicat-web`, role *Admin*.
4. On that system user → **Assign assets**: app *Fajicat Web* (full control) and
   the Instagram account @faji_cat.
5. **Generate token** → app *Fajicat Web*, expiry *Never*, permissions
   `instagram_basic`, `pages_show_list`, `business_management`. Copy the token.
6. Vercel → Project → Settings → Environment Variables: add
   `INSTAGRAM_ACCESS_TOKEN` (Sensitive) and `INSTAGRAM_USER_ID`, then redeploy.
   To find the ID: Graph API Explorer → `me/accounts?fields=instagram_business_account`
   with the token.
7. On the site: **Admin → Galería → Sincronizar ahora**. The first run pulls up
   to ~200 recent posts in batches of 25 (tap again, or let the scheduler continue).

The old OAuth flow (`INSTAGRAM_APP_ID` / `INSTAGRAM_APP_SECRET`,
`/api/instagram/connect`) still works as a fallback for apps that have it.
