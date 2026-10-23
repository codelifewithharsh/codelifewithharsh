# Front desk: go-live checklist

Everything here is a dashboard click or a secret, so it's done by Harsh. Do the steps in order. Preview comes first; production only when the preview looks right.

---

## 1. Keys (10 minutes)

| Step | Where | What |
|---|---|---|
| 1a | platform.openai.com → Projects → **New project** "front-desk-prod" | Create an API key in that project. Under **Limits**, set a monthly budget (e.g. US$10). This key goes on Vercel; keep your current key for local development. |
| 1b | resend.com → API Keys → **Create** | Permission: **Sending access**, domain `mail.codelifewithharsh.com`. Optional but safer than the full-access key. |

## 2. Supabase Auth, for the owner dashboard (5 minutes)

Supabase → your Singapore project → **Authentication → URL Configuration**:

- **Site URL:** `https://www.codelifewithharsh.com`
- **Redirect URLs**, add all three:
  - `http://localhost:3000/desk/auth/callback`
  - `https://www.codelifewithharsh.com/desk/auth/callback`
  - `https://*-harsh-goyals-projects-0649dea8.vercel.app/desk/auth/callback` (Vercel previews)

Leave **Authentication → Providers → Email** enabled. Self sign-up is blocked in the code (`shouldCreateUser: false`), so only invited owners can sign in.

Then invite yourself from your laptop:

```bash
npm run desk:grant-owner -- --email harshgoyal1415@gmail.com --tenant harsh,demo-tutoring
```

## 3. Vercel environment variables (10 minutes)

Run each command and paste the value when asked. Add them to **Preview** first:

```bash
vercel env add OPENAI_API_KEY preview          # the new front-desk-prod key from 1a
vercel env add DESK_DATABASE_URL preview       # same value as in .env.local (desk_app, port 6543)
vercel env add CAL_API_KEY preview
vercel env add DESK_FROM_EMAIL preview         # Front desk <desk@mail.codelifewithharsh.com>
vercel env add LANGFUSE_PUBLIC_KEY preview
vercel env add LANGFUSE_SECRET_KEY preview
vercel env add LANGFUSE_BASE_URL preview       # https://jp.cloud.langfuse.com
vercel env add DESK_RATE_LIMIT_SALT preview    # any random string, e.g. output of: openssl rand -hex 16
vercel env add CRON_SECRET preview             # another random string: openssl rand -hex 24 (protects the daily clean-up job)
vercel env add NEXT_PUBLIC_DESK_WIDGET_KEY preview   # pk_harsh_83a31cbe266870eb65edc867 (public)
```

`RESEND_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are already on Vercel. If you made the send-only Resend key in 1b, replace `RESEND_API_KEY` with it.

**Never add these to Vercel:** `DESK_ADMIN_DATABASE_URL`, `DESK_APP_PASSWORD`. They're for your laptop only.

The daily clean-up job (old chats, old rate-limit rows) is scheduled in `vercel.json` and starts by itself on Production once `CRON_SECRET` is set there. Vercel → **Settings → Cron Jobs** shows its runs.

## 4. Demo site: demo.codelifewithharsh.com (10 minutes)

1. Vercel → **Add New → Project** → import the same GitHub repo.
2. **Root Directory:** `demo-site`. **Framework preset:** Other. Leave the build and install commands empty; it's plain HTML.
3. Deploy, then go to **Settings → Domains** and add `demo.codelifewithharsh.com`.
4. Cloudflare → DNS → **Add record**: `CNAME`, name `demo`, target `cname.vercel-dns.com`, proxy **DNS only** (grey cloud).

The demo site loads the widget from `https://www.codelifewithharsh.com`, so the bubble works once the main site is live with step 3's variables.

## 5. Preview first

1. Push the branches: `front-desk/phase-0` … `front-desk/phase-3`. Vercel builds a preview for `phase-3`.
2. On the preview URL:
   - The **chat bubble** shows bottom-right. Ask "What does a website cost?" and check the answer has a source link.
   - `/desk/login`: sign in with your email, open the link, and you land on the **dashboard**. Check the conversation you just had is listed.
3. If anything is off, stop here; production is untouched.

## 6. Production

1. Merge into `main` in order: phase-0 → phase-1 → phase-2 → phase-3.
2. Repeat step 3 with `production` instead of `preview`. For `NEXT_PUBLIC_DESK_WIDGET_KEY`, adding it to Production is the switch that makes the bubble appear on codelifewithharsh.com.
3. Redeploy, then repeat the step 5 checks on www.codelifewithharsh.com and demo.codelifewithharsh.com.

**To turn the bubble off at any time:** remove `NEXT_PUBLIC_DESK_WIDGET_KEY` from Production and redeploy.

## Notes

- `/desk/chat` (the test page) returns 404 in production unless `DESK_TEST_PAGE=1`.
- Bookings from the live bubble are **real**: the 20-min intro goes into your calendar.
- Supabase's built-in email sender is rate-limited (a few emails an hour). That's fine for one owner; add custom SMTP later if you invite others.
