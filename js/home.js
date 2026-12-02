document.addEventListener('DOMContentLoaded', function () {
  var FF = window.FocusFlow;

  FF.applyTheme((FF.getData().profile && FF.getData().profile.theme) || 'atelier');
  FF.ensureAmbientCanvas();
  FF.initScrollReveal();

  // Floating navbar subtle elevation on scroll
  var homeHeader = document.getElementById('home-header');
  if (homeHeader) {
    window.addEventListener('scroll', function () {
      homeHeader.classList.toggle('scrolled', window.scrollY > 24);
    }, { passive: true });
  }

  // Mobile header navigation toggle
  var mobileToggle = document.getElementById('mobile-nav-toggle');
  var homeNav = document.getElementById('home-nav');
  if (mobileToggle && homeNav) {
    mobileToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = homeNav.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    var navLinks = homeNav.querySelectorAll('a');
    for (var i = 0; i < navLinks.length; i++) {
      navLinks[i].addEventListener('click', function () {
        homeNav.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
      });
    }
    document.addEventListener('click', function (e) {
      if (homeNav.classList.contains('open') && !homeNav.contains(e.target) && e.target !== mobileToggle) {
        homeNav.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && homeNav.classList.contains('open')) {
        homeNav.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Animated hero counters
  var counters = document.querySelectorAll('[data-counter]');
  for (var c = 0; c < counters.length; c++) {
    var targetVal = Number(counters[c].getAttribute('data-counter')) || 0;
    var suffix = counters[c].getAttribute('data-suffix') || '';
    FF.animateCounter(counters[c], targetVal, suffix, 0);
  }

  // Hero Interactive Pomodoro Preview
  var heroSecondsTotal = 25 * 60;
  var heroSecondsLeft = heroSecondsTotal;
  var heroInterval = null;
  var heroTimeEl = document.getElementById('hero-time-display');
  var heroRingEl = document.getElementById('hero-ring-progress');
  var heroToggleBtn = document.getElementById('hero-timer-toggle');
  var heroResetBtn = document.getElementById('hero-timer-reset');
  var heroModeLabel = document.getElementById('hero-timer-mode-label');
  var heroSessionSub = document.getElementById('hero-session-sub');
  var heroCircumference = 2 * Math.PI * 64;

  if (heroRingEl) {
    heroRingEl.style.strokeDasharray = String(heroCircumference);
    heroRingEl.style.strokeDashoffset = '0';
  }

  function renderHeroTimer() {
    if (heroTimeEl) {
      heroTimeEl.textContent = FF.formatTime(heroSecondsLeft);
    }
    if (heroRingEl) {
      var progress = (heroSecondsTotal - heroSecondsLeft) / heroSecondsTotal;
      heroRingEl.style.strokeDashoffset = String(heroCircumference * progress);
    }
  }

  var heroCardEl = document.querySelector('.hero-timer-card');

  function stopHeroTimer() {
    if (heroInterval) {
      clearInterval(heroInterval);
      heroInterval = null;
    }
    if (heroToggleBtn) heroToggleBtn.textContent = 'Start';
    if (heroCardEl) heroCardEl.classList.remove('is-running');
  }

  if (heroToggleBtn) {
    heroToggleBtn.addEventListener('click', function () {
      if (heroInterval) {
        stopHeroTimer();
      } else {
        heroToggleBtn.textContent = 'Pause';
        if (heroCardEl) heroCardEl.classList.add('is-running');
        var heroEndTime = Date.now() + heroSecondsLeft * 1000;
        heroInterval = setInterval(function () {
          var remaining = Math.max(0, Math.ceil((heroEndTime - Date.now()) / 1000));
          heroSecondsLeft = remaining;
          renderHeroTimer();
          if (remaining <= 0) {
            stopHeroTimer();
            FF.triggerCelebration(heroCardEl);
            FF.showToast('Hero preview sprint complete!', 'mint');
          }
        }, 250);
      }
    });
  }

  if (heroResetBtn) {
    heroResetBtn.addEventListener('click', function () {
      stopHeroTimer();
      heroSecondsLeft = heroSecondsTotal;
      renderHeroTimer();
    });
  }

  var heroModeBtns = document.querySelectorAll('[data-hero-mode]');
  for (var hm = 0; hm < heroModeBtns.length; hm++) {
    heroModeBtns[hm].addEventListener('click', function () {
      stopHeroTimer();
      for (var k = 0; k < heroModeBtns.length; k++) {
        heroModeBtns[k].classList.remove('active');
      }
      this.classList.add('active');
      var mode = this.getAttribute('data-hero-mode');
      if (mode === 'break') {
        heroSecondsTotal = 5 * 60;
        if (heroModeLabel) heroModeLabel.textContent = 'Short Break';
        if (heroSessionSub) heroSessionSub.textContent = 'Rest · 5 min';
        if (heroRingEl) heroRingEl.style.stroke = 'var(--coral)';
      } else if (mode === 'recall') {
        heroSecondsTotal = 15 * 60;
        if (heroModeLabel) heroModeLabel.textContent = 'Active Recall';
        if (heroSessionSub) heroSessionSub.textContent = 'Flashcards · 15m';
        if (heroRingEl) heroRingEl.style.stroke = 'var(--mint)';
      } else {
        heroSecondsTotal = 25 * 60;
        if (heroModeLabel) heroModeLabel.textContent = 'Deep Focus';
        if (heroSessionSub) heroSessionSub.textContent = 'Session 01';
        if (heroRingEl) heroRingEl.style.stroke = 'var(--violet)';
      }
      heroSecondsLeft = heroSecondsTotal;
      renderHeroTimer();
    });
  }

  // 2. Smart Study Planner Preview
  var plannerSamples = {
    mon: {
      title: 'Monday Study Schedule',
      hours: '3.2 hrs planned',
      items: [
        { time: '09:00', title: 'Eigenvalue Proofs & Set 6', subject: 'Mathematics', duration: '60m', color: '#4353FF' },
        { time: '14:00', title: 'AVL Tree Rotations Lab', subject: 'Computer Science', duration: '90m', color: '#7C3AED' },
        { time: '17:30', title: 'Wave Optics Summary', subject: 'Physics', duration: '45m', color: '#0EA586' }
      ]
    },
    wed: {
      title: 'Wednesday Study Schedule',
      hours: '2.8 hrs planned',
      items: [
        { time: '10:00', title: 'Async JS Fetch Patterns', subject: 'Programming', duration: '60m', color: '#F59E0B' },
        { time: '13:30', title: 'Thermodynamics Quiz Review', subject: 'Chemistry', duration: '50m', color: '#0891B2' },
        { time: '16:30', title: 'Seminar Essay Outline', subject: 'English', duration: '60m', color: '#F25F5C' }
      ]
    },
    fri: {
      title: 'Friday Study Schedule',
      hours: '3.0 hrs planned',
      items: [
        { time: '09:30', title: 'Full Practice Exam Simulation', subject: 'Mathematics', duration: '90m', color: '#4353FF' },
        { time: '15:00', title: 'Electromagnetism Lab Graphs', subject: 'Physics', duration: '45m', color: '#0EA586' },
        { time: '18:00', title: 'Weekly Flashcard Consolidation', subject: 'Computer Science', duration: '45m', color: '#7C3AED' }
      ]
    }
  };

  function renderPlannerPreview(dayKey) {
    var payload = plannerSamples[dayKey] || plannerSamples.mon;
    var titleEl = document.getElementById('home-planner-day-title');
    var hoursEl = document.getElementById('home-planner-hours');
    var listEl = document.getElementById('home-planner-list');
    if (titleEl) titleEl.textContent = payload.title;
    if (hoursEl) hoursEl.textContent = payload.hours;
    if (!listEl) return;

    listEl.innerHTML = '';
    for (var i = 0; i < payload.items.length; i++) {
      var item = payload.items[i];
      var row = document.createElement('div');
      row.className = 'preview-session-item';
      row.innerHTML =
        '<div class="preview-session-left">' +
          '<span class="subject-swatch" style="background-color:' + item.color + '; width: 10px; height: 32px;"></span>' +
          '<div>' +
            '<h4>' + FF.escapeHTML(item.title) + '</h4>' +
            '<p>' + FF.escapeHTML(item.subject) + ' · ' + item.time + '</p>' +
          '</div>' +
        '</div>' +
        '<span class="mono-num" style="font-size:13px; color: var(--lavender);">' + item.duration + '</span>';
      listEl.appendChild(row);
    }
  }

  var plannerTabs = document.querySelectorAll('#home-planner-tabs .filter-btn');
  for (var pt = 0; pt < plannerTabs.length; pt++) {
    plannerTabs[pt].addEventListener('click', function () {
      for (var k = 0; k < plannerTabs.length; k++) plannerTabs[k].classList.remove('active');
      this.classList.add('active');
      renderPlannerPreview(this.getAttribute('data-day'));
    });
  }
  renderPlannerPreview('mon');

  // 1B. Interactive Exam Syllabus Divider Demo
  var sylDemoCourses = {
    linalg: {
      title: 'Linear Algebra Midterm Plan',
      topics: [
        { name: 'Gaussian Elimination & Row Reduction', estMinutes: 35 },
        { name: 'Vector Spaces & Subspaces', estMinutes: 40 },
        { name: 'Linear Independence & Basis', estMinutes: 45 },
        { name: 'Matrix Transformations & Kernel', estMinutes: 45 },
        { name: 'Determinants & Cramer’s Rule', estMinutes: 35 },
        { name: 'Eigenvalues & Characteristic Eqns', estMinutes: 50 },
        { name: 'Diagonalization & Spectral Theorem', estMinutes: 50 },
        { name: 'Orthogonal Projections & Gram-Schmidt', estMinutes: 45 }
      ]
    },
    algo: {
      title: 'Data Structures & Algorithms Plan',
      topics: [
        { name: 'Asymptotic Complexity & Recurrences', estMinutes: 40 },
        { name: 'AVL Trees & Rotations', estMinutes: 50 },
        { name: 'Binary Heaps & Priority Queues', estMinutes: 40 },
        { name: 'Graph Traversals (BFS & DFS)', estMinutes: 45 },
        { name: 'Dijkstra & Bellman-Ford Shortest Paths', estMinutes: 55 },
        { name: 'Dynamic Programming Patterns', estMinutes: 60 }
      ]
    },
    chem: {
      title: 'Organic Chemistry Revision Plan',
      topics: [
        { name: 'Hybridization & Resonance Structures', estMinutes: 35 },
        { name: 'Stereochemistry & Chirality', estMinutes: 45 },
        { name: 'SN1 vs SN2 Substitution Pathways', estMinutes: 45 },
        { name: 'E1 & E2 Elimination Reactions', estMinutes: 40 },
        { name: 'Alkene Addition Mechanisms', estMinutes: 40 },
        { name: 'Alcohols & Ethers Synthesis', estMinutes: 35 },
        { name: 'Carbonyl Aldehyde & Ketone Reactions', estMinutes: 50 },
        { name: 'Carboxylic Acid Derivatives', estMinutes: 45 },
        { name: 'IR & NMR Spectroscopy Practice', estMinutes: 45 }
      ]
    }
  };
  var activeSylKey = 'linalg';
  var sylDaysSlider = document.getElementById('home-syl-days-range');
  var sylDaysLabel = document.getElementById('home-syl-days-val');

  function renderHomeSyllabusDemo() {
    var listEl = document.getElementById('home-syl-split-list');
    var titleEl = document.getElementById('home-syl-title');
    var sumEl = document.getElementById('home-syl-summary');
    if (!listEl || !sylDaysSlider) return;

    var days = Number(sylDaysSlider.value) || 4;
    if (sylDaysLabel) sylDaysLabel.textContent = days + ' days';
    var course = sylDemoCourses[activeSylKey] || sylDemoCourses.linalg;
    if (titleEl) titleEl.textContent = course.title;

    var today = FF.getTodayISO();
    var mockSyl = {
      examDate: FF.addDaysISO(today, days),
      topics: course.topics.map(function (t, i) {
        return { id: 'h_' + i, name: t.name, estMinutes: t.estMinutes, done: false };
      })
    };
    var buckets = FF.divideSyllabusTopics(mockSyl, today);
    var avgPerDay = Math.ceil(course.topics.length / days);
    if (sumEl) {
      sumEl.textContent = course.topics.length + ' chapters divided across ' + days + ' days · ~' + avgPerDay + ' chapters/day';
    }

    listEl.innerHTML = '';
    var maxShow = Math.min(buckets.length, 4);
    for (var b = 0; b < maxShow; b++) {
      var bucket = buckets[b];
      var names = bucket.topics.map(function (tp) { return tp.name; }).join(', ');
      var row = document.createElement('div');
      row.className = 'syl-day-row';
      row.innerHTML =
        '<div>' +
          '<strong>' + FF.escapeHTML(bucket.dayLabel) + ' · ' + bucket.topics.length + (bucket.topics.length === 1 ? ' chapter' : ' chapters') + '</strong>' +
          '<span>' + FF.escapeHTML(names) + '</span>' +
        '</div>' +
        '<span class="mono-num" style="font-size:12px; color:var(--violet); white-space:nowrap;">' + bucket.pomodoroCount + ' Pomodoros</span>';
      listEl.appendChild(row);
    }
    if (buckets.length > maxShow) {
      var more = document.createElement('div');
      more.className = 'meta-line';
      more.style.justifyContent = 'center';
      more.textContent = '+ ' + (buckets.length - maxShow) + ' more study days generated in full Syllabus Divider';
      listEl.appendChild(more);
    }
  }

  var sylPresetBtns = document.querySelectorAll('#home-syl-presets .filter-btn');
  for (var sp = 0; sp < sylPresetBtns.length; sp++) {
    sylPresetBtns[sp].addEventListener('click', function () {
      for (var k = 0; k < sylPresetBtns.length; k++) sylPresetBtns[k].classList.remove('active');
      this.classList.add('active');
      activeSylKey = this.getAttribute('data-syl');
      renderHomeSyllabusDemo();
    });
  }
  if (sylDaysSlider) {
    sylDaysSlider.addEventListener('input', renderHomeSyllabusDemo);
    renderHomeSyllabusDemo();
  }

  // 3. Sandbox Pomodoro Demo
  var demoTotal = 25 * 60;
  var demoLeft = demoTotal;
  var demoLabel = 'Focus';
  var demoInterval = null;
  var demoClockEl = document.getElementById('demo-clock');
  var demoStatusEl = document.getElementById('demo-status');
  var demoBarEl = document.getElementById('demo-progress-bar');

  function updateDemoUI() {
    if (demoClockEl) demoClockEl.textContent = FF.formatTime(demoLeft);
    if (demoBarEl) {
      var pct = Math.round(((demoTotal - demoLeft) / demoTotal) * 100);
      demoBarEl.style.width = pct + '%';
    }
  }

  function stopDemo() {
    if (demoInterval) {
      clearInterval(demoInterval);
      demoInterval = null;
    }
  }

  var demoPresetBtns = document.querySelectorAll('[data-demo-mins]');
  for (var dp = 0; dp < demoPresetBtns.length; dp++) {
    demoPresetBtns[dp].addEventListener('click', function () {
      stopDemo();
      for (var k = 0; k < demoPresetBtns.length; k++) demoPresetBtns[k].classList.remove('active');
      this.classList.add('active');
      demoTotal = Number(this.getAttribute('data-demo-mins')) * 60;
      demoLeft = demoTotal;
      demoLabel = this.getAttribute('data-demo-label');
      if (demoStatusEl) demoStatusEl.textContent = 'Ready to start ' + demoLabel + ' cycle';
      updateDemoUI();
    });
  }

  var demoStartBtn = document.getElementById('demo-start-btn');
  var demoPauseBtn = document.getElementById('demo-pause-btn');
  var demoResetBtn = document.getElementById('demo-reset-btn');

  if (demoStartBtn) {
    demoStartBtn.addEventListener('click', function () {
      if (demoInterval) return;
      if (demoStatusEl) demoStatusEl.textContent = demoLabel + ' cycle running...';
      demoInterval = setInterval(function () {
        if (demoLeft > 0) {
          demoLeft -= 1;
          updateDemoUI();
        } else {
          stopDemo();
          if (demoStatusEl) demoStatusEl.textContent = demoLabel + ' cycle completed!';
          FF.triggerCelebration(demoClockEl);
          FF.showToast(demoLabel + ' demo cycle completed!', 'mint');
        }
      }, 1000);
    });
  }

  if (demoPauseBtn) {
    demoPauseBtn.addEventListener('click', function () {
      stopDemo();
      if (demoStatusEl) demoStatusEl.textContent = demoLabel + ' paused';
    });
  }

  if (demoResetBtn) {
    demoResetBtn.addEventListener('click', function () {
      stopDemo();
      demoLeft = demoTotal;
      if (demoStatusEl) demoStatusEl.textContent = 'Ready to start ' + demoLabel + ' cycle';
      updateDemoUI();
    });
  }

  // 4. Interactive Task Showcase
  var demoTasks = [
    { title: 'Finish Linear Algebra Problem Set 6', meta: 'Mathematics · High Priority', done: false },
    { title: 'Build Async Fetch Error Wrapper', meta: 'Programming · Due Today', done: true },
    { title: 'Implement Binary Search Tree Balancer', meta: 'Computer Science · Tomorrow', done: false },
    { title: 'Electromagnetism Lab Report Draft', meta: 'Physics · In 2 Days', done: false }
  ];

  function renderHomeTasks() {
    var listEl = document.getElementById('home-demo-tasks');
    var labelEl = document.getElementById('home-task-progress-label');
    var barEl = document.getElementById('home-task-progress-bar');
    if (!listEl) return;

    listEl.innerHTML = '';
    var doneCount = 0;
    for (var i = 0; i < demoTasks.length; i++) {
      if (demoTasks[i].done) doneCount += 1;
      (function (idx) {
        var t = demoTasks[idx];
        var row = document.createElement('div');
        row.className = 'demo-task-row';

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'demo-task-check' + (t.done ? ' done' : '');
        btn.innerHTML = '<span class="check-box-ui">' + (t.done ? '✓' : '') + '</span><span>' + FF.escapeHTML(t.title) + '</span>';
        btn.addEventListener('click', function () {
          demoTasks[idx].done = !demoTasks[idx].done;
          var isNowDone = demoTasks[idx].done;
          if (isNowDone) {
            FF.triggerCelebration(btn);
          }
          renderHomeTasks();
          if (isNowDone) {
            var rows = document.querySelectorAll('.demo-task-row');
            if (rows[idx]) rows[idx].classList.add('just-completed');
            FF.showToast('Task checked off!', 'mint');
          }
        });

        var meta = document.createElement('span');
        meta.style.fontSize = '12px';
        meta.style.color = 'var(--text-muted)';
        meta.textContent = t.meta.split(' · ')[0];

        row.appendChild(btn);
        row.appendChild(meta);
        listEl.appendChild(row);
      })(i);
    }

    var pct = Math.round((doneCount / demoTasks.length) * 100);
    if (labelEl) labelEl.textContent = doneCount + ' / ' + demoTasks.length + ' Done';
    if (barEl) barEl.style.width = pct + '%';
  }
  renderHomeTasks();

  // 5. Weekly Chart Preview (with smooth bar growth)
  var weeklyPreviewData = [
    { day: 'Mon', hrs: 3.1 },
    { day: 'Tue', hrs: 2.6 },
    { day: 'Wed', hrs: 3.8 },
    { day: 'Thu', hrs: 4.6 },
    { day: 'Fri', hrs: 3.4 },
    { day: 'Sat', hrs: 2.7 },
    { day: 'Sun', hrs: 2.2 }
  ];
  var chartEl = document.getElementById('home-weekly-chart');
  if (chartEl) {
    for (var w = 0; w < weeklyPreviewData.length; w++) {
      var item = weeklyPreviewData[w];
      var pct = Math.round((item.hrs / 5) * 100);
      var col = document.createElement('div');
      col.className = 'mini-bar-col';
      col.innerHTML =
        '<span class="mini-bar-val mono-num">' + item.hrs + 'h</span>' +
        '<div class="mini-bar-track"><div class="mini-bar-fill" data-target-height="' + pct + '%" style="height: 0%;"></div></div>' +
        '<span class="mini-bar-day">' + item.day + '</span>';
      chartEl.appendChild(col);
    }
    setTimeout(function () {
      var fills = chartEl.querySelectorAll('.mini-bar-fill');
      for (var fi = 0; fi < fills.length; fi++) {
        fills[fi].style.height = fills[fi].getAttribute('data-target-height');
      }
    }, 180);
  }

  // 6. Habit Tracking Preview
  var previewHabits = [
    { name: 'Study for 2 hours', days: [true, true, true, true, false, false, false] },
    { name: 'Practice programming', days: [true, true, false, true, true, false, false] },
    { name: 'Read 10 pages', days: [true, true, true, false, true, false, false] },
    { name: 'Revise previous topics', days: [true, false, true, true, false, false, false] }
  ];

  function renderHabitPreview() {
    var container = document.getElementById('home-habit-preview');
    if (!container) return;
    container.innerHTML = '';

    for (var h = 0; h < previewHabits.length; h++) {
      (function (habitIdx) {
        var habit = previewHabits[habitIdx];
        var row = document.createElement('div');
        row.className = 'preview-habit-row';

        var title = document.createElement('span');
        title.className = 'preview-habit-name';
        title.textContent = habit.name;
        row.appendChild(title);

        var dotsWrap = document.createElement('div');
        dotsWrap.className = 'preview-habit-dots';
        var dayLetters = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
        for (var d = 0; d < 7; d++) {
          (function (dayIdx) {
            var cell = document.createElement('button');
            cell.type = 'button';
            cell.className = 'habit-cell-btn' + (habit.days[dayIdx] ? ' checked' : '');
            cell.setAttribute('aria-label', habit.name + ' ' + dayLetters[dayIdx]);
            cell.textContent = habit.days[dayIdx] ? '✓' : dayLetters[dayIdx];
            cell.addEventListener('click', function () {
              previewHabits[habitIdx].days[dayIdx] = !previewHabits[habitIdx].days[dayIdx];
              if (previewHabits[habitIdx].days[dayIdx]) {
                FF.triggerCelebration(cell);
              }
              renderHabitPreview();
            });
            dotsWrap.appendChild(cell);
          })(d);
        }
        row.appendChild(dotsWrap);
        container.appendChild(row);
      })(h);
    }
  }
  renderHabitPreview();

  // 10. FAQ Accordion
  var faqButtons = document.querySelectorAll('.faq-question');
  for (var f = 0; f < faqButtons.length; f++) {
    faqButtons[f].addEventListener('click', function () {
      var expanded = this.getAttribute('aria-expanded') === 'true';
      this.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      var answer = this.nextElementSibling;
      if (answer) {
        answer.classList.toggle('open', !expanded);
      }
    });
  }

  // Login Modal
  var loginModal = FF.wireModal('login-modal');
  var openLoginBtn = document.getElementById('open-login-btn');
  var loginForm = document.getElementById('login-form');

  if (openLoginBtn && loginModal) {
    openLoginBtn.addEventListener('click', function () {
      var data = FF.getData();
      document.getElementById('login-name').value = data.profile.name || '';
      document.getElementById('login-email').value = data.profile.email || '';
      document.getElementById('login-major').value = data.profile.major || '';
      FF.openModal(loginModal);
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameVal = document.getElementById('login-name').value.trim();
      var emailVal = document.getElementById('login-email').value.trim();
      var majorVal = document.getElementById('login-major').value.trim();
      if (!nameVal || !emailVal) return;

      var data = FF.getData();
      data.profile.name = nameVal;
      data.profile.email = emailVal;
      if (majorVal) data.profile.major = majorVal;
      FF.addActivity(data, 'Signed into student workspace as ' + nameVal, 'violet');
      FF.saveData(data);
      window.location.href = 'dashboard.html';
    });
  }
});
