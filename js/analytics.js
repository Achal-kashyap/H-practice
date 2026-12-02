document.addEventListener('DOMContentLoaded', function () {
  var FF = window.FocusFlow;
  FF.initAppShell('analytics');

  var data = FF.getData();
  var summary = FF.calculateAnalyticsSummary(data);

  document.getElementById('an-total-time').textContent = summary.totalHoursLabel;
  document.getElementById('an-total-mins').textContent = summary.totalMinutes + ' minutes logged';
  document.getElementById('an-daily-sessions').textContent = String(summary.todayFocusSessions);
  document.getElementById('an-weekly-hours').textContent = summary.weeklyHoursLabel;
  document.getElementById('an-consistency').textContent = summary.consistencyDays + ' / 7';

  // Weekly Bar Chart
  var chartEl = document.getElementById('an-weekly-chart');
  if (chartEl) {
    chartEl.innerHTML = '';
    var maxMins = 60;
    for (var i = 0; i < summary.weeklySeries.length; i++) {
      if (summary.weeklySeries[i].minutes > maxMins) maxMins = summary.weeklySeries[i].minutes;
    }
    for (var j = 0; j < summary.weeklySeries.length; j++) {
      var d = summary.weeklySeries[j];
      var pct = d.minutes > 0 ? Math.max(8, Math.round((d.minutes / maxMins) * 100)) : 4;
      var col = document.createElement('div');
      col.className = 'an-bar-col';
      col.innerHTML =
        '<span class="an-bar-val mono-num">' + d.hours + 'h</span>' +
        '<div class="an-bar-track"><div class="an-bar-fill" data-target-height="' + pct + '%" style="height: 0%;"></div></div>' +
        '<span class="an-bar-day">' + d.label + '</span>';
      chartEl.appendChild(col);
    }
    setTimeout(function () {
      var fills = chartEl.querySelectorAll('.an-bar-fill');
      for (var fi = 0; fi < fills.length; fi++) {
        fills[fi].style.height = fills[fi].getAttribute('data-target-height');
      }
    }, 60);
  }

  // Circular Gauges
  var prodGauge = document.getElementById('gauge-productivity');
  var taskGauge = document.getElementById('gauge-tasks');
  document.getElementById('an-prod-score').textContent = summary.productivityScore + '%';
  document.getElementById('an-task-rate').textContent = summary.taskCompletionRate + '%';
  document.getElementById('an-task-ratio').textContent = summary.completedTasks + ' / ' + summary.totalTasks + ' completed';

  if (prodGauge) {
    var prodDeg = Math.round((summary.productivityScore / 100) * 360);
    prodGauge.style.background = 'conic-gradient(var(--violet) ' + prodDeg + 'deg, var(--bg-secondary) 0deg)';
  }
  if (taskGauge) {
    var taskDeg = Math.round((summary.taskCompletionRate / 100) * 360);
    taskGauge.style.background = 'conic-gradient(var(--coral) ' + taskDeg + 'deg, var(--bg-secondary) 0deg)';
  }

  // Subject Distribution
  var subjEl = document.getElementById('an-subject-bars');
  if (subjEl) {
    subjEl.innerHTML = '';
    if (summary.subjectBreakdown.length === 0) {
      subjEl.innerHTML = '<p style="font-size:13px; color:var(--text-secondary);">No subject study data yet.</p>';
    } else {
      for (var s = 0; s < summary.subjectBreakdown.length; s++) {
        var sub = summary.subjectBreakdown[s];
        var item = document.createElement('div');
        item.className = 'subject-bar-item';
        item.innerHTML =
          '<div class="subject-bar-head">' +
            '<span class="subject-tag"><span class="subject-swatch" style="background:' + sub.color + ';"></span>' + FF.escapeHTML(sub.subject) + '</span>' +
            '<span class="mono-num" style="color:var(--text-secondary);">' + sub.hours + 'h (' + sub.percentage + '%)</span>' +
          '</div>' +
          '<div class="progress-track"><div class="subject-bar-fill" style="width:' + sub.percentage + '%; background-color:' + sub.color + ';"></div></div>';
        subjEl.appendChild(item);
      }
    }
  }

  // Focus History Table
  var histBody = document.getElementById('an-history-body');
  var histCount = document.getElementById('an-history-count');
  var history = data.pomodoroHistory || [];
  if (histCount) histCount.textContent = history.length + ' entries';
  if (histBody) {
    histBody.innerHTML = '';
    var rows = history.slice(0, 10);
    for (var h = 0; h < rows.length; h++) {
      var entry = rows[h];
      var tr = document.createElement('tr');
      tr.innerHTML =
        '<td><span class="subject-tag"><span class="subject-swatch" style="background:' + FF.getSubjectColor(entry.subject) + ';"></span>' + FF.escapeHTML(entry.subject) + '</span></td>' +
        '<td class="mono-num" style="color:var(--text-secondary);">' + FF.formatReadableDate(entry.date) + ' · ' + FF.escapeHTML(entry.timeLabel || '') + '</td>' +
        '<td class="mono-num" style="color:var(--mint); font-weight:600;">' + entry.minutes + ' min</td>';
      histBody.appendChild(tr);
    }
  }
});
