export type Language = 'en' | 'hi' | 'kn';

export const LANGUAGES: { code: Language; label: string; flag: string }[] = [
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'hi', label: 'हिन्दी', flag: '🇮🇳' },
  { code: 'kn', label: 'ಕನ್ನಡ', flag: '🇮🇳' },
];

type TranslationKeys = {
  dashboard: string;
  privacyScanner: string;
  consent: string;
  compliance: string;
  aiAssistant: string;
  reports: string;
  settings: string;
  signOut: string;
  welcome: string;
  privacyScore: string;
  aiTrustScore: string;
  complianceScore: string;
  riskLevel: string;
  sensitiveData: string;
  activeConsents: string;
  aiRequests: string;
  recentScans: string;
  recentAI: string;
  noScans: string;
  noAI: string;
  uploadScan: string;
  grantConsent: string;
  generateReport: string;
  exportCSV: string;
  exportPDF: string;
  notifications: string;
  markAllRead: string;
  noNotifications: string;
  language: string;
  appearance: string;
  profile: string;
  darkMode: string;
  lightMode: string;
  systemMode: string;
  aiWelcome: string;
  aiPlaceholder: string;
  aiGateway: string;
  aiAnalyzing: string;
  aiBlocked: string;
  aiError: string;
  aiSuggest1: string;
  aiSuggest2: string;
  aiSuggest3: string;
  aiSuggest4: string;
  riskLabel: string;
  // Privacy Scanner
  uploadFiles: string;
  uploadDesc: string;
  pasteText: string;
  pasteDesc: string;
  uploadScanBtn: string;
  scanTextBtn: string;
  detectedPii: string;
  // Consent
  consentSubtitle: string;
  history: string;
  newConsent: string;
  purpose: string;
  purposePlaceholder: string;
  dataTypes: string;
  allowAi: string;
  grantConsentBtn: string;
  withdraw: string;
  granted: string;
  noConsents: string;
  retentionPeriod: string;
  aiProviders: string;
  dataSharing: string;
  processingLocation: string;
  consentSummary: string;
  consentExpires: string;
  policyAgree: string;
  policyUnderstand: string;
  riskHigh: string;
  riskMedium: string;
  riskLow: string;
  riskReason: string;
  withdrawConfirmTitle: string;
  withdrawConfirmDesc: string;
  confirmWithdraw: string;
  cancel: string;
  // Compliance
  complianceSubtitle: string;
  runAllChecks: string;
  check: string;
  details: string;
  score: string;
  complianceReports: string;
  findings: string;
  noReports: string;
  // Reports
  riskReport: string;
  aiRiskPredictions: string;
  generateReports: string;
  viewAuditReports: string;
  // Settings
  name: string;
  organization: string;
  email: string;
  saveProfile: string;
  saving: string;
  security: string;
  mfaEnabled: string;
  mfaDisabled: string;
  setupMfa: string;
};

export const translations: Record<Language, TranslationKeys> = {
  en: {
    dashboard: 'Dashboard',
    privacyScanner: 'Privacy Scanner',
    consent: 'Consent',
    compliance: 'Compliance',
    aiAssistant: 'AI Assistant',
    reports: 'Reports',
    settings: 'Settings',
    signOut: 'Sign Out',
    welcome: 'Privacy Dashboard',
    privacyScore: 'Privacy Score',
    aiTrustScore: 'AI Trust Score',
    complianceScore: 'Compliance Score',
    riskLevel: 'Risk Level',
    sensitiveData: 'Sensitive Data Found',
    activeConsents: 'Active Consents',
    aiRequests: 'AI Requests',
    recentScans: 'Recent Scans',
    recentAI: 'Recent AI Activities',
    noScans: 'No scans yet. Try the Privacy Scanner!',
    noAI: 'No AI requests yet.',
    uploadScan: 'Upload & Scan',
    grantConsent: 'Grant Consent',
    generateReport: 'Generate Privacy Report',
    exportCSV: 'Export Audit Logs (CSV)',
    exportPDF: 'Export Privacy Report (PDF)',
    notifications: 'Notifications',
    markAllRead: 'Mark all read',
    noNotifications: 'No notifications',
    language: 'Language',
    appearance: 'Appearance',
    profile: 'Profile',
    darkMode: 'Dark',
    lightMode: 'Light',
    systemMode: 'System',
    aiWelcome: "Hello! I'm PrivacyGuard AI Assistant. Ask me about data privacy, anonymization, compliance, or risk assessment.",
    aiPlaceholder: 'Ask about privacy, compliance, or data safety...',
    aiGateway: 'Protected by AI Safety Gateway — PII is sanitized before processing',
    aiAnalyzing: 'Analyzing with AI Safety Gateway...',
    aiBlocked: 'Request blocked by AI Safety Gateway:',
    aiError: 'Sorry, I encountered an error.',
    aiSuggest1: 'Is my data safe?',
    aiSuggest2: 'What should I anonymize?',
    aiSuggest3: 'How can I reduce privacy risk?',
    aiSuggest4: 'Am I GDPR compliant?',
    riskLabel: 'Risk',
    uploadFiles: 'Upload Files',
    uploadDesc: 'Scan PDF, DOCX, CSV, TXT, or image files for sensitive data',
    pasteText: 'Paste Text',
    pasteDesc: 'Directly paste text content for instant PII detection',
    uploadScanBtn: 'Upload & Scan',
    scanTextBtn: 'Scan Text',
    detectedPii: 'Detected PII Types',
    consentSubtitle: 'Manage data processing consent and AI access permissions',
    history: 'History',
    newConsent: 'New Consent Record',
    purpose: 'Purpose',
    purposePlaceholder: 'e.g., AI-powered document analysis',
    dataTypes: 'Data Types',
    allowAi: 'Allow AI processing of consented data',
    grantConsentBtn: 'Grant Consent',
    withdraw: 'Withdraw',
    granted: 'Granted',
    noConsents: 'No consent records. Grant consent to enable AI processing.',
    retentionPeriod: 'Retention Period',
    aiProviders: 'AI Providers',
    dataSharing: 'Allow data to leave the organization',
    processingLocation: 'Processing Location',
    consentSummary: 'Consent Summary',
    consentExpires: 'Expires',
    policyAgree: 'I have read and agree to the Privacy Policy',
    policyUnderstand: 'I understand how my data will be processed',
    riskHigh: 'HIGH',
    riskMedium: 'MEDIUM',
    riskLow: 'LOW',
    riskReason: 'Risk Reason',
    withdrawConfirmTitle: 'Withdraw Consent?',
    withdrawConfirmDesc: 'AI will no longer have access to your data.',
    confirmWithdraw: 'Confirm Withdraw',
    cancel: 'Cancel',
    complianceSubtitle: 'Check compliance against GDPR, DPDP Act, and ISO 27001',
    runAllChecks: 'Run All Checks',
    check: 'Check',
    details: 'Details',
    score: 'Score',
    complianceReports: 'Compliance Reports',
    findings: 'findings',
    noReports: 'Run a compliance check to generate reports',
    riskReport: 'Risk Report',
    aiRiskPredictions: 'AI Risk Predictions',
    generateReports: 'Generate Reports',
    viewAuditReports: 'View Audit Reports',
    name: 'Name',
    organization: 'Organization',
    email: 'Email',
    saveProfile: 'Save Profile',
    saving: 'Saving...',
    security: 'Security (MFA)',
    mfaEnabled: 'Enabled',
    mfaDisabled: 'Disabled',
    setupMfa: 'Setup MFA',
  },
  hi: {
    dashboard: 'डैशबोर्ड',
    privacyScanner: 'प्राइवेसी स्कैनर',
    consent: 'सहमति',
    compliance: 'अनुपालन',
    aiAssistant: 'AI सहायक',
    reports: 'रिपोर्ट',
    settings: 'सेटिंग्स',
    signOut: 'साइन आउट',
    welcome: 'प्राइवेसी डैशबोर्ड',
    privacyScore: 'प्राइवेसी स्कोर',
    aiTrustScore: 'AI ट्रस्ट स्कोर',
    complianceScore: 'अनुपालन स्कोर',
    riskLevel: 'जोखिम स्तर',
    sensitiveData: 'संवेदनशील डेटा',
    activeConsents: 'सक्रिय सहमति',
    aiRequests: 'AI अनुरोध',
    recentScans: 'हाल के स्कैन',
    recentAI: 'हाल की AI गतिविधि',
    noScans: 'अभी कोई स्कैन नहीं। प्राइवेसी स्कैनर आज़माएं!',
    noAI: 'अभी कोई AI अनुरोध नहीं।',
    uploadScan: 'अपलोड और स्कैन',
    grantConsent: 'सहमति दें',
    generateReport: 'प्राइवेसी रिपोर्ट बनाएं',
    exportCSV: 'ऑडिट लॉग निर्यात (CSV)',
    exportPDF: 'प्राइवेसी रिपोर्ट निर्यात (PDF)',
    notifications: 'सूचनाएं',
    markAllRead: 'सभी पढ़ा हुआ',
    noNotifications: 'कोई सूचना नहीं',
    language: 'भाषा',
    appearance: 'दिखावट',
    profile: 'प्रोफ़ाइल',
    darkMode: 'डार्क',
    lightMode: 'लाइट',
    systemMode: 'सिस्टम',
    aiWelcome: 'नमस्ते! मैं प्राइवेसीगार्ड एआई सहायक हूँ। मुझसे डेटा गोपनीयता, अनामीकरण, अनुपालन, या जोखिम मूल्यांकन के बारे में पूछें।',
    aiPlaceholder: 'गोपनीयता, अनुपालन, या डेटा सुरक्षा के बारे में पूछें...',
    aiGateway: 'एआई सुरक्षा गेटवे द्वारा सुरक्षित — प्रोसेसिंग से पहले PII को साफ किया जाता है',
    aiAnalyzing: 'एआई सुरक्षा गेटवे के साथ विश्लेषण किया जा रहा है...',
    aiBlocked: 'एआई सुरक्षा गेटवे द्वारा अनुरोध अवरुद्ध:',
    aiError: 'क्षमा करें, मुझे एक त्रुटि का सामना करना पड़ा।',
    aiSuggest1: 'क्या मेरा डेटा सुरक्षित है?',
    aiSuggest2: 'मुझे क्या अनामीकृत करना चाहिए?',
    aiSuggest3: 'मैं गोपनीयता जोखिम को कैसे कम कर सकता हूँ?',
    aiSuggest4: 'क्या मैं जीडीपीआर के अनुपालन में हूँ?',
    riskLabel: 'जोखिम',
    uploadFiles: 'फ़ाइलें अपलोड करें',
    uploadDesc: 'संवेदनशील डेटा के लिए PDF, DOCX, CSV, TXT या चित्र फ़ाइलें स्कैन करें',
    pasteText: 'टेक्स्ट पेस्ट करें',
    pasteDesc: 'तत्काल PII तलाश के लिए सीधे टेक्स्ट पेस्ट करें',
    uploadScanBtn: 'अपलोड और स्कैन',
    scanTextBtn: 'टेक्स्ट स्कैन करें',
    detectedPii: 'पता लगाए गए PII प्रकार',
    consentSubtitle: 'डेटा प्रोसेसिंग सहमति और AI अनुमति प्रबंधित करें',
    history: 'इतिहास',
    newConsent: 'नई सहमति रिकॉर्ड',
    purpose: 'उद्देश्य',
    purposePlaceholder: 'जैसे, AI-आधारित दस्तावेज़ विश्लेषण',
    dataTypes: 'डेटा प्रकार',
    allowAi: 'सहमत डेटा की AI प्रोसेसिंग की अनुमति दें',
    grantConsentBtn: 'सहमति दें',
    withdraw: 'वापस लें',
    granted: 'दी गई',
    noConsents: 'कोई सहमति रिकॉर्ड नहीं। AI प्रोसेसिंग सक्षम करने के लिए सहमति दें।',
    retentionPeriod: 'डेटा रखने की अवधि',
    aiProviders: 'AI प्रदाता',
    dataSharing: 'डेटा को संगठन से बाहर जाने दें',
    processingLocation: 'प्रोसेसिंग स्थान',
    consentSummary: 'सहमति सारांश',
    consentExpires: 'समाप्ति',
    policyAgree: 'मैंने गोपनीयता नीति पढ़ी और सहमत हूँ',
    policyUnderstand: 'मैं समझता/समझती हूँ कि मेरा डेटा कैसे प्रोसेस होगा',
    riskHigh: 'उच्च',
    riskMedium: 'मध्यम',
    riskLow: 'निम्न',
    riskReason: 'जोखिम कारण',
    withdrawConfirmTitle: 'सहमति वापस लें?',
    withdrawConfirmDesc: 'AI आपके डेटा तक पहुंच नहीं पाएगा।',
    confirmWithdraw: 'वापस लेने की पुष्टि करें',
    cancel: 'रद्द करें',
    complianceSubtitle: 'GDPR, DPDP अधिनियम और ISO 27001 के अनुपालन की जांच करें',
    runAllChecks: 'सभी जांचें चलाएं',
    check: 'जांचें',
    details: 'विवरण',
    score: 'स्कोर',
    complianceReports: 'अनुपालन रिपोर्ट',
    findings: 'निष्कर्ष',
    noReports: 'रिपोर्ट तैयार करने के लिए अनुपालन जांच चलाएं',
    riskReport: 'जोखिम रिपोर्ट',
    aiRiskPredictions: 'AI जोखिम भविष्यवाणियां',
    generateReports: 'रिपोर्ट तैयार करें',
    viewAuditReports: 'ऑडिट रिपोर्ट देखें',
    name: 'नाम',
    organization: 'संगठन',
    email: 'ईमेल',
    saveProfile: 'प्रोफ़ाइल सहेजें',
    saving: 'सहेजा जा रहा है...',
    security: 'सुरक्षा (MFA)',
    mfaEnabled: 'सक्षम',
    mfaDisabled: 'अक्षम',
    setupMfa: 'MFA सेटअप करें',
  },
  kn: {
    dashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    privacyScanner: 'ಗೌಪ್ಯತೆ ಸ್ಕ್ಯಾನರ್',
    consent: 'ಒಪ್ಪಿಗೆ',
    compliance: 'ಅನುಸರಣೆ',
    aiAssistant: 'AI ಸಹಾಯಕ',
    reports: 'ವರದಿಗಳು',
    settings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    signOut: 'ಸೈನ್ ಔಟ್',
    welcome: 'ಗೌಪ್ಯತೆ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    privacyScore: 'ಗೌಪ್ಯತೆ ಸ್ಕೋರ್',
    aiTrustScore: 'AI ವಿಶ್ವಾಸ ಸ್ಕೋರ್',
    complianceScore: 'ಅನುಸರಣೆ ಸ್ಕೋರ್',
    riskLevel: 'ಅಪಾಯದ ಮಟ್ಟ',
    sensitiveData: 'ಸೂಕ್ಷ್ಮ ಡೇಟಾ ಕಂಡುಬಂದಿದೆ',
    activeConsents: 'ಸಕ್ರಿಯ ಒಪ್ಪಿಗೆಗಳು',
    aiRequests: 'AI ವಿನಂತಿಗಳು',
    recentScans: 'ಇತ್ತೀಚಿನ ಸ್ಕ್ಯಾನ್‌ಗಳು',
    recentAI: 'ಇತ್ತೀಚಿನ AI ಚಟುವಟಿಕೆಗಳು',
    noScans: 'ಇನ್ನೂ ಸ್ಕ್ಯಾನ್ ಇಲ್ಲ. ಗೌಪ್ಯತೆ ಸ್ಕ್ಯಾನರ್ ಪ್ರಯತ್ನಿಸಿ!',
    noAI: 'ಇನ್ನೂ AI ವಿನಂತಿಗಳಿಲ್ಲ.',
    uploadScan: 'ಅಪ್‌ಲೋಡ್ ಮತ್ತು ಸ್ಕ್ಯಾನ್',
    grantConsent: 'ಒಪ್ಪಿಗೆ ನೀಡಿ',
    generateReport: 'ಗೌಪ್ಯತೆ ವರದಿ ರಚಿಸಿ',
    exportCSV: 'ಆಡಿಟ್ ಲಾಗ್ ರಫ್ತು (CSV)',
    exportPDF: 'ಗೌಪ್ಯತೆ ವರದಿ ರಫ್ತು (PDF)',
    notifications: 'ಅಧಿಸೂಚನೆಗಳು',
    markAllRead: 'ಎಲ್ಲವನ್ನೂ ಓದಿದಂತೆ ಗುರುತಿಸಿ',
    noNotifications: 'ಯಾವುದೇ ಅಧಿಸೂಚನೆಗಳಿಲ್ಲ',
    language: 'ಭಾಷೆ',
    appearance: 'ನೋಟ',
    profile: 'ಪ್ರೊಫೈಲ್',
    darkMode: 'ಡಾರ್ಕ್',
    lightMode: 'ಲೈಟ್',
    systemMode: 'ಸಿಸ್ಟಮ್',
    aiWelcome: 'ನಮಸ್ಕಾರ! ನಾನು ಪ್ರೈವೆಸಿಕಾರ್ಡ್ ಎಐ ಸಹಾಯಕ. ಡೇಟಾ ಗೌಪ್ಯತೆ, ಅನಾಮಧೇಯಕರಣ, ಅನುಸರಣೆ, ಅಥವಾ ಅಪಾಯದ ಮೌಲ್ಯಮಾಪನ ಬಗ್ಗೆ ಕೇಳಿ.',
    aiPlaceholder: 'ಗೌಪ್ಯತೆ, ಅನುಸರಣೆ, ಅಥವಾ ಡೇಟಾ ಸುರಕ್ಷತೆ ಬಗ್ಗೆ ಕೇಳಿ...',
    aiGateway: 'ಎಐ ಸುರಕ್ಷತಾ ಗೇಟ್‌ವೇಯಿಂದ ಸಂರಕ್ಷಿಸಲ್ಪಟ್ಟಿದೆ — ಪ್ರಕ್ರಿಯೆಗೊಳಿಸುವ ಮೊದಲು PII ಅನ್ನು ಸ್ವಚ್ಛಗೊಳಿಸಲಾಗುತ್ತದೆ',
    aiAnalyzing: 'ಎಐ ಸುರಕ್ಷತಾ ಗೇಟ್‌ವೇ ಮೂಲಕ ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...',
    aiBlocked: 'ಎಐ ಸುರಕ್ಷತಾ ಗೇಟ್‌ವೇಯಿಂದ ವಿನಂತಿಯನ್ನು ನಿರ್ಬಂಧಿಸಲಾಗಿದೆ:',
    aiError: 'ಕ್ಷಮಿಸಿ, ನಾನು ದೋಷವನ್ನು ಎದುರಿಸಿದೆ.',
    aiSuggest1: 'ನನ್ನ ಡೇಟಾ ಸುರಕ್ಷಿತವಾಗಿದೆಯೇ?',
    aiSuggest2: 'ನಾನು ಏನನ್ನು ಅನಾಮಧೇಯಗೊಳಿಸಬೇಕು?',
    aiSuggest3: 'ಗೌಪ್ಯತೆ ಅಪಾಯವನ್ನು ನಾನು ಹೇಗೆ ಕಡಿಮೆ ಮಾಡಬಹುದು?',
    aiSuggest4: 'ನಾನು ಜಿಡಿಪಿಆರ್ ಅನುಸರಣೆಯಲ್ಲಿದ್ದೇನೆಯೇ?',
    riskLabel: 'ಅಪಾಯ',
    uploadFiles: 'ಫೈಲುಗಳನ್ನು ಅಪ್ಲೋಡ್ ಮಾಡಿ',
    uploadDesc: 'ಸಂವೇದನಶೀಲ ಡೇಟಾಗಾಗಿ PDF, DOCX, CSV, TXT ಅಥವಾ ಚಿತ್ರ ಫೈಲುಗಳನ್ನು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ',
    pasteText: 'ಟೆಕ್ಸ್ಟ್ ಪೇಸ್ಟ್ ಮಾಡಿ',
    pasteDesc: 'ತಕ್ಷಣ PII ಪತ್ತೆಗಾಗಿ ನೇರವಾಗಿ ಟೆಕ್ಸ್ಟ್ ಪೇಸ್ಟ್ ಮಾಡಿ',
    uploadScanBtn: 'ಅಪ್ಲೋಡ್ ಮತ್ತು ಸ್ಕ್ಯಾನ್',
    scanTextBtn: 'ಟೆಕ್ಸ್ಟ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ',
    detectedPii: 'ಪತ್ತೆಯಾದ PII ಪ್ರಕಾರಗಳು',
    consentSubtitle: 'ಡೇಟಾ ಪ್ರಕ್ರಿಯೆ ಒಪ್ಪಿಗೆ ಮತ್ತು AI ಅನುಮತಿ ನಿರ್ವಹಿಸಿ',
    history: 'ಇತಿಹಾಸ',
    newConsent: 'ಹೊಸ ಒಪ್ಪಿಗೆ ದಾಖಲೆ',
    purpose: 'ಉದ್ದೇಶ',
    purposePlaceholder: 'ಉದಾ: AI-ಆಧಾರಿತ ದಾಖಲೆ ವಿಶ್ಲೇಷಣೆ',
    dataTypes: 'ಡೇಟಾ ಪ್ರಕಾರಗಳು',
    allowAi: 'ಒಪ್ಪಿಗೆ ನೀಡಿದ ಡೇಟಾದ AI ಪ್ರಕ್ರಿಯೆಗೆ ಅನುಮತಿ ನೀಡಿ',
    grantConsentBtn: 'ಒಪ್ಪಿಗೆ ನೀಡಿ',
    withdraw: 'ಹಿಂತೆಗೆದುಕೊಳ್ಳಿ',
    granted: 'ನೀಡಲಾಗಿದೆ',
    noConsents: 'ಒಪ್ಪಿಗೆ ದಾಖಲೆಗಳಿಲ್ಲ. AI ಪ್ರಕ್ರಿಯೆ ಸಕ್ರಿಯಗೊಳಿಸಲು ಒಪ್ಪಿಗೆ ನೀಡಿ.',
    retentionPeriod: 'ಡೇಟಾ ಉಳಿಸಿಕೊಳ್ಳುವ ಅವಧಿ',
    aiProviders: 'AI ಪೂರೈಕೆದಾರರು',
    dataSharing: 'ಡೇಟಾ ಸಂಸ್ಥೆಯ ಹೊರಗೆ ಹೋಗಲು ಅನುಮತಿ ನೀಡಿ',
    processingLocation: 'ಪ್ರಕ್ರಿಯೆ ಸ್ಥಳ',
    consentSummary: 'ಒಪ್ಪಿಗೆ ಸಾರಾಂಶ',
    consentExpires: 'ಮುಕ್ತಾಯ',
    policyAgree: 'ನಾನು ಗೌಪ್ಯತೆ ನೀತಿಯನ್ನು ಓದಿ ಒಪ್ಪಿದ್ದೇನೆ',
    policyUnderstand: 'ನನ್ನ ಡೇಟಾ ಹೇಗೆ ಪ್ರಕ್ರಿಯೆಗೊಳ್ಳುತ್ತದೆ ಎಂದು ನನಗೆ ಅರ್ಥವಾಗಿದೆ',
    riskHigh: 'ಹೆಚ್ಚು',
    riskMedium: 'ಮಧ್ಯಮ',
    riskLow: 'ಕಡಿಮೆ',
    riskReason: 'ಅಪಾಯದ ಕಾರಣ',
    withdrawConfirmTitle: 'ಒಪ್ಪಿಗೆ ಹಿಂತೆಗೆದುಕೊಳ್ಳಬೇಕೇ?',
    withdrawConfirmDesc: 'AI ಇನ್ನು ನಿಮ್ಮ ಡೇಟಾ ಪ್ರವೇಶಿಸಲು ಸಾಧ್ಯವಾಗುವುದಿಲ್ಲ.',
    confirmWithdraw: 'ಹಿಂತೆಗೆದುಕೊಳ್ಳುವಿಕೆ ದೃಢಪಡಿಸಿ',
    cancel: 'ರದ್ದುಮಾಡಿ',
    complianceSubtitle: 'GDPR, DPDP ಕಾಯದೆ ಮತ್ತು ISO 27001 ಅನುಸರಣೆ ಪರಿಶೀಲಿಸಿ',
    runAllChecks: 'ಎಲ್ಲಾ ಪರಿಶೀಲನೆಗಳನ್ನು ಚಲಾಯಿಸಿ',
    check: 'ಪರಿಶೀಲಿಸಿ',
    details: 'ವಿವರಗಳು',
    score: 'ಸ್ಕೋರ್',
    complianceReports: 'ಅನುಸರಣೆ ವರದಿಗಳು',
    findings: 'ನಿರ್ಧಾರಣೆಗಳು',
    noReports: 'ವರದಿ ತಯಾರಿಸಲು ಅನುಸರಣೆ ಪರಿಶೀಲನೆ ನಡೆಸಿ',
    riskReport: 'ಅಪಾಯ ವರದಿ',
    aiRiskPredictions: 'AI ಅಪಾಯ ಭವಿಷ್ಯವಾಣಿಗಳು',
    generateReports: 'ವರದಿಗಳನ್ನು ತಯಾರಿಸಿ',
    viewAuditReports: 'ಆಡಿಟ್ ವರದಿಗಳನ್ನು ನೋಡಿ',
    name: 'ಹೆಸರು',
    organization: 'ಸಂಸ್ಥೆ',
    email: 'ಇಮೇಲ್',
    saveProfile: 'ಪ್ರೊಫೈಲ್ ಉಳಿಸಿ',
    saving: 'ಉಳಿಸಲಾಗುತ್ತಿದೆ...',
    security: 'ಸುರಕ್ಷತೆ (MFA)',
    mfaEnabled: 'ಸಕ್ರಿಯ',
    mfaDisabled: 'ನಿಷ್ಕ್ರಿಯ',
    setupMfa: 'MFA ಹೊಂದಿಸಿ',
  },
};
