import React, { createContext, useContext, useState, useEffect } from 'react';

export type LanguageCode = 'en' | 'te' | 'hi';

export interface Translations {
  [key: string]: string;
}

const TRANSLATIONS: Record<LanguageCode, Translations> = {
  en: {
    // Navbar & Branding
    brandTitle: 'CivicVision AI',
    portalSub: 'Citizen Smart Portal',
    navDashboard: 'Dashboard',
    navProfile: 'My Profile',
    navComplaints: 'My Complaints',
    navRaise: 'Raise Complaint',
    navMap: 'Complaint Map',
    navNotifications: 'Notifications',
    navSavedLocations: 'Saved Locations',
    navSettings: 'Settings',
    navHelp: 'Help & Support',
    navLogout: 'Logout',

    // Dashboard
    greetingMorning: 'Good Morning',
    greetingAfternoon: 'Good Afternoon',
    greetingEvening: 'Good Evening',
    welcomeSub: 'Welcome to your Municipal Smart Portal. Track active issues or file new reports.',
    raiseNewIssue: 'Raise New Issue',
    kpiTotal: 'Total Complaints',
    kpiPending: 'Pending Verification',
    kpiInProgress: 'In Progress',
    kpiResolved: 'Resolved & Closed',
    kpiAvgSla: 'Avg Resolution SLA',
    kpiCitizenScore: 'Citizen Score',
    kpiResolutionRate: 'Resolution Rate',
    recentComplaintsTitle: 'Recent Reported Issues',
    wardProgressTitle: 'Overall Ward Resolution Progress',
    viewAll: 'View All',
    noComplaintsYet: 'No complaints reported yet.',

    // Profile & Settings
    profileTitle: 'My Citizen Profile',
    profileSub: 'Manage your personal information, address, and security credentials.',
    editProfile: 'Edit Profile',
    changePassword: 'Change Password',
    saveChanges: 'Save Changes',
    themeLightDark: 'High Contrast / Dark Theme Mode',
    langSelect: 'Portal Language',

    // Map & Complaints
    mapTitle: 'Interactive Municipal Complaint Map',
    mapSub: 'View geo-tagged complaints across your ward with color-coded status pins.',
    filterAll: 'All Complaints',
    filterMy: 'My Complaints',
    filterResolved: 'Resolved Complaints',
    locateMe: 'Locate Me',
    noComplaintsAvail: 'No complaints available.',
  },

  te: {
    // Navbar & Branding
    brandTitle: 'సివిక్ విజన్ AI',
    portalSub: 'పౌర స్మార్ట్ పోర్టల్',
    navDashboard: 'డాష్‌బోర్డ్',
    navProfile: 'నా ప్రొఫైల్',
    navComplaints: 'నా ఫిర్యాదులు',
    navRaise: 'ఫిర్యాదు నమోదు',
    navMap: 'ఫిర్యాదుల మ్యాప్',
    navNotifications: 'నోటిఫికేషన్లు',
    navSavedLocations: 'సేవ్ చేసిన ప్రదేశాలు',
    navSettings: 'సెట్టింగ్‌లు',
    navHelp: 'సహాయం & మద్దతు',
    navLogout: 'లాగౌట్',

    // Dashboard
    greetingMorning: 'శుభోదయం',
    greetingAfternoon: 'శుభాహ్నం',
    greetingEvening: 'శుభసాయంత్రం',
    welcomeSub: 'మీ పురపాలక స్మార్ట్ పోర్టల్‌కు స్వాగతం. సమస్యలను ట్రాక్ చేయండి లేదా ఫిర్యాదు చేయండి.',
    raiseNewIssue: 'కొత్త ఫిర్యాదు నమోదు',
    kpiTotal: 'మొత్తం ఫిర్యాదులు',
    kpiPending: 'పెండింగ్ లో ఉన్నవి',
    kpiInProgress: 'ప్రగతిలో ఉన్నవి',
    kpiResolved: 'పరిష్కరించబడినవి',
    kpiAvgSla: 'సగటు పరిష్కార సమయం',
    kpiCitizenScore: 'పౌర స్కోరు',
    kpiResolutionRate: 'పరిష్కార శాతం',
    recentComplaintsTitle: 'ఇటీవలి ఫిర్యాదులు',
    wardProgressTitle: 'వార్డు మొత్తం పరిష్కార ప్రగతి',
    viewAll: 'అన్నీ చూడండి',
    noComplaintsYet: 'ఇంతవరకు ఫిర్యాదులు లేవు.',

    // Profile & Settings
    profileTitle: 'నా పౌర ప్రొఫైల్',
    profileSub: 'మీ వ్యక్తిగత సమాచారం మరియు చిరునామాను నిర్వహించండి.',
    editProfile: 'ప్రొఫైల్ సవరించు',
    changePassword: 'పాస్‌వర్డ్ మార్చండి',
    saveChanges: 'మార్పులను సేవ్ చేయి',
    themeLightDark: 'డార్క్ థీమ్ మోడ్',
    langSelect: 'పోర్టల్ భాష',

    // Map & Complaints
    mapTitle: 'ఇంటరాక్టివ్ ఫిర్యాదుల మ్యాప్',
    mapSub: 'మీ వార్డులోని ఫిర్యాదులను రంగు పిన్‌లతో మ్యాప్‌లో చూడండి.',
    filterAll: 'అన్ని ఫిర్యాదులు',
    filterMy: 'నా ఫిర్యాదులు',
    filterResolved: 'పరిష్కరించబడినవి',
    locateMe: 'నా స్థానం చూపించు',
    noComplaintsAvail: 'ఫిర్యాదులు ఏవీ అందుబాటులో లేవు.',
  },

  hi: {
    // Navbar & Branding
    brandTitle: 'सिविकविज़न AI',
    portalSub: 'नागरिक स्मार्ट पोर्टल',
    navDashboard: 'डैशबोर्ड',
    navProfile: 'मेरी प्रोफाइल',
    navComplaints: 'मेरी शिकायतें',
    navRaise: 'शिकायत दर्ज करें',
    navMap: 'शिकायत मानचित्र',
    navNotifications: 'सूचनाएं',
    navSavedLocations: 'सहेजे गए स्थान',
    navSettings: 'सेटिंग्स',
    navHelp: 'सहायता एवं सहायता',
    navLogout: 'लॉग आउट',

    // Dashboard
    greetingMorning: 'शुभ प्रभात',
    greetingAfternoon: 'शुभ दोपहर',
    greetingEvening: 'शुभ संध्या',
    welcomeSub: 'आपके नगर पालिका स्मार्ट पोर्टल में आपका स्वागत है। समस्याओं को ट्रैक करें या शिकायत दर्ज करें।',
    raiseNewIssue: 'नई शिकायत दर्ज करें',
    kpiTotal: 'कुल शिकायतें',
    kpiPending: 'लंबित शिकायतें',
    kpiInProgress: 'प्रगति पर',
    kpiResolved: 'हल की गई',
    kpiAvgSla: 'औसत समाधान समय',
    kpiCitizenScore: 'नागरिक स्कोर',
    kpiResolutionRate: 'समाधान दर',
    recentComplaintsTitle: 'हाल की शिकायतें',
    wardProgressTitle: 'वार्ड समाधान प्रगति',
    viewAll: 'सभी देखें',
    noComplaintsYet: 'अभी तक कोई शिकायत दर्ज नहीं की गई है।',

    // Profile & Settings
    profileTitle: 'मेरी नागरिक प्रोफाइल',
    profileSub: 'अपनी व्यक्तिगत जानकारी और पते का प्रबंधन करें।',
    editProfile: 'प्रोफाइल संपादित करें',
    changePassword: 'पासवर्ड बदलें',
    saveChanges: 'बदलाव सहेजें',
    themeLightDark: 'डार्क थीम मोड',
    langSelect: 'पोर्टल भाषा',

    // Map & Complaints
    mapTitle: 'इंटरएक्टिव नगर पालिका मानचित्र',
    mapSub: 'रंगीन पिन के साथ अपने वार्ड में शिकायतों का मानचित्र देखें।',
    filterAll: 'सभी शिकायतें',
    filterMy: 'मेरी शिकायतें',
    filterResolved: 'हल की गई शिकायतें',
    locateMe: 'मेरा स्थान दिखाएं',
    noComplaintsAvail: 'कोई शिकायत उपलब्ध नहीं है।',
  },
};

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'en',
  setLanguage: () => {},
  t: (key: string) => key,
});

export const useLanguageContext = () => useContext(LanguageContext);

export const LanguageContextProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('portal_lang');
    return saved === 'te' || saved === 'hi' || saved === 'en' ? saved : 'en';
  });

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    localStorage.setItem('portal_lang', lang);
  };

  const t = (key: string): string => {
    const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
    return dict[key] || TRANSLATIONS.en[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};
