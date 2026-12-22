/**
 * Sanad - operational donations tracking (Google Apps Script)
 *
 * DEPLOYMENT (one-time, by the owner of the existing Sanad script):
 * 1. Open the existing Sanad Apps Script project (the one behind
 *    CONFIG.API_URL in js/app.js) in script.google.com.
 * 2. Add a new script file named "operational-donations" and paste
 *    this whole file into it. Do NOT add a second doPost.
 * 3. In the existing doPost(e), after parsing the JSON body into
 *    `data`, add:
 *
 *      if (isOperationalDonation_(data)) {
 *        recordOperationalDonation_(data);
 *      }
 *
 *    Keep the existing donation handling after that, so operational
 *    donations are also recorded exactly like other donations, plus
 *    a separate row in the "Operational Donations" sheet.
 * 4. Run setupOperationalDonationsSheet() once from the editor and
 *    approve the permissions prompt.
 * 5. Deploy > Manage deployments > edit the web app deployment >
 *    Version: New version > Deploy. Keep "Execute as: Me" and
 *    "Who has access: Anyone". The /exec URL does not change, so
 *    no website change is needed: js/member-extras.js already tags
 *    donations started from the floating button / FAQ with
 *    category: "operational" and purpose: "operational_fees".
 *
 * Alternative (standalone): create a new Apps Script project bound
 * to a spreadsheet, paste this file, uncomment doPost at the
 * bottom, deploy as a web app (Anyone), then set
 * OPERATIONAL_API_URL in js/member-extras.js to the new /exec URL.
 */

var OPERATIONAL_SHEET_NAME = 'Operational Donations';
var OPERATIONAL_HEADERS = [
  'Timestamp', 'Reference', 'Name', 'Amount', 'Currency', 'Method',
  'Area', 'Email', 'Phone', 'Note', 'Category', 'Source', 'Status'
];

function isOperationalDonation_(data) {
  if (!data) return false;
  return data.category === 'operational' ||
    data.purpose === 'operational_fees' ||
    data.action === 'operational_donation';
}

function operationalSheet_() {
  var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = spreadsheet.getSheetByName(OPERATIONAL_SHEET_NAME);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(OPERATIONAL_SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(OPERATIONAL_HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function setupOperationalDonationsSheet() {
  operationalSheet_();
}

function recordOperationalDonation_(data) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var sheet = operationalSheet_();
    var reference = 'OP-' + Utilities.formatDate(
      new Date(), Session.getScriptTimeZone(), 'yyyyMMdd-HHmmss') +
      '-' + Math.floor(Math.random() * 9000 + 1000);
    sheet.appendRow([
      new Date(),
      reference,
      String(data.name || ''),
      Number(data.amount) || 0,
      String(data.currency || ''),
      String(data.method || ''),
      String(data.area || ''),
      String(data.email || ''),
      String(data.phone || ''),
      String(data.note || ''),
      'operational',
      String(data.source || 'website'),
      'pending_verification'
    ]);
    try { sendOperationalThankYou_(data, reference); } catch (e) {}    return reference
  } finally {
    lock.releaseLock();
  }
}

/** Totals per currency, e.g. for an admin summary action. */
function operationalDonationsSummary_() {
  var sheet = operationalSheet_();
  var values = sheet.getDataRange().getValues();
  var totals = {};
  var count = 0;
  for (var i = 1; i < values.length; i++) {
    var amount = Number(values[i][3]) || 0;
    var currency = String(values[i][4] || '');
    totals[currency] = (totals[currency] || 0) + amount;
    count++;
  }
  return { count: count, totals: totals };
}

/*
 * Standalone deployment only: uncomment if this file is deployed
 * as its own web app instead of being added to the existing
 * Sanad script. Do not uncomment in the existing project, which
 * already has a doPost.
 *
 * function doPost(e) {
 *   var data = JSON.parse(e.postData.contents || '{}');
 *   var reference = recordOperationalDonation_(data);
 *   return ContentService
 *     .createTextOutput(JSON.stringify({ ok: true, reference: reference }))
 *     .setMimeType(ContentService.MimeType.JSON);
 * }
 */


/** Email receipt / thank-you for an operational donation. */
function sendOperationalThankYou_(data, reference) {
  var email = String(data.email || '').trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return;
  var name = String(data.name || '').trim();
  var amount = (Number(data.amount) || 0) + ' ' + String(data.currency || '');
  var subject = 'شكراً لتبرعك للرسوم التشغيلية لسند | Thank you for supporting Sanad';
  var body =
    (name ? 'مرحباً ' + name + '،\n\n' : 'مرحباً،\n\n') +
    'شكراً جزيلاً لتبرعك للرسوم التشغيلية لمبادرة سند، ولمساعدتك في تطوير سند واستمرار عملها.\n\n' +
    'إيصال التبرع:\n' +
    '- المرجع: ' + reference + '\n' +
    '- المبلغ: ' + amount + '\n' +
    '- الغرض: الرسوم التشغيلية\n' +
    '- الحالة: بانتظار التحقق من التحويل\n\n' +
    'مساهمتك تساعد على أن تصل تبرعات الرسوم الدراسية إلى الطلاب كاملة.\n\n' +
    'مع خالص الشكر،\nفريق سند | Sanad\nhttps://sanadrmsa.org/';
  MailApp.sendEmail({
    to: email,
    subject: subject,
    body: body,
    name: 'Sanad | سند'
  });
}
