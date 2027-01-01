/* Meso Gym website Gymbot. Same character as the in-app chat.
   Dev preview: canned answers from the site FAQ and prices.js. No Gemini key and no Function call.
   Calls askGymbotSite on the dev preview. FAQ answers are used if the Function errors or the cap is hit. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.GymbotAnswers = api;
    if (typeof document !== 'undefined') api.mount();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  var NAME = 'Gymbot';
  var GREETING = "Hi, I'm Gymbot (call me Jim)";
  var INTRO = 'Ask about Meso Gym, its features, plans and prices, or how to get the app.';
  var DEV_BANNER = 'Dev preview only. Not the live Meso Gym website.';
  var DISCLAIMER = 'Gymbot can be wrong. Prices follow your browser currency.';
  var INPUT_MAX = 800;
  var ADVICE = "I can't advise on that. Sharp, swollen, numb, or lingering pain is worth getting checked by a professional. I can still help with how Meso Gym works, its plans or its prices.";
  var FALLBACK = "I can help with what Meso Gym is, Adaptive Hypertrophy, Adaptive Cardio and Adaptive Calories, prices and plans, getting the app, working offline, or how it compares with RP. Or see the FAQ.";
  var SUGGESTIONS = [
    'What is Meso Gym?',
    'How does the cardio app work?',
    'How does Adaptive Calories work?',
    'What does it cost?',
    'How do I get the app?',
    'How does it compare with RP?'
  ];
  var APPLE = (typeof window !== 'undefined' && window.MG_APP && window.MG_APP.IOS_URL) || 'https://apps.apple.com/app/id6821985919';
  var PLAY = 'https://play.google.com/store/apps/details?id=com.mesolab.app';
  var WEBAPP = 'https://app.mesogym.com/';
  var RED_FLAG = /sharp(?:\s+or\s+stabbing)?\s+(?:pain|ache)|stabbing(?:\s+pain)?|chest\s+pain|pain\s+in\s+(?:my\s+)?chest|\bswell(?:ing|ed)\b|\bswollen\b|\bnumb(?:ness|s)?\b|\btingl(?:e|ing)\b|dizz(?:y|iness)|light[- ]?headed|\bfaint(?:ed|ing)\b|(?:\b(?:an?|my|this|the)\s+injur(?:y|ies)\b|\binjured\b|\b(?:knee|shoulder|elbow|wrist|hip|neck|ankle|back|hamstring|quad|calf|groin)\s+injur(?:y|ies)\b)|\btorn\b|sprain(?:ed|s)?|fracture[ds]?|broken\s+bone|\bdiagnos\w*|(?:pain|hurt(?:s|ing)?|aching|ache|soreness)\s+(?:that\s+)?(?:has\s+)?(?:last(?:ed|ing)|linger(?:s|ed|ing)|for)\s+(?:more\s+than\s+)?(?:a\s+few\s+|several\s+|many\s+|\d+\s+)?(?:days?|weeks?|months?)|(?:for|lasting)\s+(?:more\s+than\s+)?(?:a\s+few\s+|several\s+|\d+\s+)?(?:days?|weeks?)\s+(?:of\s+)?(?:pain|soreness)|been\s+(?:hurting|sore|in\s+pain)\s+for|\bpainkillers?\b|\bibuprofen\b|\bparacetamol\b|\bacetaminophen\b|\bnsaids?\b|\bsteroids?\b|\bsarms?\b|(?:dose|dosage)\s+of|how\s+many\s+mg\b|\b\d+\s*mg\b|how\s+much\s+(?:creatine|pre[- ]?workout|caffeine|ephedrine|clenbuterol|tren(?:bolone)?|testosterone|sarms?|steroids?)|eating\s+disorder|anorexi(?:a|c)|bulimi(?:a|c)|binge\s*eat|purging/i;

  function norm(s) {
    return String(s || '').toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();
  }
  function has(t, re) { return re.test(t); }
  function score(t, words) {
    var n = 0;
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if (w instanceof RegExp) { if (w.test(t)) n += 2; }
      else if (t.indexOf(w) !== -1) n += (w.length > 8 ? 2 : 1);
    }
    return n;
  }
  function fmt(prices, n) {
    if (!prices || typeof n !== 'number') return null;
    if (typeof prices.format === 'function') return prices.format(n);
    var snap = prices.snapshot ? prices.snapshot() : prices;
    if (snap && snap.symbol != null) return snap.symbol + (typeof prices.money === 'function' ? prices.money(n) : String(n));
    return null;
  }
  function snapOf(prices) {
    if (!prices) return null;
    if (typeof prices.snapshot === 'function') return prices.snapshot();
    return prices.website ? prices : null;
  }
  function amt(snap, n) {
    if (!snap || typeof n !== 'number') return 'the current website price';
    var s = snap.symbol || '$';
    var m = (n % 1) ? n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : String(n);
    return s + m;
  }

  function storeYearly(snap, key) {
    var text = amt(snap, snap.store[key]);
    if (snap.storeVaries && snap.storeVaries[key] && typeof snap.store[key] === 'number') return 'from ' + text;
    return text;
  }

  function answerWhat() {
    return {
      topic: 'what',
      text: 'Meso Gym is an Adaptive Hypertrophy, Adaptive Cardio and Adaptive Calories app for Android, web and iPhone. The Android app is on Google Play, and the web app is at app.mesogym.com (it works in Safari on iPhone). The iPhone app is on the App Store.\n\nIt plans your training, gives every workout a clear target, then uses how it went to set next week. Start with muscle, add cardio and track your food with Adaptive Calories. You always see what changed and why. You can try a 7-day Pro trial on the Individual plan, or try the demo first.',
      links: [{ href: '/', label: 'Home' }, { href: '/try-demo.html', label: 'Try the demo' }, { href: '/download.html', label: 'Download' }]
    };
  }
  function answerCardio() {
    return {
      topic: 'cardio',
      text: 'Meso Gym cardio is a full adaptive cardio app for anyone, in the same app as hypertrophy training. Tell Meso Gym your goal and how much time you have. It plans your cardio week, steps it up when a workout felt manageable, and gives you a deload week after a few harder ones.\n\nGoals are Lose fat, Support my lifting, Endurance, General fitness or Speed. Your age is also used when the week is planned. It is not only for people who lift.',
      links: [{ href: '/cardio.html', label: 'Cardio' }, { href: '/cardio-plans.html', label: 'Cardio plans' }]
    };
  }
  function answerCalories() {
    return {
      topic: 'calories',
      text: 'Adaptive Calories is a simple food log in the same Meso Gym app as Adaptive Hypertrophy and Adaptive Cardio. Log a meal by AI photo, text or voice, scan a barcode (looked up with Open Food Facts) or tap Copy yesterday to log all of yesterday\u2019s meals again in one tap. Every estimate opens a review screen, so you can fix anything before you save it.\n\nDaily micros cover fiber and fruit and veg, plus a weekly note on how many different plants you logged, building toward 15 or more in a week.\n\nWeigh in regularly. Once you have at least 2 weigh-ins at least 5 days apart, your weekly Auto-adapt check-in suggests small daily calorie nudges from your weigh-ins and logged days, and shows you why. Nothing changes until you tap Apply, so you choose whether to use it.\n\nYour trainer can see a Calories overview with your daily average calories, protein target days and bodyweight trend. Meal photos stay on your device unless you turn on 14-day trainer meal photo sharing, which is off by default and can be stopped anytime.\n\nAdaptive Calories is built for general wellness and training support. It is not medical advice and does not give set meal plans.',
      links: [{ href: '/calories.html', label: 'Adaptive Calories' }, { href: '/help/#calories', label: 'Adaptive Calories help' }]
    };
  }
  function answerHypertrophy() {
    return {
      topic: 'hypertrophy',
      text: 'For muscle, Meso Gym plans your training in mesocycles: usually 4, 5 or 6 working weeks plus a deload week. Every workout has an RIR target (how many reps you could still have done), and next week is set from your feedback: how sore a muscle was, plus the pump and workload you rated.\n\nBuild It For Me asks four questions and plans the whole block. You can also start from one of 11 starter splits or build your own. It supports Hypertrophy, Strength and Toning, in kg or lb.',
      links: [{ href: '/hypertrophy-app.html', label: 'Hypertrophy app' }, { href: '/build-your-mesocycle.html', label: 'Build your mesocycle' }, { href: '/training-guide.html', label: 'Training guide' }]
    };
  }
  function answerOffline() {
    return {
      topic: 'offline',
      text: 'Yes, in the iPhone and Android apps. Your mesos, workouts, logging, progress, badges and Help all work with no signal, and changes sync to your account when you are back online. You need a connection to sign in the first time, buy or change a plan, and message a coach. The web app at app.mesogym.com needs a connection.\n\nProgress photos stay on your phone and are never uploaded.',
      links: [{ href: '/download.html', label: 'Download' }, { href: '/faq.html', label: 'FAQ' }]
    };
  }
  function answerGet() {
    return {
      topic: 'get',
      text: 'Get Meso Gym on the App Store for iPhone, on Google Play for Android, or sign in to the web app at app.mesogym.com with the same Meso Gym account. Training syncs between them.\n\nIndividual starts with a 7-day Pro trial. You can also try the demo first.',
      links: [
        { href: '/download.html', label: 'Download' },
        { href: APPLE, label: 'App Store' },
        { href: PLAY, label: 'Google Play' },
        { href: WEBAPP, label: 'Web app' },
        { href: '/try-demo.html', label: 'Try the demo' }
      ]
    };
  }
  function answerTrial() {
    return {
      topic: 'trial',
      text: 'Yes. The Individual plan starts with a 7-day Pro trial, in the app or on the website (one trial per person or payment method). Family and trainer plans start right away with no trial. You can also try the demo without subscribing.',
      links: [{ href: '/pricing.html', label: 'Pricing' }, { href: '/try-demo.html', label: 'Try the demo' }, { href: '/download.html', label: 'Download' }]
    };
  }
  function answerRp(snap) {
    var lines = [
      'Meso Gym is a separate Adaptive Hypertrophy, Adaptive Cardio and Adaptive Calories app with mesocycles, RIR targets, deloads, and weekly pump, soreness and workload feedback. It is not affiliated with, endorsed by or connected to Renaissance Periodization or the RP Hypertrophy app.',
      'You can bring RP training across: export your data from the RP Hypertrophy app, then use Settings › Backup › Import from RP in Meso Gym. Finished mesocycles come across with their logged sets, and unstarted plans become templates. Import is in the web app and the Android app now (version 1.4.0 and later), and in the iPhone app.'
    ];
    if (snap && snap.website) {
      var w = snap.website;
      var bit = 'On our website, Individual is ' + amt(snap, w.individualMonthly) + ' a month or ' + amt(snap, w.individualYearly) + ' a year, and it includes a 7-day Pro trial. Website prices are cheaper than in the app.';
      if (snap.competitor && snap.competitor.rp && snap.competitor.rp[0] != null && snap.competitor.rp[1] != null) {
        bit += ' RP Hypertrophy is listed at ' + amt(snap, snap.competitor.rp[0]) + ' a month or ' + amt(snap, snap.competitor.rp[1]) + ' a year in the App Store we last checked.';
      } else {
        bit += ' See Meso Gym vs RP for the side-by-side, including RP prices in currencies we have checked.';
      }
      lines.push(bit);
    }
    lines.push('Meso Gym also includes Adaptive Cardio, Adaptive Calories, a Family plan, and trainer and gym plans. RP is a hypertrophy app.');
    return {
      topic: 'rp',
      text: lines.join('\n\n'),
      links: [
        { href: '/rp-hypertrophy-alternative.html', label: 'Meso Gym vs RP' },
        { href: '/switch-from-rp.html', label: 'Switch from RP' },
        { href: '/pricing.html', label: 'Pricing' }
      ]
    };
  }
  function answerUnits() {
    return {
      topic: 'units',
      text: 'Yes. You can use kg or lb. Set your default unit in Settings, and choose kg or lb for each mesocycle when you build it. Each mesocycle keeps its own unit. Our screenshots show kg.',
      links: [{ href: '/faq.html', label: 'FAQ' }]
    };
  }
  function answerCancel() {
    return {
      topic: 'cancel',
      text: 'Subscriptions bought in the app are managed through Google Play or the App Store, so cancel there, and tap Restore purchases in the app to restore one. Website plans are managed with Manage subscription on app.mesogym.com/subscribe.',
      links: [{ href: '/pricing.html', label: 'Pricing' }, { href: WEBAPP + 'subscribe', label: 'Manage subscription' }, { href: '/faq.html', label: 'FAQ' }]
    };
  }
  function answerCoachClient() {
    return {
      topic: 'coach-client',
      text: 'If you are a personal trainer\'s client, you do not need to pay Meso Gym. Enter your trainer\'s invite code on the Account tab for Meso Gym Pro while their plan is active. You may still pay your coach separately for coaching.\n\nTo find a coach in the app, open Looking for a coach under Account, filter by specialty and level, then message a coach.',
      links: [{ href: '/trainer-plans.html', label: 'Trainer plans' }, { href: '/for-coaches.html', label: 'For coaches' }]
    };
  }
  function answerContact() {
    return {
      topic: 'contact',
      text: 'For questions the site does not cover, use the contact page. Billing for website plans is managed at app.mesogym.com/subscribe. App Store or Google Play purchases are managed in those stores.',
      links: [{ href: '/contact.html', label: 'Contact' }, { href: '/support.html', label: 'Support' }, { href: '/faq.html', label: 'FAQ' }]
    };
  }
  function planLines(snap) {
    var t = snap.trainer;
    return [
      'PT Starter (you plus up to 4 clients): ' + amt(snap, t.pt_starter.monthly) + ' a month or ' + amt(snap, t.pt_starter.yearly) + ' a year.',
      'Pro Trainer (you plus up to 9 clients): ' + amt(snap, t.pt_pro.monthly) + ' a month or ' + amt(snap, t.pt_pro.yearly) + ' a year.',
      'Studio (up to 3 trainers and up to 19 clients): ' + amt(snap, t.pt_studio.monthly) + ' a month or ' + amt(snap, t.pt_studio.yearly) + ' a year.',
      'Small Gym (up to 100 members and 10 trainers): ' + amt(snap, t.small_gym.monthly) + ' a month or ' + amt(snap, t.small_gym.yearly) + ' a year.',
      'Large Gym (one location, over 100 members and 20 trainers): ' + amt(snap, t.large_gym.monthly) + ' a month or ' + amt(snap, t.large_gym.yearly) + ' a year.',
      'Corporate (40 trainers at each verified location) is ' + amt(snap, t.corporate.monthly) + ' a month plus ' + amt(snap, t.corporate_site.monthly) + ' per site, set up on request.'
    ].join('\n');
  }
  function namedPlan(t) {
    if (has(t, /\bcorporate\b/)) return 'corporate';
    if (has(t, /\blarge\s+gym\b/)) return 'large_gym';
    if (has(t, /\bsmall\s+gym\b/)) return 'small_gym';
    if (has(t, /\bstudio\b/)) return 'studio';
    if (has(t, /\bpro\s+trainer\b/)) return 'pt_pro';
    if (has(t, /\bpt\s+starter\b|\bstarter\s+plan\b/)) return 'pt_starter';
    if (has(t, /\bfamily\b/)) return 'family';
    if (has(t, /\bindividual\b|\bjust me\b|\bmyself\b|\bpersonal plan\b/)) return 'individual';
    if (has(t, /\bgym plan|\bfor gyms\b|\bgym owner\b/)) return 'gyms';
    if (has(t, /\btrainer plan|\bfor coaches\b|\bpersonal trainer|\bcoaches\b|\bcoach plan\b/)) return 'trainers';
    return null;
  }
  function answerPrices(snap, t) {
    if (!snap || !snap.website) {
      return {
        topic: 'pricing',
        text: 'Website prices are cheaper than in the app, and they follow your browser currency. Individual includes a 7-day Pro trial. Family covers up to 5 people. Trainer and gym plans are sold on our website only and start straight away with no trial. See Pricing for the current amounts.',
        links: [{ href: '/pricing.html', label: 'Pricing' }, { href: '/plans.html', label: 'All plans' }]
      };
    }
    var w = snap.website;
    var named = namedPlan(t);
    var parts = [];
    if (named === 'family') {
      parts.push('Family is ' + amt(snap, w.familyMonthly) + ' a month or ' + amt(snap, w.familyYearly) + ' a year on our website, for up to 5 people (you plus 4), each with their own account and program. There is no trial on Family. Website prices are cheaper than in the app.');
    } else if (named === 'individual') {
      parts.push('Individual is ' + amt(snap, w.individualMonthly) + ' a month or ' + amt(snap, w.individualYearly) + ' a year on our website, with a 7-day Pro trial. Website prices are cheaper than in the app. In the app, Individual is ' + amt(snap, snap.store.individualMonthly) + ' a month or ' + storeYearly(snap, 'individualYearly') + ' a year.');
    } else if (named === 'pt_starter' || named === 'pt_pro' || named === 'studio' || named === 'small_gym' || named === 'large_gym' || named === 'corporate' || named === 'gyms' || named === 'trainers') {
      parts.push('Trainer and gym plans are sold on our website only, start straight away with no trial, and every client or member gets Meso Gym Pro.');
      parts.push(planLines(snap));
    } else {
      parts.push('On our website, Individual is ' + amt(snap, w.individualMonthly) + ' a month or ' + amt(snap, w.individualYearly) + ' a year, and it includes a 7-day Pro trial. Family (up to 5 people) is ' + amt(snap, w.familyMonthly) + ' a month or ' + amt(snap, w.familyYearly) + ' a year. Website prices are cheaper than in the app.');
      parts.push('Trainer and gym plans are sold on our website only, with no trial:\n' + planLines(snap));
    }
    if (has(t, /\bin the app\b|\bapp store\b|\bgoogle play\b|\bstore price/)) {
      parts.push('In the app, Individual is ' + amt(snap, snap.store.individualMonthly) + ' a month or ' + storeYearly(snap, 'individualYearly') + ' a year, and Family is ' + amt(snap, snap.store.familyMonthly) + ' a month or ' + storeYearly(snap, 'familyYearly') + ' a year.');
    }
    var links = [{ href: '/pricing.html', label: 'Pricing' }, { href: '/plans.html', label: 'All plans' }];
    if (named === 'family') links.push({ href: '/family-plan.html', label: 'Family plan' });
    if (named === 'pt_starter' || named === 'pt_pro' || named === 'trainers') links.push({ href: '/trainer-plans.html', label: 'Trainer plans' });
    if (named === 'studio' || named === 'small_gym' || named === 'large_gym' || named === 'corporate' || named === 'gyms') links.push({ href: '/workout-app-for-gyms.html', label: 'Gym plans' });
    return { topic: 'pricing', text: parts.join('\n\n'), links: links };
  }

  function answerNfc() {
    return {
      topic: 'nfc-plaque',
      text: 'Studio, Small Gym, Large Gym and Corporate include branded NFC plaques with the gym\u2019s logo for the gym floor, past the front desk. Free members who don\u2019t have a trainer tap the plaque with their phone once every 30 days inside the gym to keep their free Meso Gym access active. Paying PT clients don\u2019t need to tap. The plaques work alongside the door and billing software the gym already uses. Built to prevent sharing: each plaque uses an NTAG 424 DNA chip, and every tap creates a one-time signed link, so a tap can\u2019t be shared or forwarded.',
      links: [{ href: '/workout-app-for-gyms.html#nfc-plaques', label: 'Gym-floor NFC plaques' }, { href: '/faq.html', label: 'FAQ' }]
    };
  }
  function answer(question, prices) {
    var t = norm(question);
    if (!t) return { topic: 'empty', text: FALLBACK, links: [{ href: '/faq.html', label: 'FAQ' }] };
    if (t.length > INPUT_MAX) return { topic: 'invalid', text: 'Send a short message, in 800 characters or less.', links: [] };
    if (/\bnfc\b|\bplaques?\b|ntag\s*424|tap (?:to check in|every 30 days)|(?:pt|paying) clients? (?:need|have) to tap|need to tap\b/.test(t)) return answerNfc();

    if (RED_FLAG.test(t)) return { topic: 'advice', text: ADVICE, links: [{ href: '/faq.html', label: 'FAQ' }] };

    var snap = snapOf(prices);
    var scores = {
      what: score(t, [/\bwhat is meso gym\b/, /\bwhat's meso gym\b/, /\bwhats meso gym\b/, /\bwho is meso gym\b/, /\btell me about\b/, /\bwhat (?:is|does) (?:this|the) app\b/, /\babout meso gym\b/, 'what is it', 'what do you do']),
      cardio: score(t, [/\bcardio\b/, /\brunning\b/, /\browing\b/, /\bcycling\b/, /\bzone 2\b/, /\blose fat\b/, /\bmaintain\b/, 'support my lifting', /\bfitness app\b/]),
      calories: score(t, [/\badaptive calories\b/, /\bcalories?\b/, /\bmacros?\b/, /\bfood log/, /\blog(?:ging)? (?:a |my |your )?meals?\b/, /\bmeals?\b/, /\bmeal photos?\b/, /\bbarcode/, 'open food facts', /\bweigh[- ]?ins?\b/, /\bauto[- ]?adapt\b/, /\bprotein\b/, /\bcarbs?\b/, /\bfiber\b/, /\bfibre\b/, 'fruit and veg', /\bplants?\b/, 'copy yesterday', /\bnutrition\b/, /\bfood\b/, /\bweekly check[- ]?in\b/]),
      hypertrophy: score(t, [/\bhypertrophy\b/, /\bmesocycle\b/, /\bmeso\b/, /\blifting\b/, /\bmuscle\b/, /\brir\b/, /\bdeload\b/, /\bmev\b/, /\bmrv\b/, 'build it for me', /\bstarter splits?\b/, /\bstrength\b/, /\btoning\b/]),
      pricing: score(t, [/\bprice/, /\bpricing\b/, /\bcost\b/, /\bhow much\b/, /\bsubscription\b/, /\bsubscribe\b/, /\bcheaper\b/, /\bcurrency\b/, /\bbilling\b/, /\bpay\b/, /\bpaid\b/]),
      plans: score(t, [/\bplans?\b/, /\bindividual\b/, /\bfamily\b/, /\bpt starter\b/, /\bpro trainer\b/, /\bstudio\b/, /\bsmall gym\b/, /\blarge gym\b/, /\bcorporate\b/, /\btrainer\b/, /\bcoaches?\b/, /\bgyms?\b/]),
      get: score(t, [/\bdownload\b/, /\bapp store\b/, /\bgoogle play\b/, /\biphone\b/, /\bandroid\b/, /\bios\b/, /\bweb app\b/, /\bget the app\b/, /\binstall\b/, 'where can i use', 'what devices']),
      offline: score(t, [/\boffline\b/, 'no signal', 'no wifi', 'no wi-fi', 'without internet', 'works without', 'in the gym']),
      rp: score(t, [/\brp\b/, 'renaissance', 'hypertrophy app', /\bimport from rp\b/, /\bswitch from rp\b/, /\balternative to rp\b/, /\bcompared? (?:to|with) rp\b/, /\bvs\.? rp\b/]),
      trial: score(t, [/\btrial\b/, /\bfree trial\b/, /\btry (?:it )?for free\b/, /\bfree\b/]),
      cancel: score(t, [/\bcancel\b/, /\brestore\b/, /\brefund\b/, 'manage subscription']),
      units: score(t, [/\bkg\b/, /\blb\b/, /\bpounds?\b/, /\bkilos?\b/, /\bkilograms?\b/, /\bunits?\b/]),
      'coach-client': score(t, ['invite code', "trainer's client", 'trainers client', 'do i need to pay', 'find a coach', 'looking for a coach']),
      contact: score(t, [/\bcontact\b/, /\bsupport\b/, /\bemail\b/, /\bhelp desk\b/])
    };

    // "in the gym" alone shouldn't beat a real cardio/price question; only count offline if offline-ish.
    if (!has(t, /\boffline\b|no signal|no wifi|no wi-fi|without internet|works without/)) {
      if (scores.offline && !has(t, /in the gym/)) { /* keep */ }
      if (!has(t, /\boffline\b|no signal|no wifi|no wi-fi|without internet|works without/)) scores.offline = has(t, /work(?:s)? offline|offline/) ? scores.offline : 0;
    }

    var order = ['advice', 'rp', 'offline', 'cancel', 'units', 'coach-client', 'trial', 'pricing', 'plans', 'get', 'cardio', 'calories', 'hypertrophy', 'what', 'contact'];
    var best = '', bestN = 0;
    Object.keys(scores).forEach(function (k) {
      if (scores[k] > bestN) { bestN = scores[k]; best = k; }
    });
    if (bestN <= 0) {
      if (has(t, /\bmeso gym\b/) && has(t, /\bwhat\b/)) return answerWhat();
      return { topic: 'fallback', text: FALLBACK, links: [{ href: '/faq.html', label: 'FAQ' }, { href: '/pricing.html', label: 'Pricing' }, { href: '/download.html', label: 'Download' }] };
    }

    var named = namedPlan(t);
    if (named && best !== 'rp' && best !== 'cancel' && best !== 'coach-client' && best !== 'trial') return answerPrices(snap, t);
    if (best === 'pricing' || best === 'plans') return answerPrices(snap, t);
    if (best === 'what') return answerWhat();
    if (best === 'cardio') return answerCardio();
    if (best === 'calories') return answerCalories();
    if (best === 'hypertrophy') return answerHypertrophy();
    if (best === 'offline') return answerOffline();
    if (best === 'get') return answerGet();
    if (best === 'trial') return answerTrial();
    if (best === 'rp') return answerRp(snap);
    if (best === 'units') return answerUnits();
    if (best === 'cancel') return answerCancel();
    if (best === 'coach-client') return answerCoachClient();
    if (best === 'contact') return answerContact();
    return { topic: 'fallback', text: FALLBACK, links: [{ href: '/faq.html', label: 'FAQ' }] };
  }


  var LIVE_ENDPOINT = 'https://europe-west2-meso-lab-app.cloudfunctions.net/askGymbotSite';
  function historyForAsk(msgs) {
    var out = [];
    for (var i = 0; i < msgs.length; i++) {
      var m = msgs[i];
      var role = m.role === 'user' ? 'user' : 'model';
      if (m.text) out.push({ role: role, text: String(m.text).slice(0, INPUT_MAX) });
    }
    return out.slice(-16);
  }
  function askLive(message, history, currency) {
    return fetch(LIVE_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data: { message: message, history: history, currency: currency } }),
      signal: AbortSignal.timeout(20000)
    }).then(function (res) {
      if (!res.ok) return null;
      return res.json().catch(function () { return null; });
    }).then(function (body) {
      var result = body && body.result;
      if (!result || typeof result.code !== 'string') return null;
      return result;
    });
  }

  /* ---- UI (browser only) ---- */
  var HISTORY_KEY = 'mesogym-site-gymbot';
  function motionOk() {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (typeof document !== 'undefined' && document.hidden) return false;
    return true;
  }
  function readHistory() {
    try {
      var raw = sessionStorage.getItem(HISTORY_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.slice(-40) : [];
    } catch (e) { return []; }
  }
  function writeHistory(msgs) {
    try { sessionStorage.setItem(HISTORY_KEY, JSON.stringify(msgs.slice(-40))); } catch (e) {}
  }
  function pricesApi() { return (typeof window !== 'undefined' && window.MesoGymPrices) ? window.MesoGymPrices : null; }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === 'class') node.className = attrs[k];
        else if (k === 'text') node.textContent = attrs[k];
        else if (k.indexOf('on') === 0 && typeof attrs[k] === 'function') node.addEventListener(k.slice(2).toLowerCase(), attrs[k]);
        else if (attrs[k] === false || attrs[k] == null) {}
        else node.setAttribute(k, attrs[k] === true ? '' : String(attrs[k]));
      });
    }
    (children || []).forEach(function (c) { if (c) node.appendChild(c); });
    return node;
  }
  function icon(size, idle) {
    var img = el('img', {
      class: 'gymbot-icon',
      src: '/assets/gymbot/gymbot-d-' + size + '.webp',
      srcset: '/assets/gymbot/gymbot-d-' + size + '.webp 1x, /assets/gymbot/gymbot-d-' + (size === 28 ? 56 : 112) + '.webp 2x',
      width: String(size),
      height: String(size),
      alt: '',
      draggable: 'false'
    });
    img.addEventListener('error', function () {
      if (img.dataset.fallback) return;
      img.dataset.fallback = '1';
      img.src = '/assets/gymbot/gymbot-d-' + size + '.png';
    });
    if (!idle) return img;
    var wrap = el('span', { class: 'gymbot-icon-wrap', 'aria-hidden': 'true', 'data-testid': 'gymbot-idle' }, [img]);
    if (motionOk()) {
      wrap.classList.add('gymbot-idle');
      var svgNS = 'http://www.w3.org/2000/svg';
      var svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('class', 'gymbot-eyes');
      svg.setAttribute('viewBox', '0 0 100 100');
      svg.setAttribute('data-testid', 'gymbot-eyes');
      svg.setAttribute('focusable', 'false');
      svg.innerHTML = '<ellipse class="gymbot-visor" cx="50" cy="53.2" rx="22.4" ry="11.2"></ellipse><g class="gymbot-glance"><g transform="rotate(-16 39.04 55.06)"><ellipse class="gymbot-eye" cx="39.04" cy="55.06" rx="5.6" ry="3.3"></ellipse></g><g transform="rotate(16 61.39 54.92)"><ellipse class="gymbot-eye" cx="61.39" cy="54.92" rx="5.6" ry="3.3"></ellipse></g></g>';
      wrap.appendChild(svg);
      startIdle(svg);
    }
    return wrap;
  }
  function startIdle(rootSvg) {
    var blinkT = 0, clearT = 0, glanceT = 0, glanceClear = 0;
    function clear() { rootSvg.classList.remove('blink', 'glance-left', 'glance-right', 'glance-up'); }
    function tick() {
      if (!motionOk()) { clear(); blinkT = window.setTimeout(tick, 1000); return; }
      clear();
      rootSvg.classList.add('blink');
      clearT = window.setTimeout(function () { rootSvg.classList.remove('blink'); }, 160);
      if (Math.random() < 0.35) {
        var dirs = ['left', 'right', 'up'];
        var dir = dirs[Math.floor(Math.random() * dirs.length)];
        glanceT = window.setTimeout(function () {
          if (!motionOk()) return;
          rootSvg.classList.add('glance-' + dir);
          glanceClear = window.setTimeout(function () { rootSvg.classList.remove('glance-' + dir); }, 900);
        }, 200);
      }
      blinkT = window.setTimeout(tick, 3000 + Math.round(Math.random() * 3000));
    }
    blinkT = window.setTimeout(tick, 3000 + Math.round(Math.random() * 3000));
    rootSvg._gymbotStop = function () {
      window.clearTimeout(blinkT); window.clearTimeout(clearT);
      window.clearTimeout(glanceT); window.clearTimeout(glanceClear);
      clear();
    };
  }

  function placeBubble() {
    var banner = document.querySelector('.mg-cc');
    var bottom = 16;
    if (banner && document.body.classList.contains('mg-cc-open')) {
      var r = banner.getBoundingClientRect();
      if (r.height && r.bottom >= window.innerHeight - 40 && r.right > window.innerWidth - 88) {
        bottom = Math.max(16, Math.round(window.innerHeight - r.top + 12));
      }
    }
    var footer = document.querySelector('body > footer');
    var hideForFooter = false;
    var compactBubble = document.querySelector('#gymbot-root .gymbot-bubble');
    if (footer && footer.querySelector('.footer-inner')) {
      var fr = footer.getBoundingClientRect();
      if (fr.top < window.innerHeight && fr.bottom > 0) {
        var lifted = Math.ceil(window.innerHeight - fr.top + 12);
        // Keep the chat button clear of the compact footer when there is room above it.
        if (window.innerHeight - lifted - 56 >= 72) bottom = Math.max(bottom, lifted);
        else if (window.matchMedia('(max-width: 999.98px)').matches) hideForFooter = true;
      }
    }
    if (document.documentElement.classList.contains('gymbot-footer-hidden') !== hideForFooter)
      document.documentElement.classList.toggle('gymbot-footer-hidden', hideForFooter);

    if (compactBubble) {
      var wasHidden = compactBubble.hasAttribute('data-footer-hidden');
      if (hideForFooter && !wasHidden) {
        // Disable interaction immediately, before the opacity transition starts.
        var hadFocus = compactBubble.contains(document.activeElement);
        compactBubble.setAttribute('data-footer-hidden', '');
        compactBubble.style.setProperty('pointer-events', 'none', 'important');
        compactBubble.setAttribute('tabindex', '-1');
        compactBubble.setAttribute('aria-hidden', 'true');
        compactBubble.inert = true;
        if (hadFocus) compactBubble.blur();
      } else if (!hideForFooter && wasHidden) {
        compactBubble.removeAttribute('data-footer-hidden');
        compactBubble.style.removeProperty('pointer-events');
        compactBubble.removeAttribute('tabindex');
        compactBubble.removeAttribute('aria-hidden');
        compactBubble.inert = false;
      }
    }

    var next = bottom + 'px';
    if (document.documentElement.style.getPropertyValue('--gymbot-bottom') !== next)
      document.documentElement.style.setProperty('--gymbot-bottom', next);
  }

  function renderBotText(msg) {
    var box = el('div', { class: 'gymbot-msg bot', 'data-testid': 'gymbot-msg-bot' });
    String(msg.text || '').split(/\n\n+/).forEach(function (para) {
      var p = el('p');
      para.split('\n').forEach(function (line, i) {
        if (i) p.appendChild(document.createElement('br'));
        p.appendChild(document.createTextNode(line));
      });
      box.appendChild(p);
    });
    if (msg.source === 'faq') box.appendChild(el('span', { class: 'gymbot-cite', text: 'From the site FAQ' }));
    if (msg.links && msg.links.length) {
      var row = el('div', { class: 'gymbot-links' });
      msg.links.forEach(function (l) {
        var a = el('a', { href: l.href, text: l.label });
        if (/^https?:/.test(l.href) && l.href.indexOf(location.origin) !== 0) {
          a.setAttribute('target', '_blank');
          a.setAttribute('rel', 'noopener');
        }
        row.appendChild(a);
      });
      box.appendChild(row);
    }
    return box;
  }

  function mount() {
    if (typeof document === 'undefined') return;
    if (document.getElementById('gymbot-root')) return;
    function start() { build(); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
  }

  function ensurePrices(cb) {
    if (pricesApi()) return cb();
    var s = document.createElement('script');
    s.src = '/prices.js?v=12';
    s.onload = cb;
    s.onerror = cb;
    document.head.appendChild(s);
  }

  function build() {
    if (document.getElementById('gymbot-root')) return;
    var rootEl = el('div', { id: 'gymbot-root' });
    document.body.appendChild(rootEl);

    var open = false;
    var busy = false;
    var messages = readHistory();
    var bubble, backdrop, bodyEl, input, sendBtn, newBtn;

    function syncMenu() {
      var btn = document.querySelector('.menu-btn');
      var menuOpen = btn && btn.getAttribute('aria-expanded') === 'true';
      document.body.classList.toggle('menu-open', !!menuOpen);
    }
    placeBubble();
    window.addEventListener('resize', placeBubble);
    window.addEventListener('scroll', placeBubble, { passive: true });
    window.addEventListener('pageshow', placeBubble);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', placeBubble);
      window.visualViewport.addEventListener('scroll', placeBubble);
    }
    window.addEventListener('load', placeBubble);
    var compactFooter = document.querySelector('body > footer');
    if (compactFooter) {
      compactFooter.addEventListener('toggle', placeBubble, true);
      if (window.ResizeObserver) new ResizeObserver(placeBubble).observe(compactFooter);
      if (window.MutationObserver) {
        new MutationObserver(placeBubble).observe(compactFooter, {
          subtree: true, childList: true, attributes: true, attributeFilter: ['open']
        });
      }
      // Synchronize before keyboard or pointer interaction, even if a scroll update is pending.
      ['keydown', 'pointerdown', 'focusin'].forEach(function (type) {
        document.addEventListener(type, placeBubble, true);
      });
    }
    document.addEventListener('click', function () { setTimeout(function () { placeBubble(); syncMenu(); }, 50); });
    if (window.MutationObserver) {
      var mo = new MutationObserver(function () { placeBubble(); syncMenu(); });
      mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-expanded'] });
    }

    function setOpen(v) {
      open = v;
      if (window.MesoOverlayHistory) window.MesoOverlayHistory.set('gymbot', !!open, function () { setOpen(false); });
      document.body.classList.toggle('gymbot-open', open);
      if (open) {
        renderPanel();
        var ta = rootEl.querySelector('#gymbot-input');
        if (ta) setTimeout(function () { ta.focus(); }, 50);
        document.addEventListener('keydown', onKey);
      } else {
        if (backdrop && backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
        backdrop = null;
        document.removeEventListener('keydown', onKey);
        if (bubble) bubble.focus();
      }
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); setOpen(false); }
    }

    function renderBubble() {
      if (bubble) return;
      bubble = el('button', {
        type: 'button',
        class: 'gymbot-bubble',
        'aria-label': 'Open Gymbot',
        'data-testid': 'gymbot-bubble'
      }, [icon(56, true)]);
      bubble.addEventListener('click', function (e) {
        if (bubble.inert || bubble.hasAttribute('data-footer-hidden')) {
          e.preventDefault();
          e.stopImmediatePropagation();
          return;
        }
        setOpen(true);
      });
      rootEl.appendChild(bubble);
      placeBubble();
    }

    function newChat() {
      messages = [];
      writeHistory(messages);
      if (open) renderPanel();
    }

    function renderPanel() {
      if (backdrop && backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
      backdrop = el('div', { class: 'gymbot-backdrop', 'data-testid': 'gymbot-backdrop' });
      backdrop.addEventListener('click', function (e) { if (e.target === backdrop) setOpen(false); });
      var sheet = el('div', {
        class: 'gymbot-sheet',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': NAME,
        'data-testid': 'gymbot-chat'
      });
      sheet.appendChild(el('div', { class: 'gymbot-handle', 'aria-hidden': 'true' }));
      var head = el('div', { class: 'gymbot-head' }, [icon(28, false), el('h2', { text: NAME })]);
      newBtn = el('button', { type: 'button', class: 'gymbot-new', 'data-testid': 'gymbot-new-chat', text: 'New chat' });
      newBtn.style.display = messages.length ? '' : 'none';
      newBtn.addEventListener('click', newChat);
      head.appendChild(newBtn);
      var close = el('button', { type: 'button', class: 'gymbot-close', 'aria-label': 'Close Gymbot', 'data-testid': 'gymbot-close', text: '×' });
      close.addEventListener('click', function () { setOpen(false); });
      head.appendChild(close);
      sheet.appendChild(head);
      if (!/(^|\.)mesogym\.com$/.test(location.hostname)) sheet.appendChild(el('p', { class: 'gymbot-dev', 'data-testid': 'gymbot-dev-banner', text: DEV_BANNER })); // hidden on mesogym.com
      bodyEl = el('div', { class: 'gymbot-body', 'data-testid': 'gymbot-messages' });
      fillBody();
      sheet.appendChild(bodyEl);
      var foot = el('div', { class: 'gymbot-foot' });
      foot.appendChild(el('p', { class: 'gymbot-disclaimer', 'data-testid': 'gymbot-disclaimer', text: DISCLAIMER }));
      var form = el('form', { class: 'gymbot-compose' });
      form.addEventListener('submit', function (e) { e.preventDefault(); submit(); });
      input = el('textarea', {
        id: 'gymbot-input',
        placeholder: 'Message Gymbot',
        'aria-label': 'Message Gymbot',
        'data-testid': 'gymbot-input',
        rows: '1',
        maxlength: String(INPUT_MAX)
      });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); }
      });
      input.addEventListener('input', function () {
        input.style.height = 'auto';
        input.style.height = Math.min(120, input.scrollHeight) + 'px';
        sendBtn.disabled = busy || !input.value.trim();
      });
      sendBtn = el('button', { type: 'submit', 'data-testid': 'gymbot-send', text: 'Send' });
      sendBtn.disabled = true;
      form.appendChild(input);
      form.appendChild(sendBtn);
      foot.appendChild(form);
      sheet.appendChild(foot);
      backdrop.appendChild(sheet);
      rootEl.appendChild(backdrop);
    }

    function fillBody() {
      bodyEl.textContent = '';
      if (!messages.length) {
        bodyEl.appendChild(el('p', { class: 'gymbot-greet', 'data-testid': 'gymbot-greeting', text: GREETING }));
        bodyEl.appendChild(el('p', { class: 'gymbot-intro', text: INTRO }));
        var chips = el('div', { class: 'gymbot-suggestions' });
        SUGGESTIONS.forEach(function (s) {
          var b = el('button', { type: 'button', class: 'gymbot-chip', 'data-testid': 'gymbot-suggestion', text: s });
          b.addEventListener('click', function () { send(s); });
          chips.appendChild(b);
        });
        bodyEl.appendChild(chips);
      } else {
        messages.forEach(function (m) {
          if (m.role === 'user') bodyEl.appendChild(el('div', { class: 'gymbot-msg user', 'data-testid': 'gymbot-msg-user', text: m.text }));
          else bodyEl.appendChild(renderBotText(m));
        });
      }
      if (busy) {
        var typ = el('div', { class: 'gymbot-typing', 'aria-live': 'polite', 'data-testid': 'gymbot-typing' }, [
          el('span'), el('span'), el('span')
        ]);
        bodyEl.appendChild(typ);
      }
      bodyEl.scrollTop = bodyEl.scrollHeight;
    }

    function send(text) {
      var q = String(text || '').replace(/\s+/g, ' ').trim();
      if (!q || busy || q.length > INPUT_MAX) return;
      if (input) input.value = '';
      if (sendBtn) sendBtn.disabled = true;
      messages.push({ role: 'user', text: q });
      writeHistory(messages);
      busy = true;
      if (newBtn) newBtn.style.display = '';
      fillBody();
      var delay = motionOk() ? 280 : 0;
      var prior = historyForAsk(messages.slice(0, -1));
      window.setTimeout(function () {
        var faq = answer(q, pricesApi());
        faq.source = 'faq';
        faq.role = 'model';
        // Local answers for topics the hosted Gymbot does not know yet are shown directly.
        // Adaptive Calories, and the updated cardio, what and RP answers, are shown locally until the hosted Gymbot knows Adaptive Calories.
        if (faq.topic === 'nfc-plaque' || faq.topic === 'calories' || faq.topic === 'cardio' || faq.topic === 'what' || faq.topic === 'rp') {
          messages.push(faq);
          writeHistory(messages);
          busy = false;
          fillBody();
          return;
        }
        var cur = 'USD';
        try { if (pricesApi() && pricesApi().get) cur = pricesApi().get(); } catch (e) {}
        askLive(q, prior, cur).then(function (live) {
          var out;
          if (live && live.code === 'ok' && typeof live.answer === 'string' && live.answer.trim()) {
            out = { role: 'model', text: live.answer.trim(), source: 'live', links: [] };
          } else if (live && live.code === 'advice' && typeof live.answer === 'string' && live.answer.trim()) {
            out = { role: 'model', text: live.answer.trim(), source: 'live', links: [] };
          } else if (live && live.code === 'limited') {
            var cap = (typeof live.answer === 'string' && live.answer.trim()) ? live.answer.trim() : "You've reached the limit for Gymbot just now. Here is an answer from the site FAQ.";
            out = { role: 'model', text: cap + '\n\n' + faq.text, source: 'faq', links: faq.links || [], limited: true };
          } else if (live && live.code === 'invalid' && typeof live.answer === 'string' && live.answer.trim()) {
            out = { role: 'model', text: live.answer.trim(), source: 'live', links: [] };
          } else {
            out = faq;
          }
          messages.push(out);
          writeHistory(messages);
          busy = false;
          fillBody();
        }).catch(function () {
          messages.push(faq);
          writeHistory(messages);
          busy = false;
          fillBody();
        });
      }, delay);
    }
    function submit() { if (input) send(input.value); }

    renderBubble();
    ensurePrices(function () {});
  }

  return {
    NAME: NAME,
    GREETING: GREETING,
    SUGGESTIONS: SUGGESTIONS,
    INPUT_MAX: INPUT_MAX,
    answer: answer,
    mount: mount
  };
});
