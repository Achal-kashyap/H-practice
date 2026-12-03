document.addEventListener('DOMContentLoaded', function () {
  var FF = window.FocusFlow;
  FF.initAppShell('planner');

  var modal = FF.wireModal('session-modal');
  var form = document.getElementById('session-form');
  var addBtn = document.getElementById('add-session-btn');
  var weeklySection = document.getElementById('weekly-view-section');

  var viewBtns = document.querySelectorAll('[data-view]');
  for (var v = 0; v < viewBtns.length; v++) {
    viewBtns[v].addEventListener('click', function () {
      for (var k = 0; k < viewBtns.length; k++) viewBtns[k].classList.remove('active');
      this.classList.add('active');
      var mode = this.getAttribute('data-view');
      if (weeklySection) {
        weeklySection.classList.toggle('hidden', mode === 'daily');
      }
    });
  }

  function openNewModal(prefillDate) {
    document.getElementById('session-modal-title').textContent = 'Add Study Session';
    document.getElementById('session-id').value = '';
    document.getElementById('session-title').value = '';
    document.getElementById('session-subject').value = 'Mathematics';
    document.getElementById('session-priority').value = 'medium';
    document.getElementById('session-date').value = typeof prefillDate === 'string' && prefillDate ? prefillDate : FF.getTodayISO();
    document.getElementById('session-time').value = '14:00';
    document.getElementById('session-duration').value = '60';
    document.getElementById('session-desc').value = '';
    FF.openModal(modal);
  }

  function openEditModal(sess) {
    document.getElementById('session-modal-title').textContent = 'Edit Study Session';
    document.getElementById('session-id').value = sess.id;
    document.getElementById('session-title').value = sess.title;
    document.getElementById('session-subject').value = sess.subject;
    document.getElementById('session-priority').value = sess.priority;
    document.getElementById('session-date').value = sess.date;
    document.getElementById('session-time').value = sess.startTime;
    document.getElementById('session-duration').value = String(sess.duration);
    document.getElementById('session-desc').value = sess.description || '';
    FF.openModal(modal);
  }

  if (addBtn) {
    addBtn.addEventListener('click', function () {
      openNewModal();
    });
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var idVal = document.getElementById('session-id').value;
      var titleVal = document.getElementById('session-title').value.trim();
      var subjectVal = document.getElementById('session-subject').value;
      var priorityVal = document.getElementById('session-priority').value;
      var dateVal = document.getElementById('session-date').value;
      var timeVal = document.getElementById('session-time').value;
      var durationVal = Math.max(10, Number(document.getElementById('session-duration').value) || 45);
      var descVal = document.getElementById('session-desc').value.trim();

      if (!titleVal || !dateVal || !timeVal) return;

      var data = FF.getData();
      if (idVal) {
        for (var i = 0; i < data.sessions.length; i++) {
          if (data.sessions[i].id === idVal) {
            data.sessions[i].title = titleVal;
            data.sessions[i].subject = subjectVal;
            data.sessions[i].priority = priorityVal;
            data.sessions[i].date = dateVal;
            data.sessions[i].startTime = timeVal;
            data.sessions[i].duration = durationVal;
            data.sessions[i].description = descVal;
            break;
          }
        }
        FF.addActivity(data, 'Updated study block: ' + titleVal, 'violet');
        FF.showToast('Study session updated', 'violet');
      } else {
        data.sessions.push({
          id: 's_' + Date.now(),
          title: titleVal,
          subject: subjectVal,
          date: dateVal,
          startTime: timeVal,
          duration: durationVal,
          priority: priorityVal,
          description: descVal,
          completed: false
        });
        FF.addActivity(data, 'Scheduled ' + subjectVal + ': ' + titleVal, 'violet');
        FF.showToast('Study session added to calendar', 'mint');
      }

      FF.saveData(data);
      FF.closeModal(modal);
      renderPlanner();
    });
  }

  function createSessionCard(sess, data) {
    var card = document.createElement('div');
    card.className = 'session-card' + (sess.completed ? ' completed' : '');

    var color = FF.getSubjectColor(sess.subject);
    card.innerHTML =
      '<div class="session-card-head">' +
        '<div>' +
          '<h3 class="session-card-title">' + FF.escapeHTML(sess.title) + '</h3>' +
          '<div class="meta-line" style="margin-top:4px;">' +
            '<span class="subject-tag"><span class="subject-swatch" style="background:' + color + ';"></span>' + FF.escapeHTML(sess.subject) + '</span>' +
            '<span class="meta-sep">·</span>' +
            '<span class="mono-num">' + FF.formatReadableDate(sess.date) + ' · ' + sess.startTime + '</span>' +
            '<span class="meta-sep">·</span>' +
            '<span class="mono-num">' + sess.duration + ' min</span>' +
          '</div>' +
        '</div>' +
        '<span style="font-size:12px; font-weight:600; color:' + (sess.priority === 'high' ? 'var(--coral)' : 'var(--text-secondary)') + ';">' + sess.priority.toUpperCase() + '</span>' +
      '</div>' +
      (sess.description ? '<p class="session-card-desc">' + FF.escapeHTML(sess.description) + '</p>' : '');

    var footer = document.createElement('div');
    footer.className = 'session-card-footer';

    var statusText = document.createElement('span');
    statusText.style.fontSize = '12px';
    statusText.style.color = sess.completed ? 'var(--mint)' : 'var(--text-muted)';
    statusText.textContent = sess.completed ? 'Completed' : 'Planned';
    footer.appendChild(statusText);

    var btnGroup = document.createElement('div');
    btnGroup.className = 'session-btn-group';

    var toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'btn btn-sm ' + (sess.completed ? 'btn-secondary' : 'btn-mint');
    toggleBtn.textContent = sess.completed ? 'Undo' : 'Mark Done';
    toggleBtn.addEventListener('click', function () {
      sess.completed = !sess.completed;
      FF.addActivity(data, (sess.completed ? 'Completed ' : 'Reopened ') + sess.title, sess.completed ? 'mint' : 'violet');
      FF.saveData(data);
      FF.showToast(sess.completed ? 'Study session completed!' : 'Session reopened', sess.completed ? 'mint' : 'violet');
      renderPlanner();
    });

    var editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn btn-ghost btn-sm';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', function () {
      openEditModal(sess);
    });

    var delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-coral btn-sm';
    delBtn.textContent = 'Delete';
    delBtn.addEventListener('click', function () {
      var next = [];
      for (var i = 0; i < data.sessions.length; i++) {
        if (data.sessions[i].id !== sess.id) next.push(data.sessions[i]);
      }
      data.sessions = next;
      FF.saveData(data);
      FF.showToast('Study session removed', 'coral');
      renderPlanner();
    });

    btnGroup.appendChild(toggleBtn);
    btnGroup.appendChild(editBtn);
    btnGroup.appendChild(delBtn);
    footer.appendChild(btnGroup);
    card.appendChild(footer);
    return card;
  }

  function renderPlanner() {
    var data = FF.getData();
    var sorted = FF.sortPlannerSessions(data.sessions);
    var today = FF.getTodayISO();
    var weekDays = FF.getWeekDates();

    // Weekly Calendar
    var grid = document.getElementById('weekly-calendar-grid');
    var weekSummary = document.getElementById('planner-week-summary');
    var weekCount = 0;
    if (grid) {
      grid.innerHTML = '';
      for (var d = 0; d < weekDays.length; d++) {
        (function (wd) {
          var col = document.createElement('div');
          col.className = 'day-column' + (wd.iso === today ? ' today' : '');

          var header = document.createElement('div');
          header.className = 'day-col-header';
          header.innerHTML =
            '<div class="day-col-title-wrap">' +
              '<strong>' + wd.label + '</strong>' +
              '<span class="mono-num">' + wd.iso.slice(5) + '</span>' +
            '</div>';

          var quickAddBtn = document.createElement('button');
          quickAddBtn.type = 'button';
          quickAddBtn.className = 'day-quick-add';
          quickAddBtn.setAttribute('aria-label', 'Add session on ' + wd.label + ' ' + wd.iso);
          quickAddBtn.title = 'Add session on ' + wd.label;
          quickAddBtn.textContent = '+';
          quickAddBtn.addEventListener('click', function () {
            openNewModal(wd.iso);
          });
          header.appendChild(quickAddBtn);
          col.appendChild(header);

          var daySessions = [];
          for (var s = 0; s < sorted.length; s++) {
            if (sorted[s].date === wd.iso) {
              daySessions.push(sorted[s]);
              weekCount += 1;
            }
          }

          if (daySessions.length === 0) {
            var emptyNote = document.createElement('p');
            emptyNote.style.fontSize = '12px';
            emptyNote.style.color = 'var(--text-muted)';
            emptyNote.textContent = 'No sessions';
            col.appendChild(emptyNote);
          } else {
            for (var ds = 0; ds < daySessions.length; ds++) {
              (function (item) {
                var subjColor = FF.getSubjectColor(item.subject);
                var block = document.createElement('div');
                block.className = 'day-block' + (item.completed ? ' completed' : '');
                block.style.borderLeftColor = subjColor;
                block.innerHTML =
                  '<div class="day-block-top">' +
                    '<span class="day-block-subject" title="' + FF.escapeHTML(item.subject) + '">' +
                      '<span class="subject-swatch" style="background:' + subjColor + ';"></span>' +
                      '<span class="day-block-subject-name">' + FF.escapeHTML(item.subject) + '</span>' +
                    '</span>' +
                    '<span class="day-block-time mono-num">' + FF.escapeHTML(item.startTime) + '</span>' +
                  '</div>' +
                  '<div class="day-block-title">' + FF.escapeHTML(item.title) + '</div>' +
                  '<div class="meta-line" style="font-size:11px;">' + item.duration + 'm · ' + item.priority + '</div>';

                var acts = document.createElement('div');
                acts.className = 'day-block-actions';

                var checkBtn = document.createElement('button');
                checkBtn.type = 'button';
                checkBtn.className = 'tiny-action';
                checkBtn.textContent = item.completed ? 'Undo' : 'Done';
                checkBtn.addEventListener('click', function () {
                  item.completed = !item.completed;
                  if (item.completed) FF.triggerCelebration(checkBtn);
                  FF.addActivity(data, (item.completed ? 'Completed ' : 'Reopened ') + item.title, item.completed ? 'mint' : 'violet');
                  FF.saveData(data);
                  FF.showToast(item.completed ? 'Study session completed!' : 'Session reopened', item.completed ? 'mint' : 'violet');
                  renderPlanner();
                });

                var editMini = document.createElement('button');
                editMini.type = 'button';
                editMini.className = 'tiny-action';
                editMini.textContent = 'Edit';
                editMini.addEventListener('click', function () {
                  openEditModal(item);
                });

                acts.appendChild(checkBtn);
                acts.appendChild(editMini);
                block.appendChild(acts);
                col.appendChild(block);
              })(daySessions[ds]);
            }
          }
          grid.appendChild(col);
        })(weekDays[d]);
      }
    }
    if (weekSummary) weekSummary.textContent = weekCount + ' sessions this week';

    // Today & Upcoming lists
    var todayList = document.getElementById('today-session-list');
    var upcomingList = document.getElementById('upcoming-session-list');
    var todayCount = 0;
    var upcomingCount = 0;

    if (todayList) todayList.innerHTML = '';
    if (upcomingList) upcomingList.innerHTML = '';

    for (var idx = 0; idx < sorted.length; idx++) {
      var session = sorted[idx];
      if (session.date === today) {
        todayCount += 1;
        if (todayList) todayList.appendChild(createSessionCard(session, data));
      } else if (session.date > today) {
        upcomingCount += 1;
        if (upcomingList) upcomingList.appendChild(createSessionCard(session, data));
      }
    }

    if (todayList && todayCount === 0) {
      todayList.innerHTML = '<div class="empty-state"><h3>Nothing scheduled today</h3><p>Click Add Study Session to plan a focus block.</p></div>';
    }
    if (upcomingList && upcomingCount === 0) {
      upcomingList.innerHTML = '<div class="empty-state"><h3>No upcoming sessions</h3><p>Plan tomorrow’s subjects ahead of time.</p></div>';
    }

    document.getElementById('today-count-label').textContent = todayCount + ' blocks';
    document.getElementById('upcoming-count-label').textContent = upcomingCount + ' blocks';
  }

  renderPlanner();
});




const chatForm = document.getElementById("chatForm");

if (chatForm) {
    chatForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const question = document.getElementById("userQuestion").value;
        const chatBox = document.getElementById("chatBox");
        const button = document.getElementById("askBtn");

        const userMessage = document.createElement("div");
        userMessage.className = "user-message";
        userMessage.textContent = question;

        chatBox.appendChild(userMessage);

        document.getElementById("userQuestion").value = "";

        const loading = document.createElement("div");
        loading.className = "ai-message";
        loading.textContent = "Thinking...";
        chatBox.appendChild(loading);

        button.disabled = true;

        try {
            const response = await fetch("/api/generate", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ question: question })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Request failed");
            }

            loading.textContent = data.answer;

        } catch (error) {
            loading.textContent = error.message;
        }

        button.disabled = false;
        chatBox.scrollTop = chatBox.scrollHeight;
    });
}
