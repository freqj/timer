(() => {
  const app = document.getElementById('app');
  const face = document.getElementById('face');
  const dock = document.getElementById('dock');
  const progressFill = document.getElementById('progressFill');
  const timeLabel = document.getElementById('timeLabel');
  const modePill = document.getElementById('modePill');
  const subLabel = document.getElementById('subLabel');
  const playBtn = document.getElementById('playBtn');
  const playIcon = document.getElementById('playIcon');
  const pauseIcon = document.getElementById('pauseIcon');
  const resetBtn = document.getElementById('resetBtn');
  const skipBtn = document.getElementById('skipBtn');
  const segmented = document.getElementById('segmented');
  const thumb = segmented.querySelector('.dock__thumb');
  const dots = [...document.querySelectorAll('.dot')];
  const nightBtn = document.getElementById('nightBtn');

  const settingsBtn = document.getElementById('settingsBtn');
  const sheet = document.getElementById('sheet');
  const sheetBackdrop = document.getElementById('sheetBackdrop');
  const sheetDone = document.getElementById('sheetDone');
  const soundToggle = document.getElementById('soundToggle');

  const durations = { focus: 25, short: 5, long: 15 }; // minutes
  const modeOrder = ['focus', 'short', 'long'];
  const modeNames = { focus: 'Focus', short: 'Short Break', long: 'Long Break' };

  let state = {
    mode: 'focus',
    secondsLeft: durations.focus * 60,
    totalSeconds: durations.focus * 60,
    running: false,
    sessionIndex: 0,
    soundOn: true,
    night: false,
  };

  let tickHandle = null;
  let dockHideTimer = null;
  const endSound = new Audio('sounds/timer-end.mp3');
  let audioUnlocked = false;

  // iOS Safari only allows Audio.play() inside a direct user-gesture
  // handler, so unlock playback on the first tap and reuse the same
  // element later when the timer ends (which fires from setInterval).
  function unlockAudio() {
    if (audioUnlocked) return;
    audioUnlocked = true;
    endSound.play().then(() => {
      endSound.pause();
      endSound.currentTime = 0;
    }).catch(() => {});
  }
  document.addEventListener('pointerdown', unlockAudio, { once: true });

  function beep() {
    if (!state.soundOn) return;
    try {
      endSound.currentTime = 0;
      endSound.play();
    } catch (e) {}
  }

  function formatTime(totalSeconds) {
    const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const s = Math.floor(totalSeconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  function updateProgress() {
    const progress = 1 - state.secondsLeft / state.totalSeconds;
    progressFill.style.width = `${(progress * 100).toFixed(2)}%`;
  }

  function updateDisplay() {
    timeLabel.textContent = formatTime(state.secondsLeft);
    modePill.lastChild.textContent = ` ${modeNames[state.mode]}`;
    if (state.mode === 'focus') {
      subLabel.textContent = `Session ${state.sessionIndex + 1} of 4`;
    } else {
      subLabel.textContent = state.mode === 'long' ? 'Long Break' : 'Short Break';
    }
    updateProgress();
    document.title = `${formatTime(state.secondsLeft)} · ${modeNames[state.mode]}`;
  }

  function setMode(mode, resetTime = true) {
    state.mode = mode;
    app.setAttribute('data-mode', mode);
    if (resetTime) {
      state.totalSeconds = durations[mode] * 60;
      state.secondsLeft = state.totalSeconds;
    }
    [...segmented.querySelectorAll('.dock__seg')].forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.mode === mode);
    });
    const idx = modeOrder.indexOf(mode);
    thumb.style.transform = `translateX(${idx * 100}%)`;
    updateDisplay();
  }

  function updateDots() {
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-filled', i < state.sessionIndex);
    });
  }

  function pause() {
    state.running = false;
    clearInterval(tickHandle);
    tickHandle = null;
    playIcon.style.display = '';
    pauseIcon.style.display = 'none';
  }

  function play() {
    if (state.running) return;
    state.running = true;
    playIcon.style.display = 'none';
    pauseIcon.style.display = '';
    tickHandle = setInterval(tick, 1000);
  }

  function tick() {
    state.secondsLeft -= 1;
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      updateDisplay();
      completeSession();
      return;
    }
    updateDisplay();
  }

  function completeSession() {
    pause();
    beep();
    if (state.mode === 'focus') {
      state.sessionIndex = (state.sessionIndex + 1) % 4;
      updateDots();
      setMode(state.sessionIndex === 0 ? 'long' : 'short');
    } else {
      setMode('focus');
    }
    showDock();
  }

  function resetTimer() {
    pause();
    state.totalSeconds = durations[state.mode] * 60;
    state.secondsLeft = state.totalSeconds;
    updateDisplay();
  }

  function skipTimer() {
    pause();
    if (state.mode === 'focus') {
      state.sessionIndex = (state.sessionIndex + 1) % 4;
      updateDots();
      setMode(state.sessionIndex === 0 ? 'long' : 'short');
    } else {
      setMode('focus');
    }
  }

  // ---------- Dock show/hide (StandBy wake-to-interact) ----------
  function showDock() {
    dock.classList.add('is-visible');
    clearTimeout(dockHideTimer);
    dockHideTimer = setTimeout(() => {
      if (!sheet.classList.contains('is-open')) dock.classList.remove('is-visible');
    }, 4500);
  }

  face.addEventListener('click', () => {
    if (dock.classList.contains('is-visible')) {
      dock.classList.remove('is-visible');
      clearTimeout(dockHideTimer);
    } else {
      showDock();
    }
  });

  dock.addEventListener('click', (e) => {
    e.stopPropagation();
    showDock();
  });

  // Segmented control clicks
  segmented.querySelectorAll('.dock__seg').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.dataset.mode === state.mode) return;
      pause();
      setMode(btn.dataset.mode);
    });
  });

  playBtn.addEventListener('click', () => {
    if (state.running) pause();
    else play();
  });

  resetBtn.addEventListener('click', resetTimer);
  skipBtn.addEventListener('click', skipTimer);

  // Night mode toggle
  nightBtn.addEventListener('click', () => {
    state.night = !state.night;
    app.classList.toggle('is-night', state.night);
    nightBtn.classList.toggle('is-active', state.night);
  });

  // Settings sheet
  function openSheet() {
    sheetBackdrop.classList.add('is-open');
    sheet.classList.add('is-open');
    clearTimeout(dockHideTimer);
  }
  function closeSheet() {
    sheetBackdrop.classList.remove('is-open');
    sheet.classList.remove('is-open');
    showDock();
  }
  settingsBtn.addEventListener('click', openSheet);
  sheetBackdrop.addEventListener('click', closeSheet);
  sheetDone.addEventListener('click', closeSheet);

  document.querySelectorAll('.stepper button').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.target;
      const step = parseInt(btn.dataset.step, 10);
      const span = document.getElementById(targetId);
      let val = parseInt(span.textContent, 10) + step;
      val = Math.max(1, Math.min(120, val));
      span.textContent = val;

      const key = targetId === 'focusInput' ? 'focus' : targetId === 'shortInput' ? 'short' : 'long';
      durations[key] = val;
      if (state.mode === key && !state.running) {
        state.totalSeconds = val * 60;
        state.secondsLeft = val * 60;
        updateDisplay();
      }
    });
  });

  soundToggle.addEventListener('click', () => {
    state.soundOn = !state.soundOn;
    soundToggle.classList.toggle('is-on', state.soundOn);
  });

  // Prevent double-tap zoom / overscroll
  document.addEventListener('touchmove', (e) => {
    if (e.touches.length > 1) e.preventDefault();
  }, { passive: false });

  // Init
  modePill.innerHTML = '<span class="face__pill-dot"></span> Focus';
  setMode('focus');
  updateDots();
  updateDisplay();
  showDock();
})();
