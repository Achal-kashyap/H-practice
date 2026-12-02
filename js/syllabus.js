document.addEventListener('DOMContentLoaded', function () {
  var FF = window.FocusFlow;
  FF.initAppShell('syllabus');

  var selectedSyllabusId = null;
  var modal = FF.wireModal('syllabus-modal');
  var openModalBtn = document.getElementById('open-syllabus-modal-btn');
  var loadSampleBtn = document.getElementById('load-sample-syl-btn');
  var syllabusForm = document.getElementById('syllabus-form');
  var syncTodayBtn = document.getElementById('sync-today-planner-btn');

  function getSelectedSyllabus(data) {
    var list = data.syllabi || [];
    if (list.length === 0) return null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === selectedSyllabusId) return list[i];
    }
    selectedSyllabusId = list[0].id;
    return list[0];
  }

  function renderKPIs(data) {
    var syllabi = data.syllabi || [];
    var today = FF.getTodayISO();
    var remainingCount = 0;
    var todayUnits = 0;
    var nextExam = null;
    var minDays = 9999;

    for (var i = 0; i < syllabi.length; i++) {
      var syl = syllabi[i];
      var days = FF.getDaysUntilExam(syl.examDate, today);
      if (days < minDays) {
        minDays = days;
        nextExam = syl;
      }
      for (var t = 0; t < (syl.topics || []).length; t++) {
        if (!syl.topics[t].done) remainingCount += 1;
      }
      var buckets = FF.divideSyllabusTopics(syl, today);
      if (buckets.length > 0 && buckets[0].dateISO === today) {
        todayUnits += buckets[0].topics.length;
      }
    }

    document.getElementById('syl-count').textContent = String(syllabi.length);
    document.getElementById('syl-remaining').textContent = String(remainingCount);
    document.getElementById('syl-today-load').textContent = todayUnits + (todayUnits === 1 ? ' unit' : ' units');

    var nextDaysEl = document.getElementById('syl-next-days');
    var nextNameEl = document.getElementById('syl-next-name');
    if (nextExam) {
      nextDaysEl.textContent = minDays === 0 ? 'Today' : minDays + (minDays === 1 ? ' day' : ' days');
      nextNameEl.textContent = nextExam.title;
    } else {
      nextDaysEl.textContent = '--';
      nextNameEl.textContent = 'Add an exam to track countdown';
    }
  }

  function renderDivisionPanel(data) {
    var syl = getSelectedSyllabus(data);
    var titleEl = document.getElementById('division-selected-title');
    var container = document.getElementById('division-buckets-container');

    if (!syl) {
      titleEl.textContent = 'No Exam Selected';
      container.innerHTML = '<div class="empty-state"><h3>No active syllabus</h3><p>Add an exam syllabus to auto-divide chapters across days left.</p></div>';
      if (syncTodayBtn) syncTodayBtn.disabled = true;
      return;
    }

    titleEl.textContent = syl.title;
    var buckets = FF.divideSyllabusTopics(syl, FF.getTodayISO());
    container.innerHTML = '';

    if (buckets.length === 0) {
      container.innerHTML = '<div class="empty-state"><h3>All syllabus topics mastered</h3><p>Every chapter in this syllabus is checked off. Great work!</p></div>';
      if (syncTodayBtn) syncTodayBtn.disabled = true;
      return;
    }

    if (syncTodayBtn) syncTodayBtn.disabled = false;

    for (var i = 0; i < buckets.length; i++) {
      var b = buckets[i];
      var card = document.createElement('div');
      card.className = 'division-day-card' + (b.dayLabel === 'Today' ? ' is-today' : '');

      var topicsHtml = '';
      for (var t = 0; t < b.topics.length; t++) {
        topicsHtml += '<li>' + FF.escapeHTML(b.topics[t].name) + ' <span class="mono-num" style="color:var(--text-muted);">(' + b.topics[t].estMinutes + 'm)</span></li>';
      }

      card.innerHTML =
        '<div class="division-day-top">' +
          '<strong>' + FF.escapeHTML(b.dayLabel) + '</strong>' +
          '<span class="mono-num" style="font-size:12px; color:var(--violet);">' + b.estimatedMinutes + 'm · ' + b.pomodoroCount + ' Pomodoros</span>' +
        '</div>' +
        '<ul class="division-day-topics">' + topicsHtml + '</ul>';

      container.appendChild(card);
    }
  }

  function renderSyllabi() {
    var data = FF.getData();
    var listEl = document.getElementById('syllabus-list');
    var syllabi = data.syllabi || [];

    renderKPIs(data);
    var selected = getSelectedSyllabus(data);
    renderDivisionPanel(data);

    listEl.innerHTML = '';
    if (syllabi.length === 0) {
      listEl.innerHTML = '<div class="empty-state"><h3>No exam syllabi yet</h3><p>Click “+ Add Exam Syllabus” to split chapters evenly before exam day.</p></div>';
      return;
    }

    var today = FF.getTodayISO();
    for (var i = 0; i < syllabi.length; i++) {
      (function (syl) {
        var prog = FF.calculateSyllabusProgress(syl);
        var daysLeft = FF.getDaysUntilExam(syl.examDate, today);
        var color = FF.getSubjectColor(syl.subject);

        var card = document.createElement('article');
        card.className = 'surface-card exam-card' + (selected && selected.id === syl.id ? ' selected' : '');
        card.addEventListener('click', function (e) {
          if (e.target.closest('button')) return;
          selectedSyllabusId = syl.id;
          renderSyllabi();
        });

        var head = document.createElement('div');
        head.className = 'exam-card-head';
        head.innerHTML =
          '<div>' +
            '<span class="subject-tag"><span class="subject-swatch" style="background-color:' + color + ';"></span>' + FF.escapeHTML(syl.subject) + '</span>' +
            '<h2 class="exam-card-title">' + FF.escapeHTML(syl.title) + '</h2>' +
            '<span class="meta-line">Exam Date: ' + FF.formatReadableDate(syl.examDate) + '</span>' +
          '</div>' +
          '<span class="countdown-chip' + (daysLeft > 5 ? ' calm' : '') + '">' + (daysLeft === 0 ? 'Exam Today' : daysLeft + ' days left') + '</span>';
        card.appendChild(head);

        var progRow = document.createElement('div');
        progRow.className = 'exam-progress-row';
        progRow.innerHTML =
          '<span>Syllabus Completion</span>' +
          '<strong class="mono-num">' + prog.completed + ' / ' + prog.total + ' (' + prog.percentage + '%)</strong>';
        card.appendChild(progRow);

        var track = document.createElement('div');
        track.className = 'progress-track';
        track.innerHTML = '<div class="progress-fill" style="width:' + prog.percentage + '%;"></div>';
        card.appendChild(track);

        var topicsWrap = document.createElement('div');
        topicsWrap.className = 'exam-topics-list';
        for (var t = 0; t < syl.topics.length; t++) {
          (function (topic) {
            var row = document.createElement('div');
            row.className = 'topic-row';

            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'topic-check-btn' + (topic.done ? ' done' : '');
            btn.innerHTML = '<span class="topic-box">' + (topic.done ? '✓' : '') + '</span><span>' + FF.escapeHTML(topic.name) + '</span>';
            btn.addEventListener('click', function () {
              var fresh = FF.getData();
              var becameDone = false;
              for (var si = 0; si < fresh.syllabi.length; si++) {
                if (fresh.syllabi[si].id === syl.id) {
                  for (var ti = 0; ti < fresh.syllabi[si].topics.length; ti++) {
                    if (fresh.syllabi[si].topics[ti].id === topic.id) {
                      fresh.syllabi[si].topics[ti].done = !fresh.syllabi[si].topics[ti].done;
                      if (fresh.syllabi[si].topics[ti].done) {
                        becameDone = true;
                        FF.addActivity(fresh, 'Mastered syllabus unit: ' + topic.name, 'mint');
                      }
                    }
                  }
                }
              }
              if (becameDone) FF.triggerCelebration(btn);
              FF.saveData(fresh);
              selectedSyllabusId = syl.id;
              renderSyllabi();
            });

            var mins = document.createElement('span');
            mins.className = 'topic-mins mono-num';
            mins.textContent = topic.estMinutes + 'm';

            row.appendChild(btn);
            row.appendChild(mins);
            topicsWrap.appendChild(row);
          })(syl.topics[t]);
        }
        card.appendChild(topicsWrap);

        var footer = document.createElement('div');
        footer.className = 'exam-card-footer';

        var viewBtn = document.createElement('button');
        viewBtn.type = 'button';
        viewBtn.className = 'btn btn-secondary btn-sm';
        viewBtn.textContent = 'View Daily Division';
        viewBtn.addEventListener('click', function () {
          selectedSyllabusId = syl.id;
          renderSyllabi();
        });

        var delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn btn-coral btn-sm';
        delBtn.textContent = 'Remove';
        delBtn.addEventListener('click', function () {
          var fresh = FF.getData();
          fresh.syllabi = fresh.syllabi.filter(function (item) { return item.id !== syl.id; });
          if (selectedSyllabusId === syl.id) selectedSyllabusId = null;
          FF.saveData(fresh);
          renderSyllabi();
          FF.showToast('Removed exam syllabus', 'coral');
        });

        footer.appendChild(viewBtn);
        footer.appendChild(delBtn);
        card.appendChild(footer);

        listEl.appendChild(card);
      })(syllabi[i]);
    }
  }

  if (openModalBtn && modal) {
    openModalBtn.addEventListener('click', function () {
      document.getElementById('syl-date').value = FF.addDaysISO(FF.getTodayISO(), 6);
      FF.openModal(modal);
    });
  }

  if (loadSampleBtn) {
    loadSampleBtn.addEventListener('click', function () {
      document.getElementById('syl-title').value = 'Operating Systems Midterm';
      document.getElementById('syl-subject').value = 'Computer Science';
      document.getElementById('syl-topics').value =
        'CPU Process Scheduling\nThreads & Synchronization\nDeadlocks & Banker Algorithm\nPaging & Virtual Memory\nDisk & File Systems\nPast Paper Practice';
    });
  }

  if (syllabusForm) {
    syllabusForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var title = document.getElementById('syl-title').value.trim();
      var subject = document.getElementById('syl-subject').value;
      var examDate = document.getElementById('syl-date').value;
      var rawTopics = document.getElementById('syl-topics').value;
      if (!title || !examDate || !rawTopics.trim()) return;

      var lines = rawTopics.split(/[\n,]+/);
      var topics = [];
      for (var i = 0; i < lines.length; i++) {
        var name = lines[i].trim();
        if (name) {
          topics.push({
            id: 'tp_' + Date.now() + '_' + i,
            name: name,
            estMinutes: 45,
            done: false
          });
        }
      }
      if (topics.length === 0) return;

      var data = FF.getData();
      var newSyl = {
        id: 'syl_' + Date.now(),
        title: title,
        subject: subject,
        examDate: examDate,
        dailyTargetMinutes: 90,
        topics: topics
      };
      data.syllabi.unshift(newSyl);
      selectedSyllabusId = newSyl.id;
      FF.addActivity(data, 'Divided syllabus for ' + title + ' (' + topics.length + ' topics)', 'violet');
      FF.saveData(data);
      FF.closeModal(modal);
      syllabusForm.reset();
      renderSyllabi();
      FF.showToast('Syllabus divided across days remaining!', 'mint');
    });
  }

  if (syncTodayBtn) {
    syncTodayBtn.addEventListener('click', function () {
      var data = FF.getData();
      var syl = getSelectedSyllabus(data);
      if (!syl) return;
      var today = FF.getTodayISO();
      var buckets = FF.divideSyllabusTopics(syl, today);
      if (buckets.length === 0) return;

      var todayBucket = buckets[0];
      var added = 0;
      for (var i = 0; i < todayBucket.topics.length; i++) {
        var tp = todayBucket.topics[i];
        var sessionTitle = syl.title + ': ' + tp.name;
        var exists = false;
        for (var s = 0; s < data.sessions.length; s++) {
          if (data.sessions[s].title === sessionTitle && data.sessions[s].date === today) {
            exists = true;
            break;
          }
        }
        if (!exists) {
          data.sessions.push({
            id: 's_' + Date.now() + '_' + i,
            title: sessionTitle,
            subject: syl.subject,
            date: today,
            startTime: i === 0 ? '16:00' : '18:00',
            duration: tp.estMinutes || 45,
            priority: 'high',
            description: 'Auto-divided from Exam Syllabus Divider.',
            completed: false
          });
          added += 1;
        }
      }

      if (added > 0) {
        FF.addActivity(data, 'Synced ' + added + ' exam syllabus unit(s) to today’s Study Planner', 'mint');
        FF.saveData(data);
        FF.showToast('Added ' + added + ' syllabus unit(s) to today’s Study Planner!', 'mint');
      } else {
        FF.showToast('Today’s divided syllabus units are already on your planner.', 'violet');
      }
    });
  }

  renderSyllabi();
});
