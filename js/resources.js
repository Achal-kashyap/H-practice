document.addEventListener('DOMContentLoaded', function () {
  var FF = window.FocusFlow;
  FF.initAppShell('resources');

  var modal = FF.wireModal('resource-modal');
  var addBtn = document.getElementById('add-resource-btn');
  var form = document.getElementById('resource-form');
  var searchInput = document.getElementById('resource-search');
  var activeCategory = 'All';
  var searchQuery = '';

  if (addBtn) {
    addBtn.addEventListener('click', function () {
      document.getElementById('res-title').value = '';
      document.getElementById('res-category').value = 'Programming';
      document.getElementById('res-url').value = '';
      document.getElementById('res-desc').value = '';
      FF.openModal(modal);
    });
  }

  var catBtns = document.querySelectorAll('#resource-category-bar .filter-btn');
  for (var c = 0; c < catBtns.length; c++) {
    catBtns[c].addEventListener('click', function () {
      for (var k = 0; k < catBtns.length; k++) catBtns[k].classList.remove('active');
      this.classList.add('active');
      activeCategory = this.getAttribute('data-category');
      renderResources();
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      searchQuery = this.value;
      renderResources();
    });
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var titleVal = document.getElementById('res-title').value.trim();
      var catVal = document.getElementById('res-category').value;
      var urlVal = document.getElementById('res-url').value.trim();
      var descVal = document.getElementById('res-desc').value.trim();
      if (!titleVal || !urlVal || !descVal) return;

      var data = FF.getData();
      data.resources.unshift({
        id: 'r_' + Date.now(),
        title: titleVal,
        description: descVal,
        category: catVal,
        url: urlVal,
        favorite: false,
        addedDate: FF.getTodayISO()
      });
      FF.addActivity(data, 'Added study resource: ' + titleVal, 'violet');
      FF.saveData(data);
      FF.closeModal(modal);
      FF.showToast('Study resource saved', 'mint');
      renderResources();
    });
  }

  function renderResources() {
    var data = FF.getData();
    var all = data.resources || [];
    var q = searchQuery.trim().toLowerCase();
    var filtered = [];

    for (var i = 0; i < all.length; i++) {
      var res = all[i];
      var matchCat = true;
      if (activeCategory === 'Favorites') {
        matchCat = !!res.favorite;
      } else if (activeCategory !== 'All') {
        matchCat = res.category === activeCategory;
      }

      var matchQuery = true;
      if (q) {
        var hay = (res.title + ' ' + res.description + ' ' + res.category).toLowerCase();
        matchQuery = hay.indexOf(q) !== -1;
      }

      if (matchCat && matchQuery) filtered.push(res);
    }

    var grid = document.getElementById('resource-grid');
    if (grid) {
      grid.innerHTML = '';
      if (filtered.length === 0) {
        grid.innerHTML = '<div class="empty-state" style="grid-column: 1 / -1;"><h3>No resources match this filter</h3><p>Switch category tabs or add a new study link.</p></div>';
      } else {
        for (var j = 0; j < filtered.length; j++) {
          (function (item) {
            var card = document.createElement('article');
            card.className = 'surface-card interactive resource-card';

            var top = document.createElement('div');
            top.className = 'resource-top';
            top.innerHTML =
              '<div>' +
                '<div class="resource-cat">' + FF.escapeHTML(item.category) + '</div>' +
                '<h3>' + FF.escapeHTML(item.title) + '</h3>' +
                '<p>' + FF.escapeHTML(item.description) + '</p>' +
              '</div>';

            var favBtn = document.createElement('button');
            favBtn.type = 'button';
            favBtn.className = 'fav-btn' + (item.favorite ? ' active' : '');
            favBtn.setAttribute('aria-label', (item.favorite ? 'Unfavorite ' : 'Favorite ') + item.title);
            favBtn.textContent = item.favorite ? '★' : '☆';
            favBtn.addEventListener('click', function () {
              item.favorite = !item.favorite;
              FF.saveData(data);
              FF.showToast(item.favorite ? 'Saved to Favorites' : 'Removed from Favorites', 'violet');
              renderResources();
            });
            top.appendChild(favBtn);

            var footer = document.createElement('div');
            footer.className = 'resource-footer';

            var openLink = document.createElement('a');
            openLink.href = item.url;
            openLink.target = '_blank';
            openLink.rel = 'noopener noreferrer';
            openLink.className = 'btn btn-secondary btn-sm';
            openLink.textContent = 'Open Link';

            var delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'btn btn-coral btn-sm';
            delBtn.textContent = 'Remove';
            delBtn.addEventListener('click', function () {
              var next = [];
              for (var r = 0; r < data.resources.length; r++) {
                if (data.resources[r].id !== item.id) next.push(data.resources[r]);
              }
              data.resources = next;
              FF.saveData(data);
              FF.showToast('Resource removed', 'coral');
              renderResources();
            });

            footer.appendChild(openLink);
            footer.appendChild(delBtn);

            card.appendChild(top);
            card.appendChild(footer);
            grid.appendChild(card);
          })(filtered[j]);
        }
      }
    }

    // Recently Added List
    var recentList = document.getElementById('recent-resource-list');
    var recentCount = document.getElementById('recent-res-count');
    if (recentCount) recentCount.textContent = all.length + ' saved';
    if (recentList) {
      recentList.innerHTML = '';
      var recents = all.slice(0, 4);
      for (var rIdx = 0; rIdx < recents.length; rIdx++) {
        var rItem = recents[rIdx];
        var row = document.createElement('div');
        row.className = 'recent-res-item';
        row.innerHTML =
          '<div><strong>' + FF.escapeHTML(rItem.title) + '</strong> <span class="meta-sep">·</span> <span style="color:var(--text-secondary);">' + FF.escapeHTML(rItem.category) + '</span></div>' +
          '<span class="mono-num" style="font-size:12px; color:var(--text-muted);">' + FF.formatReadableDate(rItem.addedDate) + '</span>';
        recentList.appendChild(row);
      }
    }
  }

  renderResources();
});
