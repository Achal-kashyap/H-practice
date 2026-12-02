document.addEventListener('DOMContentLoaded', function () {
  var FF = window.FocusFlow;
  FF.initAppShell('dashboard');

  function renderDashboard() {
    var data = FF.getData();
    var summary = FF.calculateAnalyticsSummary(data);
    var today = FF.getTodayISO();

    // Header date & personalized greeting
    var dateEl = document.getElementById('dash-current-date');
    var greetEl = document.getElementById('dash-greeting');
    var goalSubEl = document.getElementById('dash-academic-goal');
    if (dateEl) {
      dateEl.textContent = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      });
    }
    var firstName = (data.profile.name || 'Student').split(' ')[0];
    if (greetEl) greetEl.textContent = 'Welcome back, ' + firstName;
    if (goalSubEl) goalSubEl.textContent = data.profile.academicGoal || 'Stay focused on your daily study plan.';

    // Daily goal bar
    var targetHours = Number(data.profile.dailyStudyTargetHours) || 4.5;
    var todayHours = summary.todayStudyMinutes / 60;
    var goalPct = Math.min(100, Math.round((todayHours / targetHours) * 100));
    var goalFractionEl = document.getElementById('dash-goal-fraction');
    var goalBarEl = document.getElementById('dash-goal-bar');
    if (goalFractionEl) goalFractionEl.textContent = todayHours.toFixed(1) + ' / ' + targetHours.toFixed(1) + 'h';
    if (goalBarEl) goalBarEl.style.width = goalPct + '%';

    // KPI Cards
    document.getElementById('kpi-total-hours').textContent = summary.totalHoursLabel;
    document.getElementById('kpi-today-minutes').textContent = summary.todayStudyMinutes + ' min logged today';
    document.getElementById('kpi-completed-tasks').textContent = summary.completedTasks + ' / ' + summary.totalTasks;
    document.getElementById('kpi-task-rate').textContent = summary.taskCompletionRate + '% completion rate';
    document.getElementById('kpi-streak').textContent = summary.streakDays + ' days';
    document.getElementById('kpi-score').textContent = summary.productivityScore + '/100';

    // Recommended Next Task
    var recTask = FF.getRecommendedNextTask(data.tasks);
    var recTitleEl = document.getElementById('rec-task-title');
    var recDescEl = document.getElementById('rec-task-desc');
    var recMetaEl = document.getElementById('rec-task-meta');
    var recCompleteBtn = document.getElementById('rec-complete-btn');

    if (recTask) {
      recTitleEl.textContent = recTask.title;
      recDescEl.textContent = recTask.description || 'Scheduled study deliverable.';
      recMetaEl.innerHTML =
        '<span class="subject-tag"><span class="subject-swatch" style="background-color:' + FF.getSubjectColor(recTask.subject) + '"></span>' + FF.escapeHTML(recTask.subject) + '</span>' +
        '<span class="meta-sep">·</span>' +
        '<span>Priority: ' + FF.escapeHTML(recTask.priority) + '</span>' +
        '<span class="meta-sep">·</span>' +
        '<span>Due ' + FF.formatReadableDate(recTask.dueDate) + '</span>';
      recCompleteBtn.style.display = 'inline-flex';
      recCompleteBtn.onclick = function () {
        for (var i = 0; i < data.tasks.length; i++) {
          if (data.tasks[i].id === recTask.id) {
            data.tasks[i].completed = true;
            break;
          }
        }
        FF.addActivity(data, 'Completed task: ' + recTask.title, 'mint');
        FF.saveData(data);
        FF.showToast('Task marked completed!', 'mint');
        renderDashboard();
      };
    } else {
      recTitleEl.textContent = 'All current tasks completed';
      recDescEl.textContent = 'Great momentum! Add a new assignment or start a review session.';
      recMetaEl.textContent = '0 pending tasks remaining';
      recCompleteBtn.style.display = 'none';
    }

    // Today's Schedule
    var sortedSessions = FF.sortPlannerSessions(data.sessions);
    var todayContainer = document.getElementById('dash-today-schedule');
    var upcomingContainer = document.getElementById('dash-upcoming-list');
    var todaySessions = [];
    var upcomingSessions = [];

    for (var s = 0; s < sortedSessions.length; s++) {
      var sess = sortedSessions[s];
      if (sess.date === today) {
        todaySessions.push(sess);
      } else if (sess.date > today) {
        upcomingSessions.push(sess);
      }
    }

    if (todayContainer) {
      todayContainer.innerHTML = '';
      if (todaySessions.length === 0) {
        todayContainer.innerHTML = '<div class="empty-state"><h3>No study blocks for today</h3><p>Schedule a focused block in the Study Planner.</p><a href="planner.html" class="btn btn-primary btn-sm">Add Study Block</a></div>';
      } else {
        for (var ts = 0; ts < todaySessions.length; ts++) {
          (function (session) {
            var row = document.createElement('div');
            row.className = 'schedule-item';
            row.innerHTML =
              '<div class="schedule-item-left">' +
                '<span class="subject-swatch" style="background-color:' + FF.getSubjectColor(session.subject) + '; width:10px; height:32px;"></span>' +
                '<div class="schedule-item-info' + (session.completed ? ' completed' : '') + '">' +
                  '<h3>' + FF.escapeHTML(session.title) + '</h3>' +
                  '<div class="meta-line"><span>' + FF.escapeHTML(session.subject) + '</span><span class="meta-sep">·</span><span class="mono-num">' + session.startTime + ' (' + session.duration + 'm)</span></div>' +
                '</div>' +
              '</div>';
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'schedule-toggle-btn' + (session.completed ? ' done' : '');
            btn.textContent = session.completed ? 'Done' : 'Complete';
            btn.addEventListener('click', function () {
              session.completed = !session.completed;
              FF.addActivity(data, (session.completed ? 'Completed ' : 'Reopened ') + session.title, session.completed ? 'mint' : 'violet');
              FF.saveData(data);
              FF.showToast(session.completed ? 'Session completed!' : 'Session marked pending', session.completed ? 'mint' : 'violet');
              renderDashboard();
            });
            row.appendChild(btn);
            todayContainer.appendChild(row);
          })(todaySessions[ts]);
        }
      }
    }

    // Upcoming Sessions
    if (upcomingContainer) {
      upcomingContainer.innerHTML = '';
      var upSlice = upcomingSessions.slice(0, 4);
      if (upSlice.length === 0) {
        upcomingContainer.innerHTML = '<p style="font-size:13px; color:var(--text-secondary);">No upcoming study sessions scheduled yet.</p>';
      } else {
        for (var u = 0; u < upSlice.length; u++) {
          var up = upSlice[u];
          var uRow = document.createElement('div');
          uRow.className = 'schedule-item';
          uRow.innerHTML =
            '<div class="schedule-item-left">' +
              '<span class="subject-swatch" style="background-color:' + FF.getSubjectColor(up.subject) + '; width:8px; height:26px;"></span>' +
              '<div class="schedule-item-info">' +
                '<h3>' + FF.escapeHTML(up.title) + '</h3>' +
                '<div class="meta-line"><span>' + FF.formatReadableDate(up.date) + '</span><span class="meta-sep">·</span><span class="mono-num">' + up.startTime + '</span></div>' +
              '</div>' +
            '</div>' +
            '<span class="mono-num" style="font-size:13px; color:var(--lavender);">' + up.duration + 'm</span>';
          upcomingContainer.appendChild(uRow);
        }
      }
    }

    // Weekly Progress Chart
    var weekChart = document.getElementById('dash-week-chart');
    var weeklyTotalEl = document.getElementById('dash-weekly-total');
    if (weeklyTotalEl) weeklyTotalEl.textContent = summary.weeklyHoursLabel + ' this week';
    if (weekChart) {
      weekChart.innerHTML = '';
      var maxMins = 60;
      for (var w = 0; w < summary.weeklySeries.length; w++) {
        if (summary.weeklySeries[w].minutes > maxMins) maxMins = summary.weeklySeries[w].minutes;
      }
      for (var wc = 0; wc < summary.weeklySeries.length; wc++) {
        var dayObj = summary.weeklySeries[wc];
        var heightPct = dayObj.minutes > 0 ? Math.max(8, Math.round((dayObj.minutes / maxMins) * 100)) : 3;
        var col = document.createElement('div');
        col.className = 'week-bar-col';
        col.innerHTML =
          '<span class="week-bar-val mono-num">' + dayObj.hours + 'h</span>' +
          '<div class="week-bar-track"><div class="week-bar-fill" data-target-height="' + heightPct + '%" style="height: 0%;"></div></div>' +
          '<span class="week-bar-day">' + dayObj.label + '</span>';
        weekChart.appendChild(col);
      }
      setTimeout(function () {
        var fills = weekChart.querySelectorAll('.week-bar-fill');
        for (var fi = 0; fi < fills.length; fi++) {
          fills[fi].style.height = fills[fi].getAttribute('data-target-height');
        }
      }, 60);
    }

    // Recent Activities
    var actList = document.getElementById('dash-activity-list');
    if (actList) {
      actList.innerHTML = '';
      var acts = data.activities.slice(0, 5);
      for (var a = 0; a < acts.length; a++) {
        var rowEl = document.createElement('div');
        rowEl.className = 'activity-row';
        rowEl.innerHTML =
          '<span>' + FF.escapeHTML(acts[a].text) + '</span>' +
          '<span class="activity-time">' + FF.escapeHTML(acts[a].timeLabel) + '</span>';
        actList.appendChild(rowEl);
      }
    }
  }

  renderDashboard();
});
