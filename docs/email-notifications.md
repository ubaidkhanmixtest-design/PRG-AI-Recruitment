# PRG email notifications — what works now, what remains

## Works now (no provider needed)
- Every new employer portal demand and candidate application creates a row in
  `public.staff_notifications` via database triggers
  (`supabase/portal-schema.sql`, section 7).
- Staff see these in the dashboard under **Notifications** (unread badge,
  mark read / mark all read).
- `email_status` is `pending_setup`. **No notification email is sent yet**,
  and the UI says so honestly.

## Honest limit
Supabase's built-in email only sends Auth messages (email confirmation,
password reset). It cannot send custom "new demand" emails. A separate
email provider + a small server-side sender are required; the static
GitHub Pages site cannot hold a provider API key safely.

## Remaining free setup (owner steps, no payment)
1. Pick a free-tier provider, e.g. Resend (free tier) or Brevo (free tier).
   Check current free limits on their site before relying on them.
2. Verify a sending domain with the provider (SPF/DKIM DNS records).
   This needs the PRG domain, which is planned later; until then most
   providers only allow sending to the account owner's own address.
3. Create a Supabase Edge Function `notify-staff` that reads
   `staff_notifications` rows with `email_status = 'pending_setup'`,
   sends via the provider API, then sets `email_status = 'sent'`
   (or `'failed'`). Store the provider key as a Supabase secret
   (`supabase secrets set RESEND_API_KEY=...`) — never in this repo,
   never in chat.
4. Trigger it with a Supabase Database Webhook on INSERT into
   `staff_notifications`, or a scheduled cron calling the function.
5. Send a test demand from the employer portal and confirm the email
   arrives and `email_status` becomes `sent`.

Until step 5 passes, treat email notifications as NOT live; the dashboard
Notifications list is the reliable alert.
