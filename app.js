(() => {
  'use strict';

  const STORAGE_KEY = 'steadyweek_int335_v1';

  // Helper: local YYYY-MM-DD offset by N days
  function getLocalDateISO(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function formatDisplayDate(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    }).format(dt);
  }

  function createDefaultState() {
    return {
      theme: window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
      profile: {
        name: 'Pirzada Salman',
        meta: '2nd Year • Hostel',
        waterGoal: 8,
        slotGoal: 3
      },
      water: {
        glasses: 3,
        nudgeEnabled: true
      },
      meals: [
        { id: 'breakfast', name: 'Breakfast', window: '07:30–09:30', status: 'snack' }, // pending | done | snack
        { id: 'lunch', name: 'Lunch', window: '12:30–14:30', status: 'done' },
        { id: 'snack', name: 'Evening Tea', window: '17:00–18:00', status: 'pending' },
        { id: 'dinner', name: 'Dinner', window: '19:30–21:30', status: 'pending' }
      ],
      sleep: {
        bedtime: '23:30',
        waketime: '07:00',
        winddown: [
          { id: 'w1', label: 'Pause heavy topics 20 mins before bed', done: false },
          { id: 'w2', label: 'Refill water bottle & keep by bedside', done: true },
          { id: 'w3', label: 'Pick top 2 priorities for tomorrow', done: false },
          { id: 'w4', label: 'Lights out on target bedtime', done: false }
        ]
      },
      tasks: [
        {
          id: 't1',
          title: 'Solve Operating Systems PYQ Paper (2024)',
          category: 'PYQ',
          done: false,
          catchup: false
        },
        {
          id: 't2',
          title: 'Revise DBMS Normalization & ACID Properties',
          category: 'Revision',
          done: false,
          catchup: false
        },
        {
          id: 't3',
          title: 'Computer Networks Routing Diagrams',
          category: 'Concepts',
          done: false,
          catchup: true
        }
      ],
      focusedTaskId: 't1',
      timer: {
        studyMins: 50,
        breakMins: 10,
        phase: 'focus', // focus | break
        slotsDone: 1,
        focusMinsToday: 50,
        breaksDone: 1
      },
      exams: [
        {
          id: 'e1',
          subject: 'Operating Systems',
          date: getLocalDateISO(2),
          time: '09:30',
          confidence: 3,
          topics: [
            { id: 'os1', name: 'CPU Scheduling & Threads', status: 'mastered' },
            { id: 'os2', name: 'Deadlocks & Banker’s Algo', status: 'revised' },
            { id: 'os3', name: 'Paging & Virtual Memory', status: 'todo' }
          ]
        },
        {
          id: 'e2',
          subject: 'Database Management Systems',
          date: getLocalDateISO(3),
          time: '09:30',
          confidence: 3,
          topics: [
            { id: 'db1', name: 'ER Model & SQL Joins', status: 'mastered' },
            { id: 'db2', name: 'Normalization (1NF–BCNF)', status: 'revised' },
            { id: 'db3', name: 'Transactions & Concurrency', status: 'todo' }
          ]
        },
        {
          id: 'e3',
          subject: 'Computer Networks',
          date: getLocalDateISO(6),
          time: '14:00',
          confidence: 4,
          topics: [
            { id: 'cn1', name: 'OSI & TCP/IP Layers', status: 'mastered' },
            { id: 'cn2', name: 'IP Subnetting & Routing', status: 'revised' },
            { id: 'cn3', name: 'Congestion Control & DNS', status: 'todo' }
          ]
        }
      ],
      caffeineCount: 1,
      brainDump: [
        { id: 'd1', text: 'Little’s Law: L = λ × W (review for OS queuing)', tag: 'Formula', resolved: false },
        { id: 'd2', text: 'Confirm Unit 3 deadlock example with roommate after mess', tag: 'Doubt', resolved: false }
      ],
      goBag: [
        { id: 'g1', label: 'University ID & Admit Card / Hall Ticket', packed: true },
        { id: 'g2', label: '2 Blue/Black Pens + Pencil + Ruler', packed: true },
        { id: 'g3', label: 'Scientific Calculator (battery checked)', packed: false },
        { id: 'g4', label: 'Transparent Water Bottle (filled)', packed: false },
        { id: 'g5', label: 'Light Snack (biscuits / dry fruits)', packed: false },
        { id: 'g6', label: '1-Page Quick Formula Summary Sheet', packed: false }
      ],
      adjustmentNotes:
        'Morning started at 8:00 AM. Kept biscuits & dry fruits on desk before important lecture; shifted CN routing diagrams to the evening catch-up slot.',
      reflections: [
        {
          date: getLocalDateISO(-1),
          energy: 'Steady',
          stress: 'Manageable',
          win: 'Used 50–10 cycle with headphones and avoided late-night cramming.'
        }
      ]
    };
  }

  function loadState() {
    const defaults = createDefaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      return {
        ...defaults,
        ...parsed,
        caffeineCount: typeof parsed.caffeineCount === 'number' ? parsed.caffeineCount : defaults.caffeineCount,
        brainDump: Array.isArray(parsed.brainDump) ? parsed.brainDump : defaults.brainDump,
        goBag: Array.isArray(parsed.goBag) ? parsed.goBag : defaults.goBag
      };
    } catch {
      return defaults;
    }
  }

  let state = loadState();
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }

  // =========================================================================
  // Toast Notifications
  // =========================================================================
  const toastRegion = document.getElementById('toast-region');
  function showToast(message) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    toastRegion.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 4200);
  }

  // =========================================================================
  // Theme Switcher (Light, Simple Dark, VS Code Dracula, VS Code Night Owl)
  // =========================================================================
  const VALID_THEMES = ['light', 'dark', 'dracula', 'night-owl'];
  const THEME_NAMES = {
    light: 'Light',
    dark: 'Simple Dark',
    dracula: 'VS Code Dracula',
    'night-owl': 'VS Code Night Owl'
  };

  function applyTheme(theme) {
    const chosen = VALID_THEMES.includes(theme) ? theme : 'light';
    state.theme = chosen;
    document.documentElement.setAttribute('data-theme', chosen);
    document.querySelectorAll('.theme-option').forEach((btn) => {
      const active = btn.dataset.themeChoice === chosen;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    saveState();
  }

  document.querySelectorAll('.theme-option').forEach((btn) => {
    btn.addEventListener('click', () => {
      const choice = btn.dataset.themeChoice;
      applyTheme(choice);
      showToast(`Theme switched to ${THEME_NAMES[choice] || choice}.`);
    });
  });

  const navBtns = document.querySelectorAll('.nav-btn');
  const viewPanels = document.querySelectorAll('.view-panel');

  function switchView(viewName) {
    navBtns.forEach((btn) => {
      const active = btn.dataset.view === viewName;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    viewPanels.forEach((panel) => {
      const match = panel.id === `view-${viewName}`;
      panel.hidden = !match;
      panel.classList.toggle('is-active', match);
    });
  }

  navBtns.forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  // Flow ribbon quick jumps
  document.getElementById('flow-steps').addEventListener('click', (e) => {
    const chip = e.target.closest('.flow-chip');
    if (!chip) return;
    document.querySelectorAll('.flow-chip').forEach((c) => c.classList.remove('is-active'));
    chip.classList.add('is-active');
    const step = chip.dataset.flow;
    if (step === 'reflect') {
      switchView('reflect');
    } else if (step === 'open') {
      switchView('planner');
    } else {
      switchView('today');
    }
  });

  // =========================================================================
  // Profile & Topbar
  // =========================================================================
  function renderProfileAndHeader() {
    const firstName = state.profile.name.trim().split(/\s+/)[0] || 'Friend';
    const initials = state.profile.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('');

    document.querySelector('.persona-avatar').textContent = initials || 'ST';
    document.getElementById('sidebar-student-name').textContent = state.profile.name;
    document.getElementById('sidebar-student-meta').textContent = state.profile.meta;
    document.getElementById('greeting-heading').textContent = `Keep today steady, ${firstName}`;

    const todayStr = new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric'
    }).format(new Date());
    document.getElementById('today-date-label').textContent = `${todayStr} • Exam Week Mode`;

    renderBalanceScore();
  }

  // =========================================================================
  // Hydration Tracker
  // =========================================================================
  const CIRCUMFERENCE = 2 * Math.PI * 38; // 238.76
  function renderWater() {
    const goal = Math.max(1, Number(state.profile.waterGoal) || 8);
    const glasses = Math.max(0, state.water.glasses);
    const pct = Math.min(1, glasses / goal);
    const offset = CIRCUMFERENCE * (1 - pct);

    document.getElementById('water-ring-fill').style.strokeDashoffset = offset.toFixed(2);
    document.getElementById('water-glasses-count').textContent = String(glasses);
    document.getElementById('water-goal-count').textContent = String(goal);
    document.getElementById('water-ml-count').textContent = `${(glasses * 250).toLocaleString()} ml`;
    document.getElementById('toggle-water-nudge').checked = state.water.nudgeEnabled;

    const tip = document.getElementById('water-tip-text');
    if (glasses >= goal) {
      tip.textContent = 'Hydration goal reached! Steady focus protected.';
    } else if (glasses >= Math.ceil(goal / 2)) {
      tip.textContent = 'Good pace — take a sip between study slots.';
    } else {
      tip.textContent = 'Keep your bottle within arm’s reach on your desk.';
    }
  }

  document.getElementById('btn-add-water').addEventListener('click', () => {
    state.water.glasses = Math.min(20, state.water.glasses + 1);
    saveState();
    renderWater();
    renderBalanceScore();
    if (state.water.glasses === state.profile.waterGoal) {
      showToast('Daily hydration target reached!');
    }
  });

  document.getElementById('btn-sub-water').addEventListener('click', () => {
    state.water.glasses = Math.max(0, state.water.glasses - 1);
    saveState();
    renderWater();
    renderBalanceScore();
  });

  document.getElementById('toggle-water-nudge').addEventListener('change', (e) => {
    state.water.nudgeEnabled = e.target.checked;
    saveState();
    showToast(e.target.checked ? 'Gentle hydration nudge enabled during study.' : 'Hydration nudge paused.');
  });

  // =========================================================================
  // Hostel Meals & Quick Snacks
  // =========================================================================
  function getNextMealLabel() {
    const now = new Date();
    const minsNow = now.getHours() * 60 + now.getMinutes();
    const windows = [
      { name: 'Breakfast', end: 9 * 60 + 30, label: 'Breakfast 07:30' },
      { name: 'Lunch', end: 14 * 60 + 30, label: 'Lunch 12:30' },
      { name: 'Evening Tea', end: 18 * 60, label: 'Tea 17:00' },
      { name: 'Dinner', end: 21 * 60 + 30, label: 'Dinner 19:30' }
    ];
    const upcoming = windows.find((w) => minsNow < w.end);
    return upcoming ? `Next: ${upcoming.label}` : 'All mess windows done';
  }

  function renderMeals() {
    const list = document.getElementById('meal-list');
    list.innerHTML = '';
    document.getElementById('next-meal-chip').textContent = getNextMealLabel();

    const statusLabels = {
      pending: 'Pending',
      done: 'Mess Meal',
      snack: 'Light Snack'
    };

    state.meals.forEach((meal) => {
      const li = document.createElement('li');
      li.className = 'meal-item';
      if (meal.status === 'done') li.classList.add('is-done');
      if (meal.status === 'snack') li.classList.add('is-snack');
      li.setAttribute('role', 'button');
      li.setAttribute('tabindex', '0');
      li.title = 'Click to cycle: Pending → Mess Meal → Light Snack';

      const left = document.createElement('div');
      const nameSpan = document.createElement('span');
      nameSpan.className = 'meal-name';
      nameSpan.textContent = meal.name;
      const timeSpan = document.createElement('span');
      timeSpan.className = 'meal-time';
      timeSpan.textContent = meal.window;
      left.append(nameSpan, timeSpan);

      const badge = document.createElement('span');
      badge.className = 'meal-status-pill';
      badge.textContent = statusLabels[meal.status] || 'Pending';

      li.append(left, badge);

      const cycleMeal = () => {
        const order = ['pending', 'done', 'snack'];
        const nextIdx = (order.indexOf(meal.status) + 1) % order.length;
        meal.status = order[nextIdx];
        saveState();
        renderMeals();
        renderBalanceScore();
      };

      li.addEventListener('click', cycleMeal);
      li.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          cycleMeal();
        }
      });

      list.appendChild(li);
    });
  }

  // =========================================================================
  // Sleep & Night Wind-Down
  // =========================================================================
  function calcSleepHours(bedStr, wakeStr) {
    const [bh, bm] = bedStr.split(':').map(Number);
    const [wh, wm] = wakeStr.split(':').map(Number);
    let diff = wh * 60 + wm - (bh * 60 + bm);
    if (diff <= 0) diff += 24 * 60;
    return diff / 60;
  }

  function renderSleep() {
    const bedInput = document.getElementById('input-bedtime');
    const wakeInput = document.getElementById('input-waketime');
    bedInput.value = state.sleep.bedtime;
    wakeInput.value = state.sleep.waketime;

    const hrs = calcSleepHours(state.sleep.bedtime, state.sleep.waketime);
    const chip = document.getElementById('sleep-duration-chip');
    chip.textContent = `${hrs.toFixed(1)} hrs planned`;
    chip.classList.toggle('is-low', hrs < 6.5);
    if (hrs < 6.5) {
      chip.title = 'Below 6.5 hrs can hurt morning focus and exam recall.';
    } else {
      chip.title = 'Healthy sleep window for exam retention.';
    }

    const list = document.getElementById('winddown-list');
    list.innerHTML = '';
    state.sleep.winddown.forEach((item) => {
      const label = document.createElement('label');
      label.className = 'check-row';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = item.done;
      cb.addEventListener('change', () => {
        item.done = cb.checked;
        saveState();
        renderBalanceScore();
      });
      const text = document.createElement('span');
      text.textContent = item.label;
      label.append(cb, text);
      list.appendChild(label);
    });
  }

  document.getElementById('input-bedtime').addEventListener('change', (e) => {
    if (!e.target.value) return;
    state.sleep.bedtime = e.target.value;
    saveState();
    renderSleep();
    renderBalanceScore();
    const hrs = calcSleepHours(state.sleep.bedtime, state.sleep.waketime);
    if (hrs < 6.5) {
      showToast('Under 6.5 hrs sleep planned — try moving heavy revision to morning.');
    }
  });

  document.getElementById('input-waketime').addEventListener('change', (e) => {
    if (!e.target.value) return;
    state.sleep.waketime = e.target.value;
    saveState();
    renderSleep();
    renderBalanceScore();
  });

  // =========================================================================
  // Priority Study Tasks & Flexible Catch-Up Slot
  // =========================================================================
  function renderTasks() {
    const priorityList = document.getElementById('priority-task-list');
    const catchupList = document.getElementById('catchup-task-list');
    priorityList.innerHTML = '';
    catchupList.innerHTML = '';

    const priorities = state.tasks.filter((t) => !t.catchup);
    const catchups = state.tasks.filter((t) => t.catchup);

    const activeCount = priorities.filter((t) => !t.done).length;
    document.getElementById('priority-count-tag').textContent = `${activeCount} / 3 active`;

    if (priorities.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'empty-state';
      empty.textContent = 'No priority tasks yet. Add 1–3 realistic tasks for today.';
      priorityList.appendChild(empty);
    } else {
      priorities.forEach((t) => priorityList.appendChild(buildTaskItem(t, false)));
    }

    if (catchups.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'empty-state';
      empty.textContent = 'Catch-up slot is clear! If a study topic runs longer than expected, move it here with zero guilt.';
      catchupList.appendChild(empty);
    } else {
      catchups.forEach((t) => catchupList.appendChild(buildTaskItem(t, true)));
    }

    const focused = state.tasks.find((t) => t.id === state.focusedTaskId && !t.done);
    document.getElementById('timer-task-label').textContent = focused
      ? focused.title
      : 'Pick a priority task →';
  }

  function buildTaskItem(task, isCatchup) {
    const li = document.createElement('li');
    li.className = 'task-item';
    if (task.done) li.classList.add('is-done');
    if (state.focusedTaskId === task.id && !task.done) li.classList.add('is-focused');

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.className = 'task-check';
    cb.checked = task.done;
    cb.setAttribute('aria-label', `Mark ${task.title} as complete`);
    cb.addEventListener('change', () => {
      task.done = cb.checked;
      saveState();
      renderTasks();
      renderBalanceScore();
    });

    const body = document.createElement('div');
    body.className = 'task-body';
    const title = document.createElement('span');
    title.className = 'task-title';
    title.textContent = task.title;
    const meta = document.createElement('div');
    meta.className = 'task-meta';
    const tag = document.createElement('span');
    tag.className = 'tag-badge';
    tag.textContent = task.category;
    meta.appendChild(tag);
    body.append(title, meta);

    const actions = document.createElement('div');
    actions.className = 'task-actions';

    if (!task.done) {
      const focusBtn = document.createElement('button');
      focusBtn.type = 'button';
      focusBtn.className = 'task-mini-btn';
      focusBtn.textContent = state.focusedTaskId === task.id ? 'Active' : 'Focus';
      focusBtn.addEventListener('click', () => {
        state.focusedTaskId = task.id;
        saveState();
        renderTasks();
      });
      actions.appendChild(focusBtn);
    }

    const moveBtn = document.createElement('button');
    moveBtn.type = 'button';
    moveBtn.className = 'task-mini-btn';
    moveBtn.textContent = isCatchup ? 'To Priority' : 'Catch-Up';
    moveBtn.title = isCatchup ? 'Restore to today’s priorities' : 'Move to flexible catch-up slot';
    moveBtn.addEventListener('click', () => {
      task.catchup = !task.catchup;
      saveState();
      renderTasks();
      showToast(
        task.catchup
          ? 'Moved to Catch-Up Slot — adjust calmly, no failure.'
          : 'Restored to Priority Tasks.'
      );
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'icon-btn';
    delBtn.textContent = '✕';
    delBtn.setAttribute('aria-label', `Delete ${task.title}`);
    delBtn.addEventListener('click', () => {
      state.tasks = state.tasks.filter((x) => x.id !== task.id);
      if (state.focusedTaskId === task.id) state.focusedTaskId = null;
      saveState();
      renderTasks();
    });

    actions.append(moveBtn, delBtn);
    li.append(cb, body, actions);
    return li;
  }

  document.getElementById('form-add-task').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('input-task-title');
    const select = document.getElementById('input-task-type');
    addStudyTask(input.value.trim(), select.value);
    input.value = '';
  });

  function addStudyTask(title, category = 'Revision') {
    if (!title) return;
    const activePriorities = state.tasks.filter((t) => !t.catchup && !t.done).length;
    const putInCatchup = activePriorities >= 3;

    const newTask = {
      id: `t_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      title,
      category,
      done: false,
      catchup: putInCatchup
    };
    state.tasks.push(newTask);
    if (!state.focusedTaskId && !putInCatchup) {
      state.focusedTaskId = newTask.id;
    }
    saveState();
    renderTasks();
    if (putInCatchup) {
      showToast('3 priorities already active — placed in Catch-Up Slot to keep today realistic.');
    }
  }

  document.querySelectorAll('.quick-preset-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      addStudyTask(chip.dataset.presetTitle, chip.dataset.presetCat);
    });
  });

  // =========================================================================
  // 50-10 Study & Break Timer (Wall-clock accurate)
  // =========================================================================
  let timerInterval = null;
  let timerRunning = false;
  let secondsRemaining = state.timer.studyMins * 60;
  let endTimestamp = null;
  let studyElapsedSinceWaterNudge = 0;

  const timerDisplay = document.getElementById('timer-display');
  const startTimerBtn = document.getElementById('btn-timer-start');
  const phaseBadge = document.getElementById('timer-phase-badge');

  function formatMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  function renderTimer() {
    timerDisplay.textContent = formatMMSS(secondsRemaining);
    const isBreak = state.timer.phase === 'break';
    phaseBadge.textContent = isBreak ? 'Break Reset' : 'Focus Slot';
    phaseBadge.classList.toggle('is-break', isBreak);
    startTimerBtn.textContent = timerRunning
      ? 'Pause'
      : isBreak
      ? 'Start Break'
      : 'Start Focus';

    document.getElementById('stat-slots-done').textContent = `${state.timer.slotsDone} / ${state.profile.slotGoal}`;
    document.getElementById('stat-focus-mins').textContent = `${state.timer.focusMinsToday} min`;
    document.getElementById('stat-breaks-done').textContent = String(state.timer.breaksDone);
  }

  function playGentleChime() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const now = ctx.currentTime;
      [523.25, 659.25].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.16);
        gain.gain.setValueAtTime(0.001, now + idx * 0.16);
        gain.gain.exponentialRampToValueAtTime(0.12, now + idx * 0.16 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.16 + 0.7);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.16);
        osc.stop(now + idx * 0.16 + 0.75);
      });
    } catch {
      // AudioContext blocked or unavailable
    }
  }

  function stopTimer() {
    timerRunning = false;
    clearInterval(timerInterval);
    timerInterval = null;
    endTimestamp = null;
    renderTimer();
  }

  function startTimer() {
    if (timerRunning) {
      stopTimer();
      return;
    }
    timerRunning = true;
    endTimestamp = Date.now() + secondsRemaining * 1000;
    renderTimer();

    timerInterval = setInterval(() => {
      const diff = Math.round((endTimestamp - Date.now()) / 1000);
      if (state.timer.phase === 'focus') {
        studyElapsedSinceWaterNudge += 1;
        if (
          state.water.nudgeEnabled &&
          studyElapsedSinceWaterNudge >= 45 * 60 &&
          state.water.glasses < state.profile.waterGoal
        ) {
          studyElapsedSinceWaterNudge = 0;
          playGentleChime();
          showToast('Hydration cue: take a quick sip of water to stay sharp.');
        }
      }

      if (diff <= 0) {
        stopTimer();
        playGentleChime();
        if (state.timer.phase === 'focus') {
          state.timer.slotsDone += 1;
          state.timer.focusMinsToday += state.timer.studyMins;
          state.timer.phase = 'break';
          secondsRemaining = state.timer.breakMins * 60;
          showToast(
            `${state.timer.studyMins} min focus complete! Drink water, stretch your eyes, and enjoy a ${state.timer.breakMins}-min reset.`
          );
        } else {
          state.timer.breaksDone += 1;
          state.timer.phase = 'focus';
          secondsRemaining = state.timer.studyMins * 60;
          showToast('Break complete! Ready for your next calm study slot.');
        }
        saveState();
        renderTimer();
        renderBalanceScore();
      } else {
        secondsRemaining = diff;
        timerDisplay.textContent = formatMMSS(secondsRemaining);
      }
    }, 1000);
  }

  startTimerBtn.addEventListener('click', startTimer);

  document.getElementById('btn-timer-break').addEventListener('click', () => {
    stopTimer();
    state.timer.phase = 'break';
    secondsRemaining = state.timer.breakMins * 60;
    state.timer.breaksDone += 1;
    saveState();
    renderTimer();
    renderBalanceScore();
    startTimer();
  });

  document.getElementById('btn-timer-reset').addEventListener('click', () => {
    stopTimer();
    state.timer.phase = 'focus';
    secondsRemaining = state.timer.studyMins * 60;
    renderTimer();
  });

  // Complete active focused task right from timer card
  document.getElementById('btn-complete-active-task').addEventListener('click', () => {
    const active = state.tasks.find((t) => t.id === state.focusedTaskId && !t.done);
    if (!active) {
      showToast('Select an active priority task first.');
      return;
    }
    active.done = true;
    const nextTask = state.tasks.find((t) => !t.done && !t.catchup);
    state.focusedTaskId = nextTask ? nextTask.id : null;
    saveState();
    renderTasks();
    renderBalanceScore();
    showToast(`Completed "${active.title}"!`);
  });

  // Zen Mode toggle
  const zenBtn = document.getElementById('btn-zen-toggle');
  zenBtn.addEventListener('click', () => {
    const active = document.body.classList.toggle('zen-mode');
    zenBtn.textContent = active ? 'Exit Zen' : 'Zen Mode';
    zenBtn.setAttribute('aria-pressed', String(active));
  });

  // Spacebar shortcut to Start/Pause timer when not typing
  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Space') return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return;
    if (document.querySelector('dialog[open]')) return;
    e.preventDefault();
    startTimer();
  });

  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.preset-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      stopTimer();
      state.timer.studyMins = Number(btn.dataset.study);
      state.timer.breakMins = Number(btn.dataset.break);
      state.timer.phase = 'focus';
      secondsRemaining = state.timer.studyMins * 60;
      saveState();
      renderTimer();
    });
  });

  // =========================================================================
  // Offline Web Audio Hostel Sound Mask (Brown Noise / Soft Rain / Library)
  // =========================================================================
  let audioCtx = null;
  let noiseSource = null;
  let noiseGain = null;
  let activeSoundMode = 'brown';
  let audioPlaying = false;

  const audioToggleBtn = document.getElementById('btn-audio-toggle');

  function startNoiseMask(mode) {
    stopNoiseMask();
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const bufferSize = audioCtx.sampleRate * 2;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);

    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (mode === 'brown') {
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 2.8;
      } else if (mode === 'rain') {
        data[i] = white * 0.35;
      } else {
        // subtle warm room hum
        data[i] = (lastOut + 0.04 * white) / 1.04;
        lastOut = data[i];
        data[i] *= 1.6;
      }
    }

    noiseSource = audioCtx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;

    const filter = audioCtx.createBiquadFilter();
    filter.type = mode === 'rain' ? 'bandpass' : 'lowpass';
    filter.frequency.value = mode === 'rain' ? 950 : mode === 'library' ? 320 : 420;

    noiseGain = audioCtx.createGain();
    noiseGain.gain.value = mode === 'rain' ? 0.14 : 0.22;

    noiseSource.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(audioCtx.destination);
    noiseSource.start();

    audioPlaying = true;
    audioToggleBtn.textContent = 'Playing';
    audioToggleBtn.setAttribute('aria-pressed', 'true');
  }

  function stopNoiseMask() {
    if (noiseSource) {
      try {
        noiseSource.stop();
      } catch {
        // ignore
      }
      noiseSource = null;
    }
    if (audioCtx) {
      audioCtx.close().catch(() => {});
      audioCtx = null;
    }
    audioPlaying = false;
    audioToggleBtn.textContent = 'Off';
    audioToggleBtn.setAttribute('aria-pressed', 'false');
  }

  audioToggleBtn.addEventListener('click', () => {
    if (audioPlaying) {
      stopNoiseMask();
    } else {
      startNoiseMask(activeSoundMode);
    }
  });

  document.querySelectorAll('.sound-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.sound-chip').forEach((c) => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      activeSoundMode = chip.dataset.sound;
      if (audioPlaying) startNoiseMask(activeSoundMode);
    });
  });

  // =========================================================================
  // Exam Schedule & Back-to-Back Stress Detector
  // =========================================================================
  function daysUntil(isoDate) {
    const todayIso = getLocalDateISO(0);
    const [ty, tm, td] = todayIso.split('-').map(Number);
    const [ey, em, ed] = isoDate.split('-').map(Number);
    const t = new Date(ty, tm - 1, td);
    const e = new Date(ey, em - 1, ed);
    return Math.round((e - t) / (1000 * 60 * 60 * 24));
  }

  function renderExams() {
    const sorted = [...state.exams].sort((a, b) => a.date.localeCompare(b.date));
    const upcoming = sorted.filter((ex) => daysUntil(ex.date) >= 0);

    // Topbar Next Exam Pill
    const pillText = document.getElementById('next-exam-text');
    if (upcoming.length > 0) {
      const next = upcoming[0];
      const d = daysUntil(next.date);
      const when = d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : `in ${d} days`;
      pillText.textContent = `Next: ${next.subject} (${when})`;
    } else {
      pillText.textContent = 'No upcoming exams scheduled';
    }

    // Back-to-back exam detector (<= 1 day gap between consecutive upcoming exams)
    let consecutivePair = null;
    for (let i = 0; i < upcoming.length - 1; i++) {
      const gap = daysUntil(upcoming[i + 1].date) - daysUntil(upcoming[i].date);
      if (gap <= 1) {
        consecutivePair = [upcoming[i], upcoming[i + 1]];
        break;
      }
    }

    const banner = document.getElementById('consecutive-exam-banner');
    if (consecutivePair) {
      banner.hidden = false;
      document.getElementById('consecutive-exam-msg').textContent =
        `${consecutivePair[0].subject} and ${consecutivePair[1].subject} are back-to-back. Alternate 50–10 revision blocks and protect at least 6.5–7 hours of sleep.`;
    } else {
      banner.hidden = true;
    }

    // Exam Cards Grid
    const grid = document.getElementById('exam-cards-grid');
    grid.innerHTML = '';
    if (sorted.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = 'Add your exam dates to auto-detect tight back-to-back windows.';
      grid.appendChild(empty);
      return;
    }

    sorted.forEach((ex) => {
      const d = daysUntil(ex.date);
      const card = document.createElement('article');
      card.className = 'exam-card';
      if (d >= 0 && d <= 2) card.classList.add('is-close');

      const badge = document.createElement('span');
      badge.className = 'exam-countdown';
      badge.textContent = d < 0 ? 'Completed' : d === 0 ? 'Exam Today' : d === 1 ? 'Tomorrow' : `${d} days left`;

      const title = document.createElement('h3');
      title.textContent = ex.subject;

      const meta = document.createElement('div');
      meta.className = 'exam-date-meta';
      meta.textContent = `${formatDisplayDate(ex.date)} • ${ex.time}`;

      const conf = document.createElement('div');
      conf.className = 'exam-conf-row';
      const confLabel = document.createElement('span');
      confLabel.textContent = `Prep confidence: ${ex.confidence}/5`;

      const confBtns = document.createElement('div');
      confBtns.className = 'caffeine-controls';
      const minusConf = document.createElement('button');
      minusConf.type = 'button';
      minusConf.className = 'conf-step-btn';
      minusConf.textContent = '−';
      minusConf.setAttribute('aria-label', `Decrease confidence for ${ex.subject}`);
      minusConf.addEventListener('click', () => {
        ex.confidence = Math.max(1, ex.confidence - 1);
        saveState();
        renderExams();
      });
      const plusConf = document.createElement('button');
      plusConf.type = 'button';
      plusConf.className = 'conf-step-btn';
      plusConf.textContent = '+';
      plusConf.setAttribute('aria-label', `Increase confidence for ${ex.subject}`);
      plusConf.addEventListener('click', () => {
        ex.confidence = Math.min(5, ex.confidence + 1);
        saveState();
        renderExams();
      });
      confBtns.append(minusConf, plusConf);
      conf.append(confLabel, confBtns);

      // Syllabus Readiness & Topics
      if (!Array.isArray(ex.topics)) ex.topics = [];
      const masteredCount = ex.topics.filter((t) => t.status === 'mastered').length;
      const revisedCount = ex.topics.filter((t) => t.status === 'revised').length;
      const readinessPct =
        ex.topics.length === 0
          ? Math.round((ex.confidence / 5) * 100)
          : Math.round(((masteredCount + revisedCount * 0.5) / ex.topics.length) * 100);

      const readinessWrap = document.createElement('div');
      readinessWrap.className = 'readiness-bar-wrap';
      const readinessHead = document.createElement('div');
      readinessHead.className = 'readiness-head';
      const rLbl = document.createElement('span');
      rLbl.textContent = 'Syllabus Readiness';
      const rVal = document.createElement('span');
      rVal.textContent = `${readinessPct}%`;
      readinessHead.append(rLbl, rVal);
      const rTrack = document.createElement('div');
      rTrack.className = 'readiness-track';
      const rFill = document.createElement('div');
      rFill.className = 'readiness-fill';
      rFill.style.width = `${readinessPct}%`;
      rTrack.appendChild(rFill);
      readinessWrap.append(readinessHead, rTrack);

      const topicsUl = document.createElement('ul');
      topicsUl.className = 'exam-topics-list';
      ex.topics.forEach((tp) => {
        const li = document.createElement('li');
        li.className = `exam-topic-row topic-state-${tp.status}`;

        const tpBtn = document.createElement('button');
        tpBtn.type = 'button';
        tpBtn.className = 'exam-topic-btn';
        tpBtn.title = 'Click to cycle: Not started → Revised → Mastered';
        const dot = document.createElement('span');
        dot.className = 'topic-state-dot';
        const txt = document.createElement('span');
        txt.textContent = tp.name;
        tpBtn.append(dot, txt);
        tpBtn.addEventListener('click', () => {
          const order = ['todo', 'revised', 'mastered'];
          tp.status = order[(order.indexOf(tp.status) + 1) % order.length];
          saveState();
          renderExams();
        });

        const sendBtn = document.createElement('button');
        sendBtn.type = 'button';
        sendBtn.className = 'task-mini-btn';
        sendBtn.textContent = 'Today';
        sendBtn.title = 'Send topic to Today’s Priority Tasks';
        sendBtn.addEventListener('click', () => {
          addStudyTask(`${ex.subject}: ${tp.name}`, 'Revision');
          showToast(`Sent "${tp.name}" to Today’s Tasks.`);
        });

        li.append(tpBtn, sendBtn);
        topicsUl.appendChild(li);
      });

      const addTopicForm = document.createElement('form');
      addTopicForm.className = 'exam-topic-add';
      const topicInput = document.createElement('input');
      topicInput.type = 'text';
      topicInput.placeholder = '+ Add unit / topic';
      topicInput.maxLength = 50;
      topicInput.setAttribute('aria-label', `Add topic for ${ex.subject}`);
      const topicAddBtn = document.createElement('button');
      topicAddBtn.type = 'submit';
      topicAddBtn.className = 'task-mini-btn';
      topicAddBtn.textContent = 'Add';
      addTopicForm.append(topicInput, topicAddBtn);
      addTopicForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = topicInput.value.trim();
        if (!val) return;
        ex.topics.push({ id: `tp_${Date.now()}`, name: val, status: 'todo' });
        saveState();
        renderExams();
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'icon-btn exam-del-btn';
      delBtn.textContent = '✕';
      delBtn.setAttribute('aria-label', `Remove ${ex.subject}`);
      delBtn.addEventListener('click', () => {
        state.exams = state.exams.filter((item) => item.id !== ex.id);
        saveState();
        renderExams();
      });

      card.append(badge, title, meta, conf, readinessWrap, topicsUl, addTopicForm, delBtn);
      grid.appendChild(card);
    });
  }

  // Daily Flexible Flow Timeline
  function renderTimeline() {
    const timeline = document.getElementById('daily-timeline-list');
    timeline.innerHTML = '';

    const slots = [
      {
        time: '08:00 AM',
        title: 'Breakfast & Morning Lecture / Light Review',
        desc: 'Eat breakfast (or keep dry fruits/biscuits if rushing); set 2–3 priority tasks.',
        type: 'meal'
      },
      {
        time: '10:00 AM',
        title: 'Slot 1 — Dedicated Self-Study (50–10 Rule)',
        desc: 'Bottle on desk + headphones if hostel is noisy.',
        type: 'study'
      },
      {
        time: '12:45 PM',
        title: 'Hostel Mess Lunch & Screen-Free Reset',
        desc: 'Step away from books before afternoon practice.',
        type: 'meal'
      },
      {
        time: '02:30 PM',
        title: 'Slot 2 — Previous Year Papers (PYQs)',
        desc: 'Active recall & timed problem solving with 10-min breaks.',
        type: 'study'
      },
      {
        time: '05:30 PM',
        title: 'Flexible Catch-Up Buffer + Evening Tea',
        desc: 'Absorbs any topic that ran longer—zero guilt if plans shift.',
        type: 'catchup'
      },
      {
        time: '08:00 PM',
        title: 'Mess Dinner & Light Key-Topic Revision',
        desc: 'Review formulas/summaries rather than starting heavy new chapters.',
        type: 'study'
      },
      {
        time: state.sleep.bedtime,
        title: 'Night Wind-Down & Protected Sleep',
        desc: 'Close books 20 mins early, fill bedside water, protect 7+ hrs.',
        type: 'sleep'
      }
    ];

    slots.forEach((s) => {
      const row = document.createElement('div');
      row.className = `timeline-slot slot-${s.type}`;
      const time = document.createElement('span');
      time.className = 'slot-time';
      time.textContent = s.time;

      const content = document.createElement('div');
      const title = document.createElement('div');
      title.className = 'slot-title';
      title.textContent = s.title;
      const desc = document.createElement('span');
      desc.className = 'slot-desc';
      desc.textContent = s.desc;
      content.append(title, desc);

      row.append(time, content);
      timeline.appendChild(row);
    });
  }

  // Adjustment Notes persistence
  const notesEl = document.getElementById('input-adjustment-notes');
  notesEl.value = state.adjustmentNotes || '';
  notesEl.addEventListener('input', () => {
    state.adjustmentNotes = notesEl.value;
    saveState();
  });

  // =========================================================================
  // Routine Balance Score & Reflection
  // =========================================================================
  function computeMetrics() {
    const waterRatio = Math.min(1, state.water.glasses / Math.max(1, state.profile.waterGoal));
    const mealsDone = state.meals.filter((m) => m.status !== 'pending').length;
    const mealRatio = Math.min(1, mealsDone / 3);
    const studyRatio = Math.min(1, state.timer.slotsDone / Math.max(1, state.profile.slotGoal));
    const sleepHrs = calcSleepHours(state.sleep.bedtime, state.sleep.waketime);
    const windDone = state.sleep.winddown.filter((w) => w.done).length;
    const sleepProtected = sleepHrs >= 6.5 && windDone >= 1;

    let anchorsBalanced = 0;
    if (waterRatio >= 0.5) anchorsBalanced++;
    if (mealsDone >= 2) anchorsBalanced++;
    if (state.timer.breaksDone >= 1 || state.timer.slotsDone >= 1) anchorsBalanced++;
    if (sleepProtected) anchorsBalanced++;

    return { waterRatio, mealRatio, studyRatio, sleepHrs, sleepProtected, anchorsBalanced };
  }

  function renderBalanceScore() {
    const m = computeMetrics();
    document.getElementById('routine-balance-score').textContent = `${m.anchorsBalanced}/4`;

    const bars = document.getElementById('metric-bars');
    bars.innerHTML = '';

    const rows = [
      {
        label: 'Hydration Progress',
        value: `${state.water.glasses} / ${state.profile.waterGoal} glasses`,
        pct: Math.round(m.waterRatio * 100),
        color: 'var(--accent-water)'
      },
      {
        label: 'Meals & Fuel Anchors',
        value: `${state.meals.filter((x) => x.status !== 'pending').length} / 4 logged`,
        pct: Math.round(m.mealRatio * 100),
        color: 'var(--accent-meal)'
      },
      {
        label: 'Focused Study Slots',
        value: `${state.timer.slotsDone} / ${state.profile.slotGoal} slots (${state.timer.focusMinsToday} min)`,
        pct: Math.round(m.studyRatio * 100),
        color: 'var(--brand-primary)'
      },
      {
        label: 'Sleep Protection',
        value: `${m.sleepHrs.toFixed(1)} hrs planned`,
        pct: Math.min(100, Math.round((m.sleepHrs / 8) * 100)),
        color: 'var(--accent-sleep)'
      }
    ];

    rows.forEach((r) => {
      const wrap = document.createElement('div');
      wrap.className = 'metric-row';
      const head = document.createElement('div');
      head.className = 'metric-row-head';
      const lbl = document.createElement('span');
      lbl.textContent = r.label;
      const val = document.createElement('span');
      val.textContent = r.value;
      head.append(lbl, val);

      const track = document.createElement('div');
      track.className = 'metric-track';
      const fill = document.createElement('div');
      fill.className = 'metric-fill';
      fill.style.width = `${r.pct}%`;
      fill.style.background = r.color;
      track.appendChild(fill);

      wrap.append(head, track);
      bars.appendChild(wrap);
    });
  }

  // Reflection Ratings & Submission
  const selectedRatings = { energy: 'Steady', stress: 'Manageable' };
  document.querySelectorAll('.emoji-pills').forEach((group) => {
    const key = group.dataset.ratingGroup;
    group.addEventListener('click', (e) => {
      const btn = e.target.closest('.rate-pill');
      if (!btn) return;
      group.querySelectorAll('.rate-pill').forEach((b) => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
      selectedRatings[key] = btn.textContent;
    });
  });

  function renderReflections() {
    const ul = document.getElementById('review-history');
    ul.innerHTML = '';
    state.reflections.slice(0, 6).forEach((r) => {
      const li = document.createElement('li');
      li.className = 'review-entry';
      const meta = document.createElement('strong');
      meta.textContent = `${formatDisplayDate(r.date)} • Energy: ${r.energy} • Stress: ${r.stress}`;
      const body = document.createElement('span');
      body.textContent = r.win || 'Completed daily check-in.';
      li.append(meta, body);
      ul.appendChild(li);
    });
  }

  document.getElementById('form-reflection').addEventListener('submit', (e) => {
    e.preventDefault();
    const winInput = document.getElementById('input-reflect-win');
    const tomorrowInput = document.getElementById('input-reflect-tomorrow');
    const entry = {
      date: getLocalDateISO(0),
      energy: selectedRatings.energy,
      stress: selectedRatings.stress,
      win: winInput.value.trim() || 'Protected daily routines during revision.',
      tomorrow: tomorrowInput.value.trim()
    };
    state.reflections.unshift(entry);
    if (entry.tomorrow) {
      state.tasks.push({
        id: `t_${Date.now()}`,
        title: entry.tomorrow,
        category: 'Revision',
        done: false,
        catchup: false
      });
    }
    winInput.value = '';
    tomorrowInput.value = '';
    saveState();
    renderReflections();
    renderTasks();
    showToast('End-of-day reflection saved! Tomorrow’s focus is ready.');
  });

  document.getElementById('btn-carry-catchup').addEventListener('click', () => {
    const beforeDone = state.tasks.filter((t) => t.done).length;
    let moved = 0;
    state.tasks = state.tasks
      .filter((t) => !t.done)
      .map((t) => {
        if (t.catchup) moved++;
        return { ...t, catchup: false };
      });
    saveState();
    renderTasks();
    showToast(`Cleared ${beforeDone} completed & promoted ${moved} catch-up task(s) for tomorrow.`);
  });

  // =========================================================================
  // Native Modals (<dialog>)
  // =========================================================================
  function openDialog(id) {
    const dlg = document.getElementById(id);
    if (dlg && typeof dlg.showModal === 'function') {
      dlg.showModal();
    }
  }

  function closeDialog(id) {
    const dlg = document.getElementById(id);
    if (dlg && dlg.open) {
      dlg.close();
    }
  }

  // Light-dismiss backdrop clicks
  document.querySelectorAll('dialog.modal-dialog').forEach((dlg) => {
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) dlg.close();
    });
  });

  document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => closeDialog(btn.dataset.closeDialog));
  });

  // 2-Minute Box Breathing
  let breatheTimer = null;
  let breatheRunning = false;
  const breatheCircle = document.getElementById('breathe-circle');
  const breatheText = document.getElementById('breathe-instruction');
  const breatheStartBtn = document.getElementById('btn-breathe-start');

  function stopBreathing() {
    breatheRunning = false;
    clearInterval(breatheTimer);
    breatheTimer = null;
    breatheCircle.className = 'breathe-circle';
    breatheText.textContent = 'Ready';
    breatheStartBtn.textContent = 'Begin Calm Cycle';
  }

  function startBreathing() {
    if (breatheRunning) {
      stopBreathing();
      return;
    }
    breatheRunning = true;
    breatheStartBtn.textContent = 'Pause';
    const phases = [
      { label: 'Inhale', cls: 'is-inhale' },
      { label: 'Hold', cls: 'is-hold' },
      { label: 'Exhale', cls: 'is-exhale' },
      { label: 'Hold', cls: '' }
    ];
    let step = 0;
    const runPhase = () => {
      const p = phases[step % phases.length];
      breatheText.textContent = p.label;
      breatheCircle.className = `breathe-circle ${p.cls}`.trim();
      step++;
    };
    runPhase();
    breatheTimer = setInterval(runPhase, 4000);
  }

  breatheStartBtn.addEventListener('click', startBreathing);
  document.getElementById('dialog-breathe').addEventListener('close', stopBreathing);

  document.getElementById('btn-calm-reset').addEventListener('click', () => openDialog('dialog-breathe'));
  document.getElementById('btn-banner-breathe').addEventListener('click', () => openDialog('dialog-breathe'));

  // Add Exam Modal
  document.getElementById('btn-open-add-exam').addEventListener('click', () => {
    document.getElementById('exam-date').value = getLocalDateISO(1);
    openDialog('dialog-exam');
  });

  document.getElementById('form-add-exam').addEventListener('submit', (e) => {
    e.preventDefault();
    const subject = document.getElementById('exam-subject').value.trim();
    const date = document.getElementById('exam-date').value;
    const time = document.getElementById('exam-time').value;
    const confidence = Number(document.getElementById('exam-confidence').value);
    if (!subject || !date) return;

    state.exams.push({
      id: `e_${Date.now()}`,
      subject,
      date,
      time,
      confidence
    });
    saveState();
    renderExams();
    closeDialog('dialog-exam');
    e.target.reset();
    showToast(`Added ${subject} to Exam Week Plan.`);
  });

  // Settings Modal
  document.getElementById('btn-open-settings').addEventListener('click', () => {
    document.getElementById('set-name').value = state.profile.name;
    document.getElementById('set-meta').value = state.profile.meta;
    document.getElementById('set-water-goal').value = state.profile.waterGoal;
    document.getElementById('set-slot-goal').value = state.profile.slotGoal;
    openDialog('dialog-settings');
  });

  document.getElementById('form-settings').addEventListener('submit', (e) => {
    e.preventDefault();
    state.profile.name = document.getElementById('set-name').value.trim() || 'Student';
    state.profile.meta = document.getElementById('set-meta').value.trim() || 'Hostel';
    state.profile.waterGoal = Math.max(4, Math.min(14, Number(document.getElementById('set-water-goal').value) || 8));
    state.profile.slotGoal = Math.max(1, Math.min(6, Number(document.getElementById('set-slot-goal').value) || 3));
    saveState();
    renderProfileAndHeader();
    renderWater();
    renderTimer();
    closeDialog('dialog-settings');
    showToast('Profile and daily targets updated.');
  });

  // Reset Sample Day
  document.getElementById('btn-reset-demo').addEventListener('click', () => {
    const theme = state.theme;
    state = createDefaultState();
    state.theme = theme;
    saveState();
    initRender();
    showToast('Restored Pirzada Salman’s sample exam-week day.');
  });

  // =========================================================================
  // Printable CP5 Paper Checklist Generator
  // =========================================================================
  function triggerPrintChecklist() {
    document.getElementById('print-student').textContent = `${state.profile.name} (${state.profile.meta})`;
    document.getElementById('print-date').textContent = formatDisplayDate(getLocalDateISO(0));
    document.getElementById('print-bedtime').textContent = state.sleep.bedtime;

    const anchorsEl = document.getElementById('print-anchors-list');
    anchorsEl.innerHTML = '';
    [
      `[ ] Drink ${state.profile.waterGoal} glasses of water (${state.water.glasses} logged)`,
      '[ ] Breakfast / Light snack before morning class',
      '[ ] Lunch & Dinner around hostel mess hours',
      '[ ] Take 10-min study breaks (50–10 cycle)',
      `[ ] Wind down 20m before ${state.sleep.bedtime} bedtime`
    ].forEach((txt) => {
      const li = document.createElement('li');
      li.textContent = txt;
      anchorsEl.appendChild(li);
    });

    const tasksEl = document.getElementById('print-tasks-list');
    tasksEl.innerHTML = '';
    const priorities = state.tasks.filter((t) => !t.catchup);
    if (priorities.length === 0) {
      for (let i = 1; i <= 3; i++) {
        const li = document.createElement('li');
        li.textContent = `[ ] ${i}. ___________________________`;
        tasksEl.appendChild(li);
      }
    } else {
      priorities.forEach((t) => {
        const li = document.createElement('li');
        li.textContent = `${t.done ? '[x]' : '[ ]'} ${t.title} (${t.category})`;
        tasksEl.appendChild(li);
      });
    }

    const catchupEl = document.getElementById('print-catchup-list');
    catchupEl.innerHTML = '';
    const catchups = state.tasks.filter((t) => t.catchup);
    if (catchups.length > 0) {
      catchups.forEach((t) => {
        const p = document.createElement('div');
        p.textContent = `[ ] Catch-up: ${t.title}`;
        catchupEl.appendChild(p);
      });
    }

    window.print();
  }

  document.getElementById('btn-print-sheet').addEventListener('click', triggerPrintChecklist);
  document.getElementById('btn-print-from-blueprint').addEventListener('click', triggerPrintChecklist);

  // =========================================================================
  // Caffeine Guardrail, Brain Dump Scratchpad & Exam-Day Go-Bag
  // =========================================================================
  function renderCaffeine() {
    document.getElementById('caffeine-count').textContent = String(state.caffeineCount || 0);
  }

  document.getElementById('btn-caf-add').addEventListener('click', () => {
    state.caffeineCount = Math.min(10, (state.caffeineCount || 0) + 1);
    saveState();
    renderCaffeine();
    const hour = new Date().getHours();
    if (hour >= 16 || state.caffeineCount >= 3) {
      showToast('Caffeine check: late or excess tea/coffee can make falling asleep harder tonight.');
    }
  });

  document.getElementById('btn-caf-sub').addEventListener('click', () => {
    state.caffeineCount = Math.max(0, (state.caffeineCount || 0) - 1);
    saveState();
    renderCaffeine();
  });

  function renderBrainDump() {
    const ul = document.getElementById('dump-list');
    ul.innerHTML = '';
    if (!state.brainDump.length) {
      const empty = document.createElement('li');
      empty.className = 'empty-state';
      empty.textContent = 'Pin doubts, page numbers, or formulas here so you don’t break focus.';
      ul.appendChild(empty);
      return;
    }

    state.brainDump.forEach((item) => {
      const li = document.createElement('li');
      li.className = `dump-item${item.resolved ? ' is-resolved' : ''}`;

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.className = 'task-check';
      cb.checked = item.resolved;
      cb.setAttribute('aria-label', `Mark ${item.text} resolved`);
      cb.addEventListener('change', () => {
        item.resolved = cb.checked;
        saveState();
        renderBrainDump();
      });

      const txt = document.createElement('span');
      txt.className = 'dump-text';
      txt.textContent = item.text;

      const tag = document.createElement('span');
      tag.className = 'dump-tag';
      tag.textContent = item.tag;

      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'icon-btn';
      del.textContent = '✕';
      del.setAttribute('aria-label', `Delete note ${item.text}`);
      del.addEventListener('click', () => {
        state.brainDump = state.brainDump.filter((x) => x.id !== item.id);
        saveState();
        renderBrainDump();
      });

      li.append(cb, txt, tag, del);
      ul.appendChild(li);
    });
  }

  document.getElementById('form-add-dump').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('input-dump-text');
    const tagSel = document.getElementById('input-dump-tag');
    const val = input.value.trim();
    if (!val) return;
    state.brainDump.unshift({
      id: `d_${Date.now()}`,
      text: val,
      tag: tagSel.value,
      resolved: false
    });
    input.value = '';
    saveState();
    renderBrainDump();
  });

  function renderGoBag() {
    const grid = document.getElementById('gobag-grid');
    grid.innerHTML = '';
    state.goBag.forEach((item) => {
      const label = document.createElement('label');
      label.className = 'gobag-item';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = item.packed;
      cb.addEventListener('change', () => {
        item.packed = cb.checked;
        saveState();
      });
      const span = document.createElement('span');
      span.textContent = item.label;
      label.append(cb, span);
      grid.appendChild(label);
    });
  }

  document.getElementById('btn-reset-gobag').addEventListener('click', () => {
    state.goBag.forEach((item) => {
      item.packed = false;
    });
    saveState();
    renderGoBag();
    showToast('Go-Bag reset for your next exam.');
  });

  // =========================================================================
  // Initial Render
  // =========================================================================
  function initRender() {
    applyTheme(state.theme);
    renderProfileAndHeader();
    renderWater();
    renderMeals();
    renderSleep();
    renderCaffeine();
    renderTasks();
    renderBrainDump();
    renderTimer();
    renderExams();
    renderGoBag();
    renderTimeline();
    renderReflections();
    renderBalanceScore();
  }

  initRender();
})();
