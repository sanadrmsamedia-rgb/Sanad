/* English translation for dynamic Arabic content (Latest Updates + Committee Members).
   The news posts and committee members come from the backend in Arabic only, so the
   i18n dictionary in js/i18n.js (static UI strings) never covered them. This file
   translates that rendered content whenever the English toggle is active.
   When a new news post or member is published, add its English text to MAP below. */
(function () {
  'use strict';

  var MAP = {
    /* ---- Latest Updates: post 1 ---- */
    'تقرير الدفعة الثالثة لتبرعات أبناء رمسا بالمهجر': "Report on the third batch of donations from Ramsa's sons abroad",
    'تقرير الدفعة الثالثة لتبرعات أبناء رمسا في المهجر': "Report on the third batch of donations from Ramsa's sons abroad",
    'تقرير الدفعة الثالثة لتبرعات أبناء رمسا': "Report on the third batch of donations from Ramsa's sons",
    'بسم الله الرحمن الرحيم': 'In the name of God, the Most Gracious, the Most Merciful',
    'أيها الأحبة الكرام، أبناء رمسا الأوفياء، سلامٌ عليكم ورحمة الله وبركاته،': "Dear beloved and loyal sons of Ramsa, peace and God's mercy and blessings be upon you.",
    'أيها الأحبة الكرام، أبناء رمسا الأوفياء، سلام عليكم ورحمة الله وبركاته،': "Dear beloved and loyal sons of Ramsa, peace and God's mercy and blessings be upon you.",
    'نُطلعكم اليوم على آخر مستجدات مبادرة "سند" المباركة، التي ما تزال بفضل الله ثم بدعمكم تثمر خيرًا وعطاءً لأهلنا في رمسا.': 'Today we share the latest updates on the blessed "Sanad" initiative, which, by the grace of God and with your support, continues to bear fruit in goodness and giving for our people in Ramsa.',
    'نطلعكم اليوم على آخر مستجدات مبادرة "سند" المباركة، التي ما تزال بفضل الله ثم بدعمكم تثمر خيرا وعطاء لأهلنا في رمسا.': 'Today we share the latest updates on the blessed "Sanad" initiative, which, by the grace of God and with your support, continues to bear fruit in goodness and giving for our people in Ramsa.',
    'لقد تم بحمد الله توزيع الدفعة الثالثة من التبرعات، بإجمالي مبلغ قدره 11,637,000 جنيه سوداني، وُزِّع على النحو الآتي:': 'By the grace of God, the third batch of donations has been distributed, totaling 11,637,000 Sudanese pounds, allocated as follows:',
    'لقد تم بحمد الله توزيع الدفعة الثالثة من التبرعات، بإجمالي مبلغ قدره 11,637,000 جنيه سوداني، وزع على النحو الآتي:': 'By the grace of God, the third batch of donations has been distributed, totaling 11,637,000 Sudanese pounds, allocated as follows:',
    'دعم مركز الامتحانات': 'Support for the examination center',
    'دعم محطة مياه رمسا': 'Support for the Ramsa water station',
    'تركيب منظومة طاقة شمسية لمسجد رمسا العتيق': 'Installing a solar power system for the old Ramsa mosque',
    'مساعدات علاجية لعدد من المرضى': 'Medical assistance for a number of patients',
    'نسأل الله أن يتقبل من كل من ساهم وبذل، وأن يجعل هذا العطاء في موازين حسناتكم، وأن يديم على رمسا وأهلها نعمة التكافل والتراحم.': 'We ask God to accept from everyone who contributed and gave, to place this giving in the balance of your good deeds, and to preserve for Ramsa and its people the blessing of solidarity and compassion.',
    'جزاكم الله خيرًا، وبارك في أموالكم وأهليكم.': 'May God reward you with goodness and bless your wealth and your families.',
    'جزاكم الله خيرا، وبارك في أموالكم وأهليكم.': 'May God reward you with goodness and bless your wealth and your families.',
    'لجنة سند الخيرية': 'Sanad Charitable Committee',
    /* ---- Latest Updates: post 2 ---- */
    'إطلاق مبادرة سند لدعم أهل رمسا': 'Launch of the Sanad initiative to support the people of Ramsa',
    'يسر لجنة سند أن تعلن عن انطلاق مبادرة سند لدعم الأسر المحتاجة في رمسا في مجالات الصحة والتعليم والمياه، بدعم كريم من أبناء رمسا في المهجر.': "The Sanad Committee is pleased to announce the launch of the Sanad initiative to support families in need in Ramsa in the areas of health, education, and water, with the generous support of Ramsa's sons abroad.",
    'يَسُرّ لجنة سند أن تعلن عن انطلاق مبادرة سند لدعم الأسر المحتاجة في رمسا في مجالات الصحة والتعليم والمياه، بدعم كريم من أبناء رمسا في المهجر.': "The Sanad Committee is pleased to announce the launch of the Sanad initiative to support families in need in Ramsa in the areas of health, education, and water, with the generous support of Ramsa's sons abroad.",
    /* ---- Committee Members: names ---- */
    'أحمد عمر العوض': 'Ahmed Omar Al-Awad',
    'أسامة خالد العوض': 'Osama Khaled Al-Awad',
    'أميرة عبدالرحمن السيد': 'Amira Abdelrahman Al-Sayed',
    'ياسر محمد الأمين': 'Yasir Mohammed Al-Amin',
    'معاذ الأمين عمر': 'Moath Al-Amin Omar',
    'عمر الحبيب محمد': 'Omar Al-Habib Mohammed',
    'علي المبارك عمر': 'Ali Al-Mubarak Omar',
    'عمار الأمين عمر': 'Ammar Al-Amin Omar',
    'عبدالعزيز حسين': 'Abdelaziz Hussein',
    'فاطمة محمد الحسن': 'Fatima Mohammed Al-Hassan',
    'إبراهيم عبدالله محمد': 'Ibrahim Abdullah Mohammed',
    'ياسر الحسن علي': 'Yasser Al-Hassan Ali',
    'الحسين محمد الأمين': 'Al-Hussein Mohammed Al-Amin',
    'أسماء محمد علي': 'Asmaa Mohammed Ali',
    'هدى المبارك عمر': 'Huda Al-Mubarak Omar',
    'الهادي عبدالرحمن': 'Al-Hadi Abdelrahman',
    'آمنة الفكي محمد': 'Amna Al-Faki Mohammed',
    'إسراء محمد الأمين': 'Israa Mohammed Al-Amin',
    'أبو بكر الصديق عمر': 'Abu Bakr Al-Siddiq Omar',
    'هناء عبدالله محمد': 'Hana Abdullah Mohammed',
    'محمد إبراهيم ماير': 'Mohammed Ibrahim Mayer',
    'محمد ابراهيم ماير': 'Mohammed Ibrahim Mayer',
    'محمد المبارك عمر': 'Mohammed Al-Mubarak Omar',
    'محمد الصديق عمر': 'Mohammed Al-Siddiq Omar',
    'الصادق محمد الأمين': 'Al-Sadiq Mohammed Al-Amin',
    'الدرديري محمد عمر': 'Al-Dardiri Mohammed Omar',
    'المبارك عمر محمد': 'Al-Mubarak Omar Mohammed',
    /* ---- Committee Members: roles / labels ---- */
    'نائب الأمين العام': 'Deputy Secretary-General',
    'نائب أمين الصندوق': 'Deputy Treasurer',
    'رئيس اللجنة': 'Committee Chair',
    'نائب الرئيس': 'Vice Chair',
    'الأمين العام': 'Secretary-General',
    'أمين الصندوق': 'Treasurer',
    'عضو اللجنة': 'Committee Member',
    'لجنة سند': 'Sanad Committee',
    'الدورة الثانية': 'Second round',
    'الدورة الأولى': 'First round',
    'آخر التحديثات': 'Latest Updates',
    'أعضاء اللجنة': 'Committee Members',
    'المنصب': 'Position',
    'الدفعة': 'Batch',
    'دفعة': 'Batch',
    'إغلاق': 'Close',
    'عضو': 'Member',
    'رئيس': 'Chair',
    'نائب': 'Deputy',
    'جنيه سوداني': 'Sudanese pounds',
    'جنيه': 'pounds',
    'رمسا': 'Ramsa',
    'سند': 'Sanad'
  };

  /* Avatar initials: single Arabic letters transliterated. */
  var LETTERS = {'ا':'A','أ':'A','إ':'I','آ':'A','ب':'B','ت':'T','ث':'Th','ج':'J','ح':'H','خ':'Kh','د':'D','ذ':'Th','ر':'R','ز':'Z','س':'S','ش':'Sh','ص':'S','ض':'D','ط':'T','ظ':'Z','ع':'A','غ':'Gh','ف':'F','ق':'Q','ك':'K','ل':'L','م':'M','ن':'N','ه':'H','و':'W','ي':'Y','ى':'A','ة':'a','ؤ':'W','ئ':'Y'};

  var KEYS = Object.keys(MAP).sort(function (a, b) { return b.length - a.length; });

  function isEnglish() {
    return (typeof lang !== 'undefined' && lang === 'en') ||
      document.documentElement.lang === 'en';
  }

  function translateText(s) {
    if (!s || !/[\u0600-\u06FF]/.test(s)) return s;
    var trimmed = s.trim();
    /* Whole-node avatar initials, e.g. two Arabic letters. */
    if (trimmed.length <= 3 && /^[\u0600-\u06FF]+$/.test(trimmed)) {
      return s.replace(trimmed, trimmed.split('').map(function (c) {
        return LETTERS[c] || '';
      }).join(''));
    }
    var out = s;
    for (var i = 0; i < KEYS.length; i++) {
      if (out.indexOf(KEYS[i]) !== -1) out = out.split(KEYS[i]).join(MAP[KEYS[i]]);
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
    root.querySelectorAll('[alt],[title],[aria-label]').forEach(function (el) {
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
