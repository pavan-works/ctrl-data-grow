# Ctrl+Data+Grow — Contact & Session Enquiry Backend Plan

> **Goal:** Enable colleges, student chapters, corporate sponsors, and hiring brands to message **Ctrl+Data+Grow** from **any device**, with reliable delivery to **`partnerships@ctrl-data-grow.com`** without relying on the visitor's local email, SMS, or WhatsApp app.
>
> **Adapted from:** Portfolio Contact Delivery Plan (`soligepullaiah.vercel.app`, `Contact_Form_Plan_107d4f0f.md`) tailored to **Ctrl+Data+Grow** (`https://ctrldatagrow.in/`).
>
> **Verified Organization Facts (`ctrldatagrow.in`):**
> - **Organization:** Ctrl+Data+Grow
> - **Founder & CEO:** Jagadeesh Pondara
> - **Official Partnerships Email:** `partnerships@ctrl-data-grow.com`
> - **Operational Hubs:** Visakhapatnam, Hyderabad & Bengaluru, India
> - **Public Phone Number:** Not published on `ctrldatagrow.in` (do **not** invent or hardcode a phone number; coordinate via form, email, or session planner unless an official business line is supplied later).

---

## 1. Current Frontend State (Built in Phase 4)

The redesigned **Organization Contact** section (`#contact` on `/` — `src/components/ContactSection.tsx`) and the **Campus Session Planner** (`/planner` and `/#plan`) currently run in **honest client-side preview mode**:
- Floating-label form capturing: **First name**, **Last name**, **Email or phone**, **Institution / Organization** (optional), **Enquiry type** (Campus Session / Workshop / Sponsorship / General), **City hub** (Visakhapatnam / Hyderabad / Bengaluru / Remote), **Message** (`≤ 280` chars with live counter), **Permission / consent checkbox**, hidden **honeypot** input, and **form load timestamp** (minimum time-to-submit check).
- Full inline validation, accessible `aria-live` status announcements, and zero fake delivery claims.
- Direct fallback actions already wired: **Open in Email App** (`mailto:partnerships@ctrl-data-grow.com`), **Copy Message**, and **Copy Email**.
- **Limitation until backend is deployed:** Browsers cannot silently deliver emails from a static frontend; visitors must click Send inside their email client unless `/api/contact` is added on the server.

---

## 2. Recommended Backend Architecture — Approach 4 (Serverless Function + Resend)

Just like the reference portfolio (`soligepullaiah.vercel.app`), **Vercel Serverless Function + Resend** is the cleanest, lowest-maintenance, most secure option:

| Approach | Summary | Recommendation |
| :--- | :--- | :--- |
| **1. Web3Forms** | Client posts directly with a public access key (≈250/mo free). | **Quick temporary fallback only** (access key is exposed in source). |
| **2. EmailJS** | Browser SDK connected to Gmail/Outlook (≈200/mo free). | Skip — public keys + SDK lock-in. |
| **3. FormSubmit** | Form action posts to `formsubmit.co/<email>`. | Skip — unreliable and less customizable. |
| **4. Serverless `/api/contact` + Resend** | Own API route validates, filters spam, and delivers through Resend using server-only secrets. | **Recommended production build** (keys stay private, clean error handling, easy to extend to a database or Slack later). |

> **Hosting note:** If deploying on **Vercel**, place the handler at `api/contact.ts`. If deploying on **Node/Express** (such as this applet's `server.ts`), mount the exact same handler logic on `app.post('/api/contact', ...)` so it works identically in both environments.

---

## 3. Environment Variables (Server-Only — Never in `VITE_*` or Git)

Configure these in **Vercel → Project → Settings → Environment Variables** (Production & Preview) or your server Secrets panel:

```env
# Resend API key (use "Sending access" permission only — not Full access)
RESEND_API_KEY="re_..."

# Verified destination inbox for Ctrl+Data+Grow
CONTACT_TO="partnerships@ctrl-data-grow.com"

# Sender address — after verifying ctrldatagrow.in DNS in Resend, use:
CONTACT_FROM="Ctrl+Data+Grow <noreply@ctrldatagrow.in>"
# Note: Without domain verification, Resend only sends from onboarding@resend.dev
# to the Resend account owner's own verified email address.
```

---

## 4. Reference Serverless Implementation (`api/contact.ts`)

Use the Resend REST API directly (zero extra SDK dependency):

```ts
// api/contact.ts (Vercel Serverless Function)
import type { VercelRequest, VercelResponse } from '@vercel/node';

interface ContactPayload {
  firstName?: unknown;
  lastName?: unknown;
  contact?: unknown; // email or phone
  organization?: unknown;
  hub?: unknown;
  enquiryType?: unknown;
  message?: unknown;
  consent?: unknown;
  companyWebsite?: unknown; // honeypot (must stay empty)
  startedAt?: unknown;      // epoch ms when form rendered
}

// Best-effort in-memory per-IP rate limit (5 requests / 10 min per warm instance).
// For strict distributed limiting across cold starts, upgrade to Upstash Redis.
const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 5;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((ts) => now - ts < WINDOW_MS);
  if (recent.length >= MAX_HITS) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

function cleanText(v: unknown, max: number): string {
  return typeof v === 'string' ? v.trim().replace(/\r\n/g, '\n').slice(0, max) : '';
}

function isEmailOrPhone(v: string): boolean {
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phone = /^\+?[\d\s\-()]{8,18}$/;
  return email.test(v) || phone.test(v);
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const ipHeader = req.headers['x-forwarded-for'];
  const ip = (Array.isArray(ipHeader) ? ipHeader[0] : ipHeader || 'unknown')
    .split(',')[0]
    .trim();

  if (isRateLimited(ip)) {
    return res.status(429).json({
      ok: false,
      error: 'Too many messages sent recently. Please try again in a few minutes or email partnerships@ctrl-data-grow.com.',
    });
  }

  const body = (req.body || {}) as ContactPayload;

  // 1. Honeypot & minimum time-to-submit spam check (3 seconds)
  if (cleanText(body.companyWebsite, 200)) {
    return res.status(400).json({ ok: false, error: 'Invalid submission.' });
  }
  const startedAt = Number(body.startedAt);
  if (!Number.isFinite(startedAt) || Date.now() - startedAt < 2500) {
    return res.status(400).json({ ok: false, error: 'Please take a moment to review your message before sending.' });
  }

  // 2. Server-side field validation (never trust browser validation alone)
  const firstName = cleanText(body.firstName, 60);
  const lastName = cleanText(body.lastName, 60);
  const contact = cleanText(body.contact, 120);
  const organization = cleanText(body.organization, 120);
  const hub = cleanText(body.hub, 40) || 'Not specified';
  const enquiryType = cleanText(body.enquiryType, 60) || 'General enquiry';
  const message = cleanText(body.message, 280);
  const consent = body.consent === true;

  const fieldErrors: Record<string, string> = {};
  if (!firstName) fieldErrors.firstName = 'First name is required.';
  if (!lastName) fieldErrors.lastName = 'Last name is required.';
  if (!isEmailOrPhone(contact)) fieldErrors.contact = 'Enter a valid email address or phone number.';
  if (message.length < 10) fieldErrors.message = 'Please enter at least 10 characters.';
  if (!consent) fieldErrors.consent = 'Please confirm permission to reply to your enquiry.';

  if (Object.keys(fieldErrors).length > 0) {
    return res.status(422).json({ ok: false, error: 'Please fix the highlighted fields.', fieldErrors });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.CONTACT_TO || 'partnerships@ctrl-data-grow.com';
  const fromEmail = process.env.CONTACT_FROM || 'Ctrl+Data+Grow <onboarding@resend.dev>';

  if (!apiKey) {
    return res.status(503).json({
      ok: false,
      error: 'Email delivery is not configured on the server yet. Please email partnerships@ctrl-data-grow.com directly.',
    });
  }

  const fullName = `${firstName} ${lastName}`;
  const isReplyEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);

  const html = `
    <h2>New Ctrl+Data+Grow Enquiry</h2>
    <p><strong>From:</strong> ${escapeHtml(fullName)}</p>
    <p><strong>Reply Contact:</strong> ${escapeHtml(contact)}</p>
    <p><strong>Institution / Org:</strong> ${escapeHtml(organization || '—')}</p>
    <p><strong>Hub:</strong> ${escapeHtml(hub)}</p>
    <p><strong>Type:</strong> ${escapeHtml(enquiryType)}</p>
    <hr />
    <p style="white-space:pre-wrap">${escapeHtml(message)}</p>
  `;

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        ...(isReplyEmail ? { reply_to: contact } : {}),
        subject: `[CDG ${enquiryType}] ${fullName} — ${hub}`,
        html,
        text: `Name: ${fullName}\nContact: ${contact}\nOrg: ${organization || '—'}\nHub: ${hub}\nType: ${enquiryType}\n\n${message}`,
      }),
    });

    if (!response.ok) {
      console.error('Resend rejected contact email:', response.status);
      return res.status(502).json({
        ok: false,
        error: 'Could not deliver your message right now. Please use the direct email link below.',
      });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Contact endpoint error:', err);
    return res.status(502).json({
      ok: false,
      error: 'Network error while sending. Please use the direct email or copy button below.',
    });
  }
}
```

---

## 5. Step-by-Step Deployment Checklist

1. **Create Resend account & verify `ctrldatagrow.in` DNS** (SPF + DKIM records in your domain registrar) so `RESEND_API_KEY` can deliver cleanly to `partnerships@ctrl-data-grow.com` from `noreply@ctrldatagrow.in`.
   - *Shortcut for initial testing:* Register Resend with the exact target inbox email so no domain verification is required initially.
2. **Generate a scoped API key** in Resend with **Sending access** only.
3. **Add secrets in hosting provider:** `RESEND_API_KEY`, `CONTACT_TO=partnerships@ctrl-data-grow.com`, and `CONTACT_FROM`. Never commit `.env` files with real secrets.
4. **Deploy `api/contact.ts`** (Vercel) or mount the handler inside `server.ts` (Express).
5. **Switch `ContactSection.tsx` submit handler** from preview handoff mode to `fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })`:
   - Keep `idle → sending → success → error` states.
   - Keep **Email App (`mailto:`)** and **Copy Message** buttons as automatic fallbacks on `error` or offline.
   - Only show *"Message delivered"* after receiving `{ ok: true }` with HTTP `200`.
6. **Verify test matrix (375 px mobile + 1440 px desktop):**
   - `GET /api/contact` → `405`
   - Invalid fields / missing consent → `422` with inline field errors
   - Honeypot populated or submit `< 2.5s` → `400`
   - 6th submission within 10 min → `429`
   - Missing `RESEND_API_KEY` → `503` (shows fallback mailto/copy panel)
   - Resend upstream failure → `502` (shows fallback mailto/copy panel)
   - Valid real submission → `200 { ok: true }` and message arrives in `partnerships@ctrl-data-grow.com`
7. **Autofill CSS check:** Ensure `.cdg-contact-input:-webkit-autofill` / `:autofill` keeps matching theme ink & surface colors (not harsh browser yellow/blue boxes).

---

## 6. Optional Future Extensions (Not Required for Launch)

- **Distributed rate limiting:** Swap the in-memory `Map` for **Upstash Redis** (`@upstash/ratelimit`) if spam occurs across serverless cold starts.
- **Turnstile / hCaptcha:** Add Cloudflare Turnstile token verification inside `api/contact.ts` before calling Resend.
- **SMS / WhatsApp owner alerts:** Only add Twilio / MSG91 / Fast2SMS if email push notifications prove insufficient (note India **DLT registration** rules & cost-per-SMS).
- **Session Planner persistence:** Connect the `/planner` session storage (currently `localStorage` preview) to **Firebase Firestore** or **Cloud SQL (PostgreSQL)** so colleges and organizers can view real-time availability across devices.
- **Mascot reaction:** Trigger the Ctrl+Data+Grow mascot celebration state on confirmed delivery (`200`) and puzzled state on error.
