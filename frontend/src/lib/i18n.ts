export type LocaleCode = "en" | "hi" | "mr" | "pa";

export interface TranslationBundle {
  brandName: string;
  tagline: string;
  navMarketplace: string;
  navFarmerHub: string;
  navBuyerHub: string;
  navDemandBoard: string;
  navOrders: string;
  navInsights: string;
  navArchitecture: string;
  roleFarmer: string;
  roleBuyer: string;
  heroTitle: string;
  heroSubtitle: string;
  ctaListHarvest: string;
  ctaPostDemand: string;
  availableStock: string;
  perKg: string;
  placeOrder: string;
  preHarvestMatch: string;
  simulatedBadge: string;
  escrowProtected: string;
  graftConnected: string;
}

export const LOCALE_LABELS: Record<LocaleCode, string> = {
  en: "English",
  hi: "हिन्दी (Hindi)",
  mr: "मराठी (Marathi)",
  pa: "ਪੰਜਾਬੀ (Punjabi)",
};

export const TRANSLATIONS: Record<LocaleCode, TranslationBundle> = {
  en: {
    brandName: "AgriLink",
    tagline: "Farmer-First Distributed Marketplace",
    navMarketplace: "Marketplace",
    navFarmerHub: "Farmer Dashboard",
    navBuyerHub: "Buyer Dashboard",
    navDemandBoard: "Demand-First Board",
    navOrders: "Orders & Tracking",
    navInsights: "Price Insights",
    navArchitecture: "Graftcode Mesh",
    roleFarmer: "Farmer Mode",
    roleBuyer: "Buyer Mode",
    heroTitle: "Direct Farm-to-Buyer Trade, Powered by Distributed Microservices",
    heroSubtitle:
      "Farmers set fair prices, match pre-harvest with verified institutional buyers, and fulfill escrow-backed orders over a zero-REST Graftcode service mesh.",
    ctaListHarvest: "List Your Harvest",
    ctaPostDemand: "Post Bulk Requirement",
    availableStock: "Available Stock",
    perKg: "/ kg",
    placeOrder: "Buy Direct / Reserve",
    preHarvestMatch: "Pre-Harvest Matches",
    simulatedBadge: "Simulated APMC Benchmark",
    escrowProtected: "Escrow Protected",
    graftConnected: "4 Graftcode Gateways Live",
  },
  hi: {
    brandName: "AgriLink (एग्रीलिंक)",
    tagline: "किसान-प्रथम वितरित बाज़ार",
    navMarketplace: "मंडी बाज़ार",
    navFarmerHub: "किसान डैशबोर्ड",
    navBuyerHub: "खरीदार डैशबोर्ड",
    navDemandBoard: "मांग बोर्ड",
    navOrders: "ऑर्डर और ट्रैकिंग",
    navInsights: "मूल्य विश्लेषण",
    navArchitecture: "ग्राफ्टकोड मेश",
    roleFarmer: "किसान मोड",
    roleBuyer: "खरीदार मोड",
    heroTitle: "किसानों से खरीदारों तक सीधा व्यापार — बिना बिचौलियों के",
    heroSubtitle:
      "किसान उचित मूल्य तय करें, कटाई से पहले सत्यापित खरीदारों से जुड़ें और सुरक्षित एस्क्रो ऑर्डर पूरा करें।",
    ctaListHarvest: "फसल सूचीबद्ध करें",
    ctaPostDemand: "खरीद मांग दर्ज करें",
    availableStock: "उपलब्ध स्टॉक",
    perKg: "/ किग्रा",
    placeOrder: "सीधे खरीदें",
    preHarvestMatch: "कटाई-पूर्व मिलान",
    simulatedBadge: "सिम्युलेटेड मंडी डेटा",
    escrowProtected: "एस्क्रो सुरक्षित",
    graftConnected: "4 ग्राफ्टकोड गेटवे लाइव",
  },
  mr: {
    brandName: "AgriLink (अॅग्रीलिंक)",
    tagline: "शेतकरी-प्रथम वितरित बाजारपेठ",
    navMarketplace: "बाजारपेठ",
    navFarmerHub: "शेतकरी डॅशबोर्ड",
    navBuyerHub: "खरेदीदार डॅशबोर्ड",
    navDemandBoard: "मागणी बोर्ड",
    navOrders: "ऑर्डर आणि ट्रॅकिंग",
    navInsights: "बाजारभाव विश्लेषण",
    navArchitecture: "ग्राफ्टकोड मेश",
    roleFarmer: "शेतकरी मोड",
    roleBuyer: "खरेदीदार मोड",
    heroTitle: "शेतकरी ते खरेदीदार थेट व्यापार, मध्यस्थांशिवाय",
    heroSubtitle:
      "शेतकरी योग्य दर ठरवतात, कापणीपूर्वीच मोठ्या खरेदीदारांशी जोडले जातात आणि सुरक्षित ऑर्डर पूर्ण करतात.",
    ctaListHarvest: "पीक नोंदवा",
    ctaPostDemand: "मागणी नोंदवा",
    availableStock: "उपलब्ध साठा",
    perKg: "/ किलो",
    placeOrder: "थेट खरेदी करा",
    preHarvestMatch: "कापणीपूर्वी जुळणी",
    simulatedBadge: "सिम्युलेटेड बाजारभाव",
    escrowProtected: "एस्क्रो संरक्षित",
    graftConnected: "4 ग्राफ्टकोड गेटवे सक्रिय",
  },
  pa: {
    brandName: "AgriLink (ਐਗਰੀਲਿੰਕ)",
    tagline: "ਕਿਸਾਨ-ਪ੍ਰਥਮ ਵੰਡਿਆ ਮੰਡੀ ਪਲੇਟਫਾਰਮ",
    navMarketplace: "ਮੰਡੀ ਬਾਜ਼ਾਰ",
    navFarmerHub: "ਕਿਸਾਨ ਡੈਸ਼ਬੋਰਡ",
    navBuyerHub: "ਖਰੀਦਦਾਰ ਡੈਸ਼ਬੋਰਡ",
    navDemandBoard: "ਮੰਗ ਬੋਰਡ",
    navOrders: "ਆਰਡਰ ਅਤੇ ਟਰੈਕਿੰਗ",
    navInsights: "ਕੀਮਤ ਵਿਸ਼ਲੇਸ਼ਣ",
    navArchitecture: "ਗ੍ਰਾਫਟਕੋਡ ਨੈੱਟਵਰਕ",
    roleFarmer: "ਕਿਸਾਨ ਮੋਡ",
    roleBuyer: "ਖਰੀਦਦਾਰ ਮੋਡ",
    heroTitle: "ਕਿਸਾਨਾਂ ਤੋਂ ਖਰੀਦਦਾਰਾਂ ਤੱਕ ਸਿੱਧਾ ਵਪਾਰ",
    heroSubtitle:
      "ਕਿਸਾਨ ਸਹੀ ਕੀਮਤ ਤੈਅ ਕਰਨ, ਵਾਢੀ ਤੋਂ ਪਹਿਲਾਂ ਖਰੀਦਦਾਰਾਂ ਨਾਲ ਜੁੜਨ ਅਤੇ ਸੁਰੱਖਿਅਤ ਆਰਡਰ ਪੂਰੇ ਕਰਨ।",
    ctaListHarvest: "ਫਸਲ ਸੂਚੀਬੱਧ ਕਰੋ",
    ctaPostDemand: "ਖਰੀਦ ਮੰਗ ਦਰਜ ਕਰੋ",
    availableStock: "ਉਪਲਬਧ ਸਟਾਕ",
    perKg: "/ ਕਿਲੋ",
    placeOrder: "ਸਿੱਧਾ ਖਰੀਦੋ",
    preHarvestMatch: "ਵਾਢੀ ਤੋਂ ਪਹਿਲਾਂ ਮੈਚ",
    simulatedBadge: "ਸਿਮੂਲੇਟਡ ਮੰਡੀ ਡੇਟਾ",
    escrowProtected: "ਐਸਕ੍ਰੋ ਸੁਰੱਖਿਅਤ",
    graftConnected: "4 ਗ੍ਰਾਫਟਕੋਡ ਗੇਟਵੇ ਲਾਈਵ",
  },
};
