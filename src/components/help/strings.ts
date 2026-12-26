/**
 * Every word a person reads on the help form (/get-help) and on My request (/my-request), in English and
 * Hindi. Keep the words simple: short sentences, no legal or bank terms that a first-time reader would
 * not know. What the sales team reads in the CRM is separate (src/lib/help-request/options.ts) and is
 * always English.
 */

import type {
  AmountBand,
  CallSlot,
  Happening,
  Language,
  LoanKind,
  MissedEmis,
  Money,
  Need,
} from "@/lib/help-request/options";

/** Changes when the consent sentence below changes, so we can prove which sentence a person agreed to. */
export const CONSENT_VERSION = "2026-12-23";

export interface Words {
  switchTo: string;
  never: string;
  back: string;
  continue: string;
  saving: string;
  tapOne: string;
  tapAtLeastOne: string;
  chooseMany: string;

  start: { title: string; lead: string; need: Record<Need, string>; haveRequest: string; openRequest: string; savedAnswers: string; continueSaved: string };

  you: {
    title: string; lead: string; firstName: string; mobile: string; email: string; addEmail: string;
    talkIn: string; english: string; hindi: string; consent: string; privacy: string;
    needName: string; needNumber: string; needEmail: string; needTick: string; send: string;
  };

  saved: string;
  loans: { title: string; options: Record<LoanKind, string> };
  amount: { title: string; lead: string; options: Record<AmountBand, string> };
  missed: { title: string; options: Record<MissedEmis, string> };
  happening: { title: string; options: Record<Happening, string> };
  money: { title: string; options: Record<Money, string> };

  answer: {
    heading: Record<MissedEmis, string>;
    body: Record<MissedEmis, string>;
    bankDecides: string; noPromise: string; cibil: string; next: string;
  };

  notForUs: { title: string; under: string; secured: string; forgot: string; home: string };

  contact: {
    title: string; whatsapp: string; whatsappNote: string; call: string; callNote: string; pickTime: string;
    today: string; tomorrow: string; slot: Record<CallSlot, string>; save: string; skip: string;
  };

  problem: { offline: string; server: string; too_many: string; input: string; not_found: string };

  request: {
    title: string; titleCall: (name: string) => string; titleChat: (name: string) => string;
    adviser: string; codeLabel: string; codeCall: string; codeChat: string;
    dots: { sent: string; choosing: string; call: string; chat: string; answer: string };
    willCall: string; willCallAt: (when: string) => string; willChat: string;
    change: string; finish: string; loading: string; none: string; noneLead: string; startForm: string;
    notForUs: string; app: string; appSmall: string;
  };

  days: string[];
  months: string[];
}

const en: Words = {
  switchTo: "हिंदी",
  never: "We never ask for PAN, Aadhaar or a bank OTP.",
  back: "Back",
  continue: "Continue",
  saving: "Saving…",
  tapOne: "Tap one",
  tapAtLeastOne: "Tap at least one",
  chooseMany: "You can tap more than one.",

  start: {
    title: "What is troubling you?",
    lead: "Tap one. It takes about a minute, and there is no sign-in.",
    need: { loan: "A loan", card: "A credit card", agents: "Recovery agents" },
    haveRequest: "We have your request.",
    openRequest: "Open my request",
    savedAnswers: "Your answer is saved. Continue from where you stopped.",
    continueSaved: "Continue",
  },

  you: {
    title: "What should we call you?",
    lead: "Only your first name and mobile number. No SMS code.",
    firstName: "First name",
    mobile: "Mobile number",
    email: "Email (you can leave this blank)",
    addEmail: "Add an email",
    talkIn: "Talk to me in",
    english: "English",
    hindi: "Hindi",
    consent: "I agree that SettleLoans may call me or message me on WhatsApp about my loan problem, and I accept the Privacy Policy.",
    privacy: "How we keep your details safe",
    needName: "Write your first name",
    needNumber: "Write your 10-digit number",
    needEmail: "Check your email",
    needTick: "Tick the box to agree",
    send: "Continue",
  },

  saved: "Your details are saved. A few quick taps now help our adviser prepare for you.",
  loans: {
    title: "Which loans trouble you?",
    options: { card: "Credit card", loan: "Personal loan", app: "Loan app", shop: "Business loan", home: "Home, car or gold loan" },
  },
  amount: {
    title: "How much is left to pay?",
    lead: "Add up all your loans and cards.",
    options: { under_3: "Under 3 lakhs", "3_15": "3 to 15 lakhs", "15_30": "15 to 30 lakhs", "30_50": "30 to 50 lakhs", over_50: "Over 50 lakhs" },
  },
  missed: {
    title: "How many EMIs did you miss?",
    options: { none: "None", one_or_two: "1 or 2 months", three_plus: "3 months or more", not_sure: "Not sure" },
  },
  happening: {
    title: "What is happening now?",
    options: {
      calls: "Agents keep calling",
      family_or_office: "They called my family or office",
      home_visit: "They came to my home",
      notice: "I got a legal notice",
      none: "None of these",
    },
  },
  money: {
    title: "If the bank agrees, can you arrange some money?",
    options: { full: "Yes, one time", parts: "Yes, in parts", not_now: "Not now", not_sure: "Not sure" },
  },

  answer: {
    heading: {
      three_plus: "A settlement talk may be possible",
      one_or_two: "It is too early for settlement",
      none: "Keep paying if you can",
      not_sure: "See your last bank SMS",
    },
    body: {
      three_plus: "You have missed 3 months or more. Banks usually start talking about a settlement at this stage.",
      one_or_two: "Banks usually talk about settlement only after 3 missed months. Our adviser can tell you what you can do now.",
      none: "If you can pay your EMIs, that is the better way. Our adviser can still talk to you about your options.",
      not_sure: "The SMS from your bank shows how many EMIs are due. Our adviser can also help you check.",
    },
    bankDecides: "The bank decides, and it must say yes in writing.",
    noPromise: "How much you pay depends on your bank and your loan. Our adviser explains this on the call. We do not promise a number.",
    cibil: "A settled loan shows as \"Settled\" in your CIBIL report, and that lowers your score.",
    next: "Choose how we contact you",
  },

  notForUs: {
    title: "We cannot take up this case",
    under: "Our team works on loans and cards of 3 lakhs or more in total.",
    secured: "Our team does not work on home, car or gold loans. The bank holds the house, car or gold for these.",
    forgot: "I forgot a loan",
    home: "Go to the home page",
  },

  contact: {
    title: "How should we contact you?",
    whatsapp: "WhatsApp",
    whatsappNote: "We message you. No call.",
    call: "Phone call",
    callNote: "Pick a time that suits you.",
    pickTime: "When should we call?",
    today: "Today",
    tomorrow: "Tomorrow",
    slot: { morning: "10 am to 1 pm", evening: "4 pm to 7 pm" },
    save: "Save",
    skip: "Call me any time",
  },

  problem: {
    offline: "Not saved yet. Check your internet and tap again.",
    server: "Not saved yet. The problem is on our side, not yours. Please tap again in a few minutes.",
    too_many: "Too many tries. Wait a few minutes, then try again.",
    input: "We could not save this. Check your name and number, then try again.",
    not_found: "We could not find your request in this browser. Please start again.",
  },

  request: {
    title: "We have your request",
    titleCall: (name) => `${name} will call you`,
    titleChat: (name) => `${name} will message you`,
    adviser: "loan adviser",
    codeLabel: "Your code",
    codeCall: "Our person says this code first. A fake caller does not know it.",
    codeChat: "Our person writes this code first. A fake sender does not know it.",
    dots: { sent: "Form sent", choosing: "We choose who will help you", call: "Phone call", chat: "WhatsApp chat", answer: "Your answer" },
    willCall: "We will call you.",
    willCallAt: (when) => `We will call you on ${when}.`,
    willChat: "We will message you on WhatsApp. No call.",
    change: "Change the time or use WhatsApp",
    finish: "Answer the remaining questions",
    loading: "Opening your request…",
    none: "No request in this browser",
    noneLead: "A request opens only in the browser that sent it. If you used another phone or browser, open this page there.",
    startForm: "Get free help",
    notForUs: "From your answers, our team cannot take up this case. If you forgot a loan, you can change your answers.",
    app: "Keep a record of recovery calls, home visits and notices in our Android app.",
    appSmall: "Get the Android app on",
  },

  days: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};

const hi: Words = {
  switchTo: "English",
  never: "हम कभी PAN, आधार या बैंक OTP नहीं माँगते।",
  back: "पीछे",
  continue: "आगे बढ़ें",
  saving: "सेव हो रहा है…",
  tapOne: "एक चुनें",
  tapAtLeastOne: "कम से कम एक चुनें",
  chooseMany: "आप एक से ज़्यादा चुन सकते हैं।",

  start: {
    title: "आपको क्या परेशानी है?",
    lead: "एक चुनें। करीब एक मिनट लगेगा, और साइन-इन नहीं करना है।",
    need: { loan: "लोन", card: "क्रेडिट कार्ड", agents: "रिकवरी एजेंट" },
    haveRequest: "आपकी रिक्वेस्ट हमारे पास है।",
    openRequest: "मेरी रिक्वेस्ट खोलें",
    savedAnswers: "आपका जवाब सेव है। जहाँ रुके थे वहीं से आगे बढ़ें।",
    continueSaved: "आगे बढ़ें",
  },

  you: {
    title: "हम आपको क्या कहकर बुलाएँ?",
    lead: "सिर्फ़ आपका पहला नाम और मोबाइल नंबर। कोई SMS कोड नहीं।",
    firstName: "पहला नाम",
    mobile: "मोबाइल नंबर",
    email: "ईमेल (खाली छोड़ सकते हैं)",
    addEmail: "ईमेल जोड़ें",
    talkIn: "मुझसे किस भाषा में बात करें",
    english: "English",
    hindi: "हिंदी",
    consent: "मैं सहमत हूँ कि SettleLoans मेरी लोन की परेशानी के बारे में मुझे कॉल या WhatsApp पर मैसेज कर सकता है, और मुझे प्राइवेसी पॉलिसी मंज़ूर है।",
    privacy: "हम आपकी जानकारी कैसे सुरक्षित रखते हैं",
    needName: "अपना पहला नाम लिखें",
    needNumber: "अपना 10 अंकों का नंबर लिखें",
    needEmail: "अपना ईमेल देख लें",
    needTick: "सहमति के लिए बॉक्स पर टिक करें",
    send: "आगे बढ़ें",
  },

  saved: "आपकी जानकारी सेव हो गई। अब कुछ आसान जवाब दें, इससे हमारे सलाहकार को तैयारी में मदद मिलेगी।",
  loans: {
    title: "कौन से लोन परेशान कर रहे हैं?",
    options: { card: "क्रेडिट कार्ड", loan: "पर्सनल लोन", app: "लोन ऐप", shop: "बिज़नेस लोन", home: "होम, कार या गोल्ड लोन" },
  },
  amount: {
    title: "कुल कितना चुकाना बाकी है?",
    lead: "अपने सभी लोन और कार्ड जोड़कर बताएँ।",
    options: { under_3: "3 लाख से कम", "3_15": "3 से 15 लाख", "15_30": "15 से 30 लाख", "30_50": "30 से 50 लाख", over_50: "50 लाख से ज़्यादा" },
  },
  missed: {
    title: "आपकी कितनी EMI छूटी हैं?",
    options: { none: "एक भी नहीं", one_or_two: "1 या 2 महीने", three_plus: "3 महीने या ज़्यादा", not_sure: "पक्का नहीं पता" },
  },
  happening: {
    title: "अभी क्या हो रहा है?",
    options: {
      calls: "एजेंट बार-बार कॉल करते हैं",
      family_or_office: "उन्होंने मेरे परिवार या ऑफ़िस में कॉल किया",
      home_visit: "वे मेरे घर आए",
      notice: "मुझे लीगल नोटिस मिला है",
      none: "इनमें से कुछ नहीं",
    },
  },
  money: {
    title: "अगर बैंक मान जाए, तो क्या आप कुछ पैसे जुटा सकते हैं?",
    options: { full: "हाँ, एक बार में", parts: "हाँ, किस्तों में", not_now: "अभी नहीं", not_sure: "पक्का नहीं पता" },
  },

  answer: {
    heading: {
      three_plus: "सेटलमेंट की बात हो सकती है",
      one_or_two: "सेटलमेंट के लिए अभी जल्दी है",
      none: "हो सके तो EMI भरते रहें",
      not_sure: "बैंक का आख़िरी SMS देखें",
    },
    body: {
      three_plus: "आपकी 3 महीने या ज़्यादा की EMI छूटी हैं। बैंक अक्सर इसी समय सेटलमेंट की बात शुरू करते हैं।",
      one_or_two: "बैंक अक्सर 3 महीने की EMI छूटने के बाद ही सेटलमेंट की बात करते हैं। हमारे सलाहकार बताएँगे कि आप अभी क्या कर सकते हैं।",
      none: "अगर आप EMI भर सकते हैं, तो वही बेहतर रास्ता है। फिर भी हमारे सलाहकार आपसे आपके विकल्पों पर बात कर सकते हैं।",
      not_sure: "बैंक के SMS में लिखा होता है कि कितनी EMI बाकी हैं। हमारे सलाहकार भी देखने में मदद कर सकते हैं।",
    },
    bankDecides: "फ़ैसला बैंक करता है, और उसकी हाँ लिखित में होनी चाहिए।",
    noPromise: "आपको कितना चुकाना होगा, यह आपके बैंक और लोन पर निर्भर है। हमारे सलाहकार कॉल पर समझाएँगे। हम किसी रकम का वादा नहीं करते।",
    cibil: "सेटल किया गया लोन आपकी CIBIL रिपोर्ट में \"Settled\" दिखता है, और इससे स्कोर घटता है।",
    next: "चुनें कि हम आपसे कैसे संपर्क करें",
  },

  notForUs: {
    title: "हम यह केस नहीं ले सकते",
    under: "हमारी टीम कुल 3 लाख या उससे ज़्यादा के लोन और कार्ड पर काम करती है।",
    secured: "हमारी टीम होम, कार या गोल्ड लोन पर काम नहीं करती। इनमें घर, कार या सोना बैंक के पास गिरवी होता है।",
    forgot: "मैं एक लोन भूल गया",
    home: "होम पेज पर जाएँ",
  },

  contact: {
    title: "हम आपसे कैसे संपर्क करें?",
    whatsapp: "WhatsApp",
    whatsappNote: "हम मैसेज करेंगे। कॉल नहीं।",
    call: "फ़ोन कॉल",
    callNote: "अपनी सुविधा का समय चुनें।",
    pickTime: "हम कब कॉल करें?",
    today: "आज",
    tomorrow: "कल",
    slot: { morning: "सुबह 10 से दोपहर 1 बजे", evening: "शाम 4 से 7 बजे" },
    save: "सेव करें",
    skip: "मुझे कभी भी कॉल करें",
  },

  problem: {
    offline: "अभी सेव नहीं हुआ। अपना इंटरनेट देखें और फिर से दबाएँ।",
    server: "अभी सेव नहीं हुआ। गड़बड़ी हमारी तरफ़ है, आपकी नहीं। कुछ मिनट बाद फिर से दबाएँ।",
    too_many: "बहुत बार कोशिश हो गई। कुछ मिनट रुककर फिर से कोशिश करें।",
    input: "हम इसे सेव नहीं कर पाए। अपना नाम और नंबर देखकर फिर से कोशिश करें।",
    not_found: "इस ब्राउज़र में आपकी रिक्वेस्ट नहीं मिली। कृपया फिर से शुरू करें।",
  },

  request: {
    title: "आपकी रिक्वेस्ट हमारे पास है",
    titleCall: (name) => `${name} आपको कॉल करेंगे`,
    titleChat: (name) => `${name} आपको मैसेज करेंगे`,
    adviser: "लोन सलाहकार",
    codeLabel: "आपका कोड",
    codeCall: "हमारा व्यक्ति सबसे पहले यह कोड बताएगा। नकली कॉल करने वाले को यह नहीं पता।",
    codeChat: "हमारा व्यक्ति सबसे पहले यह कोड लिखेगा। नकली मैसेज भेजने वाले को यह नहीं पता।",
    dots: { sent: "फ़ॉर्म भेजा गया", choosing: "हम चुन रहे हैं कि आपकी मदद कौन करेगा", call: "फ़ोन कॉल", chat: "WhatsApp चैट", answer: "आपका जवाब" },
    willCall: "हम आपको कॉल करेंगे।",
    willCallAt: (when) => `हम आपको ${when} कॉल करेंगे।`,
    willChat: "हम आपको WhatsApp पर मैसेज करेंगे। कॉल नहीं।",
    change: "समय बदलें या WhatsApp चुनें",
    finish: "बाकी सवालों के जवाब दें",
    loading: "आपकी रिक्वेस्ट खुल रही है…",
    none: "इस ब्राउज़र में कोई रिक्वेस्ट नहीं है",
    noneLead: "रिक्वेस्ट सिर्फ़ उसी ब्राउज़र में खुलती है जिससे भेजी गई थी। अगर आपने दूसरा फ़ोन या ब्राउज़र इस्तेमाल किया था, तो यह पेज वहीं खोलें।",
    startForm: "मुफ़्त मदद लें",
    notForUs: "आपके जवाबों के हिसाब से हमारी टीम यह केस नहीं ले सकती। अगर आप कोई लोन भूल गए हैं, तो अपने जवाब बदल सकते हैं।",
    app: "रिकवरी कॉल, घर पर आने और नोटिस का रिकॉर्ड हमारे Android ऐप में रखें।",
    appSmall: "Android ऐप यहाँ से लें",
  },

  days: ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"],
  months: ["जन", "फ़र", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अग", "सित", "अक्टू", "नव", "दिस"],
};

export const WORDS: Record<Language, Words> = { en, hi };

/** "Today", "Tomorrow" or "Mon 28 Dec" for an Indian calendar day, in the person's language. */
export function dayLabel(words: Words, date: string, nowMs: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const day = new Date(Date.UTC(y, m - 1, d));
  const now = new Date(nowMs + 5.5 * 60 * 60 * 1000);
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const ahead = Math.round((day.getTime() - today) / (24 * 60 * 60 * 1000));
  if (ahead === 0) return words.contact.today;
  if (ahead === 1) return words.contact.tomorrow;
  return `${words.days[day.getUTCDay()]} ${d} ${words.months[m - 1]}`;
}
