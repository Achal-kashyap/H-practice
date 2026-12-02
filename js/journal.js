document.addEventListener('DOMContentLoaded', function () {
  var FF = window.FocusFlow;
  FF.initAppShell('journal');

  var modal = FF.wireModal('journal-modal');
  var addBtn = document.getElementById('add-journal-btn');
  var form = document.getElementById('journal-form');
  var activeSubj = 'All';

  if (addBtn) {
    addBtn.addEventListener('click', function () {
      document.getElementById('j-win').value = '';
      document.getElementById('j-next').value = '';
      document.getElementById('j-energy').value = '4';
      FF.openModal(modal);
    });
  }

  var filterBtns = document.querySelectorAll('#journal-filter-bar .filter-btn');
  for (var f = 0; f < filterBtns.length; f++) {
    filterBtns[f].addEventListener('click', function () {
      for (var k = 0; k < filterBtns.length; k++) filterBtns[k].classList.remove('active');
      this.classList.add('active');
      activeSubj = this.getAttribute('data-subj');
      renderJournal();
    });
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var subj = document.getElementById('j-subject').value;
      var energy = Number(document.getElementById('j-energy').value) || 4;
      var win = document.getElementById('j-win').value.trim();
      var nextFocus = document.getElementById('j-next').value.trim();
      if (!win || !nextFocus) return;

      var data = FF.getData();
      data.reflections.unshift({
        id: 'ref_' + Date.now(),
        date: FF.getTodayISO(),
        subject: subj,
        energy: energy,
        win: win,
        nextFocus: nextFocus
      });
      FF.addActivity(data, 'Logged study journal entry in ' + subj, 'mint');
      FF.saveData(data);
      FF.closeModal(modal);
      FF.showToast('Study reflection saved', 'mint');
      renderJournal();
    });
  }

  function renderJournal() {
    var data = FF.getData();
    var entries = data.reflections || [];
    var filtered = activeSubj === 'All'
      ? entries
      : entries.filter(function (item) { return item.subject === activeSubj; });

    var grid = document.getElementById('journal-grid');
    if (!grid) return;
    grid.innerHTML = '';

    if (filtered.length === 0) {
      grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1;"><h3>No journal entries yet</h3><p>Click “+ New Entry” to log a daily study reflection.</p></div>';
      return;
    }

    for (var i = 0; i < filtered.length; i++) {
      (function (entry) {
        var color = FF.getSubjectColor(entry.subject);
        var dotsHtml = '';
        for (var e = 1; e <= 5; e++) {
          dotsHtml += '<span class="energy-dot' + (e <= entry.energy ? ' filled' : '') + '"></span>';
        }

        var card = document.createElement('article');
        card.className = 'surface-card interactive journal-card';
        card.innerHTML =
          '<div style="display:flex; flex-direction:column; gap:12px;">' +
            '<div class="journal-head">' +
              '<span class="subject-tag"><span class="subject-swatch" style="background:' + color + ';"></span>' + FF.escapeHTML(entry.subject) + '</span>' +
              '<span class="energy-dots" title="Focus Energy: ' + entry.energy + '/5">' + dotsHtml + '</span>' +
            '</div>' +
            '<p class="journal-win">' + FF.escapeHTML(entry.win) + '</p>' +
            '<div class="journal-next-box">' +
              '<strong>Next Focus</strong>' +
              '<span>' + FF.escapeHTML(entry.nextFocus) + '</span>' +
            '</div>' +
          '</div>';

        var footer = document.createElement('div');
        footer.className = 'journal-footer';
        footer.innerHTML = '<span class="mono-num" style="font-size:12px; color:var(--text-muted);">' + FF.formatReadableDate(entry.date) + '</span>';

        var delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn btn-ghost btn-sm';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', function () {
          data.reflections = data.reflections.filter(function (r) { return r.id !== entry.id; });
          FF.saveData(data);
          FF.showToast('Entry deleted', 'coral');
          renderJournal();
        });

        footer.appendChild(delBtn);
        card.appendChild(footer);
        grid.appendChild(card);
      })(filtered[i]);
    }
  }

  renderJournal();
});
