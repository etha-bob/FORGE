(() => {
  'use strict';

  const DAY_MS = 86400000;
  const dayPattern = /^\d{4}-\d{2}-\d{2}$/;
  const integer = new Intl.NumberFormat(undefined, {maximumFractionDigits: 0});
  const shortDate = new Intl.DateTimeFormat(undefined, {month: 'short', day: 'numeric'});
  const longDate = new Intl.DateTimeFormat(undefined, {month: 'short', day: 'numeric', year: 'numeric'});
  let range = 30;
  let movementKey = '';
  let movementDay = '';
  let activityKey = '';

  function dateKey(date = new Date()) {
    const pad = value => String(value).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }

  function localDate(key) {
    return new Date(key + 'T12:00:00');
  }

  function dayNumber(key) {
    return Date.parse(key + 'T00:00:00Z') / DAY_MS;
  }

  function offsetDay(key, days) {
    return new Date((dayNumber(key) + days) * DAY_MS).toISOString().slice(0, 10);
  }

  function validDate(key) {
    return typeof key === 'string' && dayPattern.test(key) && key >= '0001-01-01' &&
      Number.isFinite(dayNumber(key)) && offsetDay(key, 0) === key && key <= dateKey();
  }

  function within(rows, start, end) {
    return rows.filter(entry => entry.date >= start && entry.date <= end);
  }

  function signed(value, formatter) {
    const formatted = formatter.format(Math.abs(value));
    return formatted === formatter.format(0) ? formatted : (value > 0 ? '+' : '−') + formatted;
  }

  function segmented(options, selected, action, group) {
    return `<div class="fm-segment" role="group" aria-label="${group}">${options.map(([value, label]) =>
      `<button type="button" data-fm-action="${action}" data-value="${value}" aria-pressed="${String(value) === String(selected)}">${label}</button>`
    ).join('')}</div>`;
  }

  function chart(rows, start, end, label) {
    const days = dayNumber(end) - dayNumber(start);
    const values = rows.map(row => row.value);
    const minimum = values.reduce((low, value) => Math.min(low, value), Infinity);
    const maximum = values.reduce((high, value) => Math.max(high, value), 0);
    const padding = Math.max((maximum - minimum) * 0.18, 1);
    const low = Math.max(0, Math.floor((minimum - padding) * 10) / 10);
    const high = Math.ceil((maximum + padding) * 10) / 10;
    const points = rows.map(row => [
      days === 0 ? 200 : 3 + (dayNumber(row.date) - dayNumber(start)) / days * 394,
      100 - (row.value - low) / (high - low) * 97
    ]);
    const line = points.map(([x, y], index) => (index ? 'L' : 'M') + x + ',' + y).join(' ');
    const result = row => `${longDate.format(localDate(row.date))} · ${html(row.setLabel)}`;
    const marks = points.map(([x, y], index) =>
      `<circle cx="${x}" cy="${y}" r="${points.length > 50 ? 1.4 : 2.4}" class="fm-point"><title>${result(rows[index])}</title></circle>`
    ).join('');
    const slider = rows.length > 1 ? `role="slider" tabindex="0" aria-label="${html(label)}"
      aria-valuemin="1" aria-valuemax="${rows.length}" aria-valuenow="${rows.length}" aria-valuetext="${result(rows.at(-1))}"` : '';
    return `<div class="fm-chart" role="${slider ? 'group' : 'img'}" aria-label="${html(label)} from ${longDate.format(localDate(start))} to ${longDate.format(localDate(end))}. ${rows.length} entries.">
      <div class="fm-ylabels"><span>${setNumber.format(high)}</span><span>${setNumber.format((low + high) / 2)}</span><span>${setNumber.format(low)}</span></div>
      <div class="fm-plot" ${slider}><svg aria-hidden="true" viewBox="0 0 400 102" preserveAspectRatio="none">
        <g class="fm-gridlines">${[3,51,100].map(y => `<line x1="0" x2="400" y1="${y}" y2="${y}"/>`).join('')}</g>
        <path d="${line} L${points.at(-1)[0]},101 L${points[0][0]},101 Z" class="fm-fill"/>
        <path d="${line}" class="fm-line"/>${marks}</svg></div>
      <div class="fm-axis"><span>${shortDate.format(localDate(start))}</span><span>${shortDate.format(localDate(end))}</span></div>
      ${slider ? '<span class="fm-readout">Select a point to see the result</span>' : ''}
    </div>`;
  }

  function enableChart(plot) {
    const marks = [...plot.querySelectorAll('.fm-point')];
    const readout = plot.parentElement.querySelector('.fm-readout');
    const {width, height} = plot.querySelector('svg').viewBox.baseVal;
    const points = marks.map(mark => ({x:mark.cx.baseVal.value / width, y:mark.cy.baseVal.value / height}));
    let index = marks.length - 1;
    function select(next) {
      if (index === next && marks[index].classList.contains('fm-selected')) return;
      marks[index].classList.remove('fm-selected');
      index = Math.max(0, Math.min(marks.length - 1, next));
      const mark = marks[index];
      mark.classList.add('fm-selected');
      readout.classList.add('fm-selected');
      readout.textContent = mark.textContent;
      plot.setAttribute('aria-valuenow', index + 1);
      plot.setAttribute('aria-valuetext', mark.textContent);
    }
    function inspect(event) {
      const rect = plot.getBoundingClientRect();
      let nearest = 0, distance = Infinity;
      points.forEach(({x, y}, i) => {
        const dx = x * rect.width - (event.clientX - rect.left);
        const dy = y * rect.height - (event.clientY - rect.top);
        const d = dx * dx + dy * dy;
        if (d < distance) { nearest = i; distance = d; }
      });
      select(nearest);
    }
    plot.addEventListener('click', inspect);
    // Wait for a horizontal drag so scrolling the page doesn't change the result.
    let origin;
    plot.addEventListener('pointerdown', event => { origin = {x:event.clientX, y:event.clientY}; });
    plot.addEventListener('pointermove', event => {
      if (event.buttons !== 1 || !origin || !event.isPrimary) return;
      if (Math.abs(event.clientX - origin.x) > Math.max(5, Math.abs(event.clientY - origin.y))) inspect(event);
    });
    plot.addEventListener('pointerup', () => { origin = null; });
    plot.addEventListener('pointercancel', () => { origin = null; });
    plot.addEventListener('keydown', event => {
      const targets = {ArrowLeft:index-1, ArrowDown:index-1, ArrowRight:index+1, ArrowUp:index+1, Home:0, End:marks.length-1};
      if (!Object.hasOwn(targets, event.key)) return;
      event.preventDefault();
      select(targets[event.key]);
    });
  }

  function metric(label, value, context) {
    return `<div class="fm-stat"><span>${label}</span><strong>${value}</strong><small>${context}</small></div>`;
  }

  function trainingSummary(start, end, allSessions) {
    const sessions = within(allSessions, start, end);
    const priorSessions = range ? within(allSessions, offsetDay(start, -range), offsetDay(start, -1)) : [];
    const sum = (list, key) => list.reduce((total, row) => total + (Number(row[key]) || 0), 0);
    const context = (current, previous, fallback, unit = '') => priorSessions.length
      ? `${signed(current - previous, integer)}${unit} vs prior ${range} days`
      : fallback;
    const sets = sum(sessions, 'sets');
    const volume = sum(sessions, 'volume');
    return `<section class="fm-section"><h2>Training summary</h2><div class="fm-stat-grid">
      ${metric('Workouts', integer.format(sessions.length), context(sessions.length, priorSessions.length, 'Completed sessions'))}
      ${metric('Working sets', integer.format(sets), context(sets, sum(priorSessions, 'sets'), 'Sets completed'))}
      ${metric('Training volume', integer.format(volume) + ' <em>lb</em>', context(volume, sum(priorSessions, 'volume'), 'External load × reps', ' lb'))}
    </div></section>`;
  }

  const setNumber = new Intl.NumberFormat(undefined, {maximumFractionDigits: 2});
  const legacyNames = new Map([['Hanging Leg Raise','hanging-leg-raise'], ['DB Pullover','pullover'], ['DB Arnold Press','arnold-press'], ['Plank','plank'], ['Hanging Leg Raise / Crunch','hanging-leg-raise']]);
  const html = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[ch]));

  function trainedMovements() {
    let raw;
    try { raw = JSON.parse(localStorage.getItem('forge_history_v1')); } catch { return []; }
    if (!Array.isArray(raw) || !window.ForgeCore) return [];
    const movements = new Map();
    const byId = new Map();
    const byName = new Map();
    for (const day of window.ForgeProgram || []) {
      for (const exercise of day.exercises) {
        byId.set(exercise.id, exercise);
        byName.set(exercise.n, exercise.id);
      }
    }
    const completed = raw.filter(session => window.ForgeCore.validHistory([session])).sort((a,b) => Number(a.ts) - Number(b.ts));
    for (const session of completed) {
      const date = dateKey(new Date(Number(session.ts)));
      if (!validDate(date)) continue;
      const perSession = new Map();
      for (const exercise of session.exercises) {
        const id = exercise.id || byName.get(exercise.name) || legacyNames.get(exercise.name) || ('name:' + exercise.name);
        const reference = byId.get(id);
        const sets = exercise.sets.filter(set => (!set.setType || set.setType === 'working') && set.reps != null &&
          set.reps !== '' && Number(set.reps) >= 0 && Number(set.weight) >= 0);
        if (!sets.length) continue;
        const timed = (exercise.metric || reference?.metric) === 'sec';
        const bodyweight = exercise.bodyweight ?? (reference ? !!reference.bodyweight : sets.every(s => Number(s.weight) === 0));
        const mode = timed ? 'time' : bodyweight ? 'reps' : 'load';
        const key = JSON.stringify([id, mode]);
        if (!movements.has(key)) movements.set(key, {key, name:exercise.name, names:new Set(), mode, contexts:new Map()});
        const movement = movements.get(key);
        movement.names.add(exercise.name);
        const context = movement.contexts.get(session.dayKey) || {key:session.dayKey, label:session.dayName, rows:[]};
        movement.contexts.set(context.key, context);
        movement.name = [...movement.names].join(' / ');
        let entry = perSession.get(key);
        if (!entry) {
          entry = {date, value:-1, reps:-1, weight:0, count:0, name:exercise.name, ts:Number(session.ts)};
          perSession.set(key, entry);
          context.rows.push(entry);
        }
        for (const set of sets) {
          const reps = Number(set.reps);
          const weight = Number(set.weight);
          const value = mode === 'load' ? weight : reps;
          entry.count++;
          if (value > entry.value || (value === entry.value && (mode === 'load' ? reps > entry.reps : weight > entry.weight))) {
            Object.assign(entry, {value, reps, weight});
          }
        }
        const weightLabel = setNumber.format(entry.weight) + ' lb';
        const repsLabel = setNumber.format(entry.reps) + (mode === 'time' ? ' sec' : ' reps');
        entry.setLabel = mode === 'load' ? weightLabel + ' × ' + repsLabel : repsLabel + (entry.weight > 0 ? ' + ' + weightLabel : '');
      }
    }
    return [...movements.values()].sort((a,b) => a.name.localeCompare(b.name));
  }

  function movementPanel(movements, start, end) {
    const title = '<h2>Exercise performance</h2>';
    if (!movements.length) return `<section class="fm-section">${title}<div class="fm-history"><p class="fm-no-history">Complete a workout with logged sets to see your exercise history.</p></div></section>`;
    const movement = movements.find(item => item.key === movementKey) || movements[0];
    movementKey = movement.key;
    const contexts = [...movement.contexts.values()].sort((a,b) => a.label.localeCompare(b.label));
    const context = contexts.find(item => item.key === movementDay) || contexts[0];
    movementDay = context.key;
    const rows = within(context.rows,start,end);
    const label = {load:'Heaviest working set', time:'Longest hold', reps:'Most reps in a set'}[movement.mode];
    const unit = {load:'lb',time:'sec',reps:'reps'}[movement.mode];
    const choices = (list,selected,text) => list.map(item => `<option value="${html(item.key)}"${item === selected ? ' selected' : ''}>${html(item[text])}</option>`).join('');
    const latest = rows.at(-1);
    const entries = [...rows].reverse().map(row => `<tr><td>${longDate.format(localDate(row.date))}${row.name !== movement.name ? '<small>' + html(row.name) + '</small>' : ''}</td><td>${row.setLabel}</td><td>${row.count}</td></tr>`).join('');
    return `<section class="fm-section">${title}<div class="fm-card fm-movement"><div class="fm-move-filters">
      <label>Movement<select data-fm-move="exercise">${choices(movements,movement,'name')}</select></label>
      <label>Session<select data-fm-move="context">${choices(contexts,context,'label')}</select></label>
      </div>${latest ? `<div class="fm-move-result"><h3>${label}</h3><strong>${latest.setLabel}</strong><span>Latest · ${longDate.format(localDate(latest.date))}</span></div>
      ${chart(rows,start,end,label + ' (' + unit + ')')}
      <details class="fm-move-entries"><summary>Session results (${rows.length})</summary><table><thead><tr><th scope="col">Date</th><th scope="col">Best set</th><th scope="col" aria-label="Working sets"><span>Working </span>sets</th></tr></thead><tbody>${entries}</tbody></table></details>` :
      '<p class="fm-move-empty">No sets logged for this movement and session in this period.</p>'}</div></section>`;
  }

  function activityPanel(activities, start, end) {
    const head = `<div class="fm-activity-head"><h2>Off-day activity<span> progress</span></h2>
      <button class="outline-action" type="button" data-shell-action="optional">Log activity</button></div>`;
    if (!activities.length) {
      return `<section class="fm-section">${head}<div class="fm-history"><p class="fm-no-history">Log an off-day activity to see your results here.</p></div></section>`;
    }
    const groups = ForgeTraining.groupActivities(activities);
    if (!groups.has(activityKey)) {
      const inPeriod = ForgeTraining.groupActivities(within(activities, start, end));
      activityKey = (inPeriod.size ? inPeriod : groups).keys().next().value;
    }
    const options = [...groups].map(([key, [row]]) => {
      const direction = row.kind === 'custom' ? ', ' + row.better + ' is better' : '';
      const label = ForgeTraining.activityLabel(row) + ' (' + row.unit + direction + ')';
      return `<option value="${html(key)}"${key === activityKey ? ' selected' : ''}>${html(label)}</option>`;
    }).join('');
    const group = groups.get(activityKey);
    const selected = group[0];
    const rows = within(group, start, end).reverse();
    const unit = html(selected.unit);
    const resultLabel = row => setNumber.format(Number(row.value)) + ' ' + row.unit;
    const latest = rows.at(-1);
    let results = '<p class="fm-move-empty">No results in this period. Choose a longer range to see earlier entries.</p>';
    if (latest) {
      const best = ForgeTraining.bestActivity(rows);
      const change = rows.length > 1 ? signed(latest.value - rows[0].value, setNumber) + ' ' + unit : '—';
      const points = rows.map(row => ({date:row.date, value:Number(row.value), setLabel:resultLabel(row)}));
      const dateLabel = row => longDate.format(localDate(row.date));
      const entries = [...rows].reverse().map(row => `<tr><td>${dateLabel(row)}</td><td>${html(resultLabel(row))}</td></tr>`).join('');
      results = `<div class="fm-stat-grid fm-activity-stats">
        ${metric('Latest', html(resultLabel(latest)), dateLabel(latest))}
        ${metric('Best in period', html(resultLabel(best)), selected.better === 'lower' ? 'Lower is better' : 'Higher is better')}
        ${metric('Change', change, rows.length > 1 ? 'First to latest' : 'Requires two results')}
        </div>
        ${chart(points,start,end,ForgeTraining.activityLabel(selected) + ' (' + selected.unit + ')')}
        <details class="fm-move-entries"><summary>Logged results (${rows.length})</summary>
          <table><thead><tr><th scope="col">Date</th><th scope="col">Result</th></tr></thead><tbody>${entries}</tbody></table>
        </details>`;
    }
    return `<section class="fm-section">${head}<div class="fm-card fm-movement">
      <div class="fm-move-filters fm-activity-filter"><label>Activity<select data-fm-move="activity">${options}</select></label></div>
      ${results}</div></section>`;
  }

  function render(host) {
    if (!host) return;
    const updating = Boolean(host.querySelector('#fm-progress'));
    const today = dateKey();
    const sessions = ForgeTraining.summary().sessions;
    const movements = trainedMovements();
    const activities = ForgeTraining.activities().filter(row => validDate(row.date) && Number.isFinite(Number(row.value)));
    const earliest = [...sessions, ...activities].map(row => row.date).filter(validDate).sort()[0] || today;
    const start = range ? offsetDay(today, 1 - range) : earliest;
    host.innerHTML = `<div id="fm-progress" class="fm-page${updating ? ' fm-updated' : ''}">
      <header class="fm-heading"><div><h1>PROGRESS<span>.</span></h1><p>Review your workout and off-day activity results over time.</p></div>
        <a class="outline-action fm-history-link" href="legacy/index.html#view=history">Workout history</a></header>
      <div class="fm-period"><span>${longDate.format(localDate(start))} – ${longDate.format(localDate(today))}</span>
        ${segmented([[7,'7 days'],[30,'30 days'],[90,'90 days'],[0,'All time']],range,'range','Time period')}</div>
      ${trainingSummary(start,today,sessions)}${movementPanel(movements,start,today)}${activityPanel(activities,start,today)}
    </div>`;
    const page = host.querySelector('#fm-progress');
    page.querySelectorAll('.fm-plot[role="slider"]').forEach(enableChart);
    page.addEventListener('change', event => {
      const control = event.target.closest('[data-fm-move]');
      if (!control) return;
      if (control.dataset.fmMove === 'exercise') {
        movementKey = control.value;
        movementDay = '';
      } else if (control.dataset.fmMove === 'context') {
        movementDay = control.value;
      } else {
        activityKey = control.value;
      }
      render(host);
      host.querySelector('[data-fm-move="' + control.dataset.fmMove + '"]')?.focus({preventScroll:true});
    });
    page.addEventListener('click', event => {
      const button = event.target.closest('[data-fm-action="range"]');
      if (!button) return;
      range = Number(button.dataset.value);
      render(host);
      host.querySelector(`[data-fm-action="range"][data-value="${range}"]`)?.focus({preventScroll:true});
    });
  }

  window.ForgeProgress = {render};
})();
