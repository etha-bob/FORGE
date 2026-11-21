(() => {
  'use strict';

  const PREFIX = 'forgeMetrics.';
  const GOAL = 10000;
  const KG_PER_LB = 0.45359237;
  const DAY_MS = 86400000;
  const dayPattern = /^\d{4}-\d{2}-\d{2}$/;
  const integer = new Intl.NumberFormat(undefined, {maximumFractionDigits: 0});
  const decimal = new Intl.NumberFormat(undefined, {minimumFractionDigits: 1, maximumFractionDigits: 1});
  const shortDate = new Intl.DateTimeFormat(undefined, {month: 'short', day: 'numeric'});
  const longDate = new Intl.DateTimeFormat(undefined, {month: 'short', day: 'numeric', year: 'numeric'});
  let range = 30;
  let visibleRows = 10;
  let historyFilter = 'all';
  let movementKey = '';
  let movementDay = '';
  let activeDialog = null;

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

  function preference() {
    try { return JSON.parse(localStorage.getItem(PREFIX + 'unit')) === 'kg' ? 'kg' : 'lb'; }
    catch { return 'lb'; }
  }

  function fromKg(value, unit) {
    return unit === 'kg' ? value : value / KG_PER_LB;
  }

  function validValue(type, value) {
    return typeof value === 'number' && Number.isFinite(value) &&
      (type === 'steps' ? Number.isSafeInteger(value) && value >= 0 && value <= 1000000 : value > 0 && value <= 1500);
  }

  function readValue(type, date) {
    try {
      const value = JSON.parse(localStorage.getItem(PREFIX + type + '.' + date));
      return validValue(type, value) ? value : null;
    } catch { return null; }
  }

  function records(type) {
    const prefix = PREFIX + type + '.';
    const rows = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key?.startsWith(prefix)) continue;
        const date = key.slice(prefix.length);
        const value = readValue(type, date);
        if (validDate(date) && value !== null) rows.push({date, value});
      }
    } catch { /* Storage may be unavailable in a restricted browser. */ }
    return rows.sort((a, b) => a.date.localeCompare(b.date));
  }

  function avg(rows) {
    return rows.length ? rows.reduce((total, r) => total + r.value, 0) / rows.length : null;
  }

  function within(rows, start, end) {
    return rows.filter(entry => entry.date >= start && entry.date <= end);
  }

  function signed(value, formatter) {
    const formatted = formatter.format(Math.abs(value));
    return formatted === formatter.format(0) ? formatted : (value > 0 ? '+' : '−') + formatted;
  }

  function summary() {
    const today = dateKey();
    const weightUnit = preference();
    const weightSeries = records('weight').map(r => ({date: r.date, value: fromKg(r.value, weightUnit)}));
    const latest = weightSeries.at(-1);
    const before = weightSeries.at(-2);
    const weekSteps = Array.from({length: 7}, (_, index) => {
      const date = offsetDay(today, index - 6);
      return {date, value: readValue('steps', date)};
    });
    const steps = weekSteps.at(-1).value;
    return {
      weightLabel: latest ? decimal.format(latest.value) : '—', weightUnit,
      weightChangeLabel: before ? signed(latest.value - before.value, decimal) + ' ' + weightUnit + ' since last entry' :
        latest ? 'First weigh-in' : 'No weigh-ins yet',
      weightSeries, weekSteps, steps: steps ?? 0, hasSteps: steps !== null, goal: GOAL
    };
  }

  function actionButton(action, label, extraClass = '') {
    return `<button class="fm-button ${extraClass}" type="button" data-fm-action="${action}">${label}</button>`;
  }

  function segmented(options, selected, action, group) {
    return `<div class="fm-segment" role="group" aria-label="${group}">${options.map(([value, label]) =>
      `<button type="button" data-fm-action="${action}" data-value="${value}" aria-pressed="${String(value) === String(selected)}">${label}</button>`
    ).join('')}</div>`;
  }

  function chart(type, rows, start, end, unit, chartTitle) {
    const line = type !== 'steps';
    const label = chartTitle || (line ? 'Weight trend' : 'Daily steps');
    const days = dayNumber(end) - dayNumber(start) + 1;
    let series = rows;
    let bucket = 1;
    if (!line && days > 40) {
      bucket = Math.ceil(days / 32);
      const groups = new Map();
      rows.forEach(entry => {
        const group = Math.floor((dayNumber(entry.date) - dayNumber(start)) / bucket);
        if (!groups.has(group)) groups.set(group, []);
        groups.get(group).push(entry);
      });
      series = Array.from(groups, ([index, values]) => ({date: offsetDay(start, index * bucket), value: avg(values)}));
    }
    const values = series.map(r => r.value);
    let low = 0;
    let high = values.reduce((max, value) => Math.max(max, value), line ? 0 : GOAL);
    if (line && series.length) {
      const min = values.reduce((min, value) => Math.min(min, value), Infinity);
      const pad = Math.max((high - min) * 0.18, unit === 'kg' ? 0.5 : 1);
      low = Math.max(0, Math.floor((min - pad) * 10) / 10);
      high = Math.ceil((high + pad) * 10) / 10;
    } else if (!line) {
      high = Math.ceil(high * 1.1 / 1000) * 1000;
    }
    const x = date => 3 + (dayNumber(date) - dayNumber(start)) / Math.max(days - 1, 1) * 394;
    const y = value => 100 - (value - low) / (high - low) * 97;
    const points = series.map(r => [x(r.date), y(r.value)]);
    let marks = '';
    if (series.length && line) {
      const path = points.map(([cx, cy], i) => (i ? 'L' : 'M') + cx + ',' + cy).join(' ');
      marks = `<path d="${path} L${points.at(-1)[0]},101 L${points[0][0]},101 Z" class="fm-fill"/><path d="${path}" class="fm-line"/>`;
      marks += points.map(([cx, cy], i) => `<circle cx="${cx}" cy="${cy}" r="${points.length > 50 ? 1.4 : 2.4}" class="fm-point"><title>${longDate.format(localDate(series[i].date))}: ${series[i].setLabel || decimal.format(series[i].value) + ' ' + unit}</title></circle>`).join('');
    } else if (!line) {
      const barWidth = Math.min(32, 394 * bucket / days * 0.64);
      const slot = 400 * bucket / days;
      marks = series.map(row => {
        const cx = (dayNumber(row.date) - dayNumber(start)) / days * 400 + Math.min(slot, 400 - (dayNumber(row.date) - dayNumber(start)) / days * 400) / 2;
        return `<rect x="${cx - barWidth / 2}" y="${y(row.value)}" width="${barWidth}" height="${Math.max(100 - y(row.value), 1)}" rx="1.8" class="${row.value >= GOAL ? 'fm-goal-bar' : 'fm-bar'}"><title>${shortDate.format(localDate(row.date))}: ${integer.format(row.value)} ${bucket > 1 ? 'steps per logged day' : 'steps'}</title></rect>`;
      }).join('');
      marks += `<line x1="0" x2="400" y1="${y(GOAL)}" y2="${y(GOAL)}" class="fm-goal-line"/>`;
    }
    const note = line ? 'Log a weigh-in to start your trend.' : 'Log a daily total to see your steps.';
    const fmt = line ? decimal : integer;
    return `<div class="fm-chart${series.length ? '' : ' fm-chart-empty'}" role="img" aria-label="${label} from ${longDate.format(localDate(start))} to ${longDate.format(localDate(end))}. ${rows.length} entries.">
      <div class="fm-ylabels">${series.length ? `<span>${fmt.format(high)}</span><span>${fmt.format((low + high) / 2)}</span><span>${fmt.format(low)}</span>` : ''}</div>
      <div class="fm-plot"><svg aria-hidden="true" viewBox="0 0 400 102" preserveAspectRatio="none"><g class="fm-gridlines">${[3,51,100].map(n => `<line x1="0" x2="400" y1="${n}" y2="${n}"/>`).join('')}</g>${series.length ? marks : ''}</svg>${series.length ? '' : `<span class="fm-empty-text">${note}</span>`}</div>
      <div class="fm-axis"><span>${shortDate.format(localDate(start))}</span><span>${shortDate.format(localDate(end))}</span></div>
      </div>${bucket > 1 && rows.length ? `<small class="fm-chart-note">Bars average logged days in ${bucket}-day intervals.</small>` : ''}`;
  }

  function metric(label, value, context) {
    return `<div class="fm-stat"><span>${label}</span><strong>${value}</strong><small>${context}</small></div>`;
  }

  function trainingAndFuel(start, end, allSessions, dailyMeals) {
    const sessions = within(allSessions, start, end);
    const fuel = within(dailyMeals, start, end);
    const sum = (list, key) => list.reduce((total, row) => total + (Number(row[key]) || 0), 0);
    const priorStart = range ? offsetDay(start, -range) : start;
    const priorEnd = offsetDay(start, -1);
    const priorSessions = within(allSessions, priorStart, priorEnd);
    const priorFuel = within(dailyMeals, priorStart, priorEnd);
    const compare = (current, previous, unit) => `${signed(current - previous, integer)}${unit} vs prior ${range} days`;
    const averageMetric = (label, key, unit) => metric(label, fuel.length ? integer.format(sum(fuel, key) / fuel.length) + ' <em>' + unit + '</em>' : '—',
      priorFuel.length && fuel.length ? compare(sum(fuel,key) / fuel.length,sum(priorFuel,key) / priorFuel.length,' ' + unit) :
      (fuel.length === 1 ? '1 day of meals logged' : fuel.length + ' days of meals logged'));
    return `<section class="fm-section"><h2>Training &amp; fuel</h2><div class="fm-stat-grid">
      ${metric('Training sessions', integer.format(sessions.length), priorSessions.length ? compare(sessions.length,priorSessions.length,'') : integer.format(sum(sessions, 'sets')) + ' completed sets')}
      ${metric('Training volume', integer.format(sum(sessions, 'volume')) + ' <em>lb</em>', priorSessions.length ? compare(sum(sessions,'volume'),sum(priorSessions,'volume'),' lb') : 'External load × reps')}
      ${averageMetric('Energy per logged day', 'calories', 'kcal')}
      ${averageMetric('Protein per logged day', 'protein', 'g')}
      </div></section>`;
  }

  const setNumber = new Intl.NumberFormat(undefined, {maximumFractionDigits: 2});
  const legacyNames = new Map([['Plank','plank'], ['Hanging Leg Raise / Crunch','hanging-leg-raise']]);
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
      ${chart('movement',rows,start,end,unit,label + ' (' + unit + ')')}
      <details class="fm-move-entries"><summary>Session results (${rows.length})</summary><table><thead><tr><th>Date</th><th>Best set</th><th>Working sets</th></tr></thead><tbody>${entries}</tbody></table></details>` :
      '<p class="fm-move-empty">No sets logged for this movement and session in this period.</p>'}</div></section>`;
  }

  function historyRows(weightRows, stepRows, unit) {
    const all = [...weightRows.map(r => ({...r, type: 'weight'})), ...stepRows.map(r => ({...r, type: 'steps'}))]
      .filter(r => historyFilter === 'all' || r.type === historyFilter)
      .sort((a, b) => b.date.localeCompare(a.date) || a.type.localeCompare(b.type));
    return `<section class="fm-section"><div class="fm-section-header"><h2>Log history</h2>
      ${segmented([['all','All'],['weight','Weight'],['steps','Steps']], historyFilter, 'history-filter', 'Filter log history')}</div><div class="fm-history">
      ${all.length ? all.slice(0, visibleRows).map(r => `<div class="fm-history-row">
        <div class="fm-history-cell"><strong>${r.type === 'weight' ? 'Body weight' : 'Daily steps'}</strong><small>${longDate.format(localDate(r.date))}</small></div>
        <strong class="fm-history-value">${r.type === 'weight' ? decimal.format(r.value) + ' ' + unit : integer.format(r.value) + ' steps'}</strong>
        <button type="button" class="fm-text-button" data-fm-action="edit" data-type="${r.type}" data-date="${r.date}" aria-label="Edit ${r.type} for ${r.date}">Edit</button>
      </div>`).join('') : '<p class="fm-no-history">No entries in this period.</p>'}
      ${all.length > visibleRows ? actionButton('more','Show more entries','fm-more') : ''}
      </div></section>`;
  }

  function render(host) {
    if (!host) return;
    const updating = Boolean(host.querySelector('#fm-progress'));
    const unit = preference();
    const today = dateKey();
    const weights = records('weight').map(r => ({date: r.date, value: fromKg(r.value, unit)}));
    const steps = records('steps');
    const sessions = window.ForgeTraining?.summary()?.sessions || [];
    const movements = trainedMovements();
    const mealsByDay = new Map();
    for (const meal of window.ForgeNutrition?.entries?.() || []) {
      const day = mealsByDay.get(meal.date) || {date: meal.date, calories: 0, protein: 0};
      day.calories += meal.calories;
      day.protein += meal.protein;
      mealsByDay.set(day.date, day);
    }
    const dailyMeals = Array.from(mealsByDay.values());
    const firstRecords = [weights[0]?.date, steps[0]?.date, ...mealsByDay.keys(), ...sessions.map(s => s.date)].filter(validDate);
    const earliest = firstRecords.sort()[0] || today;
    const start = range ? offsetDay(today, 1 - range) : earliest;
    const weightsInRange = within(weights, start, today);
    const stepsInRange = within(steps, start, today);
    const latest = weightsInRange.at(-1);
    const delta = weightsInRange.length > 1 ? latest.value - weightsInRange[0].value : null;
    const currentWeek = avg(within(weights, offsetDay(today, -6), today));
    const priorWeek = avg(within(weights, offsetDay(today, -13), offsetDay(today, -7)));
    const avgTrend = currentWeek !== null && priorWeek !== null
      ? signed(currentWeek - priorWeek, decimal) + ' ' + unit + ' vs prior 7 days'
      : 'Weekly averages use logged days';
    const days = dayNumber(today) - dayNumber(start) + 1;
    const goalDays = stepsInRange.filter(r => r.value >= GOAL).length;
    host.innerHTML = `<div id="fm-progress" class="fm-page${updating ? ' fm-updated' : ''}">
      <header class="fm-heading"><div><h1>PROGRESS<span>.</span></h1><p>Your training, weight and daily movement over time.</p></div>
        <div class="fm-heading-actions">${actionButton('weight','Log weight','fm-primary')}${actionButton('steps','Log steps')}</div></header>
      <div class="fm-period"><span>${longDate.format(localDate(start))} – ${longDate.format(localDate(today))}</span>
        ${segmented([[7,'7 days'],[30,'30 days'],[90,'90 days'],[0,'All time']],range,'range','Time period')}</div>
      <div class="fm-chart-grid">
        <section class="fm-card"><div class="fm-card-head"><h2>Body weight</h2>${segmented([['lb','lb'],['kg','kg']],unit,'unit','Weight display unit')}</div>
          <div class="fm-head-value">${latest ? decimal.format(latest.value) : '—'} <small>${unit}</small></div>
          <div class="fm-sub">${latest ? 'Last weigh-in · ' + longDate.format(localDate(latest.date)) : 'Latest weigh-in'}</div>
          ${chart('weight',weightsInRange,start,today,unit)}
          <div class="fm-card-footer"><div><span>Period change</span><strong>${delta === null ? '—' : signed(delta,decimal) + ' ' + unit}</strong></div>
          <div><span>Last 7-day average</span><strong>${currentWeek === null ? '—' : decimal.format(currentWeek) + ' ' + unit}</strong><small>${avgTrend}</small></div></div>
        </section>
        <section class="fm-card"><div class="fm-card-head"><h2>Daily steps</h2>${actionButton('integration','iPhone setup','fm-link-button')}</div>
          <div class="fm-head-value">${stepsInRange.length ? integer.format(avg(stepsInRange)) : '—'} <small>steps</small></div>
          <div class="fm-sub">Daily average across logged days</div>
          ${chart('steps',stepsInRange,start,today)}
          <div class="fm-card-footer"><div><span>10,000-step days</span><strong>${goalDays}</strong><small>Daily goal</small></div>
          <div><span>Days logged</span><strong>${integer.format(stepsInRange.length)} / ${integer.format(days)}</strong><small>In this period</small></div></div>
        </section>
      </div>${trainingAndFuel(start,today,sessions,dailyMeals)}${movementPanel(movements,start,today)}${historyRows(weightsInRange,stepsInRange,unit)}
    </div>`;
    const page = host.querySelector('#fm-progress');
    page.addEventListener('change', event => {
      const control = event.target.closest('[data-fm-move]');
      if (!control) return;
      if (control.dataset.fmMove === 'exercise') {
        movementKey = control.value;
        movementDay = '';
      } else {
        movementDay = control.value;
      }
      render(host);
      host.querySelector('[data-fm-move="' + control.dataset.fmMove + '"]')?.focus({preventScroll:true});
    });
    page.addEventListener('click', event => {
      const button = event.target.closest('[data-fm-action]');
      if (!button) return;
      const {fmAction, value, type, date} = button.dataset;
      if (fmAction === 'weight' || fmAction === 'steps') return entryDialog(fmAction);
      if (fmAction === 'integration') return integration();
      if (fmAction === 'edit') return entryDialog(type, {date, editing: true});
      if (fmAction === 'range') { range = Number(value); visibleRows = 10; }
      if (fmAction === 'history-filter') { historyFilter = value; visibleRows = 10; }
      if (fmAction === 'more') visibleRows += 10;
      if (fmAction === 'unit') {
        try { localStorage.setItem(PREFIX + 'unit', JSON.stringify(value)); }
        catch { notify('Could not save the display unit in this browser.'); return; }
      }
      render(host);
      // Re-rendering replaces the original control, including its focus state.
      const selector = `[data-fm-action="${fmAction}"]${value ? '[data-value="' + value + '"]' : ''}`;
      host.querySelector(selector)?.focus({preventScroll: true});
    });
  }

  function notify(message) {
    window.ForgeUI?.toast?.(message);
  }

  function refresh() {
    window.ForgeUI?.refresh?.();
    const host = document.getElementById('fm-progress')?.parentElement;
    if (host) render(host);
  }

  function dialog(title, body) {
    activeDialog?.close();
    const element = document.createElement('dialog');
    element.className = 'fm-dialog';
    element.setAttribute('aria-labelledby','fm-dialog-title');
    element.innerHTML = `<div class="fm-dialog-inner"><header><h2 id="fm-dialog-title">${title}</h2><button class="fm-close" type="button" aria-label="Close dialog">×</button></header>${body}</div>`;
    const trigger = document.activeElement;
    element.querySelector('.fm-close').onclick = () => element.close();
    element.addEventListener('click', event => {
      if (event.target === element) {
        const box = element.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) element.close();
      }
    });
    element.addEventListener('close', () => {
      if (activeDialog === element) activeDialog = null;
      element.remove();
      if (trigger?.isConnected && !activeDialog) trigger.focus({preventScroll:true});
    }, {once:true});
    document.body.appendChild(element);
    activeDialog = element;
    element.showModal();
    return element;
  }

  function entryDialog(type, options = {}) {
    const isWeight = type === 'weight';
    let unit = preference();
    const date = validDate(options.date) ? options.date : dateKey();
    const imported = options.importValue !== undefined;
    const title = imported ? 'Review iPhone steps' : (options.editing ? 'Edit ' : 'Log ') + (isWeight ? 'body weight' : 'daily steps');
    const el = dialog(title, `<form class="fm-entry-form">
      ${imported ? '<p>Check this daily total against Steps in Apple Health before saving.</p>' : ''}
      <label>Date<input name="date" type="date" required value="${date}" max="${dateKey()}" ${options.editing ? 'readonly' : ''}></label>
      <div class="fm-value-fields"><label>${isWeight ? 'Body weight' : 'Daily step total'}<input name="amount" type="number" inputmode="${isWeight ? 'decimal' : 'numeric'}" min="${isWeight ? '0.01' : '0'}" step="${isWeight ? 'any' : '1'}" required placeholder="${isWeight ? 'Enter weight' : 'Enter steps'}"></label>
      ${isWeight ? `<label>Unit<select name="unit"><option value="lb"${unit === 'lb' ? ' selected' : ''}>lb</option><option value="kg"${unit === 'kg' ? ' selected' : ''}>kg</option></select></label>` : ''}</div>
      <p class="fm-form-context"></p><p class="fm-form-error" aria-live="polite"></p>
      <div class="fm-dialog-actions"><button type="submit" class="fm-button fm-primary">Save ${isWeight ? 'weight' : 'steps'}</button><button type="button" class="fm-button" data-cancel>Cancel</button></div>
      <button type="button" class="fm-delete" hidden>Delete entry</button>
      <div class="fm-delete-confirm" hidden><p>Delete this entry?</p><button type="button" class="fm-button" data-delete>Delete</button> <button type="button" class="fm-button" data-keep>Keep entry</button></div>
    </form>`);
    const form = el.querySelector('form');
    const fields = form.elements;
    const error = form.querySelector('.fm-form-error');
    const removal = form.querySelector('.fm-delete');
    const confirmRemoval = form.querySelector('.fm-delete-confirm');
    const changedDate = () => {
      const stored = readValue(type, fields.date.value);
      const value = imported ? options.importValue : stored;
      fields.amount.value = value === null ? '' : isWeight ? Number(fromKg(value, unit).toFixed(2)) : value;
      form.querySelector('.fm-form-context').textContent = stored !== null
        ? `An entry already exists for this date. Saving updates the daily ${isWeight ? 'weight' : 'total'}.`
        : isWeight ? 'Each date holds one weigh-in.' : 'Enter the full daily total, including steps logged earlier.';
      removal.hidden = stored === null || imported;
      confirmRemoval.hidden = true;
      error.textContent = '';
    };
    changedDate();
    fields.date.addEventListener('change', changedDate);
    if (isWeight) fields.unit.onchange = () => {
      const nextUnit = fields.unit.value;
      const amount = fields.amount.valueAsNumber;
      if (Number.isFinite(amount) && nextUnit !== unit) {
        const kg = unit === 'kg' ? amount : amount * KG_PER_LB;
        fields.amount.value = Number(fromKg(kg, nextUnit).toFixed(2));
      }
      unit = nextUnit;
    };
    form.querySelector('[data-cancel]').onclick = () => el.close();
    removal.onclick = () => { removal.hidden = true; confirmRemoval.hidden = false; form.querySelector('[data-keep]').focus(); };
    form.querySelector('[data-keep]').onclick = () => { removal.hidden = false; confirmRemoval.hidden = true; removal.focus(); };
    form.querySelector('[data-delete]').onclick = () => {
      if (confirmRemoval.hidden || !validDate(fields.date.value)) return;
      try { localStorage.removeItem(PREFIX + type + '.' + fields.date.value); }
      catch { error.textContent = 'Could not delete the entry from this browser.'; return; }
      el.close(); refresh(); notify('Entry deleted.');
    };
    form.onsubmit = event => {
      event.preventDefault();
      const amount = fields.amount.valueAsNumber;
      const value = isWeight && unit === 'lb' ? amount * KG_PER_LB : amount;
      if (!validDate(fields.date.value) || !validValue(type, value)) {
        error.textContent = `Check your date and enter a valid ${isWeight ? 'weight' : 'whole-number step total'}.`;
        return;
      }
      try {
        localStorage.setItem(PREFIX + type + '.' + fields.date.value, JSON.stringify(value));
      } catch {
        error.textContent = 'Could not save to this browser. Check that site storage is available.';
        return;
      }
      if (isWeight) {
        try { localStorage.setItem(PREFIX + 'unit',JSON.stringify(unit)); } catch { /* Entry was saved. */ }
      }
      el.close(); refresh(); notify(isWeight ? 'Weigh-in saved.' : 'Daily steps saved.');
    };
    if (!window.matchMedia?.('(pointer: coarse)').matches) fields.amount.focus();
  }

  function integration() {
    const el = dialog('iPhone step import', `<div class="fm-guide">
      <p>Use an Apple Shortcut to bring today’s Steps into FORGE. Run it whenever you want an update, then confirm the daily total in this browser.</p>
      <ol>
        <li>In <strong>Shortcuts</strong>, create a shortcut and add <strong>Find Health Samples</strong>. Set Type to <strong>Steps</strong>, Start Date to <strong>today</strong>, Unit to <strong>count</strong> and Group by to <strong>Day</strong>. Allow access to Steps when prompted.</li>
        <li>Add <strong>Get Details of Health Samples</strong> and choose <strong>Value</strong>. Round the result to a whole number. If you use both a watch and an iPhone, select a single source in the Find action and check its total against the Health app’s daily Steps. Health prioritizes overlapping sources.</li>
        <li>Add <strong>Format Date</strong>, choose <strong>Current Date</strong>, and use the custom format <code>yyyy-MM-dd</code>.</li>
        <li>Add a <strong>URL</strong> action with the template below. Replace <code>[Date]</code> and <code>[Steps]</code> with the formatted date and rounded number variables. Finish with <strong>Open URLs</strong>.</li>
      </ol>
      <label class="fm-template-label">Shortcut URL template<textarea class="fm-template" readonly rows="2"></textarea></label>
      <button type="button" class="fm-button" data-copy>Copy URL template</button><small class="fm-copy-status" aria-live="polite"></small>
      <p>Use the same browser profile each time. Saving again replaces that day’s total. You can also enter the number shown in Health under Activity → Steps.</p>
      <div class="fm-source-links"><a href="https://support.apple.com/guide/shortcuts/intro-to-find-and-filter-actions-apd3c845e881/ios" target="_blank" rel="noopener noreferrer">Apple Shortcuts guide</a><a href="https://support.apple.com/en-us/108779" target="_blank" rel="noopener noreferrer">Health data sources</a></div>
      <button type="button" class="fm-button fm-primary" data-log>Enter daily steps</button>
    </div>`);
    const template = el.querySelector('textarea');
    template.value = location.origin + location.pathname + '#forge-steps?date=[Date]&steps=[Steps]';
    el.querySelector('[data-copy]').onclick = async () => {
      const status = el.querySelector('.fm-copy-status');
      try {
        await navigator.clipboard.writeText(template.value);
        status.textContent = 'Copied.';
      } catch {
        template.focus();
        template.select();
        status.textContent = 'URL selected. Use Copy on your device.';
      }
    };
    el.querySelector('[data-log]').onclick = () => entryDialog('steps');
  }

  function receive() {
    const prefix = '#forge-steps?';
    if (!location.hash.startsWith(prefix)) return false;
    const params = new URLSearchParams(location.hash.slice(prefix.length));
    const date = params.get('date');
    const raw = params.get('steps') || '';
    const normalized = /^\d{1,3}(,\d{3})+$/.test(raw) ? raw.replace(/,/g,'') : raw;
    const value = /^\d{1,7}$/.test(normalized) ? Number(normalized) : NaN;
    history.replaceState(history.state, '', location.pathname + location.search);
    if (!validDate(date) || !validValue('steps', value) || params.getAll('date').length !== 1 || params.getAll('steps').length !== 1) {
      const el = dialog('Check your step import', '<p>The shortcut needs one local date in yyyy-MM-dd format and a whole-number daily step count. Correct its URL or enter the total directly.</p><button type="button" class="fm-button fm-primary" data-log>Enter daily steps</button>');
      el.querySelector('[data-log]').onclick = () => entryDialog('steps');
      return true;
    }
    entryDialog('steps', {date, importValue: value});
    return true;
  }

  window.ForgeMetrics = {
    render, summary, integration, receive,
    weight: () => entryDialog('weight'),
    steps: () => entryDialog('steps')
  };
})();
