# Sanad email deliverability

## Diagnosis (2026-12-22)

- Donation confirmation emails are sent by Google Apps Script (`MailApp`)
  from the script owner's Google account, not from sanadrmsa.org.
  Gmail signs that mail with gmail.com SPF/DKIM, so the visible sender
  does not match the sanadrmsa.org links/branding in the message.
  That mismatch, a new domain, and donation/payment wording are the
  main spam signals. There is no way to DKIM-sign as sanadrmsa.org
  from a personal Gmail account.
- sanadrmsa.org (Porkbun DNS) had NO SPF, DKIM, DMARC, or MX records -
  only the GitHub Pages ALIAS/CNAME records.

## Fixed

- DNS at Porkbun (2026-12-22):
  - TXT `@`: `v=spf1 include:_spf.google.com ~all`
  - TXT `_dmarc`: `v=DMARC1; p=none; rua=mailto:sanad.rmsa.media@gmail.com; fo=1`
  - DKIM: not possible until mail is sent as the domain (see below).
- `apps-script/operational-donations.gs`:
  - Consistent sender name `Sanad Initiative` and reply-to
    sanad.rmsa.media@gmail.com on every donor email.
  - Receipt reference in the subject; plain-text body plus a matching
    HTML body; organization identity, website, and contact in the
    footer; a "why you received this" line. No emojis, no short links,
    no attachments.
  - Admin notification for every operational donation
    (`notifyOperationalAdmin_`), sent before the donor email so a
    donor-email failure cannot hide it. Previously there was no admin
    notification in this file at all, and email errors were swallowed.
  - Status dropdown (`pending_verification` / `verified` / `rejected`)
    on the Operational Donations sheet, applied to existing and future
    rows (M2:M1000).
  - Status changes in the Operational Donations sheet send the
    operational email only (verified = operational thank-you,
    rejected = operational rejection notice, pending = nothing),
    via an installable trigger separate from the regular Donations
    `onEdit`. Deployment steps are in the file header - the live Apps
    Script project must be updated and redeployed by its owner, and
    `setupOperationalDonationsSheet()` run once.

## Still needed for full authentication (recommended)

Send as the domain so SPF/DKIM/DMARC align with the branding:

1. Google Workspace for sanadrmsa.org (or Porkbun email hosting /
   another provider), create e.g. donations@sanadrmsa.org.
2. Add the provider MX records, keep the SPF record above, enable
   DKIM in the provider admin and publish its `google._domainkey`
   TXT record, then raise DMARC from `p=none` to `p=quarantine`
   and later `p=reject` after 2-4 weeks of clean reports.
3. Move/own the Apps Script project with that account so `MailApp`
   sends as donations@sanadrmsa.org.

## Testing

- Never test with a fake donation to a real donor. Send a test to
  sanad.rmsa.media@gmail.com only, then check Gmail "Show original"
  for SPF/DKIM/DMARC results and whether it lands in Inbox or Spam.
- Ask donors who find a receipt in Spam to mark "Not spam" and add
  sanad.rmsa.media@gmail.com to contacts; this trains their mailbox.
