/**
 * Sanad - operational donations tracking (Google Apps Script)
 *
 * DEPLOYMENT (one-time, by the owner of the existing Sanad script):
 * 1. Open the existing Sanad Apps Script project (the one behind
 *    CONFIG.API_URL in js/app.js) in script.google.com.
 * 2. Replace the "operational-donations" file with this whole file.
 *    Do NOT add a second doPost or a second onEdit.
 * 3. In the existing doPost(e), after parsing the JSON body into
 *    `data`, add:
 *      if (isOperationalDonation_(data)) {
 *        recordOperationalDonation_(data);
 *      }
 *    Operational donors must NOT get the regular donation email:
 *    in the existing code, skip the regular confirmation email (and
 *    the regular admin notification) when isOperationalDonation_(data)
 *    is true. This file sends the operational donor email and the
 *    operational admin notification itself.
 * 4. In the existing onEdit(e) (status-change handler for the regular
 *    Donations sheet), add at the top:
 *      if (e.range.getSheet().getName() === 'Operational Donations') return;
 *    Operational status changes are handled by the installable trigger
 *    below, which sends the operational email, not the regular one.
 * 5. Run setupOperationalDonationsSheet() once from the editor and
 *    approve the permissions prompt. This creates the sheet if needed,
 *    applies the Status dropdown (pending_verification / verified /
 *    rejected) to existing and future rows, and installs the
 *    status-change trigger.
 * 6. Deploy > Manage deployments > edit the web app deployment >
 *    Version: New version > Deploy. Keep "Execute as: Me" and
 *    "Who has access: Anyone". The /exec URL does not change.
 *
 * Email deliverability: emails are sent by MailApp from the script
 * owner's Google account. Keep the sender name and reply-to consistent
 * (Sanad Initiative / sanad.rmsa.media@gmail.com), keep the receipt
 * reference in the subject, and always send a plain-text body together
 * with a matching HTML body. sanadrmsa.org publishes SPF and DMARC;
 * DKIM for the domain requires Google Workspace (or another mail
 * provider) sending as the domain - see docs/email-deliverability.md.
 */

var OPERATIONAL_SHEET_NAME = 'Operational Donations';
var OPERATIONAL_ADMIN_EMAIL = 'sanad.rmsa.media@gmail.com';
var OPERATIONAL_HEADERS = [
  'Timestamp', 'Reference', 'Name', 'Amount', 'Currency', 'Method',
  'Area', 'Email', 'Phone', 'Note', 'Category', 'Source', 'Status'
];
var OPERATIONAL_STATUSES = ['pending_verification', 'verified', 'rejected'];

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
  applyOperationalStatusDropdown_(sheet);
  return sheet;
}

/** Status dropdown, same values as the Donations sheet, existing + future rows. */
function applyOperationalStatusDropdown_(sheet) {
  var statusColumn = OPERATIONAL_HEADERS.indexOf('Status') + 1;
  var rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(OPERATIONAL_STATUSES, true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, statusColumn, 999, 1).setDataValidation(rule);
}

function setupOperationalDonationsSheet() {
  operationalSheet_();
  createOperationalStatusTrigger();
}

/** Installable onEdit trigger, separate from any existing onEdit(e). */
function createOperationalStatusTrigger() {
  var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  ScriptApp.getProjectTriggers().forEach(function (trigger) {
    if (trigger.getHandlerFunction() === 'operationalStatusOnEdit_') {
      ScriptApp.deleteTrigger(trigger);
    }
  });
  ScriptApp.newTrigger('operationalStatusOnEdit_')
    .forSpreadsheet(spreadsheet)
    .onEdit()
    .create();
}

/**
 * Status change in the Operational Donations sheet sends the OPERATIONAL
 * email (never the regular donation email). pending_verification sends
 * nothing, so donors are not emailed twice.
 */
function operationalStatusOnEdit_(e) {
  if (!e || !e.range) return;
  var sheet = e.range.getSheet();
  if (sheet.getName() !== OPERATIONAL_SHEET_NAME) return;
  var statusColumn = OPERATIONAL_HEADERS.indexOf('Status') + 1;
  if (e.range.getColumn() !== statusColumn || e.range.getRow() < 2) return;
  var status = String(e.value || '').trim();
  if (status === String(e.oldValue || '').trim()) return;
  if (status !== 'verified' && status !== 'rejected') return;
  var row = sheet.getRange(e.range.getRow(), 1, 1, OPERATIONAL_HEADERS.length).getValues()[0];
  var data = {
    name: row[2], amount: row[3], currency: row[4], method: row[5],
    area: row[6], email: row[7], phone: row[8]
  };
  if (status === 'verified') {
    sendOperationalThankYou_(data, row[1]);
  } else {
    sendOperationalRejected_(data, row[1]);
  }
}

function recordOperationalDonation_(data) {
  var sheet = operationalSheet_();
  var reference = 'OP-' + Utilities.formatDate(new Date(), 'Africa/Khartoum', 'yyyyMMdd-HHmmss');
  sheet.appendRow([
    new Date(),
    reference,
    data.name || '',
    data.amount || '',
    data.currency || 'SDG',
    data.method || '',
    data.area || '',
    data.email || '',
    data.phone || '',
    data.note || '',
    data.category || 'operational',
    data.source || 'website',
    'pending_verification'
  ]);
  // Admin notification first, and never let a donor-email failure hide it.
  try {
    notifyOperationalAdmin_(data, reference);
  } catch (err) {
    Logger.log('Operational admin notification failed: ' + err);
  }
  try {
    sendOperationalThankYou_(data, reference);
  } catch (err2) {
    Logger.log('Operational thank-you email failed: ' + err2);
  }
  return reference;
}

/** Admin notification for a new operational donation. */
function notifyOperationalAdmin_(data, reference) {
  var subject = '[Sanad] New operational donation ' + reference +
    ' - ' + (data.amount || '') + ' ' + (data.currency || 'SDG');
  var body =
    'New operational donation received (status: pending_verification).\n\n' +
    'Reference: ' + reference + '\n' +
    'Name: ' + (data.name || '') + '\n' +
    'Amount: ' + (data.amount || '') + ' ' + (data.currency || 'SDG') + '\n' +
    'Method: ' + (data.method || '') + '\n' +
    'Area: ' + (data.area || '') + '\n' +
    'Email: ' + (data.email || '') + '\n' +
    'Phone: ' + (data.phone || '') + '\n' +
    'Note: ' + (data.note || '') + '\n' +
    'Source: ' + (data.source || 'website') + '\n\n' +
    'Verify it in the "Operational Donations" sheet, then set Status to ' +
    'verified or rejected. The donor then receives the operational email ' +
    'automatically. Do not verify operational donations in the regular ' +
    'Donations sheet.\n\nhttps://sanadrmsa.org/';
  MailApp.sendEmail({
    to: OPERATIONAL_ADMIN_EMAIL,
    subject: subject,
    body: body,
    htmlBody: operationalHtmlBody_(body),
    name: 'Sanad Website',
    replyTo: String(data.email || OPERATIONAL_ADMIN_EMAIL)
  });
}

function operationalHtmlBody_(body) {
  var lines = body.split('\n').map(function (line) {
    var safe = line.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    return safe ? '<p style="margin:0 0 8px">' + safe + '</p>' : '';
  }).join('');
  return '<div dir="rtl" lang="ar" style="font-family:Arial,sans-serif;' +
    'line-height:1.7;color:#222222">' + lines + '</div>';
}

function sendOperationalThankYou_(data, reference) {
  var email = String(data.email || '').trim();
  if (!email || email.indexOf('@') < 1) return;
  var subject = 'Sanad donation receipt ' + reference + ' | إيصال تبرع سند';
  var body =
    'مرحباً ' + (data.name || '') + '،\n\n' +
    'شكراً جزيلاً لتبرعك لدعم الرسوم التشغيلية لمبادرة سند. ' +
    'تبرعك يساعدنا على تغطية تكاليف تشغيل المبادرة واستمرار أنشطتها.\n\n' +
    'رقم المرجع: ' + reference + '\n' +
    'المبلغ: ' + data.amount + ' ' + (data.currency || 'SDG') + '\n' +
    'الحالة: قيد التحقق\n\n' +
    'سنراجع التبرع ونؤكد استلامه قريباً. إذا لم تقم بهذا التبرع، ' +
    'يرجى التواصل معنا على sanad.rmsa.media@gmail.com.\n\n' +
    'مع خالص الشكر،\nفريق سند | Sanad\n' +
    'مبادرة سند – رابطة طلاب كلية الطب، جامعة الرباط الوطني\n' +
    'https://sanadrmsa.org/\n' +
    'للاستفسار: sanad.rmsa.media@gmail.com\n\n' +
    'You are receiving this email because a donation was submitted ' +
    'with this address on sanadrmsa.org.';
  MailApp.sendEmail({
    to: email,
    subject: subject,
    body: body,
    htmlBody: operationalHtmlBody_(body),
    name: 'Sanad Initiative',
    replyTo: OPERATIONAL_ADMIN_EMAIL
  });
}

function sendOperationalRejected_(data, reference) {
  var email = String(data.email || '').trim();
  if (!email || email.indexOf('@') < 1) return;
  var subject = 'Sanad operational donation ' + reference +
    ' | تبرع الرسوم التشغيلية لسند';
  var body =
    'مرحباً ' + (data.name || '') + '،\n\n' +
    'لم نتمكن من تأكيد تبرعك للرسوم التشغيلية لمبادرة سند بعد.\n\n' +
    'رقم المرجع: ' + reference + '\n' +
    'المبلغ: ' + data.amount + ' ' + (data.currency || 'SDG') + '\n\n' +
    'يرجى التواصل معنا لإرفاق إثبات التحويل حتى نكمل التحقق:\n' +
    'sanad.rmsa.media@gmail.com\n\n' +
    'مع خالص الشكر،\nفريق سند | Sanad\n' +
    'مبادرة سند – رابطة طلاب كلية الطب، جامعة الرباط الوطني\n' +
    'https://sanadrmsa.org/\n\n' +
    'You are receiving this email because a donation was submitted ' +
    'with this address on sanadrmsa.org.';
  MailApp.sendEmail({
    to: email,
    subject: subject,
    body: body,
    htmlBody: operationalHtmlBody_(body),
    name: 'Sanad Initiative',
    replyTo: OPERATIONAL_ADMIN_EMAIL
  });
}

function operationalDonationsSummary() {
  var sheet = operationalSheet_();
  var values = sheet.getDataRange().getValues();
  var totals = {};
  var count = 0;
  for (var i = 1; i < values.length; i++) {
    var currency = values[i][4] || 'SDG';
    var amount = Number(values[i][3]) || 0;
    totals[currency] = (totals[currency] || 0) + amount;
    count++;
  }
  return { count: count, totals: totals };
}

/*
function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  var reference = recordOperationalDonation_(data);
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, reference: reference }))
    .setMimeType(ContentService.MimeType.JSON);
}
*/
