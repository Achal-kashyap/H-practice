document.addEventListener('DOMContentLoaded', function () {
  var FF = window.FocusFlow;
  FF.initAppShell('pomodoro');

  var data = FF.getData();
  var durations = {
    focus: Number(data.profile.preferredFocusMinutes) || 25,
    short: Number(data.profile.preferredShortBreakMinutes) || 5,
    long: Number(data.profile.preferredLongBreakMinutes) || 15
  };

  var cfgFocus = document.getElementById('cfg-focus');
  var cfgShort = document.getElementById('cfg-short');
  var cfgLong = document.getElementById('cfg-long');
  if (cfgFocus) cfgFocus.value = String(durations.focus);
  if (cfgShort) cfgShort.value = String(durations.short);
  if (cfgLong) cfgLong.value = String(durations.long);

  var currentMode = 'focus';
  var totalSeconds = durations.focus * 60;
  var secondsLeft = totalSeconds;
  var timerInterval = null;
  var timerEndTime = 0;
  var isPaused = false;
  var dailyGoalSessions = 6;

  var stageCard = document.querySelector('.pomo-stage-card');
  var timeDisplay = document.getElementById('pomo-time-display');
  var statusText = document.getElementById('pomo-status-text');
  var sessionNumEl = document.getElementById('pomo-session-num');
  var startPauseBtn = document.getElementById('pomo-start-pause-btn');
  var resetBtn = document.getElementById('pomo-reset-btn');
  var skipBtn = document.getElementById('pomo-skip-btn');
  var completeEarlyBtn = document.getElementById('complete-early-btn');
  var subjectSelect = document.getElementById('pomo-subject');
  var ringBar = document.getElementById('pomo-ring-bar');

  var circumference = 2 * Math.PI * 122;
  if (ringBar) {
    ringBar.style.strokeDasharray = String(circumference);
    ringBar.style.strokeDashoffset = '0';
  }

  function playGentleChime() {
    try {
      var latest = FF.getData();
      if (!latest.profile.soundAlerts) return;
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      var ctx = new AudioCtx();
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch (e) {
      // Audio context optional
    }
  }

  function stopTimer() {
    if (timerInterval !== null) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    if (stageCard) stageCard.classList.remove('running');
  }

  function updateDisplay() {
    if (timeDisplay) timeDisplay.textContent = FF.formatTime(secondsLeft);
    if (ringBar) {
      var progress = totalSeconds > 0 ? (totalSeconds - secondsLeft) / totalSeconds : 0;
      ringBar.style.strokeDashoffset = String(circumference * progress);
    }
    document.title = FF.formatTime(secondsLeft) + ' · FOCUSFLOW';
  }

  function renderStatsAndHistory() {
    var latest = FF.getData();
    var today = FF.getTodayISO();
    var history = latest.pomodoroHistory || [];
    var todayCount = 0;
    var todayMins = 0;

    for (var i = 0; i < history.length; i++) {
      if (history[i].date === today) {
        todayCount += 1;
        todayMins += Number(history[i].minutes) || 0;
      }
    }

    var nextSessionNum = todayCount + 1;
    if (sessionNumEl) sessionNumEl.textContent = 'Session #' + nextSessionNum;
    document.getElementById('pomo-goal-count').textContent = todayCount + ' / ' + dailyGoalSessions + ' sessions';
    document.getElementById('pomo-today-mins').textContent = todayMins + ' min';
    document.getElementById('pomo-total-sessions').textContent = String(history.length);

    var goalPct = Math.min(100, Math.round((todayCount / dailyGoalSessions) * 100));
    document.getElementById('pomo-goal-bar').style.width = goalPct + '%';

    var histEl = document.getElementById('pomo-history-list');
    if (histEl) {
      histEl.innerHTML = '';
      if (history.length === 0) {
        histEl.innerHTML = '<p style="font-size:13px; color:var(--text-secondary);">No completed sessions yet. Start your first sprint!</p>';
      } else {
        var recent = history.slice(0, 8);
        for (var h = 0; h < recent.length; h++) {
          var item = recent[h];
          var row = document.createElement('div');
          row.className = 'pomo-history-item';
          row.innerHTML =
            '<div>' +
              '<span class="subject-tag"><span class="subject-swatch" style="background:' + FF.getSubjectColor(item.subject) + ';"></span><strong>' + FF.escapeHTML(item.subject) + '</strong></span>' +
              '<div class="meta-line" style="font-size:12px;">' + FF.formatReadableDate(item.date) + ' · ' + FF.escapeHTML(item.timeLabel || '') + '</div>' +
            '</div>' +
            '<span class="mono-num" style="color:var(--mint); font-weight:600;">' + item.minutes + 'm</span>';
          histEl.appendChild(row);
        }
      }
    }
  }

  function recordCompletedSession(minsUsed) {
    var latest = FF.getData();
    var subj = subjectSelect ? subjectSelect.value : 'Mathematics';
    var now = new Date();
    var timeLabel = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    latest.pomodoroHistory.unshift({
      id: 'p_' + Date.now(),
      mode: currentMode,
      subject: subj,
      minutes: minsUsed,
      date: FF.getTodayISO(),
      timeLabel: timeLabel
    });
    FF.addActivity(latest, 'Completed ' + minsUsed + 'm ' + (currentMode === 'focus' ? 'Focus' : 'Break') + ' (' + subj + ')', 'mint');
    FF.saveData(latest);
    renderStatsAndHistory();
  }

  function startRunningTimer() {
    if (timerInterval !== null) return;
    isPaused = false;
    timerEndTime = Date.now() + secondsLeft * 1000;
    if (stageCard) stageCard.classList.add('running');
    if (statusText) {
      statusText.textContent = currentMode === 'focus' ? 'Deep focus in progress' : 'Break in progress';
    }
    if (startPauseBtn) startPauseBtn.textContent = 'Pause';

    timerInterval = setInterval(function () {
      var remaining = Math.max(0, Math.ceil((timerEndTime - Date.now()) / 1000));
      secondsLeft = remaining;
      updateDisplay();
      if (remaining <= 0) {
        finishCycle();
      }
    }, 250);
  }

  function finishCycle() {
    stopTimer();
    isPaused = false;
    playGentleChime();
    var latest = FF.getData();
    var notify = latest.profile && latest.profile.notificationsEnabled !== false;

    if (currentMode === 'focus') {
      recordCompletedSession(durations.focus);
      FF.triggerCelebration(stageCard);
      if (notify) FF.showToast('Focus sprint complete! Time for a break.', 'mint');
      switchMode('short');
      if (latest.profile && latest.profile.autoStartBreaks) {
        startRunningTimer();
      }
    } else {
      if (notify) FF.showToast('Break finished! Ready for your next focus sprint.', 'violet');
      switchMode('focus');
    }
  }

  function switchMode(mode) {
    stopTimer();
    isPaused = false;
    currentMode = mode;

    var modeButtons = document.querySelectorAll('[data-mode]');
    for (var i = 0; i < modeButtons.length; i++) {
      modeButtons[i].classList.toggle('active', modeButtons[i].getAttribute('data-mode') === mode);
    }

    if (mode === 'focus') {
      totalSeconds = durations.focus * 60;
      if (statusText) statusText.textContent = 'Ready to focus';
      if (startPauseBtn) startPauseBtn.textContent = 'Start Focus';
    } else if (mode === 'short') {
      totalSeconds = durations.short * 60;
      if (statusText) statusText.textContent = 'Short break recharge';
      if (startPauseBtn) startPauseBtn.textContent = 'Start Break';
    } else {
      totalSeconds = durations.long * 60;
      if (statusText) statusText.textContent = 'Long break recovery';
      if (startPauseBtn) startPauseBtn.textContent = 'Start Long Break';
    }

    secondsLeft = totalSeconds;
    updateDisplay();
  }

  var modeTabs = document.querySelectorAll('[data-mode]');
  for (var m = 0; m < modeTabs.length; m++) {
    modeTabs[m].addEventListener('click', function () {
      switchMode(this.getAttribute('data-mode'));
    });
  }

  if (startPauseBtn) {
    startPauseBtn.addEventListener('click', function () {
      if (timerInterval !== null) {
        stopTimer();
        isPaused = true;
        if (statusText) statusText.textContent = 'Timer paused';
        startPauseBtn.textContent = 'Resume';
        return;
      }

      startRunningTimer();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      stopTimer();
      isPaused = false;
      secondsLeft = totalSeconds;
      if (statusText) statusText.textContent = currentMode === 'focus' ? 'Ready to focus' : 'Break ready';
      if (startPauseBtn) startPauseBtn.textContent = currentMode === 'focus' ? 'Start Focus' : 'Start Break';
      updateDisplay();
      FF.showToast('Timer reset', 'violet');
    });
  }

  if (skipBtn) {
    skipBtn.addEventListener('click', function () {
      if (currentMode === 'focus') {
        switchMode('short');
      } else {
        switchMode('focus');
      }
    });
  }

  if (completeEarlyBtn) {
    completeEarlyBtn.addEventListener('click', function () {
      stopTimer();
      isPaused = false;
      var elapsedSecs = totalSeconds - secondsLeft;
      var elapsedMins = elapsedSecs >= 30 ? Math.max(1, Math.round(elapsedSecs / 60)) : durations[currentMode];
      recordCompletedSession(elapsedMins);
      FF.triggerCelebration(stageCard);
      FF.showToast('Logged ' + elapsedMins + ' min sprint to history!', 'mint');
      secondsLeft = totalSeconds;
      if (startPauseBtn) startPauseBtn.textContent = currentMode === 'focus' ? 'Start Focus' : 'Start Break';
      if (statusText) statusText.textContent = 'Ready for next session';
      updateDisplay();
    });
  }

  var settingsForm = document.getElementById('pomo-settings-form');
  if (settingsForm) {
    settingsForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = Math.max(5, Math.min(120, Number(cfgFocus.value) || 25));
      var s = Math.max(1, Math.min(30, Number(cfgShort.value) || 5));
      var l = Math.max(5, Math.min(60, Number(cfgLong.value) || 15));

      durations.focus = f;
      durations.short = s;
      durations.long = l;

      var latest = FF.getData();
      latest.profile.preferredFocusMinutes = f;
      latest.profile.preferredShortBreakMinutes = s;
      latest.profile.preferredLongBreakMinutes = l;
      FF.saveData(latest);

      switchMode(currentMode);
      FF.showToast('Pomodoro durations updated', 'mint');
    });
  }

  updateDisplay();
  renderStatsAndHistory();
});
