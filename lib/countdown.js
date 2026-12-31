'use strict';

(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.NewYearCountdown = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function parseTargetTimestamp(targetInput) {
    if (typeof targetInput === 'number' && Number.isFinite(targetInput)) {
      return targetInput;
    }
    if (targetInput instanceof Date && Number.isFinite(targetInput.getTime())) {
      return targetInput.getTime();
    }
    if (typeof targetInput === 'string' && targetInput.trim()) {
      const parsed = Date.parse(targetInput.trim());
      if (Number.isFinite(parsed)) {
        return parsed;
      }
    }
    throw new RangeError('Invalid targetTimestamp: ' + String(targetInput));
  }

  function pad2(value) {
    return String(Math.max(0, Math.floor(value))).padStart(2, '0');
  }

  function getCountdownState(targetInput, nowInput) {
    const targetMs = parseTargetTimestamp(targetInput);
    const nowMs = nowInput instanceof Date
      ? nowInput.getTime()
      : (typeof nowInput === 'number' ? nowInput : Date.now());

    if (!Number.isFinite(nowMs)) {
      throw new RangeError('Invalid now timestamp');
    }

    const diffMs = targetMs - nowMs;
    if (diffMs <= 0) {
      return {
        isCelebration: true,
        isLastTenSeconds: false,
        remainingMs: 0,
        totalSeconds: 0,
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        formatted: {
          days: '00',
          hours: '00',
          minutes: '00',
          seconds: '00'
        }
      };
    }

    // Ceiling to whole seconds so "00:00:01" stays for the full final second before 00:00:00
    const totalSeconds = Math.ceil(diffMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return {
      isCelebration: false,
      isLastTenSeconds: totalSeconds <= 10,
      remainingMs: diffMs,
      totalSeconds,
      days,
      hours,
      minutes,
      seconds,
      formatted: {
        days: pad2(days),
        hours: pad2(hours),
        minutes: pad2(minutes),
        seconds: pad2(seconds)
      }
    };
  }

  function resolveDemoTarget(searchString, defaultTargetIso, nowMs) {
    const baseNow = typeof nowMs === 'number' && Number.isFinite(nowMs) ? nowMs : Date.now();
    if (!searchString || typeof searchString !== 'string') {
      return { mode: 'live', targetMs: parseTargetTimestamp(defaultTargetIso) };
    }

    const params = new URLSearchParams(searchString.startsWith('?') ? searchString.slice(1) : searchString);
    const demo = (params.get('demo') || '').trim().toLowerCase();

    if (demo === 'celebrate' || demo === '2027') {
      return { mode: 'celebrate', targetMs: baseNow - 1000 };
    }

    if (demo === 'countdown') {
      const rawSeconds = Number(params.get('seconds'));
      const seconds = Number.isFinite(rawSeconds) && rawSeconds >= 2 && rawSeconds <= 3600
        ? Math.floor(rawSeconds)
        : 10;
      return { mode: 'countdown', targetMs: baseNow + seconds * 1000 };
    }

    return { mode: 'live', targetMs: parseTargetTimestamp(defaultTargetIso) };
  }

  return {
    parseTargetTimestamp,
    pad2,
    getCountdownState,
    resolveDemoTarget
  };
});
