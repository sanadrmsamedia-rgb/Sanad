/* Sanad member extras: local committee photos, member-card links,
   floating operational-donations button and operational-fees FAQ.
   Member names/codes/photos are loaded from member/members.js so the
   committee cards always match the published member cards. */
(function () {
  'use strict';

  var memberList = [];
  var byName = {};
  var membersRequested = false;

  function norm(value) {
    return String(value || '')
      .replace(/[\u064B-\u065F\u0670]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/[^\u0600-\u06FFa-zA-Z0-9 ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function loadMembers() {
    if (membersRequested) return;
    membersRequested = true;
    var script = document.getElementById('sanad-members-js');
    var isNew = !script;
    if (isNew) {
      script = document.createElement('script');
      script.id = 'sanad-members-js';
      script.src = 'member/members.js?v=20261227d';
    }
    var onMembers = function () {
      try {
        var data = (typeof MEMBERS !== 'undefined') ? MEMBERS : null;
        if (data) {
          Object.keys(data).forEach(function (code) {
            var entry = data[code] || {};
            var member = [entry.code || code, entry.name || '', entry.photo || ''];
            memberList.push(member);
            byName[norm(member[1])] = member;
          });
        }
      } catch (error) { /* keep the rest of the extras working */ }
      run();
    };
    if (typeof MEMBERS !== 'undefined') { onMembers(); return; }
    script.addEventListener('load', onMembers);
    if (isNew) document.head.appendChild(script);
  }

  function matchMember(rawName) {
    var name = norm(String(rawName || '').split(/\s[-–—]\s/)[0]);
    if (!name || !memberList.length) return null;
    if (byName[name]) return byName[name];
    var tokens = name.split(' ');
    var best = null;
    var bestScore = 0;
    var tied = false;
    memberList.forEach(function (member) {
      var memberTokens = norm(member[1]).split(' ');
      var shared = tokens.filter(function (token) {
        return memberTokens.indexOf(token) !== -1;
      }).length;
      var compact = name.replace(/ /g, ''); var memberCompact = norm(member[1]).replace(/ /g, ''); var minLen = Math.min(tokens.length, memberTokens.length); var isPrefix = minLen >= 2 && Math.abs(tokens.length - memberTokens.length) <= 1 && tokens.slice(0, minLen).join(' ') === memberTokens.slice(0, minLen).join(' '); var score = compact === memberCompact ? 1 : (isPrefix ? 0.9 : 0); /* exact/prefix only: fuzzy shared-token matching mixed cycle1 people into cycle2 cards/photos */
      if (score > 0 && score > bestScore) {
        best = member;
        bestScore = score;
        tied = false;
      } else if (score > 0 && score === bestScore) {
        tied = true;
      }
    });
    return tied ? null : best;
  }

  function isEnglish() {
    return /^en/i.test(document.documentElement.lang || '') ||
      document.documentElement.dir === 'ltr';
  }

  function goDonate() {
    var candidates = document.querySelectorAll('[role="tab"], nav button, header button, .tabs button, .tab');
    for (var i = 0; i < candidates.length; i++) {
      var label = (candidates[i].textContent || '').trim();
      if (label === 'تبرع' || /^donate$/i.test(label)) {
        candidates[i].click();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }
    var section = document.getElementById('donate');
    if (section) section.scrollIntoView({ behavior: 'smooth' });
  }

  function applyCommitteePhotos() {
    var firstRoundHead = null; document.querySelectorAll('summary').forEach(function (el) { var t = el.textContent || ''; if (!firstRoundHead && t.trim().length < 80 && (/first round/i.test(t) || t.indexOf('الدورة الأولى') !== -1)) firstRoundHead = el; }); var inAdmin = /admin/.test(location.hash || ''); document.querySelectorAll('img').forEach(function (img) { var altName = norm(String(img.alt || img.title || '').split(' - ')[0]); var wrongPhoto = (altName === norm('ترتيل أحمد عبدالله') && (img.src || '').indexOf('16LmPGB5j457YDXUY0bqxrsenvEQ4LdkJ') !== -1) || ((altName === norm('محمد أسامة محمد عبدالله') || altName === norm('إيمان محمد حسن آدم')) && (/SND-2-/.test(img.src || '') || (img.src || '').indexOf('1ZVPHKlL64Kqajn8oblALdVHxehT6Jjqn') !== -1)); if (wrongPhoto) { img.style.display = 'none'; var hasInit = false; if (img.parentElement) { Array.prototype.forEach.call(img.parentElement.children, function (child) { if (child !== img && (child.textContent || '').trim().length <= 4 && (child.textContent || '').trim()) { child.style.display = ''; hasInit = true; } }); if (!hasInit) { var sp = document.createElement('span'); sp.textContent = (img.alt || '?').trim().charAt(0); sp.style.cssText = 'display:flex;align-items:center;justify-content:center;width:100%;height:100%;font-weight:700'; img.parentElement.appendChild(sp); } } return; } if (inAdmin) return; if (firstRoundHead && (firstRoundHead.compareDocumentPosition(img) & Node.DOCUMENT_POSITION_FOLLOWING)) return; /* cycle1 has no member cards/links; only cycle2 above the first-round heading gets SND-2 cards */
      var member = matchMember(img.alt || img.title);
      if (!member) return;
      var code = member[0];
      var localSrc = member[2] ? (/^https?:\/\//.test(member[2]) ? member[2] : 'member/' + member[2].replace(/^\//, ''))
        : 'member/assets/photos/' + code + '.jpg';
      if (img.dataset.sanadLocalPhoto !== code) {
        img.dataset.sanadLocalPhoto = code;
        img.removeAttribute('srcset');
        img.src = localSrc;
        img.style.display = '';
        img.style.visibility = 'visible';
        img.style.opacity = '1';
        if (img.parentElement) {
          Array.prototype.forEach.call(img.parentElement.children, function (child) {
            if (child !== img && (child.textContent || '').trim().length <= 4) {
              child.style.display = 'none';
            }
          });
        }
      }
      var card = img;
      var name = norm(member[1]);
      for (var depth = 0; depth < 5 && card.parentElement; depth++) {
        var parent = card.parentElement;
        var text = norm(parent.textContent);
        if (text.indexOf(name) === -1 || text.length > 300) break;
        card = parent;
      }
      if (card.dataset.sanadCardCode !== code) {
        card.dataset.sanadCardCode = code;
        card.style.cursor = 'pointer';
        card.title = isEnglish() ? 'View member card' : 'عرض بطاقة العضو';
        card.addEventListener('click', function (event) {
          if (event.target.closest('a, button, input, select, textarea, [contenteditable="true"]')) return;
          window.location.href = '/member/?code=' + encodeURIComponent(code);
        });
      }
    });
  }

  function fixAvatars() { var boy = 'member/assets/photos/SND-2-022.jpg'; document.querySelectorAll('img[alt]').forEach(function (img) { if ((img.alt || '').indexOf('محمد عماد') === 0 && img.getAttribute('src') !== boy) img.src = boy; }); document.querySelectorAll('div, span').forEach(function (el) { if (el.children.length || (el.textContent || '').trim() !== 'م') return; var ancestor = el.parentElement; var found = false; for (var depth = 0; depth < 10 && ancestor; depth++) { if ((ancestor.textContent || '').indexOf('مبتغى صفاء الدين محمدين') !== -1) { found = true; break; } ancestor = ancestor.parentElement; } if (!found) return; var img = document.createElement('img'); img.src = boy; img.alt = 'مبتغى صفاء الدين محمدين - دفعة ٢١'; img.style.width = '100%'; img.style.height = '100%'; img.style.objectFit = 'cover'; img.style.borderRadius = '50%'; el.replaceWith(img); }); } function linkCommitteeNames() { memberList.forEach(function (member) { var code = member[0]; var name = norm(member[1]); document.querySelectorAll('div, span, p, li, article').forEach(function (el) { if (el.querySelector('img') || norm(el.textContent).length > 90) return; var leafText = norm(el.textContent); if (leafText.indexOf(name) !== 0 || leafText.indexOf('دفعه') === -1) return; var card = el; for (var depth = 0; depth < 5 && card.parentElement; depth++) { var parent = card.parentElement; var text = norm(parent.textContent); if (text.indexOf(name) === -1 || text.length > 300) break; card = parent; } if (card.dataset.sanadCardCode !== code) { card.dataset.sanadCardCode = code; card.style.cursor = 'pointer'; card.title = isEnglish() ? 'View member card' : 'عرض بطاقة العضو'; card.addEventListener('click', function (event) { if (event.target.closest('a, button, input, select, textarea')) return; window.location.href = '/member/?code=' + encodeURIComponent(code); }); } }); }); } function applyFloatingButton() {
    } function applyFloatingButton() { var button = document.getElementById('sanad-operational-donate');
    if (!button) {
      button = document.createElement('button');
      button.id = 'sanad-operational-donate';
      button.type = 'button';
      button.style.cssText = 'position:fixed;bottom:20px;inset-inline-end:20px;z-index:9999;' +
        'background:#df5e89;color:#fff;border:0;border-radius:999px;padding:13px 22px;' +
        'font:inherit;font-weight:800;box-shadow:0 10px 28px rgba(160,40,90,.35);cursor:pointer';
      button.addEventListener('click', goDonate);
      document.body.appendChild(button);
    }
    var label = isEnglish() ? 'Donate to operational fees' : 'تبرع للرسوم التشغيلية';
    if (button.textContent !== label) button.textContent = label;
  }

  function applyFaq() {
    var list = document.getElementById('faqlist');
    if (!list) return;
    var english = isEnglish();
    var item = document.getElementById('faq-operational');
    if (!item) {
      item = document.createElement('details');
      item.id = 'faq-operational';
      item.style.cssText = 'background:#fff;border:1px solid #eadff5;border-radius:16px;' +
        'padding:16px 20px;margin-top:12px';
      var summary = document.createElement('summary');
      summary.style.cssText = 'cursor:pointer;font-weight:800;color:#3b1d63';
      var body = document.createElement('div');
      body.style.cssText = 'margin-top:10px;line-height:1.9';
      var text = document.createElement('p');
      text.style.margin = '0 0 12px';
      var link = document.createElement('button');
      link.type = 'button';
      link.style.cssText = 'background:#df5e89;color:#fff;border:0;border-radius:999px;' +
        'padding:10px 20px;font:inherit;font-weight:800;cursor:pointer';
      link.addEventListener('click', goDonate);
      body.appendChild(text);
      body.appendChild(link);
      item.appendChild(summary);
      item.appendChild(body);
      list.appendChild(item);
    }
    var question = english ? 'What are operational fees?' : 'ما هي الرسوم التشغيلية؟';
    var answer = english
      ? 'Operational fees are the costs of running the initiative itself, such as logistical operations, subscriptions to operational programs, and developing the initiative. Donating towards them helps tuition donations reach students in full. To contribute, use the existing donate page and, where possible, write “operational fees” in the transfer note.'
      : 'الرسوم التشغيلية هي التكاليف اللازمة لتشغيل المبادرة واستمرار عملها، مثل التشغيل اللوجستي واشتراك البرامج التشغيلية وتطوير المبادرة. تبرعك لها يساعد على أن تصل تبرعات الرسوم الدراسية إلى الطلاب كاملة. للمساهمة، استخدم صفحة التبرع الحالية واكتب «رسوم تشغيلية» في ملاحظة التحويل إن أمكن.';
    var cta = english ? 'Donate to operational fees' : 'تبرع للرسوم التشغيلية';
    var summaryEl = item.querySelector('summary');
    var textEl = item.querySelector('p');
    var linkEl = item.querySelector('button');
    if (summaryEl && summaryEl.textContent !== question) summaryEl.textContent = question;
    if (textEl && textEl.textContent !== answer) textEl.textContent = answer;
    if (linkEl && linkEl.textContent !== cta) linkEl.textContent = cta;
  }

  var scheduled = false;
  function run() {
    scheduled = false;
    try{fixAvatars();}catch(e){} try{linkCommitteeNames();}catch(e){} try{applyCommitteePhotos();}catch(e){}
    applyFloatingButton();
    applyFaq();
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    window.setTimeout(run, 150);
  }

  loadMembers();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
  [500, 1500, 3000, 6000].forEach(function (delay) {
    window.setTimeout(run, delay);
  });
  new MutationObserver(schedule).observe(document.documentElement, {
    childList: true,
    subtree: true
  });
})();


/* Operational donations tracking.
   Donations started from the floating button or the operational-fees
   FAQ are tagged category:'operational' in the existing Apps Script
   donation request (CONFIG.API_URL in js/app.js). The server side is
   apps-script/operational-donations.gs: paste it into the existing
   Sanad Apps Script project and redeploy (see that file). If it is
   deployed standalone instead, point OPERATIONAL_API_URL at its
   /exec URL and the tagged copy is sent there as well. */
(function () {
  'use strict';
  var OPERATIONAL_API_URL = '';
  var FLAG = 'sanadDonationCategory';
  var SOURCE = 'sanadDonationSource';

  function setOperational(source) {
    try {
      sessionStorage.setItem(FLAG, 'operational');
      sessionStorage.setItem(SOURCE, source);
    } catch (error) {}
    window.setTimeout(showChip, 300);
  }
  function clearOperational() {
    try {
      sessionStorage.removeItem(FLAG);
      sessionStorage.removeItem(SOURCE);
    } catch (error) {}
    var chip = document.getElementById('sanad-operational-chip');
    if (chip) chip.remove();
  }
  function isOperational() {
    try { return sessionStorage.getItem(FLAG) === 'operational'; }
    catch (error) { return false; }
  }

  document.addEventListener('click', function (event) {
    if (event.target.closest('#sanad-operational-donate')) {
      setOperational('floating_button');
    } else if (event.target.closest('#faq-operational button')) {
      setOperational('faq');
    }
  }, true);

  function showChip() {
    if (!isOperational()) return;
    var section = document.getElementById('donate');
    if (!section || document.getElementById('sanad-operational-chip')) return;
    var english = /^en/i.test(document.documentElement.lang || '');
    var chip = document.createElement('div');
    chip.id = 'sanad-operational-chip';
    chip.style.cssText = 'display:flex;align-items:center;gap:10px;justify-content:space-between;' +
      'background:#fdf0f5;border:1px solid #f3c3d5;color:#7a1f45;border-radius:14px;' +
      'padding:12px 16px;margin:14px 0;font-weight:700';
    var label = document.createElement('span');
    label.textContent = english
      ? 'This donation will be recorded under operational fees.'
      : 'سيُسجَّل هذا التبرع ضمن الرسوم التشغيلية.';
    var cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.textContent = english ? 'Cancel' : 'إلغاء';
    cancel.style.cssText = 'background:transparent;border:0;color:inherit;font:inherit;' +
      'font-weight:800;cursor:pointer;text-decoration:underline';
    cancel.addEventListener('click', clearOperational);
    chip.appendChild(label);
    chip.appendChild(cancel);
    section.insertBefore(chip, section.firstChild);
  }
  [800, 2000, 4000].forEach(function (delay) {
    window.setTimeout(showChip, delay);
  });

  if (!window.__sanadOperationalFetchWrapped && window.fetch) {
    window.__sanadOperationalFetchWrapped = true;
    var originalFetch = window.fetch.bind(window);
    window.fetch = function (input, init) {
      try {
        var url = typeof input === 'string' ? input : (input && input.url) || '';
        if (isOperational() && init && typeof init.body === 'string' &&
            url.indexOf('script.google.com') !== -1) {
          var data = JSON.parse(init.body);
          if (data && data.action === 'donate') {
            data.category = 'operational';
            data.purpose = 'operational_fees';
            data.source = sessionStorage.getItem(SOURCE) || 'website';
            init = Object.assign({}, init, { body: JSON.stringify(data) });
            if (OPERATIONAL_API_URL) {
              originalFetch(OPERATIONAL_API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify(Object.assign({}, data, {
                  action: 'operational_donation'
                }))
              }).catch(function () {});
            }
            clearOperational();
          }
        }
      } catch (error) {}
      return originalFetch(input, init);
    };
  }
})();


/* Operational button as a small side tab on the right edge
   (Ehsan-style quick donate), expanding on hover/focus, so it
   never covers the bottom navigation or page content. */
(function () {
  var style = document.createElement('style');
  style.textContent =
    '#sanad-operational-donate{' +
    'bottom:auto!important;inset-inline-end:auto!important;' +
    'right:0!important;top:50%!important;' +
    'transform:translateY(-50%)!important;' +
    'writing-mode:vertical-rl!important;' +
    'padding:14px 7px!important;font-size:12.5px!important;' +
    'line-height:1.25!important;letter-spacing:.02em;' +
    'border-radius:14px 0 0 14px!important;' +
    'box-shadow:-4px 6px 18px rgba(160,40,90,.30)!important;' +
    'transition:padding .22s ease,background .22s ease,transform .22s ease}' +
    '#sanad-operational-donate:hover,' +
    '#sanad-operational-donate:focus-visible{' +
    'padding:20px 13px!important;background:#c94a76!important;' +
    'transform:translateY(-50%) scale(1.06)!important}' +
    '@media (max-width:640px){' +
    '#sanad-operational-donate{padding:12px 6px!important;font-size:12px!important}' +
    '#sanad-operational-donate:hover,#sanad-operational-donate:focus-visible{' +
    'padding:16px 11px!important}}';
  document.head.appendChild(style);
})();


/* Operational donation modal: explains operational fees before
   continuing to the existing donate form. After donating, the
   donor receives an email receipt / thank-you (sent by the Apps
   Script in apps-script/operational-donations.gs). */
(function () {
  'use strict';
  var source = 'floating_button';

  function isEnglish() {
    return /^en/i.test(document.documentElement.lang || '');
  }
  function clearFlag() {
    try {
      sessionStorage.removeItem('sanadDonationCategory');
      sessionStorage.removeItem('sanadDonationSource');
    } catch (error) {}
    var chip = document.getElementById('sanad-operational-chip');
    if (chip) chip.remove();
  }
  function setFlag() {
    try {
      sessionStorage.setItem('sanadDonationCategory', 'operational');
      sessionStorage.setItem('sanadDonationSource', source);
    } catch (error) {}
  }

  function buildModal() {
    var overlay = document.getElementById('sanad-operational-modal');
    if (overlay) return overlay;
    overlay = document.createElement('div');
    overlay.id = 'sanad-operational-modal';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.style.cssText = 'position:fixed;inset:0;z-index:10000;display:none;' +
      'align-items:center;justify-content:center;padding:18px;' +
      'background:rgba(43,23,69,.55)';
    var card = document.createElement('div');
    card.style.cssText = 'background:#fff;border-radius:22px;max-width:460px;width:100%;' +
      'max-height:88vh;overflow:auto;padding:28px 24px;position:relative;' +
      'box-shadow:0 24px 60px rgba(43,23,69,.35);line-height:1.9';
    var close = document.createElement('button');
    close.type = 'button';
    close.id = 'sanad-operational-close';
    close.setAttribute('aria-label', 'Close');
    close.textContent = '×';
    close.style.cssText = 'position:absolute;top:10px;inset-inline-end:14px;background:transparent;' +
      'border:0;font-size:26px;line-height:1;cursor:pointer;color:#7a1f45';
    var title = document.createElement('h2');
    title.id = 'sanad-operational-title';
    title.style.cssText = 'margin:0 0 10px;color:#3b1d63;font-size:22px';
    var body = document.createElement('div');
    body.id = 'sanad-operational-body';
    var actions = document.createElement('div');
    actions.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-top:18px';
    var cont = document.createElement('button');
    cont.type = 'button';
    cont.id = 'sanad-operational-continue';
    cont.style.cssText = 'flex:1;background:#df5e89;color:#fff;border:0;border-radius:999px;' +
      'padding:13px 20px;font:inherit;font-weight:800;cursor:pointer';
    var cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.id = 'sanad-operational-cancel';
    cancel.style.cssText = 'background:#f3eafb;color:#3b1d63;border:0;border-radius:999px;' +
      'padding:13px 20px;font:inherit;font-weight:700;cursor:pointer';
    actions.appendChild(cont);
    actions.appendChild(cancel);
    card.appendChild(close);
    card.appendChild(title);
    card.appendChild(body);
    card.appendChild(actions);
    overlay.appendChild(card);
    document.body.appendChild(overlay);

    function hide(clear) {
      overlay.style.display = 'none';
      if (clear) clearFlag();
    }
    close.addEventListener('click', function () { hide(true); });
    cancel.addEventListener('click', function () { hide(true); });
    overlay.addEventListener('click', function (event) {
      if (event.target === overlay) hide(true);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && overlay.style.display !== 'none') hide(true);
    });
    cont.addEventListener('click', function () {
      setFlag();
      hide(false);
      var candidates = document.querySelectorAll(
        '[role="tab"], nav button, header button, .tabs button, .tab');
      for (var i = 0; i < candidates.length; i++) {
        var label = (candidates[i].textContent || '').trim();
        if (label === 'تبرع' || /^donate$/i.test(label)) {
          candidates[i].click();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
      }
      var section = document.getElementById('donate');
      if (section) section.scrollIntoView({ behavior: 'smooth' });
    });
    return overlay;
  }

  function openModal(from) {
    source = from;
    var overlay = buildModal();
    var english = isEnglish();
    overlay.dir = english ? 'ltr' : 'rtl';
    document.getElementById('sanad-operational-title').textContent = english
      ? 'Donate to Sanad operational fees'
      : 'التبرع للرسوم التشغيلية لسند';
    document.getElementById('sanad-operational-body').innerHTML = english
      ? '<p style="margin:0 0 10px">Operational fees are the costs of running Sanad itself: logistical operations, subscriptions to operational programs, and developing the initiative.</p>' +
        '<p style="margin:0 0 10px">Your contribution helps tuition donations reach students in full, and helps Sanad keep growing.</p>' +
        '<p style="margin:0">You will receive an email confirming receipt of your donation.</p>'
      : '<p style="margin:0 0 10px">الرسوم التشغيلية هي التكاليف اللازمة لتشغيل مبادرة سند واستمرار عملها: التشغيل اللوجستي واشتراك البرامج التشغيلية وتطوير المبادرة.</p>' +
        '<p style="margin:0 0 10px">مساهمتك تساعد على أن تصل تبرعات الرسوم الدراسية إلى الطلاب كاملة، وتساعد سند على الاستمرار والتطور.</p>' +
        '<p style="margin:0">سيصلك بريد إلكتروني بوصول التبرع للتأكد.</p>';
    document.getElementById('sanad-operational-continue').textContent = english
      ? 'Continue to donate' : 'متابعة التبرع';
    document.getElementById('sanad-operational-cancel').textContent = english
      ? 'Not now' : 'ليس الآن';
    overlay.style.display = 'flex';
    document.getElementById('sanad-operational-continue').focus();
  }

  document.addEventListener('click', function (event) {
    if (event.target.closest('#sanad-operational-donate')) {
      event.preventDefault();
      event.stopPropagation();
      openModal('floating_button');
    } else if (event.target.closest('#faq-operational button')) {
      event.preventDefault();
      event.stopPropagation();
      openModal('faq');
    }
  }, true);
})();


/* Committee click fix + admin member-card editing + collapsible admin
   sections. The committee group container contains several members, so
   handlers bound to it opened the last member added to the group
   (e.g. Mohamed Shaqifa SND-2-002 opened Mamoun SND-2-003). A capture-
   phase handler re-matches the clicked card's own image/name and stops
   the event before any group handler can overwrite the destination. */
(function () {
  'use strict';
  var members = [];
  var memberData = {};
  function norm(value) {
    return String(value || '')
      .replace(/[\u064B-\u065F\u0670]/g, '')
      .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
      .replace(/[^\u0600-\u06FFa-zA-Z0-9 ]/g, ' ')
      .replace(/\s+/g, ' ').trim().toLowerCase();
  }
  function collect() {
    try {
      if (typeof MEMBERS === 'undefined' || !MEMBERS) return false;
      members = [];
      Object.keys(MEMBERS).forEach(function (code) {
        var entry = MEMBERS[code] || {};
        var member = [entry.code || code, entry.name || ''];
        members.push(member);
        memberData[member[0]] = entry;
      });
      return members.length > 0;
    } catch (error) { return false; }
  }
  function match(raw) {
    var name = norm(String(raw || '').split(/\s[-–—]\s/)[0])
      .replace(/\s+دفعه\s*\S*$/, '').trim();
    if (!name) return null;
    var tokens = name.split(' ');
    var best = null, bestScore = 0, tied = false;
    members.forEach(function (member) {
      var mt = norm(member[1]).split(' ');
      if (norm(member[1]) === name) { best = member; bestScore = 99; tied = false; return; }
      var shared = tokens.filter(function (t) { return mt.indexOf(t) !== -1; }).length;
      var prefix = 0;
      while (prefix < tokens.length && prefix < mt.length && tokens[prefix] === mt[prefix]) prefix++;
      var score = (name.replace(/ /g, '') === norm(member[1]).replace(/ /g, '')) ? 99 : ((prefix >= 2 && prefix === Math.min(tokens.length, mt.length) && Math.abs(tokens.length - mt.length) <= 1) ? 50 + prefix : 0); /* exact/prefix only, no fuzzy cycle mixing */
      if (score > 0 && score > bestScore) { best = member; bestScore = score; tied = false; }
      else if (score > 0 && score === bestScore && best && best[0] !== member[0]) tied = true;
    });
    return tied ? null : best;
  }
  document.addEventListener('click', function (event) {
    if (!members.length) collect();
    if (!members.length || !event.target.closest) return;
    if (event.target.closest('#adbody, a, button, input, select, textarea, label')) return;
    var firstHead = null; document.querySelectorAll('summary').forEach(function (el) { var t = el.textContent || ''; if (!firstHead && t.trim().length < 80 && (/first round/i.test(t) || t.indexOf('الدورة الأولى') !== -1)) firstHead = el; }); if (firstHead && (firstHead.compareDocumentPosition(event.target) & Node.DOCUMENT_POSITION_FOLLOWING)) return; /* cycle1: no card clicks */ var img = event.target.closest('img');
    var member = img ? match(img.alt) : null;
    if (!member) {
      var card = event.target.closest('[class*="committee" i],[class*="team" i],[class*="person" i],[class*="card" i]');
      if (card && card.querySelectorAll('img').length <= 1) {
        member = match(card.querySelector('img') ? card.querySelector('img').alt : '') ||
          match((card.textContent || '').trim().slice(0, 80)); } if (!member) { var targetText = (event.target.textContent || '').trim(); if (targetText.indexOf('دفعة') !== -1) member = match(targetText); }
    }
    if (!member) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    window.location.href = 'member/?code=' + encodeURIComponent(member[0]);
  }, true);
  function getSettings() {
    try { return (typeof SET !== 'undefined' && SET && typeof SET === 'object') ? SET : null; }
    catch (error) { return null; }
  }
  function overrides() {
    var settings = getSettings();
    var cards = settings && settings.memberCards;
    if (typeof cards === 'string') { try { cards = JSON.parse(cards); } catch (e) { cards = null; } }
    return (cards && typeof cards === 'object') ? cards : {};
  }
  var FIELDS = [['name','الاسم'],['position','المنصب'],['committee','اللجنة'],
    ['batch','الدفعة'],['joined','تاريخ الانضمام'],['email','البريد الإلكتروني'],
    ['job_description','الوصف الوظيفي'],['photo','رابط الصورة']];
  function buildAdmin() {
    var body = document.getElementById('adbody');
    if (!body || document.getElementById('sanad-member-cards-panel')) return;
    if (!members.length) collect();
    if (!members.length) return;
    var panel = document.createElement('div');
    panel.className = 'panel';
    panel.id = 'sanad-member-cards-panel';
    var heading = document.createElement('h3');
    heading.textContent = 'بطاقات الأعضاء';
    panel.appendChild(heading);
    var intro = document.createElement('p');
    intro.textContent = 'اختر عضواً من القائمة لتحرير بيانات بطاقته، ثم احفظ.';
    panel.appendChild(intro);
    var select = document.createElement('select');
    select.id = 'sanad-member-card-select';
    select.style.width = '100%';
    members.forEach(function (member) {
      var option = document.createElement('option');
      option.value = member[0];
      option.textContent = member[0] + ' — ' + member[1];
      select.appendChild(option);
    });
    panel.appendChild(select);
    var inputs = {};
    FIELDS.forEach(function (field) {
      var label = document.createElement('label');
      label.textContent = field[1];
      label.style.display = 'block';
      label.style.marginTop = '8px';
      var input = document.createElement(field[0] === 'job_description' ? 'textarea' : 'input');
      input.id = 'sanad-member-card-' + field[0];
      input.style.width = '100%';
      label.appendChild(input);
      panel.appendChild(label);
      inputs[field[0]] = input;
    });
    var save = document.createElement('button');
    save.type = 'button'; save.textContent = 'حفظ البطاقة';
    var reset = document.createElement('button');
    reset.type = 'button'; reset.textContent = 'إعادة للبيانات الأصلية';
    var preview = document.createElement('a');
    preview.textContent = 'معاينة البطاقة'; preview.target = '_blank'; preview.rel = 'noopener';
    var status = document.createElement('p');
    status.id = 'sanad-member-card-status';
    panel.appendChild(save); panel.appendChild(reset);
    panel.appendChild(preview); panel.appendChild(status);
    var report = document.getElementById('rpanel');
    if (report && report.parentElement === body) body.insertBefore(panel, report);
    else body.appendChild(panel);
    function fill() {
      var base = memberData[select.value] || {};
      var over = overrides()[select.value] || {};
      FIELDS.forEach(function (field) {
        var value = over[field[0]];
        if (value === undefined || value === null) value = base[field[0]];
        inputs[field[0]].value = (value === undefined || value === null) ? '' : value;
      });
      preview.href = 'member/?code=' + encodeURIComponent(select.value);
      status.textContent = '';
    }
    select.addEventListener('change', fill);
    fill();
    function persist(cards, doneText) {
      var settings = getSettings();
      if (!settings || typeof cApi !== 'function') {
        status.textContent = 'تعذر الحفظ: سجل الدخول كمسؤول أولاً.'; return;
      }
      settings.memberCards = JSON.stringify(cards); try { localStorage.setItem('sanad_memberCards', settings.memberCards); } catch (e) {}
      status.textContent = 'جارٍ الحفظ…';
      cApi('saveSettings', { key: (typeof adkey !== 'undefined' ? adkey : ''), settings: settings }).then(function () {
        status.textContent = doneText;
      }).catch(function () { status.textContent = 'تعذر الحفظ، حاول مرة أخرى.'; });
    }
    save.addEventListener('click', function () {
      var cards = overrides();
      var entry = {};
      FIELDS.forEach(function (field) { entry[field[0]] = inputs[field[0]].value.trim(); });
      cards[select.value] = entry;
      persist(cards, 'تم حفظ البطاقة.');
    });
    reset.addEventListener('click', function () {
      var cards = overrides();
      delete cards[select.value];
      persist(cards, 'تمت إعادة البطاقة للبيانات الأصلية.');
      setTimeout(fill, 0);
    });
  }
  function collapsible() {
    var body = document.getElementById('adbody');
    if (!body) return;
    body.querySelectorAll(':scope > .panel').forEach(function (panel, index) {
      if (panel.dataset.sanadCollapsible) return;
      var heading = panel.querySelector(':scope > h3, :scope > h2');
      if (!heading) return;
      panel.dataset.sanadCollapsible = '1';
      var wrap = document.createElement('div');
      wrap.className = 'sanad-panel-body';
      while (heading.nextSibling) wrap.appendChild(heading.nextSibling);
      panel.appendChild(wrap);
      var arrow = document.createElement('span');
      arrow.setAttribute('aria-hidden', 'true');
      heading.appendChild(arrow);
      heading.style.cursor = 'pointer';
      heading.setAttribute('role', 'button');
      heading.setAttribute('tabindex', '0');
      function setOpen(open) {
        wrap.style.display = open ? '' : 'none';
        arrow.textContent = open ? ' ▾' : ' ▸';
        heading.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
      setOpen(index === 0);
      heading.addEventListener('click', function () { setOpen(wrap.style.display === 'none'); });
      heading.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault(); setOpen(wrap.style.display === 'none');
        }
      });
    });
  }
  function runAdmin() { buildAdmin(); collapsible(); }
  if (!collect()) {
    var script = document.getElementById('sanad-members-js');
    if (!script) {
      script = document.createElement('script');
      script.id = 'sanad-members-js';
      script.src = 'member/members.js?v=20261227d';
      document.head.appendChild(script);
    }
    script.addEventListener('load', runAdmin);
  }
  runAdmin();
  new MutationObserver(runAdmin).observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(runAdmin, 1000);
  setTimeout(runAdmin, 3000);
})();
