/* English translation for dynamic Arabic content (Sanad news + Organizing committee).
   News posts and committee members come from the backend in Arabic only, so the
   i18n dictionary in js/i18n.js (static UI strings) never covered them. This file
   translates that rendered content whenever the English toggle is active.
   When a new news post or member is published, add its English text to MAP below. */
(function () {
  'use strict';

  var MAP = {
    /* ---- Sanad news: latest disclosure update ---- */
    'اخر تحديث لتقرير المكاشفة': 'Latest update to the disclosure report',
    'آخر تحديث لتقرير المكاشفة': 'Latest update to the disclosure report',
    'مصر: طالبان بمبلغ': 'Egypt: 2 students amounting to',
    'دنقلا:': 'Dongola:',
    'كسلا:': 'Kassala:',
    'السعودية:': 'Saudi Arabia:',
    'إجمالي عدد الطلاب الكلي: 52 طالباً': 'Total number of students: 52',
    'إجمالي عدد الطلاب الكلي: 52 طالبا': 'Total number of students: 52',
    'طالباً بمبلغ': 'students amounting to',
    'طالبا بمبلغ': 'students amounting to',
    'طلاب بمبلغ': 'students amounting to',
    'ريال سعودي': 'Saudi riyals',
    /* ---- Sanad news: emergency-need disclosure ---- */
    'مكاشفة بخصوص الحوجة الطارئة اﻷخيرة': 'Disclosure regarding the latest urgent need',
    'مكاشفة بخصوص الحوجة الطارئة الأخيرة': 'Disclosure regarding the latest urgent need',
    'بسماللهالرحمنالرحيم': 'In the name of God, the Most Gracious, the Most Merciful', 'بسم الله الرحمن الرحيم': 'In the name of God, the Most Gracious, the Most Merciful', '﷽': 'In the name of God, the Most Gracious, the Most Merciful',
    '[ مكاشفة مالية | مبادرة سند ]': '[ Financial disclosure | Sanad Initiative ]',
    'خلف كل مساهمة أثر، وخلف كل رقم حكاية طالبٍ استطاع أن يواصل طريقه نحو حلمه.': 'Behind every contribution is an impact, and behind every number is the story of a student who was able to continue on the path toward their dream.',
    'خلف كل مساهمة أثر، وخلف كل رقم حكاية طالب استطاع أن يواصل طريقه نحو حلمه.': 'Behind every contribution is an impact, and behind every number is the story of a student who was able to continue on the path toward their dream.',
    'بفضل الله، ثم بدعمكم وعطائكم، تمكّنت مبادرة سند من سداد رسوم 12 طالبًا في دنقلا بإجمالي مبلغ قدره 11,637,000 جنيه سوداني، موزّعين على النحو الآتي:': "By God's grace, and with your support and generosity, the Sanad Initiative was able to pay the fees of 12 students in Dongola, for a total amount of 11,637,000 Sudanese pounds, distributed as follows:",
    'بفضل الله، ثم بدعمكم وعطائكم، تمكنت مبادرة سند من سداد رسوم 12 طالبا في دنقلا بإجمالي مبلغ قدره 11,637,000 جنيه سوداني، موزعين على النحو الآتي:': "By God's grace, and with your support and generosity, the Sanad Initiative was able to pay the fees of 12 students in Dongola, for a total amount of 11,637,000 Sudanese pounds, distributed as follows:",
    '10 طلاب من الدفعة 20': '10 students from Batch 20',
    'طالبان من الدفعة 24': '2 students from Batch 24',
    'هذه الأرقام ليست مجرد مبالغ سُدّدت، بل خطوات جديدة في طريق العلم، وفرص أُتيحت لزملائنا لمواصلة مسيرتهم الأكاديمية دون أن تقف الظروف المادية عائقًا أمامهم.': 'These numbers are not merely amounts paid; they are new steps on the path of learning, and opportunities given to our colleagues to continue their academic journey without financial circumstances standing as an obstacle before them.',
    'هذه الأرقام ليست مجرد مبالغ سددت، بل خطوات جديدة في طريق العلم، وفرص أتيحت لزملائنا لمواصلة مسيرتهم الأكاديمية دون أن تقف الظروف المادية عائقا أمامهم.': 'These numbers are not merely amounts paid; they are new steps on the path of learning, and opportunities given to our colleagues to continue their academic journey without financial circumstances standing as an obstacle before them.',
    'لكل من ساهم، وتبرّع، وشارك، وسعى ليكون سندًا: شكرًا لكم؛ بعطائكم يتجدّد الأمل، وبمساندتكم نقترب أكثر من غايتنا.': 'To everyone who contributed, donated, shared, and strove to be a support: thank you. With your giving, hope is renewed, and with your support we move closer to our goal.',
    'لكل من ساهم، وتبرع، وشارك، وسعى ليكون سندا: شكرا لكم؛ بعطائكم يتجدد الأمل، وبمساندتكم نقترب أكثر من غايتنا.': 'To everyone who contributed, donated, shared, and strove to be a support: thank you. With your giving, hope is renewed, and with your support we move closer to our goal.',
    'ما زال المشوار مستمرًا، وما زال العطاء يصنع الفرق.': 'The journey continues, and giving still makes a difference.',
    'ما زال المشوار مستمرا، وما زال العطاء يصنع الفرق.': 'The journey continues, and giving still makes a difference.',
    'خليك سند… لأننا سند بعض.': 'Be a support... because we support one another.',
    'خليك سند... لأننا سند بعض.': 'Be a support... because we support one another.',
    '#مبادرة_سند': '#Sanad_Initiative',
    '#مكاشفة_مالية': '#Financial_Disclosure',
    '#خليك_سند': '#Be_A_Support',
    '#لا_نترك_أحدًا': '#Leave_No_One_Behind',
    '#لا_نترك_أحدا': '#Leave_No_One_Behind',
    'رابطة طلاب كلية الطب': 'Faculty of Medicine Students Association',
    'جامعة الرباط الوطني': 'National Ribat University',
    'مبادرة سند': 'Sanad Initiative',
    /* ---- Organizing committee: member names ---- */
    'محمد طارق عبد الكريم عبد الفضيل': 'Mohammed Tariq Abdel Karim Abdel Fadil',
    'أحمد أنور عبد العزيز كيلاني': 'Ahmed Anwar Abdel Aziz Kilani',
    'هديل حسب الرسول محمد أحمد': 'Hadeel Hasab Al-Rasoul Mohammed Ahmed',
    'محمد أسامة محمد عبدالله': 'Mohammed Osama Mohammed Abdullah',
    'آلاء إسماعيل صالح بابكر': 'Alaa Ismail Saleh Babiker',
    'آلاء محمد محمدعلي محمد': 'Alaa Mohammed Mohammed Ali Mohammed',
    'خديجة عاطف بابكر محمد': 'Khadija Atif Babiker Mohammed',
    'محمد أحمد محمد إبراهيم': 'Mohammed Ahmed Mohammed Ibrahim',
    'روان إسماعيل محمدالحسن': 'Rawan Ismail Mohammed Al-Hassan',
    'قبس وهيب ميرغني أحمد': 'Qabas Wahib Mirghani Ahmed',
    'محمد منير الطيب علي': 'Mohammed Munir Al-Tayeb Ali',
    'نورة إبراهيم تاج السر': 'Noura Ibrahim Taj Al-Sir',
    'علياء الصادق الطاهر': 'Alia Al-Sadiq Al-Tahir',
    'عزة طارق عبد القادر': 'Azza Tariq Abdel Qadir',
    'روان عمر أحمد محمد': 'Rawan Omar Ahmed Mohammed',
    'حمزة محمد حمزة بخيت': 'Hamza Mohammed Hamza Bakhit',
    'براءة أحمد صديق يوسف': 'Baraa Ahmed Siddiq Youssef',
    'قبس غاندي أنور فرح': 'Qabas Gandhi Anwar Farah',
    'إيمان محمد حسن آدم': 'Iman Mohammed Hassan Adam',
    'محمد عماد عبدالرحيم': 'Mohammed Emad Abdel Rahim',
    'محمد عبدالرحيم أحمد': 'Mohammed Abdel Rahim Ahmed',
    'ترتيل أحمد عبدالله': 'Tarteel Ahmed Abdullah',
    'دعاء أحمد الزبال': 'Duaa Ahmed Al-Zabbal',
    'رأفة عادل سيدأحمد': 'Raafa Adel Sayed Ahmed',
    'محمد شقيفة علي': 'Mohamed Shaqifa Ali',
    'محمد آدم سبيل': 'Mohammed Adam Sabil',
    'نعمة علي أحمد': 'Neama Ali Ahmed',
    'مزن الطريفي': 'Mazn Al-Turaifi',
    'آلاء علي عبود': 'Alaa Ali Abboud',
    'ربى صلاح حسن': 'Ruba Salah Hassan',
    'أماني حافظ': 'Amani Hafez',
    'عبد الرحمن أحمد': 'Abdel Rahman Ahmed',
    'مثاني علي الطيب': 'Mathani Ali Al-Tayeb',
    'عبدالله وليد': 'Abdullah Walid',
    'شذى حسن موسى': 'Shaza Hassan Musa',
    'آمال هشام': 'Amal Hisham',
    'محمد عبدالله': 'Mohammed Abdullah',
    'مأمون ماضي': 'Mamoun Madi', 'إسراء عثمان محمد عبد الحفيظ': 'Israa Osman Mohamed Abdel Hafiz',
    /* ---- Organizing committee: roles ---- */
    'ممثلة الدفعة ٢٠ ورئيسة لجنة الحصر': 'Batch 20 Representative and Chair of the Screening & Documentation Committee',
    'رئيس لجنة الشؤون المالية والعلاقات الخارجية': 'Chair of the Finance & External Relations Committee',
    'عضو لجنة الشؤون المالية والعلاقات الخارجية': 'Member of the Finance & External Relations Committee',
    'عضو اللجنة المالية والعلاقات الخارجية': 'Member of the Finance & External Relations Committee',
    'نائب رئيس اللجنة المنظمة': 'Vice Chair of the Organizing Committee',
    'رئيس اللجنة المنظمة': 'Chair of the Organizing Committee',
    'رئيس لجنة العلاقات الخارجية': 'Chair of the External Relations Committee',
    'رئيس اللجنة الإعلامية': 'Chair of the Media Committee',
    'عضو اللجنة الإعلامية': 'Member of the Media Committee',
    'رئيس اللجنة المالية': 'Chair of the Finance Committee',
    'عضو اللجنة المالية': 'Member of the Finance Committee',
    'عضو لجنة الحصر': 'Member of the Screening & Documentation Committee',
    'مؤسسة المبادرة': 'Founder of the Initiative',
    'ممثلة الدفعة': 'Batch Representative',
    'ممثل الدفعة': 'Batch Representative',
    'ممثلة دفعة': 'Batch Representative',
    'ممثل دفعة': 'Batch Representative',
    /* ---- Shared labels ---- */
    'آخر التحديثات': 'Latest Updates',
    'أعضاء اللجنة': 'Committee Members',
    'الدفعة': 'Batch',
    'دفعة': 'Batch',
    'جنيه سوداني': 'Sudanese pounds',
    'جنيه': 'pounds',
    'المنصب': 'Position',
    'إغلاق': 'Close',
    'سند': 'Sanad'
  };

  /* Avatar initials: single Arabic letters transliterated. */
  var LETTERS = {'ا':'A','أ':'A','إ':'I','آ':'A','ب':'B','ت':'T','ث':'Th','ج':'J','ح':'H','خ':'Kh','د':'D','ذ':'Th','ر':'R','ز':'Z','س':'S','ش':'Sh','ص':'S','ض':'D','ط':'T','ظ':'Z','ع':'A','غ':'Gh','ف':'F','ق':'Q','ك':'K','ل':'L','م':'M','ن':'N','ه':'H','و':'W','ي':'Y','ى':'A','ة':'a','ؤ':'W','ئ':'Y'};

  function norm(s) { return s.replace(/\uFDFD/g, 'بسم الله الرحمن الرحيم').replace(/\uFDF2/g, 'الله').replace(/[\u064B-\u0652\u0670\u0640]/g, '').replace(/[\u0671\u0622\u0623\u0625]/g, '\u0627'); } var NMAP = {}; Object.keys(MAP).forEach(function (k) { NMAP[norm(k)] = MAP[k]; }); var KEYS = Object.keys(NMAP).sort(function (a, b) { return b.length - a.length; });

  function isEnglish() {
    return (typeof lang !== 'undefined' && lang === 'en') ||
      document.documentElement.lang === 'en';
  }

  function translateText(s) {
    if (!s || !/[\u0600-\u06FF\uFDF2\uFDFD]/.test(s)) return s;
    var trimmed = s.trim();
    /* Whole-node avatar initials, e.g. two Arabic letters. */
    if (trimmed.length <= 3 && /^[\u0600-\u06FF]+$/.test(trimmed)) {
      return s.replace(trimmed, trimmed.split('').map(function (c) {
        return LETTERS[c] || '';
      }).join(''));
    }
    var out = norm(s);
    for (var i = 0; i < KEYS.length; i++) {
      if (out.indexOf(KEYS[i]) !== -1) out = out.split(KEYS[i]).join(NMAP[KEYS[i]]);
    }
    out = out.replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); })
             .replace(/،/g, ',').replace(/؛/g, ';').replace(/؟/g, '?');
    return out;
  }

  function translateRoot(root) {
    if (!root || !isEnglish()) return;
    root.style.direction = 'ltr';
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (n) {
      var t = translateText(n.nodeValue);
      if (t !== n.nodeValue) n.nodeValue = t;
    });
    root.querySelectorAll('[data-translate-attr]') /* alt/title/aria-label stay Arabic: member-extras matches cards by Arabic alt text */.forEach(function (el) {
      ['alt', 'title', 'aria-label'].forEach(function (attr) {
        var v = el.getAttribute(attr);
        if (v) el.setAttribute(attr, translateText(v));
      });
    });
  }

  function translateAll() {
    ['newslist', 'comlist', 'sanad-operational-modal'].forEach(function (id) {
      translateRoot(document.getElementById(id));
    });
  }

  /* Re-translate after every re-render (language toggle, search, Read more,
     content load, member-card popup). */
  ['renderNews', 'renderCom'].forEach(function (name) {
    var original = window[name];
    if (typeof original === 'function' && !original.__contentEn) {
      var wrapped = function () {
        var result = original.apply(this, arguments);
        translateAll();
        return result;
      };
      wrapped.__contentEn = true;
      window[name] = wrapped;
    }
  });

  if (window.MutationObserver) {
    var observer = new MutationObserver(function () { translateAll(); });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  window.translateSanadContent = translateAll;
  translateAll();
})();
