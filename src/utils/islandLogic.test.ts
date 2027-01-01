import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADHAN_VOICE_OPTIONS,
  ALL_DOCK_PAGE_OPTIONS,
  applyPrayerFineTune,
  buildAdhanAnnouncementText,
  buildCalendarMonthGrid,
  buildMusicAmbientBackground,
  buildPrayerAlertNotification,
  buildPrayerReminderVoiceText,
  buildSystemEventOsd,
  clamp,
  closeWindowTab,
  computeAstronomicalPrayerSchedule,
  computeHydrationProgress,
  computeIslandDimensions,
  computePrayerProgressFraction,
  computeSolarArcPoint,
  computeSolarSunProgress,
  computeStatusRingPercent,
  computeTodoStats,
  convertCurrencyAmount,
  createNextWindowTab,
  DEFAULT_DOCK_PAGES,
  DEFAULT_EXCHANGE_RATES_USD,
  DEFAULT_ISLAND_CONFIG,
  DEFAULT_ISLAND_SETTINGS,
  enqueueUniqueNotification,
  evaluateQuickMath,
  filterApps,
  findDueCalendarReminder,
  findDuePrayerAlert,
  formatCountdownHms,
  formatCurrencyResult,
  formatDuration,
  formatExchangeRateNote,
  formatFileSize,
  formatHour24To12,
  formatLiters,
  formatMusicHeaderDate,
  formatPrayerRemainingShort,
  formatTime24To12,
  generateElectronStarter,
  generateOneClickInstallerCmd,
  generateWindowsAppModeCmd,
  generateWindowsPowerShellScript,
  getActiveLyricIndex,
  getNextPomodoroPhase,
  getNextPrayer,
  getNotchScaleFactor,
  getPomodoroPhaseMeta,
  getShelfItemTypeLabel,
  INACTIVITY_MASCOT_MS,
  parseCurrencyQuery,
  parseIcalEvents,
  PET_RESLEEP_COOLDOWN_MS,
  PRAYER_METHOD_OPTIONS,
  reorderDockPages,
  resolveBatteryToastVisuals,
  resolveCollapsedMode,
  resolveEffectiveDockPages,
  resolveLocationFromCoordinates,
  resolveLocationFromTimezone,
  resolveNotificationApp,
  resolveNotificationCategory,
  resolvePrayerCoordinates,
  resolveSafePublicOrigin,
  resolveWeatherAppearance,
  sanitizeConfig,
  sanitizeSettings,
  setDockPageVisibility,
  shouldAutoHideIsland,
  shouldShowExternalLyricsPill,
  shouldTriggerWaterReminder,
  shouldShowPetInCompact,
  shouldTriggerSleepLookAround,
  splitClock12Parts,
  toggleDockPage,
  toLocalDateIso,
} from './islandLogic';
import { SEED_PRAYER_SCHEDULE, SEED_TRACKS } from '../data/seedData';
import {
  ALL_GOVERNORATES_KEY,
  getCitySolarOffset,
  getGovernorateForCity,
  getLocalizedCityName,
  getSortedPrayerCities,
  getSortedPrayerCountries,
  getSortedPrayerGovernorates,
} from '../data/prayerLocations';

test('formatDuration and formatCountdownHms format seconds cleanly', () => {
  assert.equal(formatDuration(0), '00:00');
  assert.equal(formatDuration(65), '01:05');
  assert.equal(formatDuration(1500), '25:00');
  assert.equal(formatCountdownHms(3661), '01:01:01');
});

test('clamp restricts numbers to inclusive bounds', () => {
  assert.equal(clamp(50, 0, 100), 50);
  assert.equal(clamp(-5, 0, 100), 0);
  assert.equal(clamp(250, 0, 100), 100);
  assert.equal(clamp(Number.NaN, 10, 20), 10);
});

test('formatFileSize and formatLiters output readable units', () => {
  assert.equal(formatFileSize(512), '512 B');
  assert.equal(formatFileSize(2048), '2.0 KB');
  assert.equal(formatFileSize(2 * 1024 * 1024), '2.0 MB');
  assert.equal(formatLiters(1250), '1.25 L');
  assert.equal(formatLiters(2000), '2.0 L');
  assert.equal(formatLiters(250), '0.25 L');
});

test('computeIslandDimensions handles closed, resting, and expanded modules', () => {
  const closed = computeIslandDimensions('closed', false, DEFAULT_ISLAND_CONFIG);
  assert.equal(closed.width, 100);
  assert.equal(closed.height, 10);

  const floatingResting = computeIslandDimensions('resting', false, {
    ...DEFAULT_ISLAND_CONFIG,
    placement: 'floating',
    idleWidth: 240,
  });
  assert.equal(floatingResting.topOffset, 10);
  assert.equal(floatingResting.width, 240);
  assert.equal(floatingResting.height, 32);

  const expandedPrayer = computeIslandDimensions('prayer', true, {
    ...DEFAULT_ISLAND_CONFIG,
    placement: 'notch',
  });
  assert.equal(expandedPrayer.topOffset, 0);
  assert.equal(expandedPrayer.width, 416);
  assert.equal(expandedPrayer.height, 176);

  const appCompact = computeIslandDimensions('resting', false, DEFAULT_ISLAND_CONFIG, {
    inOpenApp: true,
  });
  assert.equal(appCompact.topOffset, 0);
  assert.equal(appCompact.height, 36);

  const appExpanded = computeIslandDimensions('music', true, DEFAULT_ISLAND_CONFIG, {
    inOpenApp: true,
  });
  assert.equal(appExpanded.topOffset, 0);
});

test('getActiveLyricIndex and buildMusicAmbientBackground handle dense lyrics and per-song bottom gradient', () => {
  const lyrics = SEED_TRACKS[0].lyrics;
  assert.ok(lyrics.length >= 14);
  assert.equal(getActiveLyricIndex(lyrics, 0), 0);
  assert.equal(getActiveLyricIndex(lyrics, 40), 7);
  assert.equal(getActiveLyricIndex(lyrics, 44), 8);
  assert.equal(getActiveLyricIndex(lyrics, 180), lyrics.length - 1);

  assert.notEqual(SEED_TRACKS[0].ambientColor, SEED_TRACKS[1].ambientColor);
  const pillBg = buildMusicAmbientBackground(SEED_TRACKS[0].ambientColor, 'pill');
  assert.match(pillBg, /^linear-gradient\(to top,/);
  assert.match(pillBg, /176, 62, 42/);
});

test('getNextPrayer returns upcoming prayer and wraps after Isha', () => {
  const midday = new Date(2026, 10, 14, 13, 0, 0);
  const resMid = getNextPrayer(midday, SEED_PRAYER_SCHEDULE);
  assert.equal(resMid.next.id, 'asr');
  assert.equal(resMid.remainingSeconds, (14 * 60 + 43 - 13 * 60) * 60);

  const lateNight = new Date(2026, 10, 14, 23, 0, 0);
  const resLate = getNextPrayer(lateNight, SEED_PRAYER_SCHEDULE);
  assert.equal(resLate.next.id, 'fajr');
  assert.ok(resLate.remainingSeconds > 0);
});

test('computeHydrationProgress and computeTodoStats compute accurate summaries', () => {
  assert.deepEqual(computeHydrationProgress(1250, 2000), { percent: 63, cups: 5 });
  assert.deepEqual(computeHydrationProgress(2500, 2000), { percent: 100, cups: 10 });
  assert.deepEqual(
    computeTodoStats([
      { id: '1', title: 'A', done: true },
      { id: '2', title: 'B', done: false },
    ]),
    { completed: 1, total: 2 },
  );
});

test('filterApps matches Arabic and English app names and subtitles', () => {
  const sampleApps = [
    {
      id: 'spotify',
      nameAr: 'سبوتيفاي',
      nameEn: 'Spotify',
      subtitleAr: 'مشغل الموسيقى',
      subtitleEn: 'Music Player',
      shortcut: 'Ctrl+M',
      actionMode: 'music' as const,
    },
    {
      id: 'clock',
      nameAr: 'مؤقت التركيز',
      nameEn: 'Focus Timer',
      subtitleAr: 'بومودورو ٢٥ دقيقة',
      subtitleEn: 'Pomodoro 25m',
      shortcut: 'Ctrl+T',
      actionMode: 'timer' as const,
    },
  ];
  assert.equal(filterApps('', sampleApps).length, 2);
  assert.equal(filterApps('spot', sampleApps)[0].id, 'spotify');
  assert.equal(filterApps('التركيز', sampleApps)[0].id, 'clock');
  assert.equal(filterApps('nonexistent', sampleApps).length, 0);
});

test('sanitizeConfig recovers gracefully from invalid inputs', () => {
  const cleaned = sanitizeConfig({
    material: 'mica' as never,
    idleWidth: 999,
    cornerRadius: 2,
    accentColor: 'not-a-hex',
  });
  assert.equal(cleaned.material, DEFAULT_ISLAND_CONFIG.material);
  assert.equal(cleaned.idleWidth, 320);
  assert.equal(cleaned.cornerRadius, 10);
  assert.equal(cleaned.accentColor, DEFAULT_ISLAND_CONFIG.accentColor);
});

test('generateWindowsPowerShellScript embeds custom geometry and accent color', () => {
  const script = generateWindowsPowerShellScript({
    ...DEFAULT_ISLAND_CONFIG,
    placement: 'notch',
    idleWidth: 260,
    cornerRadius: 20,
    accentColor: '#10B981',
  });
  assert.match(script, /#Requires -Version 5\.1/);
  assert.match(script, /Width="260"/);
  assert.match(script, /CornerRadius="20"/);
  assert.match(script, /#10B981/);
  assert.match(script, /\$window\.Top = 0/);
});

test('generateElectronStarter and generateWindowsAppModeCmd wire Tray and Startup permission', () => {
  const js = generateElectronStarter(
    {
      ...DEFAULT_ISLAND_CONFIG,
      material: 'acrylic',
      placement: 'floating',
    },
    { startWithWindows: true, appUrl: 'http://localhost:3000/?notch=1&transparent=1' },
  );
  assert.match(js, /backgroundMaterial: 'acrylic'/);
  assert.match(js, /y: 12/);
  assert.match(js, /new Tray\(/);
  assert.match(js, /openAtLogin: true/);

  const cmdOn = generateWindowsAppModeCmd({
    appUrl: 'https://nusa.example.com/?notch=1',
    startWithWindows: true,
  });
  assert.match(cmdOn, /NUSA-Notch\.ps1/);
  assert.match(cmdOn, /https:\/\/nusa\.example\.com\/\?notch=1/);
  assert.match(cmdOn, /NUSA-Notch\.vbs/);
  assert.doesNotMatch(cmdOn, /localhost:3000/);

  const cmdOff = generateWindowsAppModeCmd({
    appUrl: 'http://localhost:3000/?notch=1',
    startWithWindows: false,
  });
  assert.match(cmdOff, /del \/f \/q/);
  assert.doesNotMatch(cmdOff, /localhost:3000/);
});

test('createNextWindowTab and closeWindowTab manage open app tabs cleanly', () => {
  const step1 = createNextWindowTab([]);
  assert.equal(step1.tabs.length, 1);
  assert.equal(step1.tabs[0].appId, 'browser');
  assert.equal(step1.activeId, step1.tabs[0].id);

  const step2 = createNextWindowTab(step1.tabs);
  assert.equal(step2.tabs.length, 2);
  assert.equal(step2.tabs[1].appId, 'vscode');
  assert.equal(step2.activeId, step2.tabs[1].id);

  const step3 = createNextWindowTab(step2.tabs, 'terminal');
  assert.equal(step3.tabs.length, 3);
  assert.equal(step3.tabs[2].appId, 'terminal');

  // Closing active tab selects adjacent remaining tab
  const closedMiddle = closeWindowTab(step3.tabs, step2.tabs[1].id, step2.tabs[1].id);
  assert.equal(closedMiddle.tabs.length, 2);
  assert.equal(closedMiddle.activeId, step3.tabs[2].id);

  // Closing all tabs resets activeId to null
  const closedAll1 = closeWindowTab(closedMiddle.tabs, closedMiddle.tabs[0].id, closedMiddle.activeId);
  const closedAll2 = closeWindowTab(closedAll1.tabs, closedAll1.tabs[0].id, closedAll1.activeId);
  assert.equal(closedAll2.tabs.length, 0);
  assert.equal(closedAll2.activeId, null);
});

test('computeStatusRingPercent, getNotchScaleFactor, applyPrayerFineTune, and sanitizeSettings work accurately', () => {
  assert.equal(
    computeStatusRingPercent('off', {
      batteryLevel: 80,
      waterMl: 1000,
      waterGoalMl: 2000,
      todos: [],
    }),
    null,
  );
  assert.equal(
    computeStatusRingPercent('water', {
      batteryLevel: 80,
      waterMl: 1500,
      waterGoalMl: 3000,
      todos: [],
    }),
    50,
  );
  assert.equal(
    computeStatusRingPercent('todo', {
      batteryLevel: 80,
      waterMl: 0,
      waterGoalMl: 2000,
      todos: [
        { id: '1', title: 'A', done: true },
        { id: '2', title: 'B', done: false },
      ],
    }),
    50,
  );

  assert.equal(getNotchScaleFactor('auto'), 1);
  assert.ok(getNotchScaleFactor('150') > getNotchScaleFactor('115'));

  const shifted = applyPrayerFineTune(SEED_PRAYER_SCHEDULE, {
    ...DEFAULT_ISLAND_SETTINGS.prayerShifts,
    fajr: 10,
  });
  assert.equal(shifted[0].time, '05:02');

  const safe = sanitizeSettings({
    glassTint: 999,
    pomodoroFocusMin: 1,
    clipboardKeepMax: 120,
  });
  assert.equal(safe.glassTint, 90);
  assert.equal(safe.pomodoroFocusMin, 5);
  assert.equal(safe.clipboardKeepMax, 50);
});

test('shouldShowExternalLyricsPill, resolveCollapsedMode, and shouldAutoHideIsland behave accurately', () => {
  assert.equal(shouldShowExternalLyricsPill('music', false, false, true), false);
  assert.equal(shouldShowExternalLyricsPill('music', false, true, true), true);
  assert.equal(shouldShowExternalLyricsPill('music', false, true, false), false);
  assert.equal(shouldShowExternalLyricsPill('resting', false, true, true), true);
  assert.equal(shouldShowExternalLyricsPill('resting', false, false, true), false);
  assert.equal(shouldShowExternalLyricsPill('water', false, false, true), false);
  assert.equal(shouldShowExternalLyricsPill('osd', false, true, true), false);
  assert.equal(shouldShowExternalLyricsPill('notification', false, true, true), false);
  assert.equal(shouldShowExternalLyricsPill('music', true, true, true), false);

  assert.equal(
    resolveCollapsedMode('music', { isPlaying: false, timerRunning: false, callAccepted: false }),
    'resting',
  );
  assert.equal(
    resolveCollapsedMode('music', { isPlaying: true, timerRunning: false, callAccepted: false }),
    'music',
  );
  assert.equal(
    resolveCollapsedMode('lyrics', { isPlaying: false, timerRunning: false, callAccepted: false }),
    'resting',
  );
  assert.equal(
    resolveCollapsedMode('timer', { isPlaying: false, timerRunning: false, callAccepted: false }),
    'resting',
  );
  assert.equal(
    resolveCollapsedMode('timer', { isPlaying: false, timerRunning: true, callAccepted: false }),
    'timer',
  );
  assert.equal(
    resolveCollapsedMode('shelf', { isPlaying: false, timerRunning: false, callAccepted: false }),
    'resting',
  );
  assert.equal(
    resolveCollapsedMode('closed', { isPlaying: false, timerRunning: false, callAccepted: false }),
    'closed',
  );

  assert.equal(
    shouldAutoHideIsland({
      mode: 'resting',
      expanded: false,
      openTrigger: 'hover',
      showExternalLyrics: false,
      showPetInCompact: false,
      timerRunning: false,
    }),
    false,
  );
  assert.equal(
    shouldAutoHideIsland({
      mode: 'resting',
      expanded: false,
      openTrigger: 'hover',
      showExternalLyrics: true,
      showPetInCompact: false,
      timerRunning: false,
    }),
    false,
  );
  assert.equal(
    shouldAutoHideIsland({
      mode: 'notification',
      expanded: false,
      openTrigger: 'hover',
      showExternalLyrics: false,
      showPetInCompact: false,
      timerRunning: false,
    }),
    false,
  );
  assert.equal(
    shouldAutoHideIsland({
      mode: 'music',
      expanded: true,
      openTrigger: 'hover',
      showExternalLyrics: false,
      showPetInCompact: false,
      timerRunning: false,
    }),
    false,
  );

  assert.equal(
    shouldAutoHideIsland({
      mode: 'resting',
      expanded: false,
      openTrigger: 'hover',
      showExternalLyrics: false,
      showPetInCompact: false,
      timerRunning: false,
      inOpenApp: true,
      hideInFullscreen: true,
      pinned: false,
      peeking: false,
    }),
    true,
  );
  assert.equal(
    shouldAutoHideIsland({
      mode: 'resting',
      expanded: false,
      openTrigger: 'hover',
      showExternalLyrics: false,
      showPetInCompact: false,
      timerRunning: false,
      inOpenApp: true,
      hideInFullscreen: true,
      pinned: true,
      peeking: false,
    }),
    false,
  );
  assert.equal(
    shouldAutoHideIsland({
      mode: 'resting',
      expanded: false,
      openTrigger: 'hover',
      showExternalLyrics: false,
      showPetInCompact: false,
      timerRunning: false,
      inOpenApp: true,
      hideInFullscreen: false,
      pinned: false,
      peeking: false,
    }),
    false,
  );

  const compactLyrics = computeIslandDimensions('music', false, DEFAULT_ISLAND_CONFIG, {
    externalLyrics: true,
  });
  assert.equal(compactLyrics.width, 280);

  const expandedSplit = computeIslandDimensions('music', true, DEFAULT_ISLAND_CONFIG, {
    showLyrics: true,
  });
  assert.equal(expandedSplit.width, 416);
  assert.equal(expandedSplit.height, 176);
  for (const pageMode of [
    'music',
    'resting',
    'timer',
    'water',
    'shelf',
    'todo',
    'prayer',
    'clipboard',
    'widgets',
    'notification',
    'lyrics',
    'headphones',
    'charging',
    'search',
    'ask',
  ] as const) {
    const d = computeIslandDimensions(pageMode, true, DEFAULT_ISLAND_CONFIG);
    assert.equal(d.width, 416, `Expected uniform width 416 for ${pageMode}`);
    assert.equal(d.height, 176, `Expected uniform height 176 for ${pageMode}`);
  }
  assert.equal(DEFAULT_ISLAND_SETTINGS.showLyrics, false);
  assert.equal(DEFAULT_ISLAND_SETTINGS.openTrigger, 'hover');
  assert.equal(DEFAULT_ISLAND_SETTINGS.shelfStartEmpty, true);

  const osdHud = computeIslandDimensions('osd', false, DEFAULT_ISLAND_CONFIG);
  assert.equal(osdHud.width, 276);
  assert.equal(osdHud.height, 32);
});

test('splitClock12Parts, formatMusicHeaderDate, and shouldShowPetInCompact work accurately', () => {
  assert.deepEqual(splitClock12Parts('12:17 PM'), { time: '12:17', meridiem: 'PM' });
  assert.deepEqual(splitClock12Parts('2:06 am'), { time: '2:06', meridiem: 'AM' });

  const sampleDate = new Date(2026, 10, 14, 12, 17, 0);
  assert.equal(formatMusicHeaderDate(sampleDate), 'Sat 14 Nov 2026');

  assert.equal(INACTIVITY_MASCOT_MS, 30_000);
  assert.equal(shouldShowPetInCompact(true, 'awake'), false);
  assert.equal(shouldShowPetInCompact(true, 'happy'), true);
  assert.equal(shouldShowPetInCompact(true, 'sleep'), true);
  assert.equal(shouldShowPetInCompact(true, 'hearts'), true);
  assert.equal(shouldShowPetInCompact(false, 'sleep'), false);
});

test('DEFAULT_DOCK_PAGES has 5 pages and ALL_DOCK_PAGE_OPTIONS lists every page', () => {
  assert.deepEqual(
    ALL_DOCK_PAGE_OPTIONS.map((o) => [o.id, o.labelEn]),
    [
      ['music', 'Music'],
      ['timer', 'Pomodoro'],
      ['water', 'Water'],
      ['shelf', 'Shelf'],
      ['todo', 'To-do'],
      ['prayer', 'Prayer'],
      ['resting', 'Today'],
      ['widgets', 'Widgets'],
      ['clipboard', 'Clipboard'],
    ],
  );
  assert.deepEqual(DEFAULT_DOCK_PAGES, ['music', 'timer', 'water', 'shelf', 'todo']);
  assert.equal(DEFAULT_ISLAND_SETTINGS.dockPages.length, 5);

  const added = toggleDockPage(DEFAULT_DOCK_PAGES, 'prayer');
  assert.equal(added.length, 6);
  assert.ok(added.includes('prayer'));

  const removed = toggleDockPage(added, 'water');
  assert.equal(removed.length, 5);
  assert.equal(removed.includes('water'), false);

  // Never removes the last remaining page
  const single = toggleDockPage(['music'], 'music');
  assert.deepEqual(single, ['music']);

  const cleaned = sanitizeSettings({ dockPages: [] });
  assert.equal(cleaned.dockPages.length, 5);
  assert.equal(cleaned.showDateTime, true);
  assert.equal(sanitizeSettings({ showDateTime: false }).showDateTime, false);
});

test('prayer countries and governorates are sorted alphabetically with all 27 Egyptian governorates', () => {
  const countriesEn = getSortedPrayerCountries('en');
  assert.ok(countriesEn.length >= 20);
  for (let i = 1; i < countriesEn.length; i += 1) {
    assert.ok(
      countriesEn[i - 1].nameEn.localeCompare(countriesEn[i].nameEn, 'en') <= 0,
      `Country sort mismatch: ${countriesEn[i - 1].nameEn} vs ${countriesEn[i].nameEn}`,
    );
  }

  const egyptGovsEn = getSortedPrayerGovernorates('Egypt', 'en');
  assert.equal(egyptGovsEn.length, 27);
  assert.equal(egyptGovsEn[0].nameEn, 'Alexandria');
  assert.equal(egyptGovsEn[egyptGovsEn.length - 1].nameEn, 'Suez');
  for (let i = 1; i < egyptGovsEn.length; i += 1) {
    assert.ok(
      egyptGovsEn[i - 1].nameEn.localeCompare(egyptGovsEn[i].nameEn, 'en') <= 0,
      `Egypt gov sort mismatch: ${egyptGovsEn[i - 1].nameEn} vs ${egyptGovsEn[i].nameEn}`,
    );
  }

  const egyptGovsAr = getSortedPrayerGovernorates('Egypt', 'ar');
  assert.equal(egyptGovsAr.length, 27);
  for (let i = 1; i < egyptGovsAr.length; i += 1) {
    assert.ok(
      egyptGovsAr[i - 1].nameAr.localeCompare(egyptGovsAr[i].nameAr, 'ar') <= 0,
    );
  }

  assert.equal(getCitySolarOffset('Egypt', 'Alexandria'), 5);
  assert.equal(getCitySolarOffset('Egypt', 'Cairo'), 0);
  assert.equal(getCitySolarOffset('Egypt', 'Arish'), -10);
  assert.equal(getCitySolarOffset('Egypt', 'Bir El Abd'), -8);
  assert.equal(getGovernorateForCity('Egypt', 'Arish'), 'North Sinai');
  assert.equal(getGovernorateForCity('Egypt', 'Bir El Abd'), 'North Sinai');
  assert.equal(getLocalizedCityName('Egypt', 'Bir El Abd', 'ar'), 'بئر العبد');

  const northSinaiCities = getSortedPrayerCities('Egypt', 'North Sinai', 'ar');
  assert.ok(northSinaiCities.some((c) => c.nameEn === 'Arish' && c.nameAr === 'العريش'));
  assert.ok(northSinaiCities.some((c) => c.nameEn === 'Bir El Abd' && c.nameAr === 'بئر العبد'));
  assert.ok(northSinaiCities.length >= 6);

  const allEgyptCitiesEn = getSortedPrayerCities('Egypt', ALL_GOVERNORATES_KEY, 'en');
  assert.ok(allEgyptCitiesEn.length >= 200);
  for (let i = 1; i < allEgyptCitiesEn.length; i += 1) {
    assert.ok(
      allEgyptCitiesEn[i - 1].nameEn.localeCompare(allEgyptCitiesEn[i].nameEn, 'en') <= 0,
    );
  }
});

test('getPomodoroPhaseMeta models Focus, Short break, and Long break round progression accurately', () => {
  const durations = { focusMin: 25, shortMin: 5, longMin: 15 };

  const s1Short = getPomodoroPhaseMeta({ kind: 'short', session: 1 }, durations);
  assert.equal(s1Short.title, 'Short break · 1 of 4');
  assert.equal(s1Short.targetMinutes, 5);
  assert.equal(s1Short.filledBars, 1);
  assert.equal(s1Short.filledDots, 0);

  const s2Short = getPomodoroPhaseMeta({ kind: 'short', session: 2 }, durations);
  assert.equal(s2Short.title, 'Short break · 2 of 4');
  assert.equal(s2Short.filledBars, 2);
  assert.equal(s2Short.filledDots, 1);

  const s4Focus = getPomodoroPhaseMeta({ kind: 'focus', session: 4 }, durations);
  assert.equal(s4Focus.title, 'Focus · 4 of 4');
  assert.equal(s4Focus.targetMinutes, 25);
  assert.equal(s4Focus.filledBars, 3);
  assert.equal(s4Focus.filledDots, 3);

  const longBreak = getPomodoroPhaseMeta({ kind: 'long', session: 4 }, durations);
  assert.equal(longBreak.title, 'Long break · 4 of 4');
  assert.equal(longBreak.targetMinutes, 15);
  assert.equal(longBreak.filledBars, 4);
  assert.equal(longBreak.filledDots, 3);
  assert.equal(longBreak.activeLabel, 'long');
});

test('resolveEffectiveDockPages and setDockPageVisibility sync Show toggles with dock pages', () => {
  const defaultResolved = resolveEffectiveDockPages(DEFAULT_ISLAND_SETTINGS);
  assert.ok(defaultResolved.includes('prayer'));
  assert.equal(defaultResolved.includes('resting'), false);
  assert.equal(defaultResolved.includes('widgets'), false);

  const withAll = resolveEffectiveDockPages({
    ...DEFAULT_ISLAND_SETTINGS,
    showTodayPage: true,
    showWidgetsPage: true,
    showPrayerPage: true,
  });
  assert.ok(withAll.includes('resting'));
  assert.ok(withAll.includes('widgets'));
  assert.ok(withAll.includes('prayer'));

  const prayerHidden = resolveEffectiveDockPages({
    ...DEFAULT_ISLAND_SETTINGS,
    dockPages: [...DEFAULT_DOCK_PAGES, 'prayer'],
    showPrayerPage: false,
  });
  assert.equal(prayerHidden.includes('prayer'), false);

  const added = setDockPageVisibility(DEFAULT_DOCK_PAGES, 'prayer', true);
  assert.ok(added.includes('prayer'));
  const removed = setDockPageVisibility(added, 'prayer', false);
  assert.equal(removed.includes('prayer'), false);
});

test('formatPrayerRemainingShort, computePrayerProgressFraction, and computeSolarArcPoint work accurately', () => {
  assert.equal(formatPrayerRemainingShort(2 * 3600 + 36 * 60, 'en'), 'in 2 h 36 min');
  assert.equal(formatPrayerRemainingShort(42 * 60, 'en'), 'in 42 min');
  assert.equal(formatPrayerRemainingShort(2 * 3600 + 36 * 60, 'ar'), 'بعد 2 س 36 د');

  const midday = new Date(2026, 10, 14, 13, 20, 0);
  const frac = computePrayerProgressFraction(midday, SEED_PRAYER_SCHEDULE);
  assert.ok(frac > 0.3 && frac < 0.9);

  const startPt = computeSolarArcPoint(0);
  const peakPt = computeSolarArcPoint(0.5);
  const endPt = computeSolarArcPoint(1);
  assert.equal(startPt.y, 48);
  assert.equal(endPt.y, 48);
  assert.ok(peakPt.y < startPt.y);
});

test('resolveBatteryToastVisuals and battery OSD dimensions match Charging and Charger unplugged states', () => {
  const pluggedLow = resolveBatteryToastVisuals(15, true, 'en');
  assert.equal(pluggedLow.percent, 15);
  assert.equal(pluggedLow.title, 'Charging');
  assert.equal(pluggedLow.subtitle, 'Charger connected');
  assert.equal(pluggedLow.stroke, '#EF4444');

  const lowBat = resolveBatteryToastVisuals(19, false, 'en');
  assert.equal(lowBat.percent, 19);
  assert.equal(lowBat.title, 'Low battery');
  assert.equal(lowBat.subtitle, 'Plug in soon');
  assert.equal(lowBat.stroke, '#EF4444');

  const unpluggedMid = resolveBatteryToastVisuals(64, false, 'en');
  assert.equal(unpluggedMid.percent, 64);
  assert.equal(unpluggedMid.title, 'Charger unplugged');
  assert.equal(unpluggedMid.subtitle, '64% remaining');
  assert.equal(unpluggedMid.stroke, '#22C55E');

  const pluggedHigh = resolveBatteryToastVisuals(94, true, 'en');
  assert.equal(pluggedHigh.stroke, '#22C55E');

  const arLow = resolveBatteryToastVisuals(19, false, 'ar');
  assert.equal(arLow.title, 'بطارية منخفضة');
  assert.equal(arLow.subtitle, 'وصّل الشاحن قريباً');

  const arPlugged = resolveBatteryToastVisuals(45, true, 'ar');
  assert.equal(arPlugged.title, 'جاري الشحن');
  assert.equal(arPlugged.subtitle, 'تم توصيل الشاحن');
  assert.equal(arPlugged.stroke, '#F59E0B');

  const dims = computeIslandDimensions('osd', false, DEFAULT_ISLAND_CONFIG, {
    osdKind: 'battery',
  });
  assert.equal(dims.width, 298);
  assert.equal(dims.height, 52);
  assert.equal(dims.radius, 22);
});

test('buildSystemEventOsd creates sleek single-row Wi-Fi, Ethernet, USB, Caps Lock, Lang, and clipboard pills accurately', () => {
  const wifiOn = buildSystemEventOsd(
    { type: 'wifi', connected: true, ssid: 'Home-5G', signalPct: 92 },
    'en',
  );
  assert.equal(wifiOn.kind, 'wifi');
  assert.equal(wifiOn.label, 'Wi-Fi · Home-5G');
  assert.equal(wifiOn.badge, '92%');
  assert.equal(wifiOn.tone, 'emerald');

  const wifiOff = buildSystemEventOsd(
    { type: 'wifi', connected: false, ssid: 'Home-5G', signalPct: 0 },
    'en',
  );
  assert.equal(wifiOff.label, 'Wi-Fi');
  assert.equal(wifiOff.badge, 'Off');
  assert.equal(wifiOff.tone, 'rose');

  const ethOn = buildSystemEventOsd(
    { type: 'ethernet', connected: true, speedLabel: '1 Gbps' },
    'en',
  );
  assert.equal(ethOn.kind, 'ethernet');
  assert.equal(ethOn.label, 'Ethernet');
  assert.equal(ethOn.badge, '1 Gbps');
  assert.equal(ethOn.tone, 'emerald');

  const ethAr = buildSystemEventOsd({ type: 'ethernet', connected: true }, 'ar');
  assert.equal(ethAr.label, 'إيثرنت');

  const capsOn = buildSystemEventOsd({ type: 'capslock', enabled: true }, 'en');
  assert.equal(capsOn.label, 'Caps Lock');
  assert.equal(capsOn.badge, 'On');
  assert.equal(capsOn.tone, 'emerald');

  const capsOff = buildSystemEventOsd({ type: 'capslock', enabled: false }, 'ar');
  assert.equal(capsOff.label, 'Caps Lock');
  assert.equal(capsOff.badge, 'Off');
  assert.equal(capsOff.tone, 'neutral');

  const usbOn = buildSystemEventOsd({ type: 'usb', connected: true, driveName: 'USB (D:)' }, 'en');
  assert.equal(usbOn.label, 'USB (D:)');
  assert.equal(usbOn.badge, 'On');

  const osdNetDims = computeIslandDimensions('osd', false, DEFAULT_ISLAND_CONFIG, {
    osdKind: 'wifi',
  });
  assert.equal(osdNetDims.width, 292);
  assert.equal(osdNetDims.height, 32);
});

test('shouldTriggerSleepLookAround wakes sleeping pet to look around, smile, then show clock', () => {
  assert.equal(shouldShowPetInCompact(true, 'looking'), true);
  assert.equal(shouldShowPetInCompact(true, 'waking'), true);
  assert.equal(shouldShowPetInCompact(true, 'happy'), true);
  assert.equal(shouldShowPetInCompact(true, 'sleep'), true);
  assert.equal(shouldShowPetInCompact(true, 'awake'), false);

  assert.equal(shouldTriggerSleepLookAround('awake', 0, 5000), false);
  assert.equal(shouldTriggerSleepLookAround('looking', 0, 5000), false);
  assert.equal(shouldTriggerSleepLookAround('sleep', 4500, 4800, false), false);
  assert.equal(shouldTriggerSleepLookAround('sleep', 4500, 4800, true), true);
  assert.equal(
    shouldTriggerSleepLookAround('sleep', 4500, 4500 + PET_RESLEEP_COOLDOWN_MS, false),
    true,
  );
});

test('formatTime24To12 and formatHour24To12 format all 24h inputs in 12-hour format', () => {
  assert.equal(formatTime24To12('00:05'), '12:05 AM');
  assert.equal(formatTime24To12('04:42'), '4:42 AM');
  assert.equal(formatTime24To12('11:41'), '11:41 AM');
  assert.equal(formatTime24To12('12:15'), '12:15 PM');
  assert.equal(formatTime24To12('14:33'), '2:33 PM');
  assert.equal(formatTime24To12('18:12'), '6:12 PM');
  assert.equal(formatTime24To12('18:12', { showMeridiem: false }), '6:12');

  assert.equal(formatHour24To12(0), '12:00 AM');
  assert.equal(formatHour24To12(8), '8:00 AM');
  assert.equal(formatHour24To12(12), '12:00 PM');
  assert.equal(formatHour24To12(17), '5:00 PM');
});

test('computeAstronomicalPrayerSchedule computes accurate date/city prayer times and lang OSD matches compact pill spec', () => {
  assert.ok(PRAYER_METHOD_OPTIONS.some((m) => m.id === 'Egyptian Survey' && m.aladhanId === 5));
  const nov16PortSaid = computeAstronomicalPrayerSchedule(
    new Date(2026, 10, 16, 8, 33, 0),
    'Egypt',
    -4,
    'Egyptian Survey',
  );
  const toMinutes = (hhmm: string) => {
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
  };
  const byId = Object.fromEntries(nov16PortSaid.map((p) => [p.id, toMinutes(p.time)]));
  // Aladhan official Egyptian Survey for Port Said on 16 Nov 2026: Fajr 04:48, Dhuhr 11:36, Asr 14:33, Maghrib 16:52, Isha 18:14
  assert.ok(Math.abs(byId.fajr - (4 * 60 + 48)) <= 4, `Fajr ${nov16PortSaid[0].time}`);
  assert.ok(Math.abs(byId.dhuhr - (11 * 60 + 36)) <= 3, `Dhuhr ${nov16PortSaid[1].time}`);
  assert.ok(Math.abs(byId.asr - (14 * 60 + 33)) <= 4, `Asr ${nov16PortSaid[2].time}`);
  assert.ok(Math.abs(byId.maghrib - (16 * 60 + 52)) <= 3, `Maghrib ${nov16PortSaid[3].time}`);
  assert.ok(Math.abs(byId.isha - (18 * 60 + 14)) <= 4, `Isha ${nov16PortSaid[4].time}`);

  const riyadhUmmAlQura = computeAstronomicalPrayerSchedule(
    new Date(2026, 10, 16, 8, 33, 0),
    'Saudi Arabia',
    getCitySolarOffset('Saudi Arabia', 'Riyadh'),
    'Umm al-Qura',
  );
  const riyadhById = Object.fromEntries(riyadhUmmAlQura.map((p) => [p.id, toMinutes(p.time)]));
  assert.equal(riyadhById.isha - riyadhById.maghrib, 90);

  const arLang = buildSystemEventOsd({ type: 'lang', inputLang: 'ar' }, 'en');
  assert.equal(arLang.label, 'Arabic (Egypt)');
  assert.equal(arLang.badge, 'AR');
  assert.equal(arLang.subtitle, '');

  const enLang = buildSystemEventOsd({ type: 'lang', inputLang: 'en' }, 'ar');
  assert.equal(enLang.label, 'English (US)');
  assert.equal(enLang.badge, 'EN');

  const langDims = computeIslandDimensions('osd', false, DEFAULT_ISLAND_CONFIG, {
    osdKind: 'lang',
  });
  assert.equal(langDims.height, 32);
  assert.equal(langDims.width, 292);

  const arishCoords = resolvePrayerCoordinates('Egypt', 'Arish', -10);
  assert.equal(arishCoords.lat, 31.1321);
  assert.equal(arishCoords.lng, 33.8033);
  assert.equal(arishCoords.timezone, 'Africa/Cairo');

  const nov16Arish = computeAstronomicalPrayerSchedule(
    new Date(2026, 10, 16, 9, 6, 0),
    'Egypt',
    -10,
    'Egyptian Survey',
    'Arish',
  );
  const arishById = Object.fromEntries(nov16Arish.map((p) => [p.id, toMinutes(p.time)]));
  assert.ok(Math.abs(arishById.fajr - (4 * 60 + 42)) <= 3, `Arish Fajr ${nov16Arish[0].time}`);
  assert.ok(Math.abs(arishById.dhuhr - (11 * 60 + 30)) <= 2, `Arish Dhuhr ${nov16Arish[1].time}`);
  assert.ok(Math.abs(arishById.maghrib - (16 * 60 + 47)) <= 3, `Arish Maghrib ${nov16Arish[3].time}`);

  const migratedLegacy = sanitizeSettings({ prayerCountry: 'Egypt', prayerMethod: 'MWL' });
  assert.equal(migratedLegacy.prayerMethod, 'Egyptian Survey');
  const explicitMwl = sanitizeSettings({
    prayerCountry: 'Egypt',
    prayerMethod: 'MWL',
    prayerMethodCustomized: true,
  });
  assert.equal(explicitMwl.prayerMethod, 'MWL');
});

test('evaluateQuickMath evaluates safe arithmetic ending with = and rejects invalid expressions', () => {
  const simple = evaluateQuickMath('12 * 7 =');
  assert.ok(simple);
  assert.equal(simple.value, 84);
  assert.equal(simple.resultDisplay, '84');
  assert.match(simple.expressionDisplay, /12 × 7/);

  const nested = evaluateQuickMath('10 + (5 * 2) - 4 / 2 =');
  assert.ok(nested);
  assert.equal(nested.value, 18);

  const power = evaluateQuickMath('2^5 =');
  assert.ok(power);
  assert.equal(power.value, 32);

  assert.equal(evaluateQuickMath('12 * 7'), null);
  assert.equal(evaluateQuickMath('10 / 0 ='), null);
  assert.equal(evaluateQuickMath('alert(1) ='), null);
  assert.equal(evaluateQuickMath('42 ='), null);
});

test('currency parser, converter, and rate formatting convert currencies accurately', () => {
  const parsed = parseCurrencyQuery('100 usd to idr =');
  assert.deepEqual(parsed, { amount: 100, from: 'USD', to: 'IDR' });

  const usdSymbol = parseCurrencyQuery('$50 to egp =');
  assert.deepEqual(usdSymbol, { amount: 50, from: 'USD', to: 'EGP' });

  assert.equal(parseCurrencyQuery('100 usd to idr'), null);

  const idrVal = convertCurrencyAmount(100, 'USD', 'IDR', DEFAULT_EXCHANGE_RATES_USD);
  assert.equal(idrVal, 1620500);
  assert.equal(formatCurrencyResult(idrVal!, 'IDR'), 'Rp1.620.500');
  assert.equal(
    formatExchangeRateNote('usd', 'idr', DEFAULT_EXCHANGE_RATES_USD),
    '1 USD = 16,205 IDR',
  );
});

test('reorderDockPages, enqueueUniqueNotification, and resolveNotificationApp behave cleanly', () => {
  const reordered = reorderDockPages(['music', 'timer', 'water', 'shelf', 'todo'], 0, 2);
  assert.deepEqual(reordered, ['timer', 'water', 'music', 'shelf', 'todo']);

  const first = enqueueUniqueNotification([], {
    id: 'n1',
    app: 'Messages',
    sender: 'Sherly',
    titleEn: 'See you at 3 PM!',
    titleAr: 'أراك الساعة ٣ عصراً!',
    bodyEn: 'Sherly: See you at 3 PM!',
    bodyAr: 'شيرلي: أراك الساعة ٣ عصراً!',
    timeLabel: 'now',
  });
  assert.equal(first.length, 1);

  const deduped = enqueueUniqueNotification(first, {
    id: 'n2',
    app: 'Messages',
    sender: 'Sherly',
    titleEn: 'See you at 3 PM!',
    titleAr: 'أراك الساعة ٣ عصراً!',
    bodyEn: 'Sherly: See you at 3 PM!',
    bodyAr: 'شيرلي: أراك الساعة ٣ عصراً!',
    timeLabel: 'now',
  });
  assert.equal(deduped.length, 1);
  assert.equal(deduped[0].unreadCount, 2);

  assert.equal(resolveNotificationApp('GitHub Desktop'), 'vscode');
  assert.equal(resolveNotificationApp('Windows Terminal'), 'terminal');
  assert.equal(resolveNotificationApp('Spotify'), 'spotify');
  assert.equal(resolveNotificationApp('Messages'), 'browser');
});

test('local calendar grid, due reminder lookup, and ask compact dimensions work cleanly', () => {
  const novGrid = buildCalendarMonthGrid(2026, 10, 'sunday');
  assert.equal(novGrid.length % 7, 0);
  assert.ok(novGrid.some((c) => c.dateIso === '2026-11-16' && c.day === 16 && c.inMonth));

  const now = new Date(2026, 10, 16, 14, 50, 0);
  const due = findDueCalendarReminder(
    [
      {
        id: 'ev-1',
        title: 'Design sync with Sherly',
        dateIso: toLocalDateIso(now),
        time24: '15:00',
        color: 'emerald',
      },
      {
        id: 'ev-2',
        title: 'Later event',
        dateIso: toLocalDateIso(now),
        time24: '18:00',
        color: 'sky',
      },
    ],
    now,
    15,
  );
  assert.equal(due?.id, 'ev-1');

  const compactAsk = computeIslandDimensions('ask', false, DEFAULT_ISLAND_CONFIG);
  assert.equal(compactAsk.width, 344);
  assert.equal(compactAsk.height, 42);
  assert.equal(shouldAutoHideIsland({
    mode: 'ask',
    expanded: false,
    openTrigger: 'hover',
    showExternalLyrics: false,
    showPetInCompact: false,
    timerRunning: false,
    inOpenApp: true,
    hideInFullscreen: true,
  }), false);

  const psScript = generateWindowsPowerShellScript(DEFAULT_ISLAND_CONFIG);
  assert.match(psScript, /SessionEnding/);
  assert.match(psScript, /Stop-WinIslandCleanly/);
  assert.equal(/\bRobo\b/i.test(psScript), false);
});

test('resolveLocationFromCoordinates and resolveLocationFromTimezone detect nearest prayer city', () => {
  const cairo = resolveLocationFromCoordinates(30.0444, 31.2357);
  assert.equal(cairo.countryEn, 'Egypt');
  assert.equal(cairo.cityEn, 'Cairo');
  assert.equal(cairo.method, 'Egyptian Survey');

  const riyadh = resolveLocationFromCoordinates(24.7136, 46.6753);
  assert.equal(riyadh.countryEn, 'Saudi Arabia');
  assert.equal(riyadh.cityEn, 'Riyadh');

  const london = resolveLocationFromCoordinates(51.5072, -0.1276);
  assert.equal(london.countryEn, 'United Kingdom');
  assert.equal(london.cityEn, 'London');

  const tzCairo = resolveLocationFromTimezone('Africa/Cairo');
  assert.equal(tzCairo.countryEn, 'Egypt');
  assert.equal(tzCairo.cityEn, 'Cairo');

  const tzRiyadh = resolveLocationFromTimezone('Asia/Riyadh');
  assert.equal(tzRiyadh.countryEn, 'Saudi Arabia');
  assert.equal(tzRiyadh.cityEn, 'Riyadh');
});

test('parseIcalEvents unfolds wrapped lines and sanitizeSettings validates googleCalendarIcalUrl', () => {
  const sampleIcs = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'BEGIN:VEVENT',
    'UID:evt-101@google.com',
    'DTSTART;VALUE=DATE:20261116',
    'SUMMARY:Quarterly\\, Team',
    ' Review',
    'END:VEVENT',
    'BEGIN:VEVENT',
    'UID:evt-102@google.com',
    'DTSTART:20261117T143000Z',
    'SUMMARY:Dentist\\nAppointment',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const events = parseIcalEvents(sampleIcs);
  assert.equal(events.length, 2);
  assert.equal(events[0].id, 'ical-evt-101@google.com');
  assert.equal(events[0].dateIso, '2026-11-16');
  assert.equal(events[0].time24, '09:00');
  assert.equal(events[0].title, 'Quarterly, TeamReview');

  assert.equal(events[1].dateIso, '2026-11-17');
  assert.equal(events[1].time24, '14:30');
  assert.equal(events[1].title, 'Dentist Appointment');

  const validSanitized = sanitizeSettings({
    googleCalendarIcalUrl: '  https://calendar.google.com/calendar/ical/demo/basic.ics  ',
  });
  assert.equal(
    validSanitized.googleCalendarIcalUrl,
    'https://calendar.google.com/calendar/ical/demo/basic.ics',
  );

  const invalidSanitized = sanitizeSettings({
    googleCalendarIcalUrl: 'javascript:alert(1)',
  });
  assert.equal(invalidSanitized.googleCalendarIcalUrl, undefined);
});

test('weather widget sanitization, sky appearance gradients, and Windows update restart work cleanly', () => {
  const withWeather = sanitizeSettings({ leftWidget: 'weather', rightWidget: 'moon' });
  assert.equal(withWeather.leftWidget, 'weather');
  assert.equal(withWeather.rightWidget, 'moon');

  const daytimePartly = resolveWeatherAppearance('partlycloudy_day', 14);
  assert.equal(daytimePartly.kind, 'partly');
  assert.equal(daytimePartly.conditionEn, 'Partly cloudy');
  assert.match(daytimePartly.gradient, /linear-gradient/);

  const rainy = resolveWeatherAppearance('lightrain', 15);
  assert.equal(rainy.kind, 'rain');
  assert.equal(rainy.conditionEn, 'Light rain');

  const nightClear = resolveWeatherAppearance('clearsky_night', 23);
  assert.equal(nightClear.kind, 'night');

  const psScript = generateWindowsPowerShellScript(DEFAULT_ISLAND_CONFIG);
  assert.match(psScript, /RegisterApplicationRestart/);
});

test('findDuePrayerAlert triggers at Adhan time and 10 minutes before with deduplication and fine-tune support', () => {
  const schedule = [
    { id: 'fajr' as const, nameAr: 'الفجر', nameEn: 'Fajr', time: '04:48' },
    { id: 'dhuhr' as const, nameAr: 'الظهر', nameEn: 'Dhuhr', time: '11:36' },
    { id: 'asr' as const, nameAr: 'العصر', nameEn: 'Asr', time: '14:33' },
    { id: 'maghrib' as const, nameAr: 'المغرب', nameEn: 'Maghrib', time: '16:52' },
    { id: 'isha' as const, nameAr: 'العشاء', nameEn: 'Isha', time: '18:14' },
  ];

  // Exactly 10 minutes before Maghrib (16:42:12)
  const tenBeforeNow = new Date(2026, 10, 19, 16, 42, 12);
  assert.equal(
    findDuePrayerAlert(schedule, tenBeforeNow, { atTime: true, tenMinBefore: false }),
    null,
  );
  const tenMinAlert = findDuePrayerAlert(schedule, tenBeforeNow, {
    atTime: true,
    tenMinBefore: true,
  });
  assert.ok(tenMinAlert);
  assert.equal(tenMinAlert.kind, 'ten_min_before');
  assert.equal(tenMinAlert.prayer.id, 'maghrib');
  assert.equal(tenMinAlert.minutesBefore, 10);

  // Deduplication prevents double firing within the same minute
  assert.equal(
    findDuePrayerAlert(schedule, tenBeforeNow, {
      atTime: true,
      tenMinBefore: true,
      firedKeys: new Set([tenMinAlert.key]),
    }),
    null,
  );

  // Notification copy for 10-minute reminder
  const tenNotif = buildPrayerAlertNotification(tenMinAlert, 'Cairo');
  assert.equal(tenNotif.app, 'Prayer');
  assert.equal(tenNotif.sender, 'Prayer Reminder');
  assert.equal(tenNotif.senderAr, 'تنبيه الصلاة');
  assert.match(tenNotif.titleAr, /10 دقائق.*المغرب/);
  assert.match(tenNotif.titleEn, /10 minutes.*Maghrib/);

  // Exact Adhan time for Maghrib (16:52:05)
  const adhanNow = new Date(2026, 10, 19, 16, 52, 5);
  assert.equal(
    findDuePrayerAlert(schedule, adhanNow, { atTime: false, tenMinBefore: true }),
    null,
  );
  const adhanAlert = findDuePrayerAlert(schedule, adhanNow, {
    atTime: true,
    tenMinBefore: true,
  });
  assert.ok(adhanAlert);
  assert.equal(adhanAlert.kind, 'at_time');
  assert.equal(adhanAlert.prayer.id, 'maghrib');

  const adhanNotif = buildPrayerAlertNotification(adhanAlert, 'Cairo');
  assert.equal(adhanNotif.app, 'Prayer');
  assert.equal(adhanNotif.sender, 'Adhan');
  assert.equal(adhanNotif.senderAr, 'الأذان');
  assert.match(adhanNotif.titleAr, /موعد أذان المغرب/);
  assert.match(adhanNotif.titleEn, /Time for Maghrib Adhan/);
  assert.match(adhanNotif.bodyAr, /الله أكبر/);

  // Fine-tune shift (+3 min on Asr -> 14:36) triggers 10 min before at 14:26
  const shifted = applyPrayerFineTune(schedule, {
    fajr: 0,
    dhuhr: 0,
    asr: 3,
    maghrib: 0,
    isha: 0,
  });
  const shiftedAlert = findDuePrayerAlert(shifted, new Date(2026, 10, 19, 14, 26, 0), {
    atTime: true,
    tenMinBefore: true,
  });
  assert.equal(shiftedAlert?.prayer.id, 'asr');
  assert.equal(shiftedAlert?.kind, 'ten_min_before');

  // Midnight wraparound: prayer at 00:05 triggers 10-min reminder at 23:55
  const midnightSchedule = [
    { id: 'fajr' as const, nameAr: 'الفجر', nameEn: 'Fajr', time: '00:05' },
  ];
  const wrapAlert = findDuePrayerAlert(
    midnightSchedule,
    new Date(2026, 10, 19, 23, 55, 10),
    { atTime: true, tenMinBefore: true },
  );
  assert.equal(wrapAlert?.kind, 'ten_min_before');
  assert.equal(wrapAlert?.key, '2026-11-20:fajr:ten_min_before');

  // Dedicated Adhan notch mode dimensions, visibility, and collapsed retention
  const compactAdhan = computeIslandDimensions('adhan', false, DEFAULT_ISLAND_CONFIG);
  assert.equal(compactAdhan.width, 316);
  assert.equal(compactAdhan.height, 40);
  const expandedAdhan = computeIslandDimensions('adhan', true, DEFAULT_ISLAND_CONFIG);
  assert.equal(expandedAdhan.width, 416);
  assert.equal(expandedAdhan.height, 176);
  assert.equal(
    resolveCollapsedMode('adhan', { isPlaying: false, timerRunning: false, callAccepted: false }),
    'adhan',
  );
  assert.equal(shouldShowExternalLyricsPill('adhan', false, true, true), false);
  assert.equal(
    shouldAutoHideIsland({
      mode: 'adhan',
      expanded: false,
      openTrigger: 'hover',
      showExternalLyrics: false,
      showPetInCompact: false,
      timerRunning: false,
      inOpenApp: true,
      hideInFullscreen: true,
    }),
    false,
  );
});

test('Adhan voice defaults, notification category icons, and water reminder scheduler', () => {
  assert.equal(DEFAULT_ISLAND_SETTINGS.prayerSound, true);
  assert.equal(DEFAULT_ISLAND_SETTINGS.prayerAdhanVoice, 'mishary');
  assert.equal(ADHAN_VOICE_OPTIONS.length, 8);
  assert.ok(ADHAN_VOICE_OPTIONS.every((o) => o.labelAr.length > 0 && o.labelEn.length > 0));

  assert.equal(sanitizeSettings({ prayerAdhanVoice: 'nafees' }).prayerAdhanVoice, 'nafees');
  assert.equal(sanitizeSettings({ prayerAdhanVoice: 'zahrani' }).prayerAdhanVoice, 'zahrani');
  assert.equal(sanitizeSettings({ prayerAdhanVoice: 'makkah' }).prayerAdhanVoice, 'makkah');
  assert.equal(sanitizeSettings({ prayerAdhanVoice: 'madinah' }).prayerAdhanVoice, 'madinah');
  assert.equal(sanitizeSettings({ prayerAdhanVoice: 'egypt' }).prayerAdhanVoice, 'egypt');
  assert.equal(
    sanitizeSettings({ prayerAdhanVoice: 'invalid' as never }).prayerAdhanVoice,
    'mishary',
  );

  // Continuous solar sun position grows monotonically across the prayer day
  const scheduleSun = [
    { id: 'fajr' as const, nameAr: 'الفجر', nameEn: 'Fajr', time: '05:00' },
    { id: 'dhuhr' as const, nameAr: 'الظهر', nameEn: 'Dhuhr', time: '12:00' },
    { id: 'asr' as const, nameAr: 'العصر', nameEn: 'Asr', time: '15:30' },
    { id: 'maghrib' as const, nameAr: 'المغرب', nameEn: 'Maghrib', time: '18:00' },
    { id: 'isha' as const, nameAr: 'العشاء', nameEn: 'Isha', time: '19:30' },
  ];
  const beforeFajrT = computeSolarSunProgress(new Date(2026, 10, 22, 4, 0), scheduleSun);
  const midMorningT = computeSolarSunProgress(new Date(2026, 10, 22, 8, 30), scheduleSun);
  const afternoonT = computeSolarSunProgress(new Date(2026, 10, 22, 16, 45), scheduleSun);
  const afterIshaT = computeSolarSunProgress(new Date(2026, 10, 22, 21, 0), scheduleSun);
  assert.equal(beforeFajrT, 0.04);
  assert.ok(midMorningT > 0.04 && midMorningT < 0.27);
  assert.ok(afternoonT > 0.5 && afternoonT < 0.73);
  assert.equal(afterIshaT, 0.96);

  // Dedicated icon category mapping for every notification/reminder source
  assert.equal(resolveNotificationCategory('Prayer'), 'prayer');
  assert.equal(resolveNotificationCategory('Water'), 'water');
  assert.equal(resolveNotificationCategory('Pomodoro'), 'timer');
  assert.equal(resolveNotificationCategory('Calendar'), 'calendar');
  assert.equal(resolveNotificationCategory('To-do'), 'todo');
  assert.equal(resolveNotificationCategory('Messages'), 'message');
  assert.equal(resolveNotificationCategory('WhatsApp'), 'message');
  assert.equal(resolveNotificationCategory('Outlook'), 'mail');
  assert.equal(resolveNotificationCategory('GitHub Desktop'), 'code');
  assert.equal(resolveNotificationCategory('Teams Call'), 'call');
  assert.equal(resolveNotificationCategory('Power & Battery'), 'power');
  assert.equal(resolveNotificationCategory('Clipboard'), 'clipboard');
  assert.equal(resolveNotificationCategory('Windows Update'), 'update');
  assert.equal(resolveNotificationCategory('Something Else'), 'system');

  // Spoken Adhan intro phrase builder for all 5 daily prayers
  assert.equal(
    buildAdhanAnnouncementText({ id: 'fajr', nameAr: 'الفجر', nameEn: 'Fajr' }, 'ar'),
    'أذان الفجر',
  );
  assert.equal(
    buildAdhanAnnouncementText({ id: 'asr', nameAr: 'العصر', nameEn: 'Asr' }, 'ar'),
    'أذان العصر',
  );
  assert.equal(
    buildAdhanAnnouncementText({ id: 'maghrib', nameAr: 'المغرب', nameEn: 'Maghrib' }, 'ar'),
    'أذان المغرب',
  );
  assert.equal(
    buildAdhanAnnouncementText({ id: 'isha', nameAr: 'العشاء', nameEn: 'Isha' }, 'en'),
    'Isha Adhan',
  );

  // Spoken 10-minute prayer reminder text builder
  assert.equal(
    buildPrayerReminderVoiceText({ id: 'asr', nameAr: 'العصر', nameEn: 'Asr' }, 10, 'ar'),
    'متبقي عشر دقائق على صلاة العصر',
  );
  assert.equal(
    buildPrayerReminderVoiceText({ id: 'maghrib', nameAr: 'المغرب', nameEn: 'Maghrib' }, 10, 'en'),
    '10 minutes until Maghrib prayer',
  );

  // Shelf item type labels for folders, files, and notes
  assert.equal(getShelfItemTypeLabel({ name: 'BIO', kind: 'folder' }, 'en'), 'Folder');
  assert.equal(getShelfItemTypeLabel({ name: 'BIO', kind: 'folder' }, 'ar'), 'مجلد');
  assert.equal(getShelfItemTypeLabel({ name: 'Q4-Roadmap-Notes.md', kind: 'file' }, 'en'), 'Markdown');
  assert.equal(getShelfItemTypeLabel({ name: 'theme-tokens.json', kind: 'file' }, 'en'), 'JSON');
  assert.equal(getShelfItemTypeLabel({ name: 'Quick-Command.txt', kind: 'note' }, 'en'), 'Note');

  // Water reminder scheduler
  const now11 = new Date(2026, 10, 19, 11, 0, 0);
  const oneHourAgo = now11.getTime() - 60 * 60 * 1000;
  assert.equal(
    shouldTriggerWaterReminder({
      enabled: true,
      waterMl: 500,
      dailyGoalMl: 2000,
      activeFromHour: 8,
      activeUntilHour: 17,
      now: now11,
      lastReminderAtMs: oneHourAgo,
    }),
    true,
  );
  // Goal already reached -> no reminder
  assert.equal(
    shouldTriggerWaterReminder({
      enabled: true,
      waterMl: 2000,
      dailyGoalMl: 2000,
      activeFromHour: 8,
      activeUntilHour: 17,
      now: now11,
      lastReminderAtMs: oneHourAgo,
    }),
    false,
  );
  // Outside active hours -> no reminder
  assert.equal(
    shouldTriggerWaterReminder({
      enabled: true,
      waterMl: 500,
      dailyGoalMl: 2000,
      activeFromHour: 8,
      activeUntilHour: 17,
      now: new Date(2026, 10, 19, 22, 0, 0),
      lastReminderAtMs: oneHourAgo,
    }),
    false,
  );
});

test('getNextPomodoroPhase, pomodoro-done OSD sizing, resolveSafePublicOrigin, and offline 1-click installer work accurately', () => {
  // Pomodoro full round progression
  assert.deepEqual(getNextPomodoroPhase({ kind: 'focus', session: 1 }), { kind: 'short', session: 1 });
  assert.deepEqual(getNextPomodoroPhase({ kind: 'short', session: 1 }), { kind: 'focus', session: 2 });
  assert.deepEqual(getNextPomodoroPhase({ kind: 'focus', session: 4 }), { kind: 'long', session: 4 });
  assert.deepEqual(getNextPomodoroPhase({ kind: 'long', session: 4 }), { kind: 'focus', session: 1 });

  // Focus done compact OSD dimensions
  const doneDims = computeIslandDimensions('osd', false, DEFAULT_ISLAND_CONFIG, {
    osdKind: 'pomodoro-done',
  });
  assert.equal(doneDims.width, 356);
  assert.equal(doneDims.height, 58);

  // Public origin resolution rejects localhost and prefers real HTTPS origins
  assert.equal(
    resolveSafePublicOrigin(['http://localhost:3000', '127.0.0.1:3000', 'https://ais-pre-demo.run.app/foo']),
    'https://ais-pre-demo.run.app',
  );
  assert.equal(resolveSafePublicOrigin(['http://localhost:3000', 'localhost:3000']), null);

  // Offline 1-click installer embeds valid Base64 NUSA-Notch.ps1 and never references localhost
  const installer = generateOneClickInstallerCmd({
    appUrl: 'https://ais-pre-demo.run.app/?notch=1',
    startWithWindows: true,
  });
  assert.doesNotMatch(installer, /localhost:3000/i);
  assert.match(installer, /:::NUSA_PS1_BASE64:::/);
  assert.match(installer, /exit \/b 0/);

  const lines = installer.split(/\r?\n/);
  const markerIdx = lines.indexOf(':::NUSA_PS1_BASE64:::');
  assert.ok(markerIdx > 0);
  const b64Payload = lines.slice(markerIdx + 1).join('').trim();
  const decodedPs1 = Buffer.from(b64Payload, 'base64').toString('utf8');
  assert.match(decodedPs1, /^#Requires -Version 5\.1/);
  assert.match(decodedPs1, /Open Full NUSA Studio/);
  assert.match(decodedPs1, /https:\/\/ais-pre-demo\.run\.app\/\?notch=1/);
});




