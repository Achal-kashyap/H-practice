(function (root) {
  'use strict';

  var STORAGE_KEY = 'focusflow_app_state_v2';

  var SUBJECT_COLORS = {
    Mathematics: '#4353FF',
    Physics: '#0EA586',
    'Computer Science': '#7C3AED',
    Programming: '#F59E0B',
    English: '#F25F5C',
    Chemistry: '#0891B2'
  };

  function padTwo(num) {
    return num < 10 ? '0' + num : String(num);
  }

  function formatTime(totalSeconds) {
    var safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
    var mins = Math.floor(safe / 60);
    var secs = safe % 60;
    return padTwo(mins) + ':' + padTwo(secs);
  }

  function formatHours(minutes) {
    var hrs = (Number(minutes) || 0) / 60;
    return hrs.toFixed(1) + 'h';
  }

  function getTodayISO(baseDate) {
    var d = baseDate ? new Date(baseDate) : new Date();
    var y = d.getFullYear();
    var m = padTwo(d.getMonth() + 1);
    var day = padTwo(d.getDate());
    return y + '-' + m + '-' + day;
  }

  function addDaysISO(isoDate, deltaDays) {
    var parts = isoDate.split('-');
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    d.setDate(d.getDate() + deltaDays);
    return getTodayISO(d);
  }

  function formatReadableDate(isoDate) {
    if (!isoDate) return '';
    var parts = isoDate.split('-');
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  function getWeekDates(baseDate) {
    var d = baseDate ? new Date(baseDate) : new Date();
    var dayOfWeek = d.getDay();
    var diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    var monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() + diffToMonday);
    var labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    var result = [];
    for (var i = 0; i < 7; i++) {
      var cur = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      result.push({
        label: labels[i],
        iso: getTodayISO(cur),
        dayNumber: cur.getDate()
      });
    }
    return result;
  }

  function getSubjectColor(subject) {
    return SUBJECT_COLORS[subject] || '#8B7CFF';
  }

  function escapeHTML(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function createDefaultData() {
    var today = getTodayISO();
    var tomorrow = addDaysISO(today, 1);
    var day2 = addDaysISO(today, 2);
    var day3 = addDaysISO(today, 3);
    var yesterday = addDaysISO(today, -1);
    var twoDaysAgo = addDaysISO(today, -2);

    return {
      profile: {
        name: 'Maya Chen',
        email: 'maya.chen@university.edu',
        major: 'B.S. Computer Science',
        academicGoal: 'Maintain a 3.9 GPA and finish Capstone Research early',
        dailyStudyTargetHours: 4.5,
        preferredFocusMinutes: 25,
        preferredShortBreakMinutes: 5,
        preferredLongBreakMinutes: 15,
        avatar: 'assets/images/avatar_maya.jpg',
        notificationsEnabled: true,
        soundAlerts: true,
        autoStartBreaks: false,
        theme: 'atelier'
      },
      tasks: [
        {
          id: 't1',
          title: 'Finish Linear Algebra Problem Set 6',
          description: 'Eigenvalues, diagonalization proofs, and matrix applications.',
          subject: 'Mathematics',
          dueDate: today,
          priority: 'high',
          completed: false
        },
        {
          id: 't2',
          title: 'Implement Binary Search Tree Balancer',
          description: 'Write AVL rotation methods and run unit checks.',
          subject: 'Computer Science',
          dueDate: tomorrow,
          priority: 'high',
          completed: false
        },
        {
          id: 't3',
          title: 'Electromagnetism Lab Report Draft',
          description: 'Plot Faraday induction measurements and error bars.',
          subject: 'Physics',
          dueDate: day2,
          priority: 'medium',
          completed: false
        },
        {
          id: 't4',
          title: 'Build Async Fetch Error Wrapper',
          description: 'Practice clean JavaScript promise chains and retry logic.',
          subject: 'Programming',
          dueDate: today,
          priority: 'medium',
          completed: true
        },
        {
          id: 't5',
          title: 'Annotate Ethics in AI Seminar Paper',
          description: 'Summarize three primary arguments for Friday discussion.',
          subject: 'English',
          dueDate: day3,
          priority: 'low',
          completed: false
        },
        {
          id: 't6',
          title: 'Organic Reaction Mechanisms Flashcards',
          description: 'Review SN1 and SN2 stereochemistry pathways.',
          subject: 'Chemistry',
          dueDate: yesterday,
          priority: 'medium',
          completed: true
        }
      ],
      sessions: [
        {
          id: 's1',
          title: 'Eigenvalue Problem Solving',
          subject: 'Mathematics',
          date: today,
          startTime: '09:00',
          duration: 60,
          priority: 'high',
          description: 'Solve odd-numbered practice proofs before seminar.',
          completed: true
        },
        {
          id: 's2',
          title: 'AVL Tree Implementation Sprint',
          subject: 'Computer Science',
          date: today,
          startTime: '14:00',
          duration: 90,
          priority: 'high',
          description: 'Code left-right rotations and trace memory pointers.',
          completed: false
        },
        {
          id: 's3',
          title: 'Wave Optics Chapter Summary',
          subject: 'Physics',
          date: today,
          startTime: '17:30',
          duration: 45,
          priority: 'medium',
          description: 'Review interference fringes and diffraction formulas.',
          completed: false
        },
        {
          id: 's4',
          title: 'JavaScript DOM Portfolio Lab',
          subject: 'Programming',
          date: tomorrow,
          startTime: '10:30',
          duration: 60,
          priority: 'medium',
          description: 'Refine interactive filter state and localStorage saving.',
          completed: false
        },
        {
          id: 's5',
          title: 'Thermodynamics Quiz Review',
          subject: 'Chemistry',
          date: day2,
          startTime: '15:00',
          duration: 50,
          priority: 'high',
          description: 'Practice Gibbs free energy calculations.',
          completed: false
        },
        {
          id: 's6',
          title: 'Seminar Essay Outline',
          subject: 'English',
          date: day3,
          startTime: '11:00',
          duration: 45,
          priority: 'low',
          description: 'Draft thesis paragraph and three supporting sections.',
          completed: false
        }
      ],
      pomodoroHistory: [
        {
          id: 'p1',
          mode: 'focus',
          subject: 'Mathematics',
          minutes: 50,
          date: today,
          timeLabel: '09:25'
        },
        {
          id: 'p2',
          mode: 'focus',
          subject: 'Computer Science',
          minutes: 55,
          date: today,
          timeLabel: '11:00'
        },
        {
          id: 'p3',
          mode: 'focus',
          subject: 'Computer Science',
          minutes: 75,
          date: yesterday,
          timeLabel: '16:15'
        },
        {
          id: 'p4',
          mode: 'focus',
          subject: 'Physics',
          minutes: 60,
          date: yesterday,
          timeLabel: '19:00'
        },
        {
          id: 'p5',
          mode: 'focus',
          subject: 'Programming',
          minutes: 110,
          date: twoDaysAgo,
          timeLabel: '14:40'
        },
        {
          id: 'p6',
          mode: 'focus',
          subject: 'Chemistry',
          minutes: 95,
          date: addDaysISO(today, -3),
          timeLabel: '11:20'
        },
        {
          id: 'p7',
          mode: 'focus',
          subject: 'English',
          minutes: 80,
          date: addDaysISO(today, -4),
          timeLabel: '15:10'
        },
        {
          id: 'p8',
          mode: 'focus',
          subject: 'Mathematics',
          minutes: 105,
          date: addDaysISO(today, -5),
          timeLabel: '10:30'
        },
        {
          id: 'p9',
          mode: 'focus',
          subject: 'Physics',
          minutes: 70,
          date: addDaysISO(today, -6),
          timeLabel: '17:15'
        }
      ],
      habits: [
        {
          id: 'h1',
          name: 'Study for 2 hours',
          category: 'Deep Work',
          days: [true, true, true, true, false, false, false]
        },
        {
          id: 'h2',
          name: 'Practice programming',
          category: 'Coding',
          days: [true, true, false, true, true, false, false]
        },
        {
          id: 'h3',
          name: 'Read 10 pages',
          category: 'Reading',
          days: [true, true, true, false, true, false, false]
        },
        {
          id: 'h4',
          name: 'Revise previous topics',
          category: 'Recall',
          days: [true, false, true, true, false, false, false]
        },
        {
          id: 'h5',
          name: 'Complete assignments',
          category: 'Deadlines',
          days: [true, true, true, true, false, false, false]
        },
        {
          id: 'h6',
          name: 'Exercise regularly',
          category: 'Wellness',
          days: [false, true, false, true, true, false, false]
        }
      ],
      resources: [
        {
          id: 'r1',
          title: 'MIT 18.06 Linear Algebra Lectures',
          description: 'Complete lecture series covering matrix factorization, eigenvalues, and vector spaces.',
          category: 'Mathematics',
          url: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/',
          favorite: true,
          addedDate: twoDaysAgo
        },
        {
          id: 'r2',
          title: 'MDN JavaScript DOM Reference',
          description: 'Clear examples for querySelector, event listeners, and browser storage APIs.',
          category: 'Programming',
          url: 'https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model',
          favorite: true,
          addedDate: yesterday
        },
        {
          id: 'r3',
          title: 'VisuAlgo Data Structures & Algorithms',
          description: 'Interactive step-by-step animations for sorting, trees, and graph traversals.',
          category: 'Computer Science',
          url: 'https://visualgo.net/en',
          favorite: false,
          addedDate: yesterday
        },
        {
          id: 'r4',
          title: 'Feynman Lectures on Physics Vol. II',
          description: 'Foundational readings on electromagnetism, fields, and wave mechanics.',
          category: 'Science',
          url: 'https://www.feynmanlectures.caltech.edu/',
          favorite: true,
          addedDate: today
        },
        {
          id: 'r5',
          title: 'Active Recall & Spaced Repetition Guide',
          description: 'Evidence-backed study workflow for retaining dense lecture material.',
          category: 'Productivity',
          url: 'https://www.coursera.org/learn/learning-how-to-learn',
          favorite: false,
          addedDate: today
        },
        {
          id: 'r6',
          title: 'Paul’s Online Math Notes – Calculus & ODEs',
          description: 'Worked practice problems and step-by-step exam prep cheat sheets.',
          category: 'Exam Preparation',
          url: 'https://tutorial.math.lamar.edu/',
          favorite: false,
          addedDate: today
        }
      ],
      activities: [
        {
          id: 'a1',
          text: 'Completed Eigenvalue Problem Solving session (60 min)',
          type: 'mint',
          timeLabel: 'Today · 10:05 AM'
        },
        {
          id: 'a2',
          text: 'Finished task: Build Async Fetch Error Wrapper',
          type: 'violet',
          timeLabel: 'Today · 11:20 AM'
        },
        {
          id: 'a3',
          text: 'Logged 2 focus sessions in Mathematics',
          type: 'mint',
          timeLabel: 'Today · 12:15 PM'
        },
        {
          id: 'a4',
          text: 'Added Feynman Lectures to Study Resources',
          type: 'coral',
          timeLabel: 'Yesterday · 07:40 PM'
        }
      ],
      syllabi: [
        {
          id: 'syl1',
          title: 'Linear Algebra Midterm',
          subject: 'Mathematics',
          examDate: addDaysISO(today, 5),
          dailyTargetMinutes: 75,
          topics: [
            { id: 'tp1', name: 'Gaussian Elimination & Row Reduction', estMinutes: 35, done: true },
            { id: 'tp2', name: 'Vector Spaces & Subspaces', estMinutes: 40, done: true },
            { id: 'tp3', name: 'Linear Independence & Basis', estMinutes: 45, done: false },
            { id: 'tp4', name: 'Matrix Transformations & Kernel', estMinutes: 45, done: false },
            { id: 'tp5', name: 'Determinants & Cramer’s Rule', estMinutes: 35, done: false },
            { id: 'tp6', name: 'Eigenvalues & Characteristic Equations', estMinutes: 50, done: false },
            { id: 'tp7', name: 'Diagonalization & Spectral Theorem', estMinutes: 50, done: false },
            { id: 'tp8', name: 'Orthogonal Projections & Gram-Schmidt', estMinutes: 45, done: false }
          ]
        },
        {
          id: 'syl2',
          title: 'Data Structures & Algorithms Final',
          subject: 'Computer Science',
          examDate: addDaysISO(today, 8),
          dailyTargetMinutes: 90,
          topics: [
            { id: 'tp9', name: 'Asymptotic Analysis & Recurrence Trees', estMinutes: 40, done: true },
            { id: 'tp10', name: 'AVL Trees & Rotations', estMinutes: 50, done: false },
            { id: 'tp11', name: 'Binary Heaps & Priority Queues', estMinutes: 40, done: false },
            { id: 'tp12', name: 'Graph Traversals (BFS / DFS / Topo Sort)', estMinutes: 50, done: false },
            { id: 'tp13', name: 'Shortest Paths (Dijkstra & Bellman-Ford)', estMinutes: 55, done: false },
            { id: 'tp14', name: 'Dynamic Programming Memoization Patterns', estMinutes: 60, done: false }
          ]
        }
      ],
      flashcards: [
        {
          id: 'fc1',
          subject: 'Mathematics',
          front: 'When is an n × n matrix A diagonalizable?',
          back: 'When A has n linearly independent eigenvectors (equivalently, geometric multiplicity equals algebraic multiplicity for every eigenvalue).',
          confidence: 'learning'
        },
        {
          id: 'fc2',
          subject: 'Computer Science',
          front: 'What is the worst-case time complexity of AVL tree lookup, insertion, and deletion?',
          back: 'O(log n) for all three operations because balance factors stay within {-1, 0, +1}, keeping tree height strictly logarithmic.',
          confidence: 'mastered'
        },
        {
          id: 'fc3',
          subject: 'Physics',
          front: 'State Faraday’s Law of Electromagnetic Induction.',
          back: 'The induced electromotive force (EMF) around a closed loop equals the negative rate of change of magnetic flux through the surface: ε = -dΦ_B / dt.',
          confidence: 'review'
        },
        {
          id: 'fc4',
          subject: 'Chemistry',
          front: 'How do SN1 and SN2 reactions differ in stereochemistry?',
          back: 'SN1 proceeds through a planar carbocation intermediate yielding racemization; SN2 happens in one backside-attack step causing inversion of configuration.',
          confidence: 'review'
        },
        {
          id: 'fc5',
          subject: 'Programming',
          front: 'Why use localStorage JSON serialization carefully in browser apps?',
          back: 'Wrap JSON.parse in try/catch and validate schema fields on load so partial or corrupted saved data never breaks rendering.',
          confidence: 'mastered'
        }
      ],
      integrations: [
        {
          id: 'int1',
          name: 'Syllabus PDF & Topic Splitter API',
          category: 'Academic Parsing',
          status: 'visual-preview',
          enabled: true,
          description: 'Parses university course syllabi into structured chapter lists and weighted exam milestones.',
          endpointPreview: 'POST /api/v1/syllabus/divide',
          samplePayload: '{\n  "course": "CS-301 Algorithms",\n  "examDate": "2026-12-10",\n  "modules": ["AVL Trees", "Heaps", "Dijkstra", "DP"],\n  "dailyPomodoros": 3\n}'
        },
        {
          id: 'int2',
          name: 'Google Calendar Exam Sync',
          category: 'Schedule Sync',
          status: 'visual-preview',
          enabled: true,
          description: 'Visually maps divided daily syllabus units into morning and afternoon focus blocks on your calendar.',
          endpointPreview: 'POST /api/v1/calendar/blocks',
          samplePayload: '{\n  "calendarId": "primary",\n  "blockTitle": "Linear Algebra · Eigenvalues",\n  "durationMin": 50,\n  "reminderBefore": 15\n}'
        },
        {
          id: 'int3',
          name: 'University LMS Feed (Canvas / Moodle)',
          category: 'Deadlines Feed',
          status: 'coming-soon',
          enabled: false,
          description: 'Pulls upcoming assignment due dates and quiz schedules directly into your FOCUSFLOW task backlog.',
          endpointPreview: 'GET /api/v1/lms/upcoming-deadlines',
          samplePayload: '{\n  "provider": "canvas-ical",\n  "syncIntervalHours": 6,\n  "autoTagSubject": true\n}'
        },
        {
          id: 'int4',
          name: 'Exam Sprint Reminder Webhook',
          category: 'Alerts & Pacing',
          status: 'coming-soon',
          enabled: false,
          description: 'Dispatches a calm evening recap if today’s divided syllabus chapters are still unchecked.',
          endpointPreview: 'POST /api/v1/webhooks/exam-nudge',
          samplePayload: '{\n  "channel": "email-digest",\n  "sendAt": "20:30",\n  "onlyIfPendingChapters": true\n}'
        }
      ],
      courses: [
        {
          id: 'c1',
          code: 'MATH 240',
          name: 'Linear Algebra',
          subject: 'Mathematics',
          credits: 4,
          score: 94,
          targetScore: 95
        },
        {
          id: 'c2',
          code: 'CS 301',
          name: 'Data Structures & Algorithms',
          subject: 'Computer Science',
          credits: 4,
          score: 91,
          targetScore: 93
        },
        {
          id: 'c3',
          code: 'PHYS 210',
          name: 'Electromagnetism & Optics',
          subject: 'Physics',
          credits: 3,
          score: 86,
          targetScore: 90
        },
        {
          id: 'c4',
          code: 'CS 225',
          name: 'Web & Async Programming',
          subject: 'Programming',
          credits: 3,
          score: 96,
          targetScore: 95
        },
        {
          id: 'c5',
          code: 'CHEM 180',
          name: 'Organic Chemistry I',
          subject: 'Chemistry',
          credits: 3,
          score: 84,
          targetScore: 88
        }
      ],
      reflections: [
        {
          id: 'ref1',
          date: today,
          subject: 'Mathematics',
          energy: 4,
          win: 'Solved all eigenvalue diagonalization proofs cleanly without peeking at the key.',
          nextFocus: 'Review Gram-Schmidt orthogonalization steps before tomorrow’s quiz.'
        },
        {
          id: 'ref2',
          date: yesterday,
          subject: 'Computer Science',
          energy: 5,
          win: 'Implemented AVL left-right rotations and passed every balance factor test.',
          nextFocus: 'Benchmark binary heap priority queue edge cases.'
        },
        {
          id: 'ref3',
          date: twoDaysAgo,
          subject: 'Physics',
          energy: 3,
          win: 'Plotted Faraday induction lab measurements with clean error bars.',
          nextFocus: 'Revisit magnetic flux sign conventions in Ch. 29.'
        }
      ]
    };
  }

  function getData() {
    if (typeof localStorage === 'undefined') {
      return createDefaultData();
    }
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        var initial = createDefaultData();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
        return initial;
      }
      var parsed = JSON.parse(raw);
      var defaults = createDefaultData();
      if (!parsed || typeof parsed !== 'object') {
        return defaults;
      }
      if (!parsed.profile) parsed.profile = defaults.profile;
      if (!Array.isArray(parsed.tasks)) parsed.tasks = defaults.tasks;
      if (!Array.isArray(parsed.sessions)) parsed.sessions = defaults.sessions;
      if (!Array.isArray(parsed.pomodoroHistory)) parsed.pomodoroHistory = defaults.pomodoroHistory;
      if (!Array.isArray(parsed.habits)) parsed.habits = defaults.habits;
      if (!Array.isArray(parsed.resources)) parsed.resources = defaults.resources;
      if (!Array.isArray(parsed.activities)) parsed.activities = defaults.activities;
      if (!Array.isArray(parsed.syllabi)) parsed.syllabi = defaults.syllabi;
      if (!Array.isArray(parsed.flashcards)) parsed.flashcards = defaults.flashcards;
      if (!Array.isArray(parsed.integrations)) parsed.integrations = defaults.integrations;
      if (!Array.isArray(parsed.courses)) parsed.courses = defaults.courses;
      if (!Array.isArray(parsed.reflections)) parsed.reflections = defaults.reflections;
      return parsed;
    } catch (e) {
      return createDefaultData();
    }
  }

  function saveData(data) {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
    return data;
  }

  function resetData() {
    var fresh = createDefaultData();
    saveData(fresh);
    return fresh;
  }

  function addActivity(data, text, type) {
    var now = new Date();
    var timeStr = now.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit'
    });
    data.activities.unshift({
      id: 'act_' + Date.now(),
      text: text,
      type: type || 'violet',
      timeLabel: 'Today · ' + timeStr
    });
    if (data.activities.length > 15) {
      data.activities = data.activities.slice(0, 15);
    }
  }

  function filterTasks(tasks, filter, query, todayISO) {
    var today = todayISO || getTodayISO();
    var q = (query || '').trim().toLowerCase();
    var out = [];

    for (var i = 0; i < tasks.length; i++) {
      var t = tasks[i];
      var matchesFilter = true;
      if (filter === 'pending') {
        matchesFilter = !t.completed;
      } else if (filter === 'completed') {
        matchesFilter = !!t.completed;
      } else if (filter === 'high') {
        matchesFilter = t.priority === 'high' && !t.completed;
      } else if (filter === 'upcoming') {
        matchesFilter = !t.completed && t.dueDate >= today;
      }

      var matchesQuery = true;
      if (q) {
        var hay = (t.title + ' ' + (t.description || '') + ' ' + t.subject).toLowerCase();
        matchesQuery = hay.indexOf(q) !== -1;
      }

      if (matchesFilter && matchesQuery) {
        out.push(t);
      }
    }
    return out;
  }

  function sortPlannerSessions(sessions) {
    var copy = sessions.slice();
    copy.sort(function (a, b) {
      var da = (a.date || '') + ' ' + (a.startTime || '');
      var db = (b.date || '') + ' ' + (b.startTime || '');
      if (da < db) return -1;
      if (da > db) return 1;
      return 0;
    });
    return copy;
  }

  function getRecommendedNextTask(tasks) {
    var pending = [];
    for (var i = 0; i < tasks.length; i++) {
      if (!tasks[i].completed) {
        pending.push(tasks[i]);
      }
    }
    if (pending.length === 0) return null;
    var rank = { high: 0, medium: 1, low: 2 };
    pending.sort(function (a, b) {
      var ra = rank[a.priority] !== undefined ? rank[a.priority] : 3;
      var rb = rank[b.priority] !== undefined ? rank[b.priority] : 3;
      if (ra !== rb) return ra - rb;
      if (a.dueDate < b.dueDate) return -1;
      if (a.dueDate > b.dueDate) return 1;
      return 0;
    });
    return pending[0];
  }

  function calculateHabitStreak(daysArray) {
    if (!Array.isArray(daysArray) || daysArray.length === 0) return 0;
    var current = 0;
    var best = 0;
    for (var i = 0; i < daysArray.length; i++) {
      if (daysArray[i]) {
        current += 1;
        if (current > best) best = current;
      } else {
        current = 0;
      }
    }
    return best;
  }

  function calculateHabitCompletion(habits) {
    if (!Array.isArray(habits) || habits.length === 0) {
      return { completedChecks: 0, totalChecks: 0, percentage: 0 };
    }
    var completed = 0;
    var total = 0;
    for (var i = 0; i < habits.length; i++) {
      var days = habits[i].days || [];
      for (var j = 0; j < days.length; j++) {
        total += 1;
        if (days[j]) completed += 1;
      }
    }
    var pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completedChecks: completed, totalChecks: total, percentage: pct };
  }

  function getDaysUntilExam(examDateISO, todayISO) {
    if (!examDateISO) return 1;
    var baseStr = todayISO || getTodayISO();
    var bp = baseStr.split('-');
    var ep = examDateISO.split('-');
    var base = new Date(Number(bp[0]), Number(bp[1]) - 1, Number(bp[2]));
    var exam = new Date(Number(ep[0]), Number(ep[1]) - 1, Number(ep[2]));
    var diffMs = exam.getTime() - base.getTime();
    var diffDays = Math.round(diffMs / 86400000);
    return diffDays > 0 ? diffDays : 0;
  }

  function calculateSyllabusProgress(syllabus) {
    var topics = (syllabus && syllabus.topics) || [];
    var completed = 0;
    for (var i = 0; i < topics.length; i++) {
      if (topics[i].done) completed += 1;
    }
    var total = topics.length;
    var percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed: completed, total: total, percentage: percentage };
  }

  function divideSyllabusTopics(syllabus, todayISO) {
    var baseISO = todayISO || getTodayISO();
    var topics = (syllabus && syllabus.topics) || [];
    var remaining = [];
    for (var i = 0; i < topics.length; i++) {
      if (!topics[i].done) remaining.push(topics[i]);
    }
    if (remaining.length === 0) return [];

    var rawDays = getDaysUntilExam(syllabus.examDate, baseISO);
    // Reserve day 0..rawDays-1 (at least 1 day bucket so urgent today exams still divide cleanly)
    var studyDays = Math.max(1, Math.min(rawDays || 1, 14));
    var buckets = [];
    for (var d = 0; d < studyDays; d++) {
      var dateISO = addDaysISO(baseISO, d);
      var parts = dateISO.split('-');
      var dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      buckets.push({
        dayIndex: d + 1,
        dateISO: dateISO,
        dayLabel: d === 0 ? 'Today' : dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        topics: [],
        estimatedMinutes: 0,
        pomodoroCount: 0
      });
    }

    for (var t = 0; t < remaining.length; t++) {
      var bucketIdx = Math.floor((t * studyDays) / remaining.length);
      if (bucketIdx >= studyDays) bucketIdx = studyDays - 1;
      var topic = remaining[t];
      var mins = Number(topic.estMinutes) || 40;
      buckets[bucketIdx].topics.push(topic);
      buckets[bucketIdx].estimatedMinutes += mins;
      buckets[bucketIdx].pomodoroCount = Math.max(1, Math.ceil(buckets[bucketIdx].estimatedMinutes / 25));
    }

    var activeBuckets = [];
    for (var b = 0; b < buckets.length; b++) {
      if (buckets[b].topics.length > 0) {
        activeBuckets.push(buckets[b]);
      }
    }
    return activeBuckets;
  }

  function getRolling7Days(baseDate) {
    var today = getTodayISO(baseDate);
    var labels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    var out = [];
    for (var offset = -6; offset <= 0; offset++) {
      var iso = addDaysISO(today, offset);
      var parts = iso.split('-');
      var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      out.push({
        label: labels[d.getDay()],
        iso: iso,
        dayNumber: d.getDate()
      });
    }
    return out;
  }

  function calculateAnalyticsSummary(data, baseDate) {
    var today = getTodayISO(baseDate);
    var weekDates = getRolling7Days(baseDate);
    var totalMinutes = 0;
    var todayFocusSessions = 0;
    var todayStudyMinutes = 0;
    var subjectMinutes = {};
    var dailyMinutesMap = {};

    for (var w = 0; w < weekDates.length; w++) {
      dailyMinutesMap[weekDates[w].iso] = 0;
    }

    var history = data.pomodoroHistory || [];
    for (var i = 0; i < history.length; i++) {
      var entry = history[i];
      var mins = Number(entry.minutes) || 0;
      totalMinutes += mins;
      if (entry.date === today) {
        todayFocusSessions += 1;
        todayStudyMinutes += mins;
      }
      if (dailyMinutesMap.hasOwnProperty(entry.date)) {
        dailyMinutesMap[entry.date] += mins;
      }
      var subj = entry.subject || 'General';
      subjectMinutes[subj] = (subjectMinutes[subj] || 0) + mins;
    }

    var sessions = data.sessions || [];
    for (var s = 0; s < sessions.length; s++) {
      var sess = sessions[s];
      if (sess.completed) {
        var dur = Number(sess.duration) || 0;
        totalMinutes += dur;
        if (sess.date === today) {
          todayStudyMinutes += dur;
        }
        if (dailyMinutesMap.hasOwnProperty(sess.date)) {
          dailyMinutesMap[sess.date] += dur;
        }
        var sSubj = sess.subject || 'General';
        subjectMinutes[sSubj] = (subjectMinutes[sSubj] || 0) + dur;
      }
    }

    var weeklySeries = [];
    var weeklyMinutes = 0;
    for (var k = 0; k < weekDates.length; k++) {
      var wd = weekDates[k];
      var m = dailyMinutesMap[wd.iso] || 0;
      weeklyMinutes += m;
      weeklySeries.push({
        label: wd.label,
        iso: wd.iso,
        minutes: m,
        hours: Number((m / 60).toFixed(1))
      });
    }

    var subjectList = [];
    for (var key in subjectMinutes) {
      if (Object.prototype.hasOwnProperty.call(subjectMinutes, key)) {
        var sm = subjectMinutes[key];
        subjectList.push({
          subject: key,
          minutes: sm,
          hours: Number((sm / 60).toFixed(1)),
          percentage: totalMinutes > 0 ? Math.round((sm / totalMinutes) * 100) : 0,
          color: getSubjectColor(key)
        });
      }
    }
    subjectList.sort(function (a, b) {
      return b.minutes - a.minutes;
    });

    var tasks = data.tasks || [];
    var completedTasks = 0;
    for (var t = 0; t < tasks.length; t++) {
      if (tasks[t].completed) completedTasks += 1;
    }
    var taskRate = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

    var habitStats = calculateHabitCompletion(data.habits || []);
    var targetMinutes = ((data.profile && data.profile.dailyStudyTargetHours) || 4) * 60;
    var studyRatio = Math.min(1, todayStudyMinutes / Math.max(60, targetMinutes));
    var productivityScore = Math.min(
      100,
      Math.round(studyRatio * 45 + (taskRate / 100) * 30 + (habitStats.percentage / 100) * 25)
    );

    var activeDays = 0;
    for (var dIdx = 0; dIdx < weeklySeries.length; dIdx++) {
      if (weeklySeries[dIdx].minutes > 0) activeDays += 1;
    }

    return {
      totalMinutes: totalMinutes,
      totalHoursLabel: formatHours(totalMinutes),
      weeklyMinutes: weeklyMinutes,
      weeklyHoursLabel: formatHours(weeklyMinutes),
      todayStudyMinutes: todayStudyMinutes,
      todayFocusSessions: todayFocusSessions,
      completedTasks: completedTasks,
      totalTasks: tasks.length,
      taskCompletionRate: taskRate,
      habitCompletionRate: habitStats.percentage,
      productivityScore: productivityScore,
      consistencyDays: activeDays,
      streakDays: activeDays,
      weeklySeries: weeklySeries,
      subjectBreakdown: subjectList
    };
  }

  function scoreToGradeInfo(score) {
    var s = Math.max(0, Math.min(100, Number(score) || 0));
    if (s >= 93) return { letter: 'A', points: 4.0 };
    if (s >= 90) return { letter: 'A-', points: 3.7 };
    if (s >= 87) return { letter: 'B+', points: 3.3 };
    if (s >= 83) return { letter: 'B', points: 3.0 };
    if (s >= 80) return { letter: 'B-', points: 2.7 };
    if (s >= 77) return { letter: 'C+', points: 2.3 };
    if (s >= 73) return { letter: 'C', points: 2.0 };
    if (s >= 70) return { letter: 'C-', points: 1.7 };
    if (s >= 65) return { letter: 'D', points: 1.0 };
    return { letter: 'F', points: 0.0 };
  }

  function calculateGPA(courses) {
    var list = Array.isArray(courses) ? courses : [];
    var totalCredits = 0;
    var totalWeighted = 0;
    var totalScore = 0;
    for (var i = 0; i < list.length; i++) {
      var cr = Math.max(0, Number(list[i].credits) || 0);
      var info = scoreToGradeInfo(list[i].score);
      totalCredits += cr;
      totalWeighted += cr * info.points;
      totalScore += Number(list[i].score) || 0;
    }
    var gpa = totalCredits > 0 ? totalWeighted / totalCredits : 0;
    var avgScore = list.length > 0 ? Math.round(totalScore / list.length) : 0;
    return {
      gpa: Number(gpa.toFixed(2)),
      totalCredits: totalCredits,
      avgScore: avgScore,
      courseCount: list.length
    };
  }

  function applyTheme(theme) {
    if (typeof document === 'undefined') return;
    var html = document.documentElement;
    html.classList.remove('theme-sage', 'theme-evening', 'theme-light', 'theme-midnight');
    if (theme === 'sage') {
      html.classList.add('theme-sage');
    } else if (theme === 'evening') {
      html.classList.add('theme-evening');
    }
  }

  function showToast(message, variant) {
    if (typeof document === 'undefined') return;
    var container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }

    var toast = document.createElement('div');
    toast.className = 'toast toast-' + (variant || 'violet');
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(function () {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(6px)';
      toast.style.transition = 'opacity 180ms ease, transform 180ms ease';
      setTimeout(function () {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 200);
    }, 2800);
  }

  var lastFocusedBeforeModal = null;

  function openModal(modal) {
    if (!modal) return;
    lastFocusedBeforeModal = document.activeElement;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    var firstInput = modal.querySelector('input:not([type="hidden"]), select, textarea, button');
    if (firstInput) {
      setTimeout(function () {
        firstInput.focus();
      }, 30);
    }
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
      lastFocusedBeforeModal.focus();
      lastFocusedBeforeModal = null;
    }
  }

  function wireModal(modalId) {
    if (typeof document === 'undefined') return null;
    var modal = document.getElementById(modalId);
    if (!modal) return null;

    var closeBtns = modal.querySelectorAll('[data-close-modal]');
    for (var i = 0; i < closeBtns.length; i++) {
      closeBtns[i].addEventListener('click', function () {
        closeModal(modal);
      });
    }

    modal.addEventListener('click', function (e) {
      if (e.target === modal) {
        closeModal(modal);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('open')) {
        closeModal(modal);
      }
    });

    return modal;
  }

  function animateCounter(el, target, suffix, decimals) {
    if (!el) return;
    var dec = decimals || 0;
    var suf = suffix || '';
    var reduced = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      el.textContent = Number(target).toFixed(dec) + suf;
      return;
    }
    var start = Math.floor(target * 0.7);
    var duration = 320;
    var startTime = null;
    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = start + (target - start) * eased;
      el.textContent = value.toFixed(dec) + suf;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = Number(target).toFixed(dec) + suf;
      }
    }
    window.requestAnimationFrame(step);
  }

  function ensureAmbientCanvas() {
    if (typeof document === 'undefined') return;
    if (!document.querySelector('.ambient-canvas')) {
      var canvas = document.createElement('div');
      canvas.className = 'ambient-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      canvas.innerHTML =
        '<div class="ambient-orb orb-1"></div>' +
        '<div class="ambient-orb orb-2"></div>' +
        '<div class="ambient-orb orb-3"></div>' +
        '<div class="ambient-orb orb-4"></div>';
      document.body.insertBefore(canvas, document.body.firstChild);
    }

    if (!document.getElementById('scroll-progress-bar')) {
      var bar = document.createElement('div');
      bar.id = 'scroll-progress-bar';
      bar.className = 'scroll-progress-bar';
      bar.setAttribute('aria-hidden', 'true');
      document.body.insertBefore(bar, document.body.firstChild);

      function updateScrollProgress() {
        var docHeight = document.documentElement.scrollHeight - window.innerHeight;
        var pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
        bar.style.width = pct.toFixed(1) + '%';
      }

      updateScrollProgress();
      window.addEventListener('scroll', updateScrollProgress, { passive: true });
    }
  }

  function triggerCelebration(anchorEl) {
    if (typeof document === 'undefined') return;
    var reduced = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    var x = window.innerWidth / 2;
    var y = window.innerHeight / 2;
    if (anchorEl && anchorEl.getBoundingClientRect) {
      var rect = anchorEl.getBoundingClientRect();
      x = rect.left + rect.width / 2;
      y = rect.top + rect.height / 2;
    }

    var palette = ['#4353FF', '#0EA586', '#F25F5C', '#F59E0B', '#7C3AED'];
    for (var i = 0; i < 10; i++) {
      var dot = document.createElement('span');
      dot.className = 'celebration-dot';
      dot.style.left = x + 'px';
      dot.style.top = y + 'px';
      dot.style.backgroundColor = palette[i % palette.length];

      var angle = (Math.PI * 2 * i) / 10 + (Math.random() * 0.4 - 0.2);
      var dist = 28 + Math.random() * 28;
      dot.style.setProperty('--dx', Math.round(Math.cos(angle) * dist) + 'px');
      dot.style.setProperty('--dy', Math.round(Math.sin(angle) * dist - 10) + 'px');

      document.body.appendChild(dot);
      (function (node) {
        setTimeout(function () {
          if (node.parentNode) node.parentNode.removeChild(node);
        }, 680);
      })(dot);
    }
  }

  function initScrollReveal() {
    if (typeof document === 'undefined') return;
    var elements = document.querySelectorAll('.reveal-on-scroll');
    if (elements.length === 0) return;

    function revealVisible() {
      var triggerBottom = window.innerHeight * 0.92;
      for (var i = 0; i < elements.length; i++) {
        var el = elements[i];
        if (el.classList.contains('in-view')) continue;
        var rect = el.getBoundingClientRect();
        if (rect.top <= triggerBottom) {
          el.classList.add('in-view');
        }
      }
    }

    revealVisible();
    window.addEventListener('scroll', revealVisible, { passive: true });
    window.addEventListener('resize', revealVisible, { passive: true });
  }

  function initAppShell(activeKey) {
    if (typeof document === 'undefined') return;
    ensureAmbientCanvas();
    var data = getData();
    applyTheme(data.profile.theme || 'atelier');

    var navLinks = document.querySelectorAll('.sidebar-nav .nav-item');
    for (var i = 0; i < navLinks.length; i++) {
      if (navLinks[i].getAttribute('data-page') === activeKey) {
        navLinks[i].classList.add('active');
        navLinks[i].setAttribute('aria-current', 'page');
      }
    }

    var avatarEl = document.getElementById('sidebar-avatar');
    var nameEl = document.getElementById('sidebar-user-name');
    var goalEl = document.getElementById('sidebar-user-goal');
    if (avatarEl && data.profile.avatar) avatarEl.src = data.profile.avatar;
    if (nameEl) nameEl.textContent = data.profile.name || 'Student';
    if (goalEl) goalEl.textContent = data.profile.major || 'Study Workspace';

    var sidebar = document.getElementById('app-sidebar');
    var overlay = document.getElementById('sidebar-overlay');
    var menuBtn = document.getElementById('mobile-menu-btn');

    function closeDrawer() {
      if (sidebar) sidebar.classList.remove('open');
      if (overlay) overlay.classList.remove('open');
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    }

    if (menuBtn && sidebar) {
      menuBtn.addEventListener('click', function () {
        var isOpen = sidebar.classList.toggle('open');
        if (overlay) overlay.classList.toggle('open', isOpen);
        menuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
    }
    if (overlay) {
      overlay.addEventListener('click', closeDrawer);
    }
    for (var n = 0; n < navLinks.length; n++) {
      navLinks[n].addEventListener('click', closeDrawer);
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sidebar && sidebar.classList.contains('open')) {
        closeDrawer();
      }
    });

    var contentSections = document.querySelectorAll('.app-content > *');
    for (var cs = 0; cs < contentSections.length; cs++) {
      contentSections[cs].classList.add('app-section-enter');
      contentSections[cs].style.animationDelay = Math.min(cs * 55, 220) + 'ms';
    }

    initScrollReveal();
  }

  var FocusFlow = {
    STORAGE_KEY: STORAGE_KEY,
    SUBJECT_COLORS: SUBJECT_COLORS,
    formatTime: formatTime,
    formatHours: formatHours,
    getTodayISO: getTodayISO,
    addDaysISO: addDaysISO,
    formatReadableDate: formatReadableDate,
    getWeekDates: getWeekDates,
    getSubjectColor: getSubjectColor,
    escapeHTML: escapeHTML,
    createDefaultData: createDefaultData,
    getData: getData,
    saveData: saveData,
    resetData: resetData,
    addActivity: addActivity,
    filterTasks: filterTasks,
    sortPlannerSessions: sortPlannerSessions,
    getRecommendedNextTask: getRecommendedNextTask,
    calculateHabitStreak: calculateHabitStreak,
    calculateHabitCompletion: calculateHabitCompletion,
    getDaysUntilExam: getDaysUntilExam,
    calculateSyllabusProgress: calculateSyllabusProgress,
    divideSyllabusTopics: divideSyllabusTopics,
    calculateAnalyticsSummary: calculateAnalyticsSummary,
    scoreToGradeInfo: scoreToGradeInfo,
    calculateGPA: calculateGPA,
    applyTheme: applyTheme,
    showToast: showToast,
    openModal: openModal,
    closeModal: closeModal,
    wireModal: wireModal,
    animateCounter: animateCounter,
    ensureAmbientCanvas: ensureAmbientCanvas,
    triggerCelebration: triggerCelebration,
    initScrollReveal: initScrollReveal,
    initAppShell: initAppShell
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = FocusFlow;
  } else {
    root.FocusFlow = FocusFlow;
  }
})(typeof window !== 'undefined' ? window : globalThis);
