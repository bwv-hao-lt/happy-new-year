'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const LoveCounter = require('../lib/love-counter.js');
const Countdown = require('../lib/countdown.js');
const { createServer, resolveStaticRoute } = require('../server.js');

const ROOT = path.resolve(__dirname, '..');

function loadConfig() {
  const code = fs.readFileSync(path.join(ROOT, 'config.js'), 'utf8');
  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox);
  return sandbox.window.CARD_CONFIG;
}

test('LoveCounter calculates 1,000-day milestone and New Year Eve 2026 -> 2027 accurately (UTC+7)', () => {
  // 2026-12-29 in UTC+7 = day 1000 (inclusive from 2024-04-04)
  const day1000 = LoveCounter.calculateLoveDuration('2024-04-04', Date.parse('2026-12-29T12:00:00+07:00'), {
    inclusive: true,
    timezoneOffsetMinutes: 420
  });
  assert.equal(day1000.totalDays, 1000);
  assert.equal(day1000.nextMilestone.isToday, true);

  // 2026-12-31 evening in UTC+7 = day 1002
  const nye = LoveCounter.calculateLoveDuration('2024-04-04', Date.parse('2026-12-31T21:00:00+07:00'), {
    inclusive: true,
    timezoneOffsetMinutes: 420
  });
  assert.equal(nye.totalDays, 1002);
  const nyeDisplay = LoveCounter.formatLoveCounterDisplay(nye, '04.04.2024');
  assert.equal(nyeDisplay.headline, '1.002 ngày bên nhau');

  // 2027-01-01 00:00:00 in UTC+7 = day 1003
  const ny2027 = LoveCounter.calculateLoveDuration('2024-04-04', Date.parse('2027-01-01T00:00:00+07:00'), {
    inclusive: true,
    timezoneOffsetMinutes: 420
  });
  assert.equal(ny2027.totalDays, 1003);
});

test('NewYearCountdown transitions cleanly through normal, final 10s, and 00:00 celebration', () => {
  const target = '2027-01-01T00:00:00+07:00';

  const before = Countdown.getCountdownState(target, Date.parse('2026-12-31T21:45:30+07:00'));
  assert.equal(before.isCelebration, false);
  assert.equal(before.isLastTenSeconds, false);
  assert.equal(before.formatted.hours, '02');
  assert.equal(before.formatted.minutes, '14');
  assert.equal(before.formatted.seconds, '30');

  const lastTen = Countdown.getCountdownState(target, Date.parse('2026-12-31T23:59:50+07:00'));
  assert.equal(lastTen.isCelebration, false);
  assert.equal(lastTen.isLastTenSeconds, true);
  assert.equal(lastTen.totalSeconds, 10);

  const exactMidnight = Countdown.getCountdownState(target, Date.parse('2027-01-01T00:00:00+07:00'));
  assert.equal(exactMidnight.isCelebration, true);
  assert.equal(exactMidnight.totalSeconds, 0);

  const afterMidnight = Countdown.getCountdownState(target, Date.parse('2027-01-01T00:15:00+07:00'));
  assert.equal(afterMidnight.isCelebration, true);
});

test('NewYearCountdown resolveDemoTarget handles live, countdown, and celebrate query params', () => {
  const now = Date.parse('2026-12-31T21:00:00+07:00');
  const target = '2027-01-01T00:00:00+07:00';

  const live = Countdown.resolveDemoTarget('', target, now);
  assert.equal(live.mode, 'live');
  assert.equal(live.targetMs, Date.parse(target));

  const demoCd = Countdown.resolveDemoTarget('?demo=countdown&seconds=7', target, now);
  assert.equal(demoCd.mode, 'countdown');
  assert.equal(demoCd.targetMs, now + 7000);

  const demoCel = Countdown.resolveDemoTarget('?demo=celebrate', target, now);
  assert.equal(demoCel.mode, 'celebrate');
  assert.equal(Countdown.getCountdownState(demoCel.targetMs, now).isCelebration, true);
});

test('CARD_CONFIG has personalized Vietnamese copy, proper signature, and no Chinese characters', () => {
  const cfg = loadConfig();
  assert.equal(cfg.recipientName, 'Nguyệt');
  assert.equal(cfg.recipientNickname, 'Nhỏ');
  assert.equal(cfg.senderName, 'Hù');
  assert.equal(cfg.targetTimestamp, '2027-01-01T00:00:00+07:00');
  assert.equal(cfg.loveCounter.startDate, '2024-04-04');
  assert.equal(cfg.letter.signature, '— Hù');
  assert.ok(!cfg.letter.signature.includes('Anh, Hù'));
  assert.ok(Array.isArray(cfg.wordFireworks) && cfg.wordFireworks.includes('2027'));
  assert.ok(cfg.wordFireworks.includes('Trương Thị Thảo Nguyệt'));
  assert.ok(cfg.wordFireworks.includes('Hù Love Nhỏ'));
});

test('Static HTML, CSS, JS, and anti-indexing files are clean and free of Chinese UI leftovers', () => {
  const chineseRe = /[\u4e00-\u9fff]/;
  const filesToCheck = [
    'index.html',
    'config.js',
    'css/style.css',
    'js/card-app.js',
    'js/fireworks/runtime.js',
    'js/fireworks/interaction.js',
    'js/fireworks/engine.js',
    'js/fireworks/audio.js'
  ];

  for (const rel of filesToCheck) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.equal(chineseRe.test(content), false, `Unexpected Chinese text in ${rel}`);
  }

  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(html.includes('name="robots" content="noindex, nofollow"'));
  assert.ok(fs.existsSync(path.join(ROOT, '.nojekyll')));

  const robots = fs.readFileSync(path.join(ROOT, 'robots.txt'), 'utf8');
  assert.ok(robots.includes('Disallow: /'));

  const headers = fs.readFileSync(path.join(ROOT, '_headers'), 'utf8');
  assert.ok(headers.includes('X-Robots-Tag: noindex, nofollow'));
});

test('server.js serves allowed assets with noindex header and blocks traversal / private files', async () => {
  assert.equal(resolveStaticRoute('/../package.json').status, 404);
  assert.equal(resolveStaticRoute('/js/../server.js').status, 404);
  assert.equal(resolveStaticRoute('/server.js').status, 404);
  assert.equal(resolveStaticRoute('/package.json').status, 404);

  const server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const home = await fetch(`${baseUrl}/`);
    assert.equal(home.status, 200);
    assert.equal(home.headers.get('x-robots-tag'), 'noindex, nofollow');
    assert.match(home.headers.get('content-type') || '', /text\/html/);

    const audio = await fetch(`${baseUrl}/audio/burst1.mp3`, { method: 'HEAD' });
    assert.equal(audio.status, 200);
    assert.equal(audio.headers.get('content-type'), 'audio/mpeg');

    const blocked = await fetch(`${baseUrl}/server.js`);
    assert.equal(blocked.status, 404);

    const post = await fetch(`${baseUrl}/`, { method: 'POST' });
    assert.equal(post.status, 405);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
