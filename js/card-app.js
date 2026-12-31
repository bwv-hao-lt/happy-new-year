'use strict';

(function initNewYearCardApp() {
  const cfg = window.CARD_CONFIG || {};
  const loveApi = window.LoveCounter;
  const countdownApi = window.NewYearCountdown;
  const fireworks = window.FireworksCard;

  const $ = (id) => document.getElementById(id);

  const nodes = {
    introOverlay: $('introOverlay'),
    introEyebrow: $('introEyebrow'),
    introTitle: $('introTitle'),
    introSubtitle: $('introSubtitle'),
    introStartBtn: $('introStartBtn'),
    introBtnLabel: $('introBtnLabel'),
    introSoundHint: $('introSoundHint'),

    topControls: $('topControls'),
    wordBurstBtn: $('wordBurstBtn'),
    soundToggleBtn: $('soundToggleBtn'),
    hudToggleBtn: $('hudToggleBtn'),

    cardHud: $('cardHud'),
    countdownPanel: $('countdownPanel'),
    countdownEyebrow: $('countdownEyebrow'),
    countdownClock: $('countdownClock'),
    daysUnit: $('daysUnit'),
    cdDays: $('cdDays'),
    cdHours: $('cdHours'),
    cdMinutes: $('cdMinutes'),
    cdSeconds: $('cdSeconds'),
    finalTen: $('finalTen'),
    countdownTapHint: $('countdownTapHint'),

    celebrationPanel: $('celebrationPanel'),
    celebrationEyebrow: $('celebrationEyebrow'),
    celebrationTitle: $('celebrationTitle'),
    celebrationSubtitle: $('celebrationSubtitle'),
    celebrationTapHint: $('celebrationTapHint'),

    loveHeadline: $('loveHeadline'),
    loveDetail: $('loveDetail'),
    loveMilestone: $('loveMilestone'),

    openLetterBtn: $('openLetterBtn'),
    openLetterLabel: $('openLetterLabel'),
    letterModal: $('letterModal'),
    letterBackdrop: $('letterBackdrop'),
    letterBadge: $('letterBadge'),
    letterSalutation: $('letterSalutation'),
    letterBody: $('letterBody'),
    letterClosing: $('letterClosing'),
    letterSignature: $('letterSignature'),
    letterCloseIcon: $('letterCloseIcon'),
    letterCloseBtn: $('letterCloseBtn')
  };

  let introDismissed = false;
  let celebrationTriggered = false;
  let hudMinimal = false;
  let lastLoveKey = '';

  const demoConfig = countdownApi.resolveDemoTarget(
    window.location.search,
    cfg.targetTimestamp || '2027-01-01T00:00:00+07:00',
    Date.now()
  );

  function applyStaticCopy() {
    if (cfg.pageTitle) document.title = cfg.pageTitle;

    if (cfg.intro) {
      if (cfg.intro.eyebrow) nodes.introEyebrow.textContent = cfg.intro.eyebrow;
      if (cfg.intro.title) nodes.introTitle.textContent = cfg.intro.title;
      if (cfg.intro.subtitle) nodes.introSubtitle.textContent = cfg.intro.subtitle;
      if (cfg.intro.buttonLabel) nodes.introBtnLabel.textContent = cfg.intro.buttonLabel;
      if (cfg.intro.soundHint) nodes.introSoundHint.textContent = cfg.intro.soundHint;
    }

    if (cfg.countdown) {
      if (cfg.countdown.eyebrow) nodes.countdownEyebrow.textContent = cfg.countdown.eyebrow;
      if (cfg.countdown.tapHint) nodes.countdownTapHint.textContent = cfg.countdown.tapHint;
    }

    if (cfg.celebration) {
      if (cfg.celebration.eyebrow) nodes.celebrationEyebrow.textContent = cfg.celebration.eyebrow;
      if (cfg.celebration.title) nodes.celebrationTitle.textContent = cfg.celebration.title;
      if (cfg.celebration.subtitle) nodes.celebrationSubtitle.textContent = cfg.celebration.subtitle;
      if (cfg.celebration.tapHint) nodes.celebrationTapHint.textContent = cfg.celebration.tapHint;
    }

    if (cfg.letter) {
      if (cfg.letter.buttonLabel) nodes.openLetterLabel.textContent = cfg.letter.buttonLabel;
      if (cfg.letter.badge) nodes.letterBadge.textContent = cfg.letter.badge;
      if (cfg.letter.salutation) nodes.letterSalutation.textContent = cfg.letter.salutation;
      if (cfg.letter.closing) nodes.letterClosing.textContent = cfg.letter.closing;
      if (cfg.letter.signature) nodes.letterSignature.textContent = cfg.letter.signature;
      if (cfg.letter.closeLabel) nodes.letterCloseBtn.textContent = cfg.letter.closeLabel;

      nodes.letterBody.textContent = '';
      const paragraphs = Array.isArray(cfg.letter.paragraphs) ? cfg.letter.paragraphs : [];
      paragraphs.forEach((text) => {
        const p = document.createElement('p');
        p.textContent = text;
        nodes.letterBody.appendChild(p);
      });
    }
  }

  function updateLoveCounter(nowMs) {
    if (!loveApi || !cfg.loveCounter) return;
    const lc = cfg.loveCounter;
    const duration = loveApi.calculateLoveDuration(lc.startDate, nowMs, {
      inclusive: lc.inclusiveDayCount !== false,
      timezoneOffsetMinutes: lc.timezoneOffsetMinutes
    });
    const key = `${duration.totalDays}-${duration.years}-${duration.months}-${duration.days}`;
    if (key === lastLoveKey) return;
    lastLoveKey = key;

    const display = loveApi.formatLoveCounterDisplay(duration, lc.displayStartDate);
    nodes.loveHeadline.textContent = display.headline;
    nodes.loveDetail.textContent = display.detail;
    if (display.milestoneNote) {
      nodes.loveMilestone.textContent = display.milestoneNote;
      nodes.loveMilestone.hidden = false;
    } else {
      nodes.loveMilestone.hidden = true;
    }
  }

  function enterCelebrationPhase() {
    nodes.countdownPanel.hidden = true;
    nodes.celebrationPanel.hidden = false;

    if (!celebrationTriggered && introDismissed && fireworks) {
      celebrationTriggered = true;
      const finaleMs = cfg.celebration && cfg.celebration.finaleDurationMs
        ? cfg.celebration.finaleDurationMs
        : 12000;
      fireworks.triggerCelebrationSequence(finaleMs);
    }
  }

  function updateCountdown(nowMs) {
    const state = countdownApi.getCountdownState(demoConfig.targetMs, nowMs);

    if (state.isCelebration) {
      enterCelebrationPhase();
      return;
    }

    nodes.countdownPanel.hidden = false;
    nodes.celebrationPanel.hidden = true;

    if (state.isLastTenSeconds) {
      nodes.countdownClock.hidden = true;
      nodes.finalTen.hidden = false;
      nodes.finalTen.textContent = String(state.totalSeconds);
      if (cfg.countdown && cfg.countdown.finalTenLabel) {
        nodes.countdownEyebrow.textContent = cfg.countdown.finalTenLabel;
      }
    } else {
      nodes.countdownClock.hidden = false;
      nodes.finalTen.hidden = true;
      if (cfg.countdown && cfg.countdown.eyebrow) {
        nodes.countdownEyebrow.textContent = cfg.countdown.eyebrow;
      }

      nodes.daysUnit.hidden = state.days <= 0;
      nodes.cdDays.textContent = state.formatted.days;
      nodes.cdHours.textContent = state.formatted.hours;
      nodes.cdMinutes.textContent = state.formatted.minutes;
      nodes.cdSeconds.textContent = state.formatted.seconds;
    }
  }

  function tick() {
    const nowMs = Date.now();
    updateCountdown(nowMs);
    updateLoveCounter(nowMs);
  }

  function syncSoundButton() {
    const enabled = fireworks ? fireworks.isSoundEnabled() : true;
    nodes.soundToggleBtn.classList.toggle('is-muted', !enabled);
    nodes.soundToggleBtn.setAttribute('aria-pressed', String(enabled));
    nodes.soundToggleBtn.setAttribute('aria-label', enabled ? 'Tắt âm thanh' : 'Bật âm thanh');
  }

  function openLetterModal() {
    nodes.letterModal.hidden = false;
    document.body.classList.add('modal-open');
    const sheet = nodes.letterModal.querySelector('.letter-sheet');
    if (sheet) sheet.scrollTop = 0;
    nodes.letterCloseIcon.focus();
  }

  function closeLetterModal() {
    nodes.letterModal.hidden = true;
    document.body.classList.remove('modal-open');
    nodes.openLetterBtn.focus();
  }

  function startExperience() {
    if (introDismissed) return;
    introDismissed = true;

    if (fireworks) {
      fireworks.unlockAudio();
      fireworks.setSoundEnabled(true);
    }
    syncSoundButton();

    nodes.introOverlay.classList.add('is-dismissed');
    nodes.cardHud.classList.remove('is-hidden');
    nodes.topControls.classList.remove('is-hidden');

    const nowState = countdownApi.getCountdownState(demoConfig.targetMs, Date.now());
    if (nowState.isCelebration) {
      enterCelebrationPhase();
    } else if (fireworks) {
      fireworks.setPace('normal');
      fireworks.launchRandom();
    }
  }

  function bindEvents() {
    nodes.introStartBtn.addEventListener('click', startExperience);

    nodes.soundToggleBtn.addEventListener('click', () => {
      if (!fireworks) return;
      fireworks.unlockAudio();
      fireworks.setSoundEnabled(!fireworks.isSoundEnabled());
      syncSoundButton();
    });

    nodes.wordBurstBtn.addEventListener('click', () => {
      if (!fireworks) return;
      fireworks.unlockAudio();
      fireworks.launchWordBurst();
    });

    nodes.hudToggleBtn.addEventListener('click', () => {
      hudMinimal = !hudMinimal;
      document.body.classList.toggle('hud-minimal', hudMinimal);
      nodes.hudToggleBtn.classList.toggle('is-hud-hidden', hudMinimal);
      nodes.hudToggleBtn.setAttribute('aria-pressed', String(hudMinimal));
      nodes.hudToggleBtn.setAttribute(
        'aria-label',
        hudMinimal ? 'Hiện lại đồng hồ và lời chúc' : 'Ẩn giao diện để ngắm pháo hoa'
      );
    });

    nodes.openLetterBtn.addEventListener('click', openLetterModal);
    nodes.letterBackdrop.addEventListener('click', closeLetterModal);
    nodes.letterCloseIcon.addEventListener('click', closeLetterModal);
    nodes.letterCloseBtn.addEventListener('click', closeLetterModal);

    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !nodes.letterModal.hidden) {
        closeLetterModal();
      }
    });
  }

  applyStaticCopy();
  bindEvents();
  tick();
  window.setInterval(tick, 250);
})();
