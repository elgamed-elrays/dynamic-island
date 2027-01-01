import {
  ClipboardEntry,
  DesktopAppItem,
  DropItem,
  LocalCalendarEvent,
  MediaTrack,
  NotificationItem,
  PrayerTimeItem,
  TodoItem,
} from '../types/island';

export const WALLPAPER_URL = '/src/assets/images/win11_wallpaper_1794604379305.jpg';
export const CALLER_AVATAR_URL = '/src/assets/images/caller_avatar_1794604379751.jpg';

export const SEED_TRACKS: MediaTrack[] = [
  {
    id: 'prism-focus',
    title: 'Golden Hour',
    artist: 'Nova Lane',
    album: 'Prism Sessions',
    duration: 195,
    coverUrl: '/src/assets/images/album_art_lofi_1794604379608.jpg',
    baseFreq: 220,
    ambientColor: '176, 62, 42',
    lyrics: [
      { time: 0, text: 'Soft glass refracting morning light' },
      { time: 5, text: 'Warm coffee steam beside the screen' },
      { time: 10, text: 'Quiet pulses across the midnight desk' },
      { time: 15, text: 'Every shadow turns to amber gold' },
      { time: 20, text: 'Stay with me in the golden hour' },
      { time: 26, text: 'City hum fades behind the glass' },
      { time: 32, text: 'Hands up high, the radio is loud' },
      { time: 38, text: 'Tracing constellations on the wall' },
      { time: 43, text: 'Stillness carved in amber and slate' },
      { time: 48, text: 'Warm chords rising through the static haze' },
      { time: 54, text: 'Hold the beat until the horizon breaks' },
      { time: 60, text: 'Let the rhythm carry every line of code' },
      { time: 68, text: 'Golden embers drifting across the room' },
      { time: 76, text: 'Soft synths breathing in the quiet dark' },
      { time: 86, text: 'Nothing rushing, only steady light' },
      { time: 98, text: 'Stillness carved in amber and slate' },
      { time: 112, text: 'Silver echoes spinning down the lane' },
      { time: 128, text: 'Every window glowing warm tonight' },
      { time: 148, text: 'Let the rhythm carry every line of code' },
      { time: 170, text: 'Fading gently into morning light' },
    ],
  },
  {
    id: 'nordic-horizon',
    title: 'Silver Tide (Late Night)',
    artist: 'K. Solberg',
    album: 'Midnight Horizon',
    duration: 248,
    coverUrl: '/src/assets/images/album_art_synth_1794604379849.jpg',
    baseFreq: 196,
    ambientColor: '34, 118, 178',
    lyrics: [
      { time: 0, text: 'Silver horizon above the northern bay' },
      { time: 5, text: 'Slow tide breathing under winter stars' },
      { time: 11, text: 'Neon reflections ripple on the water' },
      { time: 17, text: 'Distant beacon humming on the pier' },
      { time: 23, text: 'Cold air clearing every restless thought' },
      { time: 29, text: 'Footsteps echoing across frozen stone' },
      { time: 36, text: 'Moonlight folding into quiet waves' },
      { time: 43, text: 'Electric pulse beneath a cobalt sky' },
      { time: 50, text: 'Drifting steady past the harbor lights' },
      { time: 62, text: 'Every signal fading into calm' },
      { time: 78, text: 'Deep ocean shimmer in the midnight haze' },
      { time: 96, text: 'Dawn approaches without a sound' },
      { time: 120, text: 'Lanterns swaying on the open pier' },
      { time: 148, text: 'Silver horizon turning pale and clear' },
    ],
  },
];

export const SEED_APPS: DesktopAppItem[] = [
  {
    id: 'music',
    nameAr: 'الموسيقى (Music)',
    nameEn: 'Music Player',
    subtitleAr: 'تشغيل الموسيقى والكلمات',
    subtitleEn: 'Music playback & equalizer',
    shortcut: 'Ctrl+M',
    actionMode: 'music',
  },
  {
    id: 'lyrics',
    nameAr: 'كلمات الأغاني (Lyrics)',
    nameEn: 'Live Lyrics',
    subtitleAr: 'عرض الكلمات المتزامنة',
    subtitleEn: 'Time-synced track lyrics',
    shortcut: 'Ctrl+L',
    actionMode: 'lyrics',
  },
  {
    id: 'timer',
    nameAr: 'مؤقت التركيز (Focus Timer)',
    nameEn: 'Focus Timer',
    subtitleAr: 'جلسات بومودورو مع مسطرة الوقت',
    subtitleEn: 'Pomodoro dial & countdown',
    shortcut: 'Ctrl+T',
    actionMode: 'timer',
  },
  {
    id: 'prayer',
    nameAr: 'مواقيت الصلاة (Prayer)',
    nameEn: 'Prayer Times',
    subtitleAr: 'العد التنازلي للصلاة القادمة',
    subtitleEn: 'Next prayer countdown',
    shortcut: 'Ctrl+P',
    actionMode: 'prayer',
  },
  {
    id: 'water',
    nameAr: 'شرب المياه (Water)',
    nameEn: 'Water Tracker',
    subtitleAr: 'متابعة الهدف اليومي للماء',
    subtitleEn: 'Daily hydration goal',
    shortcut: 'Ctrl+W',
    actionMode: 'water',
  },
  {
    id: 'shelf',
    nameAr: 'رف الملفات + QR (Shelf)',
    nameEn: 'File Shelf & QR Share',
    subtitleAr: 'نقل الملفات بين الهاتف واللابتوب',
    subtitleEn: 'Drag & drop + QR phone share',
    shortcut: 'Ctrl+D',
    actionMode: 'shelf',
  },
  {
    id: 'clipboard',
    nameAr: 'الحافظة (Clipboard)',
    nameEn: 'Clipboard History',
    subtitleAr: 'سجل النصوص المنسوخة',
    subtitleEn: 'Recent copied snippets',
    shortcut: 'Win+V',
    actionMode: 'clipboard',
  },
  {
    id: 'todo',
    nameAr: 'المهام (To-do)',
    nameEn: 'To-do Checklist',
    subtitleAr: 'مهامك اليومية السريعة',
    subtitleEn: 'Quick daily task list',
    shortcut: 'Ctrl+Y',
    actionMode: 'todo',
  },
];

export const SEED_DESKTOP_FILES: Array<{
  id: string;
  name: string;
  sizeLabel: string;
  content: string;
  kind?: 'file' | 'folder';
}> = [
  {
    id: 'folder-bio',
    name: 'BIO',
    sizeLabel: 'Folder',
    content: 'BIO',
    kind: 'folder',
  },
  {
    id: 'file-brief',
    name: 'Q4-Roadmap-Notes.md',
    sizeLabel: '14.2 KB',
    content: 'WinIsland Q4 milestones: Mica blur optimization + SMTC media hook.',
    kind: 'file',
  },
  {
    id: 'file-config',
    name: 'theme-tokens.json',
    sizeLabel: '3.8 KB',
    content: '{"surface":"obsidian","radius":24,"accent":"#38BDF8"}',
    kind: 'file',
  },
];

export const INITIAL_DROP_ITEMS: DropItem[] = [
  {
    id: 'init-note-1',
    name: 'Quick-Command.txt',
    sizeLabel: '1.1 KB',
    kind: 'note',
    content: 'winget upgrade --all',
    addedAt: '1:05 PM',
  },
];

export const SEED_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-sherly',
    app: 'Messages',
    sender: 'Sherly',
    targetApp: 'browser',
    titleAr: 'أراكِ الساعة ٣ عصراً!',
    titleEn: 'See you at 3 PM!',
    bodyAr: 'شيرلي: أراك الساعة ٣ عصراً! أخبرني عندما تكون جاهزاً.',
    bodyEn: 'Sherly: See you at 3 PM! Let me know when you are ready.',
    timeLabel: 'now',
  },
  {
    id: 'notif-power-saver',
    app: 'Power & Battery',
    targetApp: 'browser',
    titleAr: 'تم تفعيل موفر الطاقة',
    titleEn: 'Energy saver is on',
    bodyAr: 'تم تشغيل موفر الطاقة لإطالة عمر البطارية.',
    bodyEn: 'Energy saver is active to extend battery life.',
    timeLabel: 'now',
  },
  {
    id: 'notif-1',
    app: 'GitHub Desktop',
    titleAr: 'تمت الموافقة على طلب الدمج #418',
    titleEn: 'Pull Request #418 Approved',
    bodyAr: 'وافق كريم حسن على التعديلات وجاهز للدمج في main.',
    bodyEn: 'Karim Hassan approved your changes and all checks passed.',
    timeLabel: '2m',
  },
  {
    id: 'notif-2',
    app: 'Outlook',
    titleAr: 'تذكير اجتماع تصميم ويندوز',
    titleEn: 'Windows Design Sync in 15m',
    bodyAr: 'مراجعة تجربة Mica و Dynamic Island مع فريق الواجهة.',
    bodyEn: 'Reviewing Mica surface transitions with the UI team.',
    timeLabel: '10m',
  },
  {
    id: 'notif-3',
    app: 'Windows Update',
    titleAr: 'تم تثبيت تحديث الأمان',
    titleEn: 'Security Intelligence Updated',
    bodyAr: 'النظام محدث بالكامل ولا يتطلب إعادة تشغيل.',
    bodyEn: 'System definitions are up to date. No restart needed.',
    timeLabel: '28m',
  },
];

export const SEED_PRAYER_SCHEDULE: PrayerTimeItem[] = [
  { id: 'fajr', nameAr: 'الفجر', nameEn: 'Fajr', time: '04:52' },
  { id: 'dhuhr', nameAr: 'الظهر', nameEn: 'Dhuhr', time: '11:51' },
  { id: 'asr', nameAr: 'العصر', nameEn: 'Asr', time: '14:43' },
  { id: 'maghrib', nameAr: 'المغرب', nameEn: 'Maghrib', time: '17:04' },
  { id: 'isha', nameAr: 'العشاء', nameEn: 'Isha', time: '18:22' },
];

export const INITIAL_CLIPBOARD_ENTRIES: ClipboardEntry[] = [
  {
    id: 'clip-1',
    text: 'powershell -NoProfile -ExecutionPolicy Bypass -File .\\WindowsDynamicIsland.ps1',
    source: 'Windows Terminal',
    pinned: true,
    copiedAt: '1:28 PM',
  },
  {
    id: 'clip-2',
    text: 'https://learn.microsoft.com/windows/apps/design/style/mica',
    source: 'Microsoft Edge',
    pinned: false,
    copiedAt: '1:14 PM',
  },
  {
    id: 'clip-3',
    text: 'cubic-bezier(0.22, 1.22, 0.36, 1)',
    source: 'VS Code',
    pinned: false,
    copiedAt: '12:52 PM',
  },
];

export const INITIAL_TODOS: TodoItem[] = [
  { id: 'todo-1', title: 'Review Windows 11 Mica acrylic contrast', done: true },
  { id: 'todo-2', title: 'Test PowerShell WPF pill on second monitor', done: false },
  { id: 'todo-3', title: 'Drink 2L water before 6 PM', done: false },
];

export function createInitialCalendarEvents(referenceDate = new Date()): LocalCalendarEvent[] {
  const y = referenceDate.getFullYear();
  const m = String(referenceDate.getMonth() + 1).padStart(2, '0');
  const todayDay = String(referenceDate.getDate()).padStart(2, '0');
  return [
    {
      id: 'ev-seed-1',
      title: 'Meet Sherly at Cafe',
      dateIso: `${y}-${m}-${todayDay}`,
      time24: '15:00',
      color: 'emerald',
    },
    {
      id: 'ev-seed-2',
      title: 'Sprint planning call',
      dateIso: `${y}-${m}-05`,
      time24: '10:30',
      color: 'sky',
    },
    {
      id: 'ev-seed-3',
      title: 'UI polish review',
      dateIso: `${y}-${m}-05`,
      time24: '14:00',
      color: 'amber',
    },
    {
      id: 'ev-seed-4',
      title: 'Weekly design sync',
      dateIso: `${y}-${m}-06`,
      time24: '11:00',
      color: 'sky',
    },
    {
      id: 'ev-seed-5',
      title: 'Product demo prep',
      dateIso: `${y}-${m}-16`,
      time24: '16:30',
      color: 'amber',
    },
  ];
}

