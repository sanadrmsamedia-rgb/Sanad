/**
 * Sanad Jan 1 — email template (white / dark) + server duplicate guard.
 * Copy this file into the Apps Script project and use sanadEmailHtml_()
 * for every outgoing email, then redeploy the web app (new version).
 * The site sends: whatsapp (optional), reminderChannel (email|whatsapp|both|none),
 * reminderTiming (day-before|same-day|week-before), giftDesign, giftAnonymous,
 * theme (light|dark) and clientRequestId (stable idempotency key).
 */
function sanadEmailHtml_(title, bodyHtml, opts) {
  opts = opts || {};
  var dark = opts.theme === 'dark';
  var bg = dark ? '#14101f' : '#ffffff';
  var card = dark ? '#1e1830' : '#faf6fb';
  var ink = dark ? '#f4eefc' : '#2b2140';
  var muted = dark ? '#c9bce0' : '#6a5f7d';
  return '<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8">'
    + '<meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<meta name="color-scheme" content="light dark">'
    + '<meta name="supported-color-schemes" content="light dark">'
    + '<style>:root{color-scheme:light dark}'
    + '@media (prefers-color-scheme:dark){body{background:#14101f!important}'
    + '.card{background:#1e1830!important}.ink{color:#f4eefc!important}.muted{color:#c9bce0!important}}'
    + '[data-ogsc] body{background:#14101f!important}[data-ogsc] .card{background:#1e1830!important}'
    + '[data-ogsc] .ink{color:#f4eefc!important}</style></head>'
    + '<body style="margin:0;padding:24px;background:' + bg + ';font-family:Tahoma,Arial,sans-serif">'
    + '<div class="card" style="max-width:560px;margin:auto;background:' + card
    + ';border:1px solid ' + (dark ? '#3a2f55' : '#eadff0') + ';border-radius:18px;padding:28px">'
    + '<div style="font-size:22px;font-weight:bold;color:#df5e89">🌿 سند | Sanad</div>'
    + '<h1 class="ink" style="color:' + ink + ';font-size:20px;margin:14px 0">' + title + '</h1>'
    + '<div class="ink" style="color:' + ink + ';line-height:1.9;font-size:15px">' + bodyHtml + '</div>'
    + '<hr style="border:none;border-top:1px solid ' + (dark ? '#3a2f55' : '#eadff0') + ';margin:22px 0">'
    + '<div class="muted" style="color:' + muted + ';font-size:12px;line-height:1.8">'
    + 'مبادرة سند التطوعية — <a href="https://sanadrmsa.org/" style="color:#67439f">sanadrmsa.org</a></div>'
    + '</div></body></html>';
}

/** Returns true when this clientRequestId was already processed (duplicate). */
function sanadIsDuplicate_(clientRequestId) {
  if (!clientRequestId) return false;
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var cache = CacheService.getScriptCache();
    var key = 'sanad-req-' + clientRequestId;
    if (cache.get(key)) return true;
    cache.put(key, '1', 21600); // 6 hours
    return false;
  } finally { lock.releaseLock(); }
}

/** Reminder preference stored with a recurring pledge (WhatsApp optional). */
function sanadReminderPrefs_(p) {
  p = p || {};
  var channel = ['email', 'whatsapp', 'both', 'none'].indexOf(p.reminderChannel) > -1
    ? p.reminderChannel : 'email';
  var whatsapp = String(p.whatsapp || '').replace(/[^+\d]/g, '');
  if ((channel === 'whatsapp' || channel === 'both') && whatsapp.replace(/\D/g, '').length < 9) {
    channel = 'email'; // never require WhatsApp; fall back to email
  }
  return { whatsapp: whatsapp, reminderChannel: channel,
           reminderTiming: p.reminderTiming || 'day-before' };
}
