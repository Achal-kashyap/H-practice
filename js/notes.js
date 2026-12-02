document.addEventListener('DOMContentLoaded', function () {
  var FF = window.FocusFlow;
  FF.initAppShell('notes');

  var currentFilter = 'all';
  var deckIndex = 0;
  var modal = FF.wireModal('note-modal');
  var openBtn = document.getElementById('open-note-modal-btn');
  var form = document.getElementById('note-form');

  var flipCard = document.getElementById('deck-flip-card');
  var flipBtn = document.getElementById('deck-flip-btn');
  var prevBtn = document.getElementById('deck-prev-btn');
  var nextBtn = document.getElementById('deck-next-btn');

  function getFilteredCards(data) {
    var cards = data.flashcards || [];
    if (currentFilter === 'all') return cards;
    return cards.filter(function (c) { return c.confidence === currentFilter; });
  }

  function renderDeck(cards) {
    var counterEl = document.getElementById('deck-counter');
    var subjEl = document.getElementById('deck-subject-label');
    var frontEl = document.getElementById('deck-front-text');
    var backEl = document.getElementById('deck-back-text');

    if (flipCard) flipCard.classList.remove('is-flipped');

    if (cards.length === 0) {
      counterEl.textContent = '0 / 0';
      subjEl.textContent = 'No cards in filter';
      frontEl.textContent = 'Add a new recall card or switch filter to start testing yourself.';
      backEl.textContent = 'Your revision answers appear here when flipped.';
      return;
    }

    if (deckIndex >= cards.length) deckIndex = 0;
    if (deckIndex < 0) deckIndex = cards.length - 1;

    var active = cards[deckIndex];
    counterEl.textContent = (deckIndex + 1) + ' / ' + cards.length;
    subjEl.textContent = active.subject + ' · ' + formatConfLabel(active.confidence);
    frontEl.textContent = active.front;
    backEl.textContent = active.back;
  }

  function formatConfLabel(conf) {
    if (conf === 'mastered') return 'Mastered';
    if (conf === 'learning') return 'Getting There';
    return 'Needs Review';
  }

  function renderNotes() {
    var data = FF.getData();
    var cards = getFilteredCards(data);
    renderDeck(cards);

    var countEl = document.getElementById('notes-count-label');
    countEl.textContent = cards.length + (cards.length === 1 ? ' card' : ' cards');

    var grid = document.getElementById('notes-grid');
    grid.innerHTML = '';

    if (cards.length === 0) {
      grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1;"><h3>No revision cards match this filter</h3><p>Click “+ Add Recall Card” to create a new question-and-answer note.</p></div>';
      return;
    }

    for (var i = 0; i < cards.length; i++) {
      (function (card, idx) {
        var el = document.createElement('article');
        el.className = 'surface-card interactive note-card';
        var color = FF.getSubjectColor(card.subject);

        el.innerHTML =
          '<div>' +
            '<div class="note-card-top">' +
              '<span class="subject-tag"><span class="subject-swatch" style="background-color:' + color + ';"></span>' + FF.escapeHTML(card.subject) + '</span>' +
              '<span class="conf-badge conf-' + FF.escapeHTML(card.confidence) + '">' + formatConfLabel(card.confidence) + '</span>' +
            '</div>' +
            '<h3 class="note-card-q">' + FF.escapeHTML(card.front) + '</h3>' +
            '<p class="note-card-a">' + FF.escapeHTML(card.back) + '</p>' +
          '</div>';

        var actions = document.createElement('div');
        actions.className = 'note-card-actions';

        var studyBtn = document.createElement('button');
        studyBtn.type = 'button';
        studyBtn.className = 'btn btn-secondary btn-sm';
        studyBtn.textContent = 'Practice in Deck';
        studyBtn.addEventListener('click', function () {
          deckIndex = idx;
          renderDeck(cards);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });

        var delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn btn-ghost btn-sm';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', function () {
          var fresh = FF.getData();
          fresh.flashcards = fresh.flashcards.filter(function (item) { return item.id !== card.id; });
          FF.saveData(fresh);
          renderNotes();
          FF.showToast('Deleted recall card', 'coral');
        });

        actions.appendChild(studyBtn);
        actions.appendChild(delBtn);
        el.appendChild(actions);
        grid.appendChild(el);
      })(cards[i], i);
    }
  }

  function toggleFlip() {
    if (flipCard) flipCard.classList.toggle('is-flipped');
  }

  if (flipCard) flipCard.addEventListener('click', toggleFlip);
  if (flipBtn) flipBtn.addEventListener('click', toggleFlip);

  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      deckIndex -= 1;
      renderDeck(getFilteredCards(FF.getData()));
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      deckIndex += 1;
      renderDeck(getFilteredCards(FF.getData()));
    });
  }

  var rateBtns = document.querySelectorAll('[data-rate]');
  for (var r = 0; r < rateBtns.length; r++) {
    rateBtns[r].addEventListener('click', function () {
      var rating = this.getAttribute('data-rate');
      var data = FF.getData();
      var cards = getFilteredCards(data);
      if (cards.length === 0) return;
      var targetId = cards[deckIndex % cards.length].id;

      for (var i = 0; i < data.flashcards.length; i++) {
        if (data.flashcards[i].id === targetId) {
          data.flashcards[i].confidence = rating;
          break;
        }
      }
      FF.saveData(data);
      deckIndex += 1;
      renderNotes();
      FF.showToast('Marked as ' + formatConfLabel(rating), 'mint');
    });
  }

  var filterBtns = document.querySelectorAll('#notes-filter-bar .filter-btn');
  for (var f = 0; f < filterBtns.length; f++) {
    filterBtns[f].addEventListener('click', function () {
      for (var k = 0; k < filterBtns.length; k++) filterBtns[k].classList.remove('active');
      this.classList.add('active');
      currentFilter = this.getAttribute('data-conf');
      deckIndex = 0;
      renderNotes();
    });
  }

  if (openBtn && modal) {
    openBtn.addEventListener('click', function () {
      FF.openModal(modal);
    });
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var subject = document.getElementById('note-subject').value;
      var confidence = document.getElementById('note-confidence').value;
      var front = document.getElementById('note-front').value.trim();
      var back = document.getElementById('note-back').value.trim();
      if (!front || !back) return;

      var data = FF.getData();
      data.flashcards.unshift({
        id: 'fc_' + Date.now(),
        subject: subject,
        front: front,
        back: back,
        confidence: confidence
      });
      FF.addActivity(data, 'Added recall card in ' + subject, 'violet');
      FF.saveData(data);
      FF.closeModal(modal);
      form.reset();
      deckIndex = 0;
      renderNotes();
      FF.showToast('Saved new revision cue card!', 'mint');
    });
  }

  renderNotes();
});
