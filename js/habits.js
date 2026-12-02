document.addEventListener('DOMContentLoaded', function () {
  var FF = window.FocusFlow;
  FF.initAppShell('habits');

  var modal = FF.wireModal('habit-modal');
  var addBtn = document.getElementById('add-habit-btn');
  var form = document.getElementById('habit-form');

  if (addBtn) {
    addBtn.addEventListener('click', function () {
      document.getElementById('habit-name').value = '';
      document.getElementById('habit-category').value = 'Deep Work';
      FF.openModal(modal);
    });
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameVal = document.getElementById('habit-name').value.trim();
      var catVal = document.getElementById('habit-category').value;
      if (!nameVal) return;

      var data = FF.getData();
      data.habits.push({
        id: 'h_' + Date.now(),
        name: nameVal,
        category: catVal,
        days: [false, false, false, false, false, false, false]
      });
      FF.addActivity(data, 'Added habit: ' + nameVal, 'violet');
      FF.saveData(data);
      FF.closeModal(modal);
      FF.showToast('New habit added', 'mint');
      renderHabits();
    });
  }

  function renderHabits() {
    var data = FF.getData();
    var habits = data.habits || [];
    var stats = FF.calculateHabitCompletion(habits);
    var bestStreak = 0;

    for (var i = 0; i < habits.length; i++) {
      var st = FF.calculateHabitStreak(habits[i].days);
      if (st > bestStreak) bestStreak = st;
    }

    document.getElementById('habits-total-count').textContent = String(habits.length);
    document.getElementById('habits-best-streak').textContent = bestStreak + ' days';
    document.getElementById('habits-completion-pct').textContent = stats.percentage + '%';
    document.getElementById('habits-completion-bar').style.width = stats.percentage + '%';
    document.getElementById('habits-checks-label').textContent = stats.completedChecks + ' / ' + stats.totalChecks + ' check-ins';

    var body = document.getElementById('habit-grid-body');
    if (!body) return;
    body.innerHTML = '';

    if (habits.length === 0) {
      var emptyTr = document.createElement('tr');
      emptyTr.innerHTML = '<td colspan="11" style="text-align:center; padding:32px; color:var(--text-secondary);">No habits yet. Click + Add Habit to start tracking.</td>';
      body.appendChild(emptyTr);
      return;
    }

    var dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    for (var h = 0; h < habits.length; h++) {
      (function (habit) {
        var tr = document.createElement('tr');

        var nameTd = document.createElement('td');
        nameTd.innerHTML =
          '<span class="habit-name-main">' + FF.escapeHTML(habit.name) + '</span>' +
          '<span class="habit-cat-sub">' + FF.escapeHTML(habit.category || 'Study') + '</span>';
        tr.appendChild(nameTd);

        var doneDays = 0;
        for (var d = 0; d < 7; d++) {
          if (habit.days[d]) doneDays += 1;
          (function (dayIdx) {
            var td = document.createElement('td');
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'habit-day-toggle' + (habit.days[dayIdx] ? ' checked' : '');
            btn.setAttribute('aria-label', habit.name + ' on ' + dayNames[dayIdx]);
            btn.textContent = habit.days[dayIdx] ? '✓' : '';
            btn.addEventListener('click', function () {
              habit.days[dayIdx] = !habit.days[dayIdx];
              if (habit.days[dayIdx]) FF.triggerCelebration(btn);
              FF.saveData(data);
              renderHabits();
            });
            td.appendChild(btn);
            tr.appendChild(td);
          })(d);
        }

        var streak = FF.calculateHabitStreak(habit.days);
        var ratePct = Math.round((doneDays / 7) * 100);

        var streakTd = document.createElement('td');
        streakTd.className = 'mono-num';
        streakTd.style.color = 'var(--lavender)';
        streakTd.textContent = streak + 'd';
        tr.appendChild(streakTd);

        var rateTd = document.createElement('td');
        rateTd.className = 'mono-num';
        rateTd.style.color = ratePct >= 70 ? 'var(--mint)' : 'var(--text-secondary)';
        rateTd.textContent = ratePct + '%';
        tr.appendChild(rateTd);

        var actionTd = document.createElement('td');
        var delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn btn-coral btn-sm';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', function () {
          var next = [];
          for (var k = 0; k < data.habits.length; k++) {
            if (data.habits[k].id !== habit.id) next.push(data.habits[k]);
          }
          data.habits = next;
          FF.saveData(data);
          FF.showToast('Habit deleted', 'coral');
          renderHabits();
        });
        actionTd.appendChild(delBtn);
        tr.appendChild(actionTd);

        body.appendChild(tr);
      })(habits[h]);
    }
  }

  renderHabits();
});
