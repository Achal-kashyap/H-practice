document.addEventListener('DOMContentLoaded', function () {
  var FF = window.FocusFlow;
  FF.initAppShell('integrations');

  var modal = FF.wireModal('integration-modal');

  function openMappingModal(item) {
    document.getElementById('int-modal-title').textContent = item.name;
    document.getElementById('int-modal-cat').textContent = item.category + ' · Visual API Contract';
    document.getElementById('int-modal-desc').textContent = item.description;
    document.getElementById('int-modal-endpoint').textContent = item.endpointPreview;
    document.getElementById('int-modal-payload').textContent = item.samplePayload;
    FF.openModal(modal);
  }

  function renderIntegrations() {
    var data = FF.getData();
    var list = data.integrations || [];
    var grid = document.getElementById('integrations-grid');
    if (!grid) return;

    grid.innerHTML = '';
    for (var i = 0; i < list.length; i++) {
      (function (item) {
        var card = document.createElement('article');
        card.className = 'surface-card interactive integration-card';

        var statusClass = item.enabled ? 'ready' : 'soon';
        var statusText = item.enabled ? 'Visual Preview On' : 'API Coming Soon';

        card.innerHTML =
          '<div>' +
            '<div class="integration-top">' +
              '<div>' +
                '<div class="integration-cat">' + FF.escapeHTML(item.category) + '</div>' +
                '<h3 class="integration-title">' + FF.escapeHTML(item.name) + '</h3>' +
              '</div>' +
              '<span class="status-tag ' + statusClass + '">' + statusText + '</span>' +
            '</div>' +
            '<p class="integration-desc">' + FF.escapeHTML(item.description) + '</p>' +
            '<div class="endpoint-strip" style="margin-top:14px;">' + FF.escapeHTML(item.endpointPreview) + '</div>' +
          '</div>';

        var actions = document.createElement('div');
        actions.className = 'integration-actions';

        var inspectBtn = document.createElement('button');
        inspectBtn.type = 'button';
        inspectBtn.className = 'btn btn-secondary btn-sm';
        inspectBtn.textContent = 'Inspect API Mapping';
        inspectBtn.addEventListener('click', function () {
          openMappingModal(item);
        });

        var toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = item.enabled ? 'btn btn-mint btn-sm' : 'btn btn-ghost btn-sm';
        toggleBtn.textContent = item.enabled ? 'Preview Active' : 'Enable Visual Preview';
        toggleBtn.addEventListener('click', function () {
          var fresh = FF.getData();
          for (var k = 0; k < fresh.integrations.length; k++) {
            if (fresh.integrations[k].id === item.id) {
              fresh.integrations[k].enabled = !fresh.integrations[k].enabled;
              break;
            }
          }
          FF.saveData(fresh);
          renderIntegrations();
          FF.showToast(item.name + ' visual preview updated', 'mint');
        });

        actions.appendChild(inspectBtn);
        actions.appendChild(toggleBtn);
        card.appendChild(actions);
        grid.appendChild(card);
      })(list[i]);
    }
  }

  renderIntegrations();
});
