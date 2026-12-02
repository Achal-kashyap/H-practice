document.addEventListener('DOMContentLoaded', function () {
  var FF = window.FocusFlow;
  FF.initAppShell('grades');

  var modal = FF.wireModal('course-modal');
  var addBtn = document.getElementById('add-course-btn');
  var form = document.getElementById('course-form');

  function openNewCourseModal() {
    document.getElementById('course-modal-title').textContent = 'Add Course';
    document.getElementById('course-id').value = '';
    document.getElementById('course-code').value = '';
    document.getElementById('course-credits').value = '3';
    document.getElementById('course-name').value = '';
    document.getElementById('course-subject').value = 'Mathematics';
    document.getElementById('course-score').value = '90';
    document.getElementById('course-target').value = '93';
    FF.openModal(modal);
  }

  function openEditCourseModal(course) {
    document.getElementById('course-modal-title').textContent = 'Edit Course';
    document.getElementById('course-id').value = course.id;
    document.getElementById('course-code').value = course.code;
    document.getElementById('course-credits').value = String(course.credits);
    document.getElementById('course-name').value = course.name;
    document.getElementById('course-subject').value = course.subject;
    document.getElementById('course-score').value = String(course.score);
    document.getElementById('course-target').value = String(course.targetScore || 90);
    FF.openModal(modal);
  }

  if (addBtn) addBtn.addEventListener('click', openNewCourseModal);

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var idVal = document.getElementById('course-id').value;
      var codeVal = document.getElementById('course-code').value.trim();
      var creditsVal = Math.max(1, Math.min(8, Number(document.getElementById('course-credits').value) || 3));
      var nameVal = document.getElementById('course-name').value.trim();
      var subjVal = document.getElementById('course-subject').value;
      var scoreVal = Math.max(0, Math.min(100, Number(document.getElementById('course-score').value) || 0));
      var targetVal = Math.max(0, Math.min(100, Number(document.getElementById('course-target').value) || 90));

      if (!codeVal || !nameVal) return;

      var data = FF.getData();
      if (idVal) {
        for (var i = 0; i < data.courses.length; i++) {
          if (data.courses[i].id === idVal) {
            data.courses[i].code = codeVal;
            data.courses[i].credits = creditsVal;
            data.courses[i].name = nameVal;
            data.courses[i].subject = subjVal;
            data.courses[i].score = scoreVal;
            data.courses[i].targetScore = targetVal;
            break;
          }
        }
        FF.addActivity(data, 'Updated course grade: ' + codeVal, 'violet');
        FF.showToast('Course updated', 'violet');
      } else {
        data.courses.push({
          id: 'c_' + Date.now(),
          code: codeVal,
          name: nameVal,
          subject: subjVal,
          credits: creditsVal,
          score: scoreVal,
          targetScore: targetVal
        });
        FF.addActivity(data, 'Added course ' + codeVal + ' (' + scoreVal + '%)', 'mint');
        FF.showToast('Course added to GPA tracker', 'mint');
      }

      FF.saveData(data);
      FF.closeModal(modal);
      renderGrades();
    });
  }

  function renderGrades() {
    var data = FF.getData();
    var courses = data.courses || [];
    var stats = FF.calculateGPA(courses);

    document.getElementById('gpa-value').textContent = stats.gpa.toFixed(2);
    document.getElementById('gpa-avg-score').textContent = stats.avgScore + '%';
    document.getElementById('gpa-credits').textContent = String(stats.totalCredits);
    document.getElementById('gpa-course-count').textContent = String(stats.courseCount);

    var grid = document.getElementById('courses-grid');
    if (!grid) return;
    grid.innerHTML = '';

    if (courses.length === 0) {
      grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1;"><h3>No courses added</h3><p>Click “+ Add Course” to calculate your semester GPA.</p></div>';
      return;
    }

    for (var i = 0; i < courses.length; i++) {
      (function (course) {
        var info = FF.scoreToGradeInfo(course.score);
        var color = FF.getSubjectColor(course.subject);
        var badgeCls = course.score >= 90 ? 'strong' : (course.score < 80 ? 'watch' : '');

        var card = document.createElement('article');
        card.className = 'surface-card interactive course-card';
        card.style.borderTopColor = color;
        card.innerHTML =
          '<div>' +
            '<div class="course-head">' +
              '<div>' +
                '<span class="course-code">' + FF.escapeHTML(course.code) + ' · ' + course.credits + ' cr</span>' +
                '<h2 class="course-name">' + FF.escapeHTML(course.name) + '</h2>' +
              '</div>' +
              '<span class="grade-badge ' + badgeCls + '">' + info.letter + '</span>' +
            '</div>' +
            '<div class="meta-line" style="margin: 8px 0 12px;">' +
              '<span class="subject-tag"><span class="subject-swatch" style="background:' + color + ';"></span>' + FF.escapeHTML(course.subject) + '</span>' +
              '<span class="meta-sep">·</span>' +
              '<span class="mono-num">' + info.points.toFixed(1) + ' pts</span>' +
            '</div>' +
            '<div class="course-score-row">' +
              '<span>Current: <strong class="mono-num">' + course.score + '%</strong></span>' +
              '<span>Target: <strong class="mono-num">' + (course.targetScore || 90) + '%</strong></span>' +
            '</div>' +
            '<div class="progress-track"><div class="progress-fill" style="width:' + Math.min(100, course.score) + '%;"></div></div>' +
          '</div>';

        var footer = document.createElement('div');
        footer.className = 'course-footer';

        var quickGroup = document.createElement('div');
        quickGroup.className = 'course-btn-group';

        var minusBtn = document.createElement('button');
        minusBtn.type = 'button';
        minusBtn.className = 'btn btn-ghost btn-sm';
        minusBtn.textContent = '-2%';
        minusBtn.addEventListener('click', function () {
          course.score = Math.max(0, Number(course.score) - 2);
          FF.saveData(data);
          renderGrades();
        });

        var plusBtn = document.createElement('button');
        plusBtn.type = 'button';
        plusBtn.className = 'btn btn-mint btn-sm';
        plusBtn.textContent = '+2%';
        plusBtn.addEventListener('click', function () {
          course.score = Math.min(100, Number(course.score) + 2);
          FF.saveData(data);
          renderGrades();
        });

        quickGroup.appendChild(minusBtn);
        quickGroup.appendChild(plusBtn);

        var editGroup = document.createElement('div');
        editGroup.className = 'course-btn-group';

        var editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'btn btn-secondary btn-sm';
        editBtn.textContent = 'Edit';
        editBtn.addEventListener('click', function () {
          openEditCourseModal(course);
        });

        var delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn btn-coral btn-sm';
        delBtn.textContent = 'Remove';
        delBtn.addEventListener('click', function () {
          data.courses = data.courses.filter(function (c) { return c.id !== course.id; });
          FF.saveData(data);
          FF.showToast('Course removed', 'coral');
          renderGrades();
        });

        editGroup.appendChild(editBtn);
        editGroup.appendChild(delBtn);

        footer.appendChild(quickGroup);
        footer.appendChild(editGroup);
        card.appendChild(footer);
        grid.appendChild(card);
      })(courses[i]);
    }
  }

  renderGrades();
});
