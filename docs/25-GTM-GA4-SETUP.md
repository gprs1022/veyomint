# GTM + GA4 setup (Veyomint)

The site loads **Google Tag Manager** only after the visitor clicks **Accept** on the analytics banner (`AnalyticsScripts`). Admin and Academy dashboard routes never load tags.

**Env rule:** set **`NEXT_PUBLIC_GTM_ID` only** in production. Leave `NEXT_PUBLIC_GA_MEASUREMENT_ID` empty so GA4 runs **inside GTM** (one pipeline).

## Live Veyomint IDs (created & published 2026-12-28)

| Resource | Name | ID |
| --- | --- | --- |
| GA4 Account | `Veyomint` | `422109108` |
| GA4 Property | `Veyomint Web` (India / INR) | `571819256` |
| GA4 Web Stream | `https://veyomint.com` | Stream ID `16640841143` · Measurement ID **`G-LD8YBS4W41`** |
| GTM Account | `Veyomint` | `6441267263` |
| GTM Web Container | `veyomint.com` (Live, Version 2) | **`GTM-PB4ZWMRM`** |

*(GA4's embedded setup screen also showed a stream-linked Google tag ID `GTM-TMWCGD5N`; use the standalone GTM Web container **`GTM-PB4ZWMRM`** in Vercel.)*

---

## 1. Create GA4 property (where you will see real users)

1. Open [Google Analytics](https://analytics.google.com/) → **Admin** (gear).
2. **Create** → **Property** → name e.g. `Veyomint Web`, timezone **India**, currency **INR**.
3. **Data streams** → **Add stream** → **Web** → URL `https://veyomint.com` (and add `https://store.veyomint.com` if you use store subdomain on prod).
4. Copy the **Measurement ID** (`G-XXXXXXXXXX`) — used in GTM below, **not** in Vercel if you use GTM-only.

**Where to see real user data (main UI):**

| View | URL / path | What you get |
|------|------------|--------------|
| **Realtime** | Analytics → **Reports** → **Realtime** | Users on site *right now* (after they accepted cookies). Best first check. |
| **Acquisition** | **Reports** → **Acquisition** → Traffic acquisition | Google, direct, social, referral. |
| **Engagement** | **Reports** → **Engagement** → Pages and screens | Top URLs (`/`, `/services/technology`, `/academy`, `/store/shop`, etc.). |
| **Explorations** | **Explore** | Funnels (e.g. landing → contact → `generate_lead`). |
| **DebugView** | **Admin** → **DebugView** | While testing with [GA Debugger](https://chrome.google.com/webstore/detail/google-analytics-debugger) or GTM Preview. |

Standard reports lag **24–48 hours** for some dimensions; **Realtime** is immediate (for consenting users).

---

## 2. Create GTM container

1. [tagmanager.google.com](https://tagmanager.google.com/) → **Create account** → Container type **Web** → `veyomint.com`.
2. Copy **Container ID** → `GTM-XXXXXXX`.

### Tag A — GA4 Configuration (all pages)

- **Tag type:** Google Analytics: GA4 Configuration  
- **Measurement ID:** your `G-XXXXXXXXXX`  
- **Trigger:** All Pages (Consent — see note below)

### Tag B — GA4 Event (conversions from the app)

The app pushes **custom dataLayer events** (no PII). Create one **GA4 Event** tag per row, each with a **Custom Event** trigger where **Event name** equals:

| dataLayer `event` | When it fires | Suggested GA4 event name |
|-------------------|---------------|---------------------------|
| `generate_lead` | Contact / creative enquiry submitted | `generate_lead` (mark as **conversion** in GA4) |
| `academy_enroll_start` | Academy checkout started | `academy_enroll_start` |
| `academy_enroll_complete` | Payment verified, enrollment granted | `academy_enroll_complete` (conversion) |
| `service_inquiry` | Reserved / future use | `service_inquiry` |
| `contact_whatsapp_click` | WhatsApp CTA clicks if instrumented | `contact_whatsapp_click` |

For each tag: **Event name** = same as trigger; pass optional parameters from DL (`inquiry_type`, `course_slug`, etc.) as GA4 event parameters if you add them in GTM variables.

### Consent (important)

Visitors who click **Decline** are **not** sent to GA4. Only **Accept** loads GTM. For GDPR/DPDP you can later add [Consent Mode v2](https://support.google.com/tagmanager/answer/10718549) in GTM; the banner today is binary load / no-load.

### Publish GTM

**Submit** → **Publish** container. Use **Preview** mode on `https://veyomint.com` to verify tags fire before publish.

---

## 3. Wire Veyomint (Vercel + local)

**Vercel** → Project → **Settings** → **Environment Variables** (Production):

```env
NEXT_PUBLIC_SITE_URL=https://veyomint.com
NEXT_PUBLIC_GTM_ID=GTM-PB4ZWMRM
NEXT_PUBLIC_GA_MEASUREMENT_ID=
```

(Veyomint GA4 measurement ID inside GTM: `G-LD8YBS4W41` — configure in GTM only, not in Vercel env.)

Redeploy after saving. Do **not** set both GTM and direct GA4 IDs — the app prefers GTM.

Optional local test in `.env`:

```env
NEXT_PUBLIC_GTM_ID=GTM-XXXXXXX
```

Run `npm run dev`, open site in incognito, click **Accept**, browse a public page.

**Super Admin SEO** (`/super-admin/seo`) stores **GTM ID for reference** in DB; the **live loader** reads **`NEXT_PUBLIC_GTM_ID` from env** only. Keep env and SEO notes in sync.

---

## 4. Verify end-to-end

1. GTM **Preview** → connect to `veyomint.com` → accept banner → see **GA4 Configuration** fire.
2. Submit a test contact form (non-prod or test inbox) → see `generate_lead` in Preview.
3. GA4 **Realtime** → should show **1 user** while you browse (same browser, after Accept).
4. GA4 **Admin** → **Events** → mark `generate_lead` and `academy_enroll_complete` as **Key events** (conversions).

---

## 5. What you will *not* see in GA4

- Traffic on `/admin`, `/super-admin`, `/academy-admin`, `/academy/dashboard/**` (tags disabled).
- Users who **Decline** analytics (by design).
- Logged-in email/phone — do not send PII in GTM; the app only sends event names and coarse params.

For **server-side truth** (orders, enrollments, inquiries), use **Postgres** + Admin CMS, not GA4.

---

## Hinglish quick recap

GA4 property banao → Measurement ID GTM mein lagao → GTM ID `GTM-XXXXXXX` Vercel pe `NEXT_PUBLIC_GTM_ID` → redeploy → site pe **Accept** karo → **analytics.google.com → Realtime** mein live users dikhenge. Purane reports 1–2 din mein bharte hain; conversions **Key events** mark karna mat bhoolna.