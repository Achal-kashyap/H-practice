document.addEventListener('DOMContentLoaded', function () {
  var FF = window.FocusFlow;
  FF.initAppShell('profile');

  var modal = FF.wireModal('profile-modal');
  var openEditBtn = document.getElementById('open-edit-profile-btn');
  var editForm = document.getElementById('edit-profile-form');
  var prefsForm = document.getElementById('preferences-form');
  var resetBtn = document.getElementById('reset-workspace-btn');
  var selectedAvatar = '';

  function renderProfile() {
    var data = FF.getData();
    var p = data.profile;
    var summary = FF.calculateAnalyticsSummary(data);

    document.getElementById('profile-avatar-img').src = p.avatar || 'assets/images/avatar_maya.jpg';
    document.getElementById('profile-name-display').textContent = p.name;
    document.getElementById('profile-major-display').textContent = (p.major || 'Student') + ' · ' + (p.email || '');
    document.getElementById('profile-goal-display').textContent = 'Academic Goal: ' + (p.academicGoal || '');

    document.getElementById('prof-stat-hours').textContent = summary.totalHoursLabel;
    document.getElementById('prof-stat-tasks').textContent = String(summary.completedTasks);
    document.getElementById('prof-stat-sprints').textContent = String((data.pomodoroHistory || []).length);

    document.getElementById('pref-daily-target').value = String(p.dailyStudyTargetHours || 4.5);
    document.getElementById('pref-focus-mins').value = String(p.preferredFocusMinutes || 25);
    document.getElementById('pref-notifications').checked = !!p.notificationsEnabled;
    document.getElementById('pref-sound').checked = !!p.soundAlerts;
    document.getElementById('pref-autobreak').checked = !!p.autoStartBreaks;

    var themeBtns = document.querySelectorAll('#theme-options .theme-choice-btn');
    for (var t = 0; t < themeBtns.length; t++) {
      themeBtns[t].classList.toggle('active', themeBtns[t].getAttribute('data-theme') === (p.theme || 'atelier'));
    }

    // Keep sidebar profile synced
    var sideName = document.getElementById('sidebar-user-name');
    var sideGoal = document.getElementById('sidebar-user-goal');
    var sideAvatar = document.getElementById('sidebar-avatar');
    if (sideName) sideName.textContent = p.name;
    if (sideGoal) sideGoal.textContent = p.major;
    if (sideAvatar) sideAvatar.src = p.avatar;
  }

  // Avatar Picker
  var avatarOpts = document.querySelectorAll('#avatar-picker .avatar-option');
  for (var a = 0; a < avatarOpts.length; a++) {
    avatarOpts[a].addEventListener('click', function () {
      for (var k = 0; k < avatarOpts.length; k++) avatarOpts[k].classList.remove('selected');
      this.classList.add('selected');
      selectedAvatar = this.getAttribute('data-avatar');
    });
  }

  if (openEditBtn) {
    openEditBtn.addEventListener('click', function () {
      var data = FF.getData();
      var p = data.profile;
      document.getElementById('edit-name').value = p.name || '';
      document.getElementById('edit-email').value = p.email || '';
      document.getElementById('edit-major').value = p.major || '';
      document.getElementById('edit-goal').value = p.academicGoal || '';
      selectedAvatar = p.avatar || 'assets/images/avatar_maya.jpg';
      for (var k = 0; k < avatarOpts.length; k++) {
        avatarOpts[k].classList.toggle('selected', avatarOpts[k].getAttribute('data-avatar') === selectedAvatar);
      }
      FF.openModal(modal);
    });
  }

  if (editForm) {
    editForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameVal = document.getElementById('edit-name').value.trim();
      var emailVal = document.getElementById('edit-email').value.trim();
      var majorVal = document.getElementById('edit-major').value.trim();
      var goalVal = document.getElementById('edit-goal').value.trim();
      if (!nameVal || !emailVal) return;

      var data = FF.getData();
      data.profile.name = nameVal;
      data.profile.email = emailVal;
      data.profile.major = majorVal;
      data.profile.academicGoal = goalVal;
      if (selectedAvatar) data.profile.avatar = selectedAvatar;
      FF.addActivity(data, 'Updated student profile', 'violet');
      FF.saveData(data);
      FF.closeModal(modal);
      FF.showToast('Profile saved', 'mint');
      renderProfile();
    });
  }

  if (prefsForm) {
    prefsForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = FF.getData();
      data.profile.dailyStudyTargetHours = Math.max(1, Math.min(14, Number(document.getElementById('pref-daily-target').value) || 4.5));
      data.profile.preferredFocusMinutes = Math.max(10, Math.min(90, Number(document.getElementById('pref-focus-mins').value) || 25));
      data.profile.notificationsEnabled = document.getElementById('pref-notifications').checked;
      data.profile.soundAlerts = document.getElementById('pref-sound').checked;
      data.profile.autoStartBreaks = document.getElementById('pref-autobreak').checked;
      FF.saveData(data);
      FF.showToast('Study preferences saved', 'mint');
      renderProfile();
    });
  }

  var themeButtons = document.querySelectorAll('#theme-options .theme-choice-btn');
  for (var tb = 0; tb < themeButtons.length; tb++) {
    themeButtons[tb].addEventListener('click', function () {
      var chosen = this.getAttribute('data-theme');
      var data = FF.getData();
      data.profile.theme = chosen;
      FF.saveData(data);
      FF.applyTheme(chosen);
      FF.showToast('Theme changed to ' + chosen, 'violet');
      renderProfile();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      FF.resetData();
      FF.applyTheme('atelier');
      FF.showToast('Default sample workspace restored', 'violet');
      renderProfile();
    });
  }

  renderProfile();
});
