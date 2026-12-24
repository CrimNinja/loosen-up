// Screens, timer and saved state.

(() => {
  const $ = (id) => document.getElementById(id);

  function el(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  }

  // ---------- Saved state ----------

  const STORE = 'loosen-up';
  const defaults = { minutes: 10, kind: 'any', sound: true, hard: null, reroll: null, list: [], history: {} };

  function load() {
    try {
      return { ...defaults, ...JSON.parse(localStorage.getItem(STORE)) };
    } catch {
      return { ...defaults };
    }
  }

  const state = load();

  function save() {
    try {
      localStorage.setItem(STORE, JSON.stringify(state));
    } catch {
      // Storage is blocked or full. The app still works for this visit.
    }
  }

  // ---------- Home ----------

  let today;
  let idea;
  let plan;
  let studyReroll = 0;
  let stopHomeGuide = () => {};

  function show(screen) {
    for (const id of ['home', 'session', 'finish']) $(id).hidden = id !== screen;
    window.scrollTo(0, 0);
  }

  function goHome() {
    today = new Date();
    show('home');
    $('today').textContent = today.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
    renderIdea();
    renderStudies();
    renderList();
    renderRecord();
  }

  function renderIdea() {
    const key = Logic.dateKey(today);
    // Rerolls belong to one day; a new day starts from its own idea.
    if (state.reroll?.date !== key) state.reroll = { date: key, count: 0 };
    idea = Logic.pickIdea(CONTENT, state.kind, Logic.dayNumber(today), state.reroll.count);
    $('idea-title').textContent = `Draw ${idea.what}`;
    $('idea-start').textContent = idea.start;
    $('idea-twist').textContent = `Too easy? ${idea.twist}`;
    stopHomeGuide();
    stopHomeGuide = Guides.play($('idea-guide'), Guides.fromShapes(idea.shapes), { loop: false });
    renderKeepButton();
    renderPlan();
  }

  function renderPlan() {
    plan = Logic.buildPlan(CONTENT, state.minutes, Logic.dayNumber(today), idea);
    $('plan').replaceChildren(...plan.map((step) => {
      const item = el('li', {}, el('strong', { textContent: step.title }), el('span', { textContent: Logic.formatTime(step.seconds) }));
      item.style.setProperty('--share', step.seconds);
      return item;
    }));
  }

  function choices(container, name, options, current, onPick) {
    container.replaceChildren(...options.map(({ id, label }) => {
      const input = el('input', { type: 'radio', name, checked: id === current });
      input.addEventListener('change', () => onPick(id));
      return el('label', {}, input, el('span', { textContent: label }));
    }));
  }

  // ---------- Things to draw later ----------

  const isSaved = (id) => state.list.some((item) => item.id === id);

  function saveItem(item) {
    if (isSaved(item.id)) return;
    state.list.unshift({ ...item, done: false });
    save();
  }

  function saveButton(item) {
    const button = el('button', { type: 'button' });
    const update = () => {
      button.disabled = isSaved(item.id);
      button.textContent = button.disabled ? 'On your list' : 'Save for later';
    };
    button.addEventListener('click', () => { saveItem(item); update(); renderList(); });
    update();
    return button;
  }

  function studyCard(study, tag = 'li') {
    return el(tag, { className: 'study' },
      el('h3', { textContent: study.title }),
      el('p', { className: 'meta', textContent: `${CONTENT.skills[study.skill]}, about ${study.min} min` }),
      el('p', { textContent: study.how }),
      el('p', { className: 'muted', textContent: study.why }),
      saveButton({ id: study.id, title: study.title, note: study.how }));
  }

  function renderStudies() {
    const picks = Logic.pickStudies(CONTENT, Logic.dayNumber(today), studyReroll, state.hard);
    $('studies-reason').textContent = state.hard
      ? `The first one is for ${CONTENT.skills[state.hard].toLowerCase()}, because you said that felt hard.`
      : 'Longer exercises for when you have more time. Pick one, not all three.';
    $('studies').replaceChildren(...picks.map((s) => studyCard(s)));
  }

  const ideaItem = () => ({ id: `idea-${idea.id}`, title: `Draw ${idea.what}`, note: idea.start });

  function renderKeepButton() {
    const saved = isSaved(ideaItem().id);
    $('keep-idea').disabled = saved;
    $('keep-idea').textContent = saved ? 'On your list' : 'Save for later';
  }

  function renderList() {
    $('list-empty').hidden = state.list.length > 0;
    $('list').replaceChildren(...state.list.map((item) => {
      const box = el('input', { type: 'checkbox', checked: item.done });
      const row = el('li', { className: item.done ? 'done' : '' });
      box.addEventListener('change', () => {
        item.done = box.checked;
        row.className = item.done ? 'done' : '';
        save();
      });
      const remove = el('button', { type: 'button', textContent: 'Remove' });
      remove.setAttribute('aria-label', `Remove ${item.title}`);
      remove.addEventListener('click', () => {
        state.list = state.list.filter((other) => other !== item);
        save();
        renderList();
        renderStudies();
        renderKeepButton();
      });
      row.append(el('label', {}, box, el('span', {}, el('strong', { textContent: item.title }), el('small', { textContent: item.note }))), remove);
      return row;
    }));
  }

  function renderRecord() {
    const days = Logic.lastDays(state.history, today, 28);
    $('record').replaceChildren(...days.map(({ key, date, entry }) => {
      const label = `${date.toLocaleDateString(undefined, { day: 'numeric', month: 'long' })}: ${entry ? `${entry.minutes} min, ${entry.idea}` : 'no drawing'}`;
      return el('li', { className: `${entry ? 'drawn' : ''} ${key === Logic.dateKey(today) ? 'now' : ''}`, title: label },
        el('span', { className: 'sr', textContent: label }));
    }));
    const drawn = days.filter((d) => d.entry);
    const minutes = drawn.reduce((sum, d) => sum + d.entry.minutes, 0);
    $('record-note').textContent = drawn.length
      ? `${drawn.length} ${drawn.length === 1 ? 'day' : 'days'} of drawing, ${minutes} minutes in all.`
      : 'Each day you warm up leaves a pencil mark here.';
  }

  // ---------- Session ----------

  let audio;
  let wakeLock;
  let session = null;
  let stopSessionGuide = () => {};
  const pad = new Pad($('pad'), () => {
    const empty = pad.strokes.length === 0;
    for (const id of ['undo', 'clear', 'save-png']) $(id).disabled = empty;
  });

  function chime(notes) {
    if (!state.sound || !audio) return;
    notes.forEach((frequency, i) => {
      const at = audio.currentTime + i * 0.18;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.16, at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.9);
      osc.connect(gain).connect(audio.destination);
      osc.start(at);
      osc.stop(at + 1);
    });
  }

  async function keepAwake() {
    try {
      const lock = await navigator.wakeLock.request('screen');
      if (session) wakeLock = lock;
      else lock.release();
    } catch {
      // Not supported, or refused on battery saver. The timer is unaffected.
    }
  }

  function startSession() {
    try {
      audio ??= new AudioContext();
      audio.resume();
    } catch {
      audio = null;
    }
    stopHomeGuide();
    pad.clear();
    session = { index: 0, drawings: [], practised: 0, paused: false, last: performance.now(), interval: setInterval(tick, 200) };
    show('session');
    $('ticks').replaceChildren(...plan.map(() => el('li')));
    renderSound();
    goToStep(0);
    keepAwake();
  }

  function goToStep(index) {
    const step = plan[index];
    // Each step keeps its drawing, so moving between steps loses nothing.
    if (pad.strokes.length) session.drawings[session.index] = pad.strokes;
    else delete session.drawings[session.index];
    Object.assign(session, { index, remaining: step.seconds, length: step.seconds, chimed: false });
    setPaused(false);

    $('step-count').textContent = `Step ${index + 1} of ${plan.length}`;
    $('step-title').textContent = step.title;
    $('step-how').textContent = step.how;
    $('step-tip').textContent = step.tip;
    $('back').disabled = index === 0;
    $('next').textContent = index === plan.length - 1 ? 'Finish' : 'Next';

    document.querySelector('.stage').classList.toggle('off-paper', Boolean(step.offPaper));
    pad.load(session.drawings[index] ?? []);
    setGuideVisible(true);
    stopSessionGuide();
    stopSessionGuide = step.shapes
      ? Guides.play($('session-guide'), Guides.fromShapes(step.shapes), { loop: false })
      : Guides.play($('session-guide'), Guides.byName(step.guide));

    $('step-title').focus({ preventScroll: true });
    renderClock();
  }

  function tick() {
    const now = performance.now();
    const elapsed = (now - session.last) / 1000;
    session.last = now;
    if (session.paused) return;
    session.remaining -= elapsed;
    // A long gap means the computer slept, which is not drawing time.
    session.practised += Math.min(elapsed, 65);

    if (session.remaining <= 0 && !session.chimed) {
      session.chimed = true;
      if (session.index < plan.length - 1) {
        chime([523, 659]);
        goToStep(session.index + 1);
        return;
      }
      // The drawing never gets cut off: it chimes and lets you carry on.
      chime([523, 659, 784]);
    }
    renderClock();
  }

  function renderClock() {
    const over = session.remaining <= 0;
    $('time').textContent = over ? `+${Logic.formatTime(Math.floor(-session.remaining))}` : Logic.formatTime(session.remaining);
    const note = session.paused ? 'Paused' : over ? 'Time is up, but keep going if you are enjoying it.' : '';
    if ($('time-note').textContent !== note) $('time-note').textContent = note;
    [...$('ticks').children].forEach((tickEl, i) => {
      const done = i < session.index ? 1 : i > session.index ? 0 : Math.min(1, 1 - session.remaining / session.length);
      tickEl.style.setProperty('--done', `${done * 100}%`);
    });
  }

  function setPaused(paused) {
    session.paused = paused;
    $('pause').textContent = paused ? 'Resume' : 'Pause';
  }

  function togglePause() {
    tick();
    if (!session) return;
    setPaused(!session.paused);
    renderClock();
  }

  function nextStep() {
    if (session.index < plan.length - 1) goToStep(session.index + 1);
    else endSession(true);
  }

  function setGuideVisible(visible) {
    document.querySelector('.stage').classList.toggle('hide-guide', !visible);
    $('toggle-guide').setAttribute('aria-pressed', visible);
  }

  function renderSound() {
    $('sound').textContent = state.sound ? 'Sound on' : 'Sound off';
  }

  function endSession(completed) {
    const { practised } = session;
    clearInterval(session.interval);
    stopSessionGuide();
    wakeLock?.release();
    wakeLock = null;
    session = null;

    // Opening the timer and backing out is not a warm-up.
    if (practised < 60) return goHome();

    const minutes = Math.round(practised / 60);
    const key = Logic.dateKey(new Date());
    const earlier = state.history[key]?.minutes || 0;
    state.history[key] = { minutes: earlier + minutes, idea: idea.what };
    save();
    renderFinish(completed, minutes);
  }

  // ---------- Finish ----------

  function renderFinish(completed, minutes) {
    $('finish-title').textContent = completed ? 'Warmed up.' : 'That still counts.';
    $('finish-note').textContent = `You drew for ${minutes} ${minutes === 1 ? 'minute' : 'minutes'} today. It does not have to look good to have worked.`;
    $('finish-study').replaceChildren();
    const buttons = CONTENT.struggles.map(({ label, skill }) => {
      const button = el('button', { type: 'button', textContent: label });
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => {
        for (const other of buttons) other.setAttribute('aria-pressed', String(other === button));
        state.hard = skill;
        studyReroll = 0;
        save();
        const [study] = Logic.pickStudies(CONTENT, Logic.dayNumber(new Date()), 0, skill, 1);
        const card = studyCard(study, 'div');
        card.classList.add('sheet');
        $('finish-study').replaceChildren(card);
      });
      return button;
    });
    $('struggles').replaceChildren(...buttons);
    show('finish');
    $('finish-title').focus({ preventScroll: true });
  }

  // ---------- Wiring ----------

  $('reroll').addEventListener('click', () => {
    state.reroll.count += 1;
    save();
    renderIdea();
  });
  $('keep-idea').addEventListener('click', () => { saveItem(ideaItem()); renderKeepButton(); renderList(); });
  $('more-studies').addEventListener('click', () => { studyReroll += 1; renderStudies(); });
  $('start').addEventListener('click', startSession);

  $('pause').addEventListener('click', togglePause);
  $('next').addEventListener('click', nextStep);
  $('back').addEventListener('click', () => goToStep(session.index - 1));
  $('add-minute').addEventListener('click', () => {
    session.remaining = Math.max(0, session.remaining) + 60;
    session.length = Math.max(session.length, session.remaining);
    session.chimed = false;
    renderClock();
  });
  $('sound').addEventListener('click', () => { state.sound = !state.sound; save(); renderSound(); });
  $('end').addEventListener('click', () => endSession(false));
  $('toggle-guide').addEventListener('click', (e) => setGuideVisible(e.currentTarget.getAttribute('aria-pressed') !== 'true'));
  $('undo').addEventListener('click', () => pad.undo());
  $('clear').addEventListener('click', () => pad.clear());
  $('save-png').addEventListener('click', () => pad.savePng(`${Logic.dateKey(new Date())}-${idea.id}.png`));
  $('go-home').addEventListener('click', goHome);

  document.addEventListener('keydown', (e) => {
    if (!session || e.altKey) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      pad.undo();
    } else if (e.ctrlKey || e.metaKey || e.repeat) {
      return;
    } else if (e.key === ' ' && e.target.tagName !== 'BUTTON') {
      e.preventDefault();
      togglePause();
    } else if (e.key === 'ArrowRight' && session.index < plan.length - 1) {
      goToStep(session.index + 1);
    } else if (e.key === 'ArrowLeft' && session.index > 0) {
      goToStep(session.index - 1);
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    if (session) keepAwake(); // The browser drops the lock when hidden.
    else if (!$('home').hidden && Logic.dateKey(new Date()) !== Logic.dateKey(today)) goHome();
  });

  choices($('kinds'), 'kind', CONTENT.kinds, state.kind, (kind) => { state.kind = kind; save(); renderIdea(); });
  choices($('lengths'), 'length', Object.keys(Logic.PLANS).map((m) => ({ id: Number(m), label: `${m} min` })), state.minutes,
    (minutes) => { state.minutes = minutes; save(); renderPlan(); });

  goHome();
})();
