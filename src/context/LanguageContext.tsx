import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';

export type AppLanguage = 'en' | 'hi' | 'hinglish';

export const LANGUAGE_OPTIONS: { code: AppLanguage; label: string; shortLabel: string; nativeLabel: string }[] = [
  { code: 'en', label: 'English', shortLabel: 'EN', nativeLabel: 'English' },
  { code: 'hi', label: 'Hindi', shortLabel: 'हिं', nativeLabel: 'हिंदी' },
  { code: 'hinglish', label: 'Hinglish', shortLabel: 'HG', nativeLabel: 'Hinglish' }
];

const STORAGE_KEY = 'vlexa_lang';

const TRANSLATIONS: Record<AppLanguage, Record<string, string>> = {
  en: {
    // Navigation
    'nav.home': 'Home',
    'nav.match': 'Match',
    'nav.liveRoom': 'Live Room',
    'nav.rankings': 'Rankings',
    'nav.faq': 'FAQ',
    'nav.about': 'About',
    'nav.wallet': 'Wallet',
    'nav.profile': 'Profile',
    'nav.login': 'Login',
    'nav.logout': 'Logout',
    'nav.menu': 'Menu',
    'nav.admin': 'Admin',
    'nav.alerts': 'Alerts',
    'nav.light': 'Light',
    'nav.dark': 'Dark',
    'nav.language': 'Language',
    'nav.notifications': 'Notifications',
    'nav.markAllRead': 'Mark all read',
    'nav.noNotifications': 'No notifications yet.',
    'nav.openProfile': 'Open Profile',

    // Drawer
    'drawer.arenaMenu': 'Arena Menu',
    'drawer.arenaNav': 'Arena Navigation',
    'drawer.playerAccount': 'Player Account',
    'drawer.policiesFounder': 'Policies & Founder',
    'drawer.joinPrompt': 'Join tournaments & track your slots',
    'drawer.loginRegister': 'Login / Register',
    'drawer.appearance': 'Appearance',
    'drawer.darkMode': 'Dark Mode',
    'drawer.lightMode': 'Light Mode',
    'drawer.switch': 'Switch',
    'drawer.joinedMatches': 'Joined Matches',
    'drawer.matchHistory': 'Match History',
    'drawer.myTeams': 'My Teams',
    'drawer.support': 'Support',
    'drawer.settings': 'Settings',
    'drawer.aboutFounder': 'About the Founder',
    'drawer.privacyPolicy': 'Privacy Policy',
    'drawer.termsConditions': 'Terms & Conditions',
    'drawer.refundPolicy': 'Refund Policy',
    'drawer.tournamentRules': 'Tournament Rules',
    'drawer.adminPanel': 'Admin Panel',
    'drawer.adminLogin': 'Admin Login',

    // Home
    'home.badgeDefault': 'Official Free Fire Esports Tournaments',
    'home.badgePool': 'Mobile Esports Arena',
    'home.heroTitleStart': 'Compete & Win in',
    'home.heroTitleHighlight': 'Free Fire',
    'home.heroTitleEnd': 'Arena',
    'home.heroDesc': 'Join daily Solo, Duo & Squad matches. Simple UPI entry, automated room ID unlock, and fast cash rewards.',
    'home.joinLiveMatches': 'Join Live Matches',
    'home.liveRoomId': 'Live Room ID',
    'home.nextCountdown': 'Next Match Countdown',
    'home.hours': 'Hours',
    'home.mins': 'Mins',
    'home.secs': 'Secs',
    'home.prize': 'Prize',
    'home.entry': 'Entry',
    'home.slots': 'Slots',
    'home.free': 'FREE',
    'home.joinMatch': 'Join Match',
    'home.noScheduled': 'No scheduled matches right now.',
    'home.statPlayers': 'Registered Players',
    'home.statActive': 'Active Matches',
    'home.statPayouts': 'Verified Payouts',
    'home.statCompleted': 'Completed',
    'home.activeMatches': 'Active Matches',
    'home.seeAll': 'See All',
    'home.noActive': 'No active matches found. Check back soon.',
    'home.slotsFilled': 'Slots Filled',
    'home.entryFee': 'Entry Fee',
    'home.viewAndJoin': 'View & Join',
    'home.benefitFairTitle': 'Fair Play Arena',
    'home.benefitFairDesc': 'Mobile-only lobbies. Verified players & anti-cheat checks.',
    'home.benefitFastTitle': 'Fast UPI & Rooms',
    'home.benefitFastDesc': 'Quick UPI approval and automatic Room ID & Password unlock.',
    'home.benefitHelpTitle': 'Need Help? →',
    'home.benefitHelpDesc': 'Read rules, payment guide & FAQs or open a support ticket.',

    // Tournaments
    'matches.title': 'Matches & Tournaments',
    'matches.subtitle': 'Select a match to reserve your slot and view room details.',
    'matches.liveRooms': 'Live Rooms',
    'matches.searchPlaceholder': 'Search match...',
    'matches.allModes': 'All Modes',
    'matches.openMatches': 'Open Matches',
    'matches.upcoming': 'Upcoming',
    'matches.liveNow': 'Live Now',
    'matches.completed': 'Completed',
    'matches.allStatus': 'All Status',
    'matches.loading': 'Loading matches...',
    'matches.empty': 'No Matches Found',
    'matches.resetFilters': 'Reset Filters',
    'matches.slotsReserved': 'Slots Reserved',

    // Footer & Pages
    'footer.community': 'Official Community Channels',
    'footer.aboutFounder': 'About the Founder',
    'page.officialPolicy': 'Official Policy',
    'page.updated': 'Updated',
    'page.share': 'Share',
    'page.copied': 'Copied',
    'page.loading': 'Loading page...',
    'page.notFound': 'Page Not Found',
    'page.backHome': 'Back Home'
  },
  hi: {
    // Navigation
    'nav.home': 'होम',
    'nav.match': 'मैच',
    'nav.liveRoom': 'लाइव रूम',
    'nav.rankings': 'रैंकिंग',
    'nav.faq': 'सवाल-जवाब',
    'nav.about': 'परिचय',
    'nav.wallet': 'वॉलेट',
    'nav.profile': 'प्रोफ़ाइल',
    'nav.login': 'लॉगिन',
    'nav.logout': 'लॉगआउट',
    'nav.menu': 'मेन्यू',
    'nav.admin': 'एडमिन',
    'nav.alerts': 'अलर्ट',
    'nav.light': 'लाइट',
    'nav.dark': 'डार्क',
    'nav.language': 'भाषा',
    'nav.notifications': 'सूचनाएं',
    'nav.markAllRead': 'सभी पढ़ा चिह्नित करें',
    'nav.noNotifications': 'अभी कोई सूचना नहीं है।',
    'nav.openProfile': 'प्रोफ़ाइल खोलें',

    // Drawer
    'drawer.arenaMenu': 'एरिना मेन्यू',
    'drawer.arenaNav': 'एरिना नेविगेशन',
    'drawer.playerAccount': 'प्लेयर अकाउंट',
    'drawer.policiesFounder': 'नीतियाँ और संस्थापक',
    'drawer.joinPrompt': 'टूर्नामेंट जॉइन करें और अपने स्लॉट ट्रैक करें',
    'drawer.loginRegister': 'लॉगिन / रजिस्टर',
    'drawer.appearance': 'थीम',
    'drawer.darkMode': 'डार्क मोड',
    'drawer.lightMode': 'लाइट मोड',
    'drawer.switch': 'बदलें',
    'drawer.joinedMatches': 'जॉइन किए गए मैच',
    'drawer.matchHistory': 'मैच इतिहास',
    'drawer.myTeams': 'मेरी टीमें',
    'drawer.support': 'सहायता',
    'drawer.settings': 'सेटिंग्स',
    'drawer.aboutFounder': 'संस्थापक के बारे में',
    'drawer.privacyPolicy': 'गोपनीयता नीति',
    'drawer.termsConditions': 'नियम और शर्तें',
    'drawer.refundPolicy': 'रिफंड नीति',
    'drawer.tournamentRules': 'टूर्नामेंट नियम',
    'drawer.adminPanel': 'एडमिन पैनल',
    'drawer.adminLogin': 'एडमिन लॉगिन',

    // Home
    'home.badgeDefault': 'आधिकारिक Free Fire ईस्पोर्ट्स टूर्नामेंट',
    'home.badgePool': 'मोबाइल ईस्पोर्ट्स एरिना',
    'home.heroTitleStart': 'खेलें और जीतें',
    'home.heroTitleHighlight': 'Free Fire',
    'home.heroTitleEnd': 'एरिना में',
    'home.heroDesc': 'रोज़ाना सोलो, डुओ और स्क्वाड मैच जॉइन करें। आसान UPI एंट्री, ऑटोमैटिक रूम ID अनलॉक और तेज़ इनाम।',
    'home.joinLiveMatches': 'लाइव मैच जॉइन करें',
    'home.liveRoomId': 'लाइव रूम ID',
    'home.nextCountdown': 'अगला मैच काउंटडाउन',
    'home.hours': 'घंटे',
    'home.mins': 'मिनट',
    'home.secs': 'सेकंड',
    'home.prize': 'इनाम',
    'home.entry': 'एंट्री',
    'home.slots': 'स्लॉट',
    'home.free': 'फ्री',
    'home.joinMatch': 'मैच जॉइन करें',
    'home.noScheduled': 'अभी कोई निर्धारित मैच नहीं है।',
    'home.statPlayers': 'पंजीकृत खिलाड़ी',
    'home.statActive': 'सक्रिय मैच',
    'home.statPayouts': 'कुल भुगतान',
    'home.statCompleted': 'पूर्ण मैच',
    'home.activeMatches': 'सक्रिय मैच',
    'home.seeAll': 'सभी देखें',
    'home.noActive': 'अभी कोई सक्रिय मैच नहीं मिला। जल्द वापस देखें।',
    'home.slotsFilled': 'भरे हुए स्लॉट',
    'home.entryFee': 'एंट्री फीस',
    'home.viewAndJoin': 'देखें व जॉइन करें',
    'home.benefitFairTitle': 'फेयर प्ले एरिना',
    'home.benefitFairDesc': 'सिर्फ मोबाइल लॉबी। सत्यापित खिलाड़ी और एंटी-चीट जांच।',
    'home.benefitFastTitle': 'तेज़ UPI और रूम',
    'home.benefitFastDesc': 'जल्दी UPI स्वीकृति और अपने आप रूम ID व पासवर्ड अनलॉक।',
    'home.benefitHelpTitle': 'मदद चाहिए? →',
    'home.benefitHelpDesc': 'नियम, पेमेंट गाइड और FAQ पढ़ें या सपोर्ट टिकट खोलें।',

    // Tournaments
    'matches.title': 'मैच और टूर्नामेंट',
    'matches.subtitle': 'अपना स्लॉट बुक करने और रूम विवरण देखने के लिए मैच चुनें।',
    'matches.liveRooms': 'लाइव रूम',
    'matches.searchPlaceholder': 'मैच खोजें...',
    'matches.allModes': 'सभी मोड',
    'matches.openMatches': 'खुले मैच',
    'matches.upcoming': 'आगामी',
    'matches.liveNow': 'अभी लाइव',
    'matches.completed': 'पूर्ण',
    'matches.allStatus': 'सभी स्थिति',
    'matches.loading': 'मैच लोड हो रहे हैं...',
    'matches.empty': 'कोई मैच नहीं मिला',
    'matches.resetFilters': 'फ़िल्टर रीसेट करें',
    'matches.slotsReserved': 'आरक्षित स्लॉट',

    // Footer & Pages
    'footer.community': 'आधिकारिक कम्युनिटी चैनल',
    'footer.aboutFounder': 'संस्थापक के बारे में',
    'page.officialPolicy': 'आधिकारिक नीति',
    'page.updated': 'अपडेटेड',
    'page.share': 'शेयर',
    'page.copied': 'कॉपी हो गया',
    'page.loading': 'पेज लोड हो रहा है...',
    'page.notFound': 'पेज नहीं मिला',
    'page.backHome': 'होम पर लौटें'
  },
  hinglish: {
    // Navigation
    'nav.home': 'Home',
    'nav.match': 'Match',
    'nav.liveRoom': 'Live Room',
    'nav.rankings': 'Rankings',
    'nav.faq': 'FAQ',
    'nav.about': 'About',
    'nav.wallet': 'Wallet',
    'nav.profile': 'Profile',
    'nav.login': 'Login',
    'nav.logout': 'Logout',
    'nav.menu': 'Menu',
    'nav.admin': 'Admin',
    'nav.alerts': 'Alerts',
    'nav.light': 'Light',
    'nav.dark': 'Dark',
    'nav.language': 'Bhasha',
    'nav.notifications': 'Notifications',
    'nav.markAllRead': 'Sab read karein',
    'nav.noNotifications': 'Abhi koi notification nahi hai.',
    'nav.openProfile': 'Profile Kholein',

    // Drawer
    'drawer.arenaMenu': 'Arena Menu',
    'drawer.arenaNav': 'Arena Navigation',
    'drawer.playerAccount': 'Player Account',
    'drawer.policiesFounder': 'Policies aur Founder',
    'drawer.joinPrompt': 'Tournament join karein aur apne slots track karein',
    'drawer.loginRegister': 'Login / Register',
    'drawer.appearance': 'Theme',
    'drawer.darkMode': 'Dark Mode',
    'drawer.lightMode': 'Light Mode',
    'drawer.switch': 'Badlein',
    'drawer.joinedMatches': 'Joined Matches',
    'drawer.matchHistory': 'Match History',
    'drawer.myTeams': 'Meri Teams',
    'drawer.support': 'Support',
    'drawer.settings': 'Settings',
    'drawer.aboutFounder': 'Founder ke baare mein',
    'drawer.privacyPolicy': 'Privacy Policy',
    'drawer.termsConditions': 'Terms & Conditions',
    'drawer.refundPolicy': 'Refund Policy',
    'drawer.tournamentRules': 'Tournament Rules',
    'drawer.adminPanel': 'Admin Panel',
    'drawer.adminLogin': 'Admin Login',

    // Home
    'home.badgeDefault': 'Official Free Fire Esports Tournaments',
    'home.badgePool': 'Mobile Esports Arena',
    'home.heroTitleStart': 'Khelein aur Jeetein',
    'home.heroTitleHighlight': 'Free Fire',
    'home.heroTitleEnd': 'Arena mein',
    'home.heroDesc': 'Rozana Solo, Duo aur Squad matches join karein. Simple UPI entry, automatic Room ID unlock aur fast cash prizes.',
    'home.joinLiveMatches': 'Live Matches Join Karein',
    'home.liveRoomId': 'Live Room ID',
    'home.nextCountdown': 'Agla Match Countdown',
    'home.hours': 'Ghante',
    'home.mins': 'Mins',
    'home.secs': 'Secs',
    'home.prize': 'Prize',
    'home.entry': 'Entry',
    'home.slots': 'Slots',
    'home.free': 'FREE',
    'home.joinMatch': 'Match Join Karein',
    'home.noScheduled': 'Abhi koi scheduled match nahi hai.',
    'home.statPlayers': 'Registered Players',
    'home.statActive': 'Active Matches',
    'home.statPayouts': 'Verified Payouts',
    'home.statCompleted': 'Completed',
    'home.activeMatches': 'Active Matches',
    'home.seeAll': 'Sab Dekhein',
    'home.noActive': 'Abhi koi active match nahi mila. Jaldi check karein.',
    'home.slotsFilled': 'Slots Filled',
    'home.entryFee': 'Entry Fee',
    'home.viewAndJoin': 'Dekhein & Join',
    'home.benefitFairTitle': 'Fair Play Arena',
    'home.benefitFairDesc': 'Sirf mobile lobbies. Verified players aur anti-cheat check.',
    'home.benefitFastTitle': 'Fast UPI & Rooms',
    'home.benefitFastDesc': 'Jaldi UPI approval aur auto Room ID & Password unlock.',
    'home.benefitHelpTitle': 'Help Chahiye? →',
    'home.benefitHelpDesc': 'Rules, payment guide & FAQ padhein ya ticket kholein.',

    // Tournaments
    'matches.title': 'Matches aur Tournaments',
    'matches.subtitle': 'Slot book karne aur room details dekhne ke liye match select karein.',
    'matches.liveRooms': 'Live Rooms',
    'matches.searchPlaceholder': 'Match search karein...',
    'matches.allModes': 'All Modes',
    'matches.openMatches': 'Open Matches',
    'matches.upcoming': 'Upcoming',
    'matches.liveNow': 'Live Now',
    'matches.completed': 'Completed',
    'matches.allStatus': 'All Status',
    'matches.loading': 'Matches load ho rahe hain...',
    'matches.empty': 'Koi Match Nahi Mila',
    'matches.resetFilters': 'Filters Reset Karein',
    'matches.slotsReserved': 'Reserved Slots',

    // Footer & Pages
    'footer.community': 'Official Community Channels',
    'footer.aboutFounder': 'Founder ke baare mein',
    'page.officialPolicy': 'Official Policy',
    'page.updated': 'Updated',
    'page.share': 'Share',
    'page.copied': 'Copy ho gaya',
    'page.loading': 'Page load ho raha hai...',
    'page.notFound': 'Page Nahi Mila',
    'page.backHome': 'Home Par Jaayein'
  }
};

interface LanguageContextValue {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: (key: string, fallback?: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: 'en',
  setLanguage: () => {},
  t: (key: string, fallback?: string) => fallback || key
});

function readSavedLanguage(): AppLanguage {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'hi' || saved === 'hinglish' || saved === 'en') return saved;
  } catch {}
  return 'en';
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<AppLanguage>(() => readSavedLanguage());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch {}
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute(
        'lang',
        language === 'hi' ? 'hi' : language === 'hinglish' ? 'en-IN' : 'en'
      );
      document.documentElement.setAttribute('data-lang', language);
    }
  }, [language]);

  const setLanguage = useCallback((lang: AppLanguage) => {
    setLanguageState(lang);
  }, []);

  const t = useCallback(
    (key: string, fallback?: string) => {
      return TRANSLATIONS[language][key] || TRANSLATIONS.en[key] || fallback || key;
    },
    [language]
  );

  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
