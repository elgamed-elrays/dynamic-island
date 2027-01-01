import { Language } from '../types/island';

export interface Translations {
  brandName: string;
  navSimulator: string;
  navCustomize: string;
  navModules: string;
  navExport: string;
  exportPrimaryCta: string;
  langToggleLabel: string;
  studioTitle: string;
  tabTriggers: string;
  tabAppearance: string;
  tabExport: string;
  triggersIntro: string;
  // Requested Island modes + search/call
  modeResting: string;
  modeClosed: string;
  modeMusic: string;
  modeLyrics: string;
  modeTimer: string;
  modeNotification: string;
  modePrayer: string;
  modeWater: string;
  modeShelf: string;
  modeClipboard: string;
  modeTodo: string;
  modeWidgets: string;
  modeHeadphones: string;
  modeCharging: string;
  modeCall: string;
  modeSearch: string;
  petSectionTitle: string;
  petSleepBtn: string;
  petHeartsBtn: string;
  petAwakeBtn: string;
  petWinkBtn: string;
  osdHeading: string;
  osdVolume: string;
  osdBrightness: string;
  osdBluetooth: string;
  osdMic: string;
  appearanceMaterial: string;
  materialObsidian: string;
  materialMica: string;
  materialAcrylic: string;
  materialLight: string;
  appearancePlacement: string;
  placementFloating: string;
  placementNotch: string;
  idleWidthLabel: string;
  cornerRadiusLabel: string;
  accentColorLabel: string;
  toggleWeather: string;
  toggleVisualizer: string;
  resetDefaults: string;
  exportSummaryTitle: string;
  exportSummaryDesc: string;
  openExportModal: string;
  islandExpand: string;
  islandCollapse: string;
  islandWake: string;
  mediaNowPlaying: string;
  mediaPaused: string;
  mediaPlay: string;
  mediaPause: string;
  mediaPrev: string;
  mediaNext: string;
  lyricsTitle: string;
  timerTitle: string;
  timerStart: string;
  timerPause: string;
  timerStop: string;
  timerDoneAt: string;
  timerFocusReady: string;
  shelfTitle: string;
  shelfHint: string;
  shelfNotePlaceholder: string;
  shelfAddNote: string;
  shelfEmpty: string;
  shelfSendQr: string;
  shelfReceiveQr: string;
  shelfPreviewPhone: string;
  shelfSimulatePhoneDrop: string;
  shelfQrReady: string;
  shelfQrScanHint: string;
  dropCopy: string;
  dropClear: string;
  callIncoming: string;
  callConnected: string;
  callAccept: string;
  callDecline: string;
  callEnd: string;
  searchPlaceholder: string;
  searchNoResults: string;
  desktopTipTitle: string;
  desktopTipDrag: string;
  desktopTipShortcut: string;
  taskbarSearch: string;
  startMenuTitle: string;
  startMenuSubtitle: string;
  exportModalTitle: string;
  exportModalSubtitle: string;
  exportTabPs: string;
  exportTabElectron: string;
  exportCopy: string;
  exportCopied: string;
  exportDownloadPs: string;
  exportDownloadJs: string;
  exportClose: string;
  exportStepsTitle: string;
  exportStep1: string;
  exportStep2: string;
  exportStep3: string;
  bluetoothConnected: string;
  micMutedLabel: string;
  micLiveLabel: string;
  weatherCairo: string;
  // New module labels
  notifNext: string;
  notifDismiss: string;
  prayerNextLabel: string;
  prayerRemaining: string;
  waterGoalLabel: string;
  waterAddGlass: string;
  waterReset: string;
  clipboardTitle: string;
  clipboardAddSample: string;
  todoPlaceholder: string;
  todoAdd: string;
  todoTasksToday: string;
  widgetsTitle: string;
  headphonesTitle: string;
  headphonesAnc: string;
  headphonesTrans: string;
  headphonesOff: string;
  chargingTitle: string;
  chargingFast: string;
  chargingPlugged: string;
  chargingOnBattery: string;
  openAppWindowBtn: string;
  closeAppWindowBtn: string;
  newAppTabLabel: string;
  minimizeAppWindow: string;
  appModeHint: string;
  settingsBtn: string;
  settingsTitle: string;
  settingsClose: string;
  privateNotifBody: string;
  modeAsk: string;
  askPlaceholder: string;
  smartOcrBtn: string;
  arrangePagesTitle: string;
  arrangePagesDesc: string;
}

const ar: Translations = {
  brandName: 'NUSA',
  navSimulator: 'المحاكي',
  navCustomize: 'التخصيص',
  navModules: 'الأنشطة',
  navExport: 'التصدير',
  exportPrimaryCta: 'تثبيت لويندوز',
  langToggleLabel: 'English',
  studioTitle: 'لوحة تحكم الجزيرة',
  tabTriggers: 'الحالات (١٤+)',
  tabAppearance: 'المظهر',
  tabExport: 'ويندوز',
  triggersIntro: 'جرّب جميع حالات وأنشطة Dynamic Island التفاعلية:',
  modeResting: 'Resting · الهادئ',
  modeClosed: 'Closed · مغلق',
  modeMusic: 'Music · الموسيقى',
  modeLyrics: 'Lyrics · الكلمات',
  modeTimer: 'Focus · المؤقت',
  modeNotification: 'Notification · إشعار',
  modePrayer: 'Prayer · الصلاة',
  modeWater: 'Water · المياه',
  modeShelf: 'Shelf · رف QR',
  modeClipboard: 'Clipboard · الحافظة',
  modeTodo: 'To-do · المهام',
  modeWidgets: 'Widgets · الودجت',
  modeHeadphones: 'Headphones · السماعة',
  modeCharging: 'Charging · الشحن',
  modeCall: 'Call · مكالمة',
  modeSearch: 'Search · البحث',
  petSectionTitle: 'رفيق الجزيرة التفاعلي (العيون)',
  petSleepBtn: 'نوم اللابتوب',
  petHeartsBtn: 'عيون قلوب ♥',
  petAwakeBtn: 'استيقاظ',
  petWinkBtn: 'غمزة ;)',
  osdHeading: 'إشعارات النظام الفورية (OSD)',
  osdVolume: 'مستوى الصوت',
  osdBrightness: 'سطوع الشاشة',
  osdBluetooth: 'اتصال سماعة بلوتوث',
  osdMic: 'حالة الميكروفون',
  appearanceMaterial: 'خامة الزجاج (Windows Material)',
  materialObsidian: 'أوبسيديان داكن',
  materialMica: 'ويندوز Mica',
  materialAcrylic: 'زجاج Acrylic',
  materialLight: 'فاتح زجاجي',
  appearancePlacement: 'موضع الشاشة',
  placementFloating: 'كبسولة عائمة',
  placementNotch: 'مدمج بالحافة العليا',
  idleWidthLabel: 'عرض الكبسولة',
  cornerRadiusLabel: 'استدارة الحواف',
  accentColorLabel: 'لون التمييز (Accent)',
  toggleWeather: 'عرض الطقس والساعة بالوضع الهادئ',
  toggleVisualizer: 'مؤشر الموجات الصوتية',
  resetDefaults: 'استعادة الإعدادات الافتراضية',
  exportSummaryTitle: 'تشغيل فعلي على ويندوز ١٠ / ١١',
  exportSummaryDesc:
    'يمكنك تصدير ملف PowerShell WPF جاهز للعمل فوراً على جهازك بنفس الأبعاد والألوان بدون تثبيت برامج إضافية.',
  openExportModal: 'فتح معالج التصدير لويندوز',
  islandExpand: 'توسيع الجزيرة',
  islandCollapse: 'طي الجزيرة',
  islandWake: 'إيقاظ الجزيرة',
  mediaNowPlaying: 'يعمل الآن',
  mediaPaused: 'متوقف مؤقتاً',
  mediaPlay: 'تشغيل',
  mediaPause: 'إيقاف مؤقت',
  mediaPrev: 'السابق',
  mediaNext: 'التالي',
  lyricsTitle: 'الكلمات المتزامنة',
  timerTitle: 'مؤقت التركيز',
  timerStart: 'بدء',
  timerPause: 'إيقاف',
  timerStop: 'إنهاء',
  timerDoneAt: 'ينتهي عند',
  timerFocusReady: 'جاهز للتركيز',
  shelfTitle: 'رف الملفات + QR',
  shelfHint: 'اسحب أي ملف هنا أو أنشئ QR للموبايل',
  shelfNotePlaceholder: 'أضف ملاحظة سريعة...',
  shelfAddNote: 'إضافة',
  shelfEmpty: 'الرف فارغ — اسحب ملفاً هنا',
  shelfSendQr: 'إرسال للموبايل QR',
  shelfReceiveQr: 'استقبال من الموبايل',
  shelfPreviewPhone: 'فتح شاشة الموبايل',
  shelfSimulatePhoneDrop: 'محاكاة إرسال صورة من الموبايل',
  shelfQrReady: 'امسح الكود بكاميرا التلفون',
  shelfQrScanHint: 'لتنزيل الملف أو إرساله مباشرة للكمبيوتر',
  dropCopy: 'نسخ',
  dropClear: 'مسح',
  callIncoming: 'مكالمة Teams واردة',
  callConnected: 'مكالمة نشطة',
  callAccept: 'رد',
  callDecline: 'رفض',
  callEnd: 'إنهاء',
  searchPlaceholder: 'ابحث عن تطبيق أو نشاط في الجزيرة...',
  searchNoResults: 'لا توجد نتائج مطابقة',
  desktopTipTitle: 'ملفات جاهزة للسحب إلى الجزيرة',
  desktopTipDrag: 'اسحب ملفاً وأفلته فوق الجزيرة لعمل QR',
  desktopTipShortcut: 'أو اضغط Ctrl + K للبحث',
  taskbarSearch: 'بحث',
  startMenuTitle: 'ابدأ — NUSA',
  startMenuSubtitle: 'اختصارات سريعة لنظام ويندوز ١١',
  exportModalTitle: 'تصدير Dynamic Island لويندوز',
  exportModalSubtitle:
    'كود جاهز ومخصص حسب إعداداتك الحالية للتشغيل المباشر على Windows 10 و Windows 11.',
  exportTabPs: 'PowerShell أصلي (.ps1)',
  exportTabElectron: 'تطبيق Electron (.js)',
  exportCopy: 'نسخ الكود',
  exportCopied: 'تم النسخ',
  exportDownloadPs: 'تحميل WindowsDynamicIsland.ps1',
  exportDownloadJs: 'تحميل main.js',
  exportClose: 'إغلاق',
  exportStepsTitle: 'خطوات التشغيل على جهازك:',
  exportStep1: '١. حمّل ملف WindowsDynamicIsland.ps1 على سطح المكتب.',
  exportStep2: '٢. افتح Windows Terminal في نفس المجلد.',
  exportStep3: '٣. نفّذ الأمر التالي لظهور الجزيرة أعلى شاشتك فوراً:',
  bluetoothConnected: 'WH-1000XM5 متصلة',
  micMutedLabel: 'تم كتم الميكروفون',
  micLiveLabel: 'الميكروفون مفعّل',
  weatherCairo: '22° القاهرة',
  notifNext: 'التالي',
  notifDismiss: 'إغلاق',
  prayerNextLabel: 'الصلاة القادمة',
  prayerRemaining: 'المتبقي',
  waterGoalLabel: 'هدف اليوم',
  waterAddGlass: '+٠.٢٥ لتر',
  waterReset: 'تصفير',
  clipboardTitle: 'الحافظة (Win + V)',
  clipboardAddSample: 'حفظ نص',
  todoPlaceholder: 'أضف مهمة سريعة...',
  todoAdd: 'إضافة',
  todoTasksToday: 'مهام متبقية اليوم',
  widgetsTitle: 'أدوات النظام السريعة',
  headphonesTitle: 'Sony WH-1000XM5',
  headphonesAnc: 'عزل الضوضاء',
  headphonesTrans: 'الشفافية',
  headphonesOff: 'إيقاف',
  chargingTitle: 'الشحن والطاقة',
  chargingFast: 'شحن سريع 65W',
  chargingPlugged: 'متصل بالشاحن',
  chargingOnBattery: 'على البطارية',
  openAppWindowBtn: 'فتح تطبيق (شريط علوي أسود)',
  closeAppWindowBtn: 'إغلاق نافذة التطبيق',
  newAppTabLabel: 'فتح تبويب أو تطبيق جديد',
  minimizeAppWindow: 'تصغير النافذة',
  appModeHint: 'تختفي الجزيرة تلقائياً عند فتح تطبيق أو موقع — اضغط "تثبيت" لإبقائها ظاهرة أو مرّر الماوس لأعلى',
  settingsBtn: 'الإعدادات',
  settingsTitle: 'إعدادات NUSA',
  settingsClose: 'إغلاق الإعدادات',
  privateNotifBody: 'محتوى الرسالة مخفي للخصوصية (مفعّل من الإعدادات)',
  modeAsk: 'اسأل NUSA',
  askPlaceholder: 'اسأل NUSA... أو 12 * 7 = أو Tab للترجمة',
  smartOcrBtn: 'التقاط نص OCR',
  arrangePagesTitle: 'ترتيب صفحاتك',
  arrangePagesDesc: 'اسحب صفحات النوتش لترتيبها وأوقف الصفحات التي لا تستخدمها.',
};

const en: Translations = {
  brandName: 'NUSA',
  navSimulator: 'Simulator',
  navCustomize: 'Customize',
  navModules: 'Activities',
  navExport: 'Export',
  exportPrimaryCta: 'Install for Windows',
  langToggleLabel: 'العربية',
  studioTitle: 'Island Control Studio',
  tabTriggers: 'Modes (14+)',
  tabAppearance: 'Appearance',
  tabExport: 'Windows App',
  triggersIntro: 'Explore all 14+ Windows Dynamic Island states & live modules:',
  modeResting: 'Resting',
  modeClosed: 'Closed',
  modeMusic: 'Music',
  modeLyrics: 'Lyrics',
  modeTimer: 'Focus timer',
  modeNotification: 'Notification',
  modePrayer: 'Prayer',
  modeWater: 'Water',
  modeShelf: 'Shelf (QR)',
  modeClipboard: 'Clipboard',
  modeTodo: 'To-do',
  modeWidgets: 'Widgets',
  modeHeadphones: 'Headphones',
  modeCharging: 'Charging',
  modeCall: 'Teams Call',
  modeSearch: 'Quick Search',
  petSectionTitle: 'Interactive Island Pet Eyes',
  petSleepBtn: 'Sleep Laptop',
  petHeartsBtn: 'Heart Eyes ♥',
  petAwakeBtn: 'Wake Up',
  petWinkBtn: 'Wink ;)',
  osdHeading: 'Hardware OSD Overlays',
  osdVolume: 'Master Volume',
  osdBrightness: 'Screen Brightness',
  osdBluetooth: 'Bluetooth Connect',
  osdMic: 'Microphone Mute',
  appearanceMaterial: 'Windows Surface Material',
  materialObsidian: 'Obsidian OLED',
  materialMica: 'Windows Mica',
  materialAcrylic: 'Acrylic Glass',
  materialLight: 'Light Frost',
  appearancePlacement: 'Screen Placement',
  placementFloating: 'Floating Pill',
  placementNotch: 'Top-Edge Notch',
  idleWidthLabel: 'Idle Pill Width',
  cornerRadiusLabel: 'Corner Radius',
  accentColorLabel: 'Accent Color',
  toggleWeather: 'Show clock & weather in resting pill',
  toggleVisualizer: 'Audio spectrum visualizer',
  resetDefaults: 'Reset to defaults',
  exportSummaryTitle: 'Run natively on Windows 10 / 11',
  exportSummaryDesc:
    'Export a standalone PowerShell WPF script tailored to your geometry and colors—runs directly on Windows with zero dependencies.',
  openExportModal: 'Open Windows Export Wizard',
  islandExpand: 'Expand Dynamic Island',
  islandCollapse: 'Collapse Dynamic Island',
  islandWake: 'Wake Dynamic Island',
  mediaNowPlaying: 'Now Playing',
  mediaPaused: 'Paused',
  mediaPlay: 'Play',
  mediaPause: 'Pause',
  mediaPrev: 'Previous track',
  mediaNext: 'Next track',
  lyricsTitle: 'Live Synced Lyrics',
  timerTitle: 'Focus Timer',
  timerStart: 'Start',
  timerPause: 'Pause',
  timerStop: 'Stop',
  timerDoneAt: 'Done at',
  timerFocusReady: 'Focus, ready',
  shelfTitle: 'File Shelf & QR',
  shelfHint: 'Drop files here or scan QR on phone',
  shelfNotePlaceholder: 'Pin a quick note...',
  shelfAddNote: 'Pin',
  shelfEmpty: 'Shelf is empty — drop any file',
  shelfSendQr: 'QR Send',
  shelfReceiveQr: 'Receive from Phone',
  shelfPreviewPhone: 'Preview Phone Screen',
  shelfSimulatePhoneDrop: 'Simulate Phone Upload',
  shelfQrReady: 'Scan with your phone camera',
  shelfQrScanHint: 'Download to phone or send files back to PC',
  dropCopy: 'Copy',
  dropClear: 'Clear',
  callIncoming: 'Incoming Teams Call',
  callConnected: 'Call Connected',
  callAccept: 'Accept',
  callDecline: 'Decline',
  callEnd: 'End',
  searchPlaceholder: 'Search Dynamic Island modules or apps...',
  searchNoResults: 'No matching apps found',
  desktopTipTitle: 'Draggable Desktop Files',
  desktopTipDrag: 'Drag any file onto the Island to create a QR',
  desktopTipShortcut: 'Or press Ctrl + K to search',
  taskbarSearch: 'Search',
  startMenuTitle: 'Start — NUSA',
  startMenuSubtitle: 'Windows 11 Quick Actions',
  exportModalTitle: 'Export Dynamic Island for Windows',
  exportModalSubtitle:
    'Ready-to-run native Windows code generated directly from your current Dynamic Island configuration.',
  exportTabPs: 'Native PowerShell (.ps1)',
  exportTabElectron: 'Electron App (.js)',
  exportCopy: 'Copy Code',
  exportCopied: 'Copied',
  exportDownloadPs: 'Download WindowsDynamicIsland.ps1',
  exportDownloadJs: 'Download main.js',
  exportClose: 'Close',
  exportStepsTitle: 'How to run on your Windows PC:',
  exportStep1: '1. Download WindowsDynamicIsland.ps1 to your Desktop.',
  exportStep2: '2. Open Windows Terminal in that folder.',
  exportStep3: '3. Run this command to launch the Island on top of your screen:',
  bluetoothConnected: 'WH-1000XM5 Connected',
  micMutedLabel: 'Microphone Muted',
  micLiveLabel: 'Microphone Live',
  weatherCairo: '22°C Cairo',
  notifNext: 'Next',
  notifDismiss: 'Dismiss',
  prayerNextLabel: 'Next Prayer',
  prayerRemaining: 'Remaining',
  waterGoalLabel: 'Daily Goal',
  waterAddGlass: '+0.25 L',
  waterReset: 'Reset',
  clipboardTitle: 'Clipboard (Win + V)',
  clipboardAddSample: 'Save',
  todoPlaceholder: 'Add quick task...',
  todoAdd: 'Add',
  todoTasksToday: 'tasks left today',
  widgetsTitle: 'Quick System Widgets',
  headphonesTitle: 'Sony WH-1000XM5',
  headphonesAnc: 'Noise Cancel',
  headphonesTrans: 'Ambient',
  headphonesOff: 'Off',
  chargingTitle: 'Battery & Power',
  chargingFast: 'Fast Charging 65W',
  chargingPlugged: 'Plugged in',
  chargingOnBattery: 'On battery',
  openAppWindowBtn: 'Open App (Black Top Strip)',
  closeAppWindowBtn: 'Close App Window',
  newAppTabLabel: 'Open new app tab',
  minimizeAppWindow: 'Minimize window',
  appModeHint: 'Island auto-hides when an app or website is open — click Pin to keep it visible or hover the top edge',
  settingsBtn: 'Settings',
  settingsTitle: 'NUSA Settings',
  settingsClose: 'Close Settings',
  privateNotifBody: 'Message preview hidden for privacy',
  modeAsk: 'Ask NUSA',
  askPlaceholder: 'Ask NUSA... (12 * 7 =, 100 usd to idr =, Tab to translate)',
  smartOcrBtn: 'Smart OCR',
  arrangePagesTitle: 'Arrange your pages',
  arrangePagesDesc: 'Drag the notch’s pages into your order and switch off the ones you don’t use.',
};

export function getTranslations(lang: Language): Translations {
  return lang === 'ar' ? ar : en;
}
