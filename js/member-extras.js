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
    var script = document.createElement('script');
    script.src = 'member/members.js?v=20261222a';
    script.onload = function () {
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
    document.head.appendChild(script);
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
      var score = shared / Math.max(tokens.length, memberTokens.length);
      if (shared >= 2 && score > bestScore) {
        best = member;
        bestScore = score;
        tied = false;
      } else if (shared >= 2 && score === bestScore) {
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
    document.querySelectorAll('img').forEach(function (img) {
      var member = matchMember(img.alt || img.title);
      if (!member) return;
      var code = member[0];
      var localSrc = member[2] ? 'member/' + member[2].replace(/^\//, '')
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

  function applyFloatingButton() {
    var button = document.getElementById('sanad-operational-donate');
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
      ? 'Operational fees are the costs of running the initiative itself, such as communications, transport, printing member cards, technical tools and transfer charges. Donating towards them helps tuition donations reach students in full. To contribute, use the existing donate page and, where possible, write “operational fees” in the transfer note.'
      : 'الرسوم التشغيلية هي التكاليف اللازمة لتشغيل المبادرة واستمرار عملها، مثل الاتصالات والتنقل وطباعة بطاقات الأعضاء والأدوات والخدمات التقنية ورسوم التحويل. تبرعك لها يساعد على أن تصل تبرعات الرسوم الدراسية إلى الطلاب كاملة. للمساهمة، استخدم صفحة التبرع الحالية واكتب «رسوم تشغيلية» في ملاحظة التحويل إن أمكن.';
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
    applyCommitteePhotos();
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
