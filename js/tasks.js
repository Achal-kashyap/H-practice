document.addEventListener('DOMContentLoaded', function () {
  var FF = window.FocusFlow;
  FF.initAppShell('tasks');

  var modal = FF.wireModal('task-modal');
  var form = document.getElementById('task-form');
  var addBtn = document.getElementById('add-task-btn');
  var searchInput = document.getElementById('task-search-input');
  var activeFilter = 'all';
  var searchQuery = '';

  function openNewTaskModal() {
    document.getElementById('task-modal-title').textContent = 'Add New Task';
    document.getElementById('task-id').value = '';
    document.getElementById('task-title').value = '';
    document.getElementById('task-subject').value = 'Mathematics';
    document.getElementById('task-priority').value = 'medium';
    document.getElementById('task-due').value = FF.getTodayISO();
    document.getElementById('task-desc').value = '';
    FF.openModal(modal);
  }

  function openEditTaskModal(task) {
    document.getElementById('task-modal-title').textContent = 'Edit Task';
    document.getElementById('task-id').value = task.id;
    document.getElementById('task-title').value = task.title;
    document.getElementById('task-subject').value = task.subject;
    document.getElementById('task-priority').value = task.priority;
    document.getElementById('task-due').value = task.dueDate;
    document.getElementById('task-desc').value = task.description || '';
    FF.openModal(modal);
  }

  if (addBtn) addBtn.addEventListener('click', openNewTaskModal);

  var filterBtns = document.querySelectorAll('#task-filter-bar .filter-btn');
  for (var f = 0; f < filterBtns.length; f++) {
    filterBtns[f].addEventListener('click', function () {
      for (var k = 0; k < filterBtns.length; k++) filterBtns[k].classList.remove('active');
      this.classList.add('active');
      activeFilter = this.getAttribute('data-filter');
      renderTasks();
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      searchQuery = this.value;
      renderTasks();
    });
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var idVal = document.getElementById('task-id').value;
      var titleVal = document.getElementById('task-title').value.trim();
      var subjectVal = document.getElementById('task-subject').value;
      var priorityVal = document.getElementById('task-priority').value;
      var dueVal = document.getElementById('task-due').value;
      var descVal = document.getElementById('task-desc').value.trim();

      if (!titleVal || !dueVal) return;

      var data = FF.getData();
      if (idVal) {
        for (var i = 0; i < data.tasks.length; i++) {
          if (data.tasks[i].id === idVal) {
            data.tasks[i].title = titleVal;
            data.tasks[i].subject = subjectVal;
            data.tasks[i].priority = priorityVal;
            data.tasks[i].dueDate = dueVal;
            data.tasks[i].description = descVal;
            break;
          }
        }
        FF.addActivity(data, 'Updated task: ' + titleVal, 'violet');
        FF.showToast('Task updated', 'violet');
      } else {
        data.tasks.unshift({
          id: 't_' + Date.now(),
          title: titleVal,
          description: descVal,
          subject: subjectVal,
          dueDate: dueVal,
          priority: priorityVal,
          completed: false
        });
        FF.addActivity(data, 'Added task: ' + titleVal, 'violet');
        FF.showToast('New task added', 'mint');
      }

      FF.saveData(data);
      FF.closeModal(modal);
      renderTasks();
    });
  }

  function renderTasks() {
    var data = FF.getData();
    var allTasks = data.tasks;
    var pendingCount = 0;
    var completedCount = 0;

    for (var i = 0; i < allTasks.length; i++) {
      if (allTasks[i].completed) completedCount += 1;
      else pendingCount += 1;
    }

    var pct = allTasks.length > 0 ? Math.round((completedCount / allTasks.length) * 100) : 0;
    document.getElementById('tasks-pending-count').textContent = String(pendingCount);
    document.getElementById('tasks-completed-count').textContent = String(completedCount);
    document.getElementById('tasks-progress-pct').textContent = pct + '%';
    document.getElementById('tasks-progress-bar').style.width = pct + '%';

    var filtered = FF.filterTasks(allTasks, activeFilter, searchQuery);
    var listEl = document.getElementById('task-list');
    if (!listEl) return;
    listEl.innerHTML = '';

    if (filtered.length === 0) {
      var empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.innerHTML =
        '<h3>No matching tasks found</h3>' +
        '<p>Try switching filters or add a new assignment to your list.</p>' +
        '<button type="button" class="btn btn-primary btn-sm" id="empty-add-task-btn">+ Add Task</button>';
      listEl.appendChild(empty);
      var emptyBtn = document.getElementById('empty-add-task-btn');
      if (emptyBtn) emptyBtn.addEventListener('click', openNewTaskModal);
      return;
    }

    for (var idx = 0; idx < filtered.length; idx++) {
      (function (task) {
        var row = document.createElement('article');
        row.className = 'task-row' + (task.completed ? ' completed' : '');

        var left = document.createElement('div');
        left.className = 'task-left';

        var checkBtn = document.createElement('button');
        checkBtn.type = 'button';
        checkBtn.className = 'task-check-btn' + (task.completed ? ' checked' : '');
        checkBtn.setAttribute('aria-label', (task.completed ? 'Mark pending: ' : 'Complete task: ') + task.title);
        checkBtn.textContent = task.completed ? '✓' : '';
        checkBtn.addEventListener('click', function () {
          task.completed = !task.completed;
          if (task.completed) FF.triggerCelebration(checkBtn);
          FF.addActivity(data, (task.completed ? 'Completed task: ' : 'Reopened task: ') + task.title, task.completed ? 'mint' : 'violet');
          FF.saveData(data);
          FF.showToast(task.completed ? 'Task completed!' : 'Task moved to pending', task.completed ? 'mint' : 'violet');
          renderTasks();
        });

        var body = document.createElement('div');
        body.className = 'task-body';
        var priorityLabel = task.priority.charAt(0).toUpperCase() + task.priority.slice(1) + ' Priority';
        body.innerHTML =
          '<h2 class="task-title">' + FF.escapeHTML(task.title) + '</h2>' +
          (task.description ? '<p class="task-desc">' + FF.escapeHTML(task.description) + '</p>' : '') +
          '<div class="meta-line">' +
            '<span class="subject-tag"><span class="subject-swatch" style="background:' + FF.getSubjectColor(task.subject) + ';"></span>' + FF.escapeHTML(task.subject) + '</span>' +
            '<span class="meta-sep">·</span>' +
            '<span class="priority-text-' + FF.escapeHTML(task.priority) + '">' + priorityLabel + '</span>' +
            '<span class="meta-sep">·</span>' +
            '<span class="mono-num">Due ' + FF.formatReadableDate(task.dueDate) + '</span>' +
          '</div>';

        left.appendChild(checkBtn);
        left.appendChild(body);

        var actions = document.createElement('div');
        actions.className = 'task-actions';

        var editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'btn btn-secondary btn-sm';
        editBtn.textContent = 'Edit';
        editBtn.addEventListener('click', function () {
          openEditTaskModal(task);
        });

        var delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn btn-coral btn-sm';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', function () {
          var next = [];
          for (var k = 0; k < data.tasks.length; k++) {
            if (data.tasks[k].id !== task.id) next.push(data.tasks[k]);
          }
          data.tasks = next;
          FF.saveData(data);
          FF.showToast('Task deleted', 'coral');
          renderTasks();
        });

        actions.appendChild(editBtn);
        actions.appendChild(delBtn);

        row.appendChild(left);
        row.appendChild(actions);
        listEl.appendChild(row);
      })(filtered[idx]);
    }
  }

  renderTasks();
});
