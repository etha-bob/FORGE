(() => {
  'use strict';

  const legacyRoot = new URL('legacy/', document.currentScript.src);
  const historyKey = 'forge_history_v1';
  const activityKey = 'forgeActivity.entries';
  const presets = {
    pushups: { name: 'Max push-ups', unit: 'reps', better: 'higher' },
    sprint: { name: 'Sprint', unit: 'sec', better: 'lower' },
    handstand: { name: 'Handstand hold', unit: 'sec', better: 'higher' },
    deadHang: { name: 'Dead hang', unit: 'sec', better: 'higher' },
    hangingLegRaise: { name: 'Hanging Leg Raise', unit: 'reps', better: 'higher' },
    plank: { name: 'Plank hold', unit: 'sec', better: 'higher' },
    custom: { name: 'Custom activity', unit: 'reps', better: 'higher' }
  };
  const imageKeys = { upperA: 'flat-db-bench', lowerA: 'goblet-squat', upperB: 'chest-supported-row', lowerB: 'hip-thrust' };
  const formatNumber = number => Number(number).toLocaleString(undefined, { maximumFractionDigits: 2 });
  const escape = input => String(input ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  const dateKey = (date = new Date()) => [date.getFullYear(), String(date.getMonth() + 1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
  const displayDate = key => new Date(key + 'T12:00:00').toLocaleDateString(undefined, { month:'short', day:'numeric', year:'numeric' });
  let host = null;
  let selected = '';
  let selectedFilter = '';
  let displayAll = false;

  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  }

  function plan() {
    return ForgeCore.applyMovementSubstitutions(window.ForgeProgram, read('forge_settings_v2', {}).programOverrides || {});
  }

  function estimateMinutes(day) {
    if (day.minutes) return day.minutes;
    const seconds = day.exercises.reduce((sum, exercise) => sum + exercise.sets * (exercise.rest + 42), 0);
    return Math.max(20, Math.round(seconds / 300) * 5);
  }

  function summary() {
    const raw = read(historyKey, []);
    const history = Array.isArray(raw) ? raw.filter(record => ForgeCore.validHistory([record])) : [];
    const program = plan();
    const nextKey = ForgeCore.nextDayKey(history);
    const nextIndex = program.findIndex(day => day.key === nextKey);
    const nextDay = program[nextIndex];
    const active = read('forge_active_v1', null);
    const sessions = history.map(item => {
      const sets = item.exercises.flatMap(ex => ex.sets);
      const duration = item.durationMs ?? (item.finishedTs ? ForgeCore.workoutDurationMs(item, item.finishedTs) : null);
      return {
        date: dateKey(new Date(Number(item.ts))), name: item.dayName, dayKey:item.dayKey, ts: Number(item.ts),
        volume: item.exercises.reduce((sum, exercise) => {
          if(exercise.metric==='sec'||exercise.id==='plank'||(!exercise.id && ['Side Plank','Plank'].includes(exercise.name))) return sum;
          return sum+exercise.sets.reduce((load,set)=>load+Number(set.weight)*Number(set.reps),0);
        },0),
        sets: sets.length, durationMinutes: duration === null ? null : Math.round(duration / 60000)
      };
    }).sort((a,b) => b.ts - a.ts);
    return {
      nextKey, nextIndex, nextName: nextDay.name, nextExercises: nextDay.exercises.map(ex => ex.n),
      exerciseCount: nextDay.exercises.length, minutes: estimateMinutes(nextDay),
      activeName: active?.exercises?.length ? active.dayName : null,
      activeKey: active?.exercises?.length ? active.dayKey : null,
      sessions, weekCount: ForgeCore.weekCount(history)
    };
  }

  function activities() {
    const rows = read(activityKey, []);
    return (Array.isArray(rows) ? rows : []).filter(row => row && Object.hasOwn(presets, row.kind) && typeof row.date === 'string' && row.value > 0)
      .sort((a,b) => b.date.localeCompare(a.date) || b.created - a.created);
  }

  function openLegacy(view, key) {
    const params = new URLSearchParams({ view });
    if (key) params.set('day', key);
    location.assign(new URL('index.html#' + params,legacyRoot));
  }
  function start(key) {
    openLegacy('workout', typeof key === 'string' ? key : summary().nextKey);
  }

  function activityGroup(row) {
    return [row.kind, row.name.trim().toLowerCase(), row.distance || '', row.unit, row.better].join('|');
  }
  function activityLabel(row) {
    return row.kind === 'sprint' ? formatNumber(row.distance) + ' m sprint' : row.name;
  }

  function groupActivities(rows) {
    const groups = new Map();
    for (const row of rows) {
      const key = activityGroup(row);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(row);
    }
    return groups;
  }

  function bestActivity(rows) {
    return rows.reduce((best, row) => {
      const delta = Number(row.value) - Number(best.value);
      const improved = row.better === 'lower' ? delta < 0 : delta > 0;
      return improved ? row : best;
    });
  }

  function feedback(message) {
    if (window.ForgeUI?.toast) { ForgeUI.toast(message); return; }
    const status = host?.querySelector('.tr-status');
    if (status) status.textContent = message;
  }

  function editActivity(entry = null) {
    let existing = typeof entry === 'object' && entry?.id ? entry : null;
    const dialog = document.createElement('dialog');
    dialog.className = 'tr-modal';
    dialog.setAttribute('aria-labelledby','tr-modal-title');
    const kind = existing?.kind || 'pushups';
    dialog.innerHTML = `<form class="tr-form">
      <div class="tr-modal-head"><h2 id="tr-modal-title">${existing ? 'Edit activity' : 'Log an activity'}</h2><button type="button" class="tr-close" aria-label="Close dialog">×</button></div>
      <label>Activity<select name="kind">${Object.entries(presets).map(([id,p])=>`<option value="${id}" ${kind===id?'selected':''}>${p.name}</option>`).join('')}</select></label>
      <div class="tr-custom" hidden><label>Activity name<input name="customName" maxlength="70" placeholder="e.g. Ring support hold"></label>
        <div class="tr-fields"><label>Unit<select name="customUnit"><option>reps</option><option>sec</option><option>min</option><option>m</option><option>km</option><option>mi</option><option>lb</option><option>kg</option></select></label>
        <label>Personal best<select name="better"><option value="higher">Highest result</option><option value="lower">Lowest result</option></select></label></div>
      </div>
      <label class="tr-distance" hidden>Sprint distance (m)<input type="number" min="1" max="100000" step="1" inputmode="numeric" name="distance" value="${escape(existing?.distance || 100)}"></label>
      <div class="tr-fields"><label><span data-result-label>Result</span><input type="number" name="result" inputmode="decimal" min=".01" max="1000000" step=".01" value="${escape(existing?.value || '')}" required></label>
      <label>Date<input type="date" name="date" required max="${dateKey()}" value="${escape(existing?.date || dateKey())}"></label></div>
      <label>Notes (optional)<textarea name="notes" rows="2" maxlength="400" placeholder="Add context to this result">${escape(existing?.notes || '')}</textarea></label>
      <p class="tr-error" aria-live="polite"></p><button class="tr-primary" type="submit">${existing ? 'Save changes' : 'Save activity'}</button>
    </form>`;
    const form = dialog.querySelector('form');
    const elements = form.elements;
    if (existing?.kind === 'custom') {
      elements.customName.value = existing.name;
      elements.customUnit.value = existing.unit;
      elements.better.value = existing.better;
    }
    function updateFields() {
      const type = elements.kind.value;
      const custom = type === 'custom';
      const sprint = type === 'sprint';
      dialog.querySelector('.tr-custom').hidden = !custom;
      elements.customName.required = custom;
      elements.customName.disabled = !custom;
      dialog.querySelector('.tr-distance').hidden = !sprint;
      elements.distance.required = sprint;
      elements.distance.disabled = !sprint;
      const unit = custom ? elements.customUnit.value : presets[type].unit;
      dialog.querySelector('[data-result-label]').textContent = (sprint ? 'Time' : 'Result') + ' (' + unit + ')';
      elements.result.inputMode = unit === 'reps' ? 'numeric' : 'decimal';
      elements.result.min = unit === 'reps' ? '1' : '.01';
      elements.result.step = unit === 'reps' ? '1' : '.01';
    }
    elements.kind.onchange = updateFields;
    elements.customUnit.onchange = updateFields;
    dialog.querySelector('.tr-close').onclick = () => dialog.close();
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    // A phone keyboard can shrink just the visual viewport, leaving a fixed sheet behind it.
    const viewport = window.visualViewport;
    function fitActivitySheet() {
      if (!dialog.open || viewport.scale !== 1) return;
      const inset = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      dialog.style.setProperty('--keyboard-inset', inset + 'px');
    }
    const resize = new ResizeObserver(() => {
      const field = form.querySelector('input:focus, textarea:focus');
      if (field) field.closest('label').scrollIntoView({ block: 'nearest' });
    });
    resize.observe(dialog);
    viewport?.addEventListener('resize', fitActivitySheet);
    dialog.addEventListener('close', () => {
      resize.disconnect();
      viewport?.removeEventListener('resize', fitActivitySheet);
      dialog.remove();
    }, { once: true });
    form.onsubmit = event => {
      event.preventDefault();
      const type = elements.kind.value;
      const custom = type === 'custom';
      const now = Date.now();
      const row = {
        id: existing?.id || crypto.randomUUID(), kind: type, created: existing?.created || now,
        date: elements.date.value, value: elements.result.valueAsNumber,
        unit: custom ? elements.customUnit.value : presets[type].unit,
        better: custom ? elements.better.value : presets[type].better,
        name: custom ? elements.customName.value.trim() : presets[type].name,
        distance: type === 'sprint' ? elements.distance.valueAsNumber : null,
        notes: elements.notes.value.trim()
      };
      if (!row.name || !Number.isFinite(row.value) || row.value <= 0 || row.date > dateKey()) {
        dialog.querySelector('.tr-error').textContent = 'Enter a name, a positive result, and a date through today.';
        return;
      }
      const rows = activities();
      if (existing && !rows.some(item=>item.id===existing.id)) {
        dialog.querySelector('.tr-error').textContent='This entry was removed in another tab.';
        return;
      }
      try { localStorage.setItem(activityKey, JSON.stringify([row, ...rows.filter(item=>item.id!==row.id)])); }
      catch { dialog.querySelector('.tr-error').textContent = 'Storage is full or unavailable. This activity could not be saved.'; return; }
      selectedFilter = '';
      dialog.close();
      if (host?.querySelector('.tr-view')) render(host);
      window.dispatchEvent(new CustomEvent('forge:change', {detail:'activity'}));
      feedback(existing ? 'Activity updated' : 'Activity logged');
    };
    updateFields();
    document.body.append(dialog);
    dialog.showModal();
  }

  function activitySection() {
    const rows = activities();
    const groups = groupActivities(rows);
    if (!groups.has(selectedFilter)) selectedFilter = '';
    const filtered = selectedFilter ? groups.get(selectedFilter) : rows;
    const list = displayAll ? filtered : filtered.slice(0, 6);
    const performance = selectedFilter && filtered.length ? bestActivity(filtered) : null;
    return `<section class="tr-activity">
      <div class="tr-sectionhead"><div><h2>Off-day activities</h2><p>Track a max set, sprint time, or skill hold between lifting days.</p></div>
      <button class="tr-primary" data-log type="button"><span aria-hidden="true">＋</span> Log activity</button></div>
      ${rows.length ? `<div class="tr-activity-filters"><label>Activity history<select data-filter>${['<option value="">All activities</option>', ...[...groups].map(([key,group])=>`<option value="${escape(key)}" ${selectedFilter===key?'selected':''}>${escape(activityLabel(group[0]))} (${escape(group[0].unit)}${group[0].kind==='custom'?', '+escape(group[0].better)+' is best':''})</option>`)].join('')}</select></label>
      ${performance ? `<div class="tr-best"><small>Personal best</small><strong>${formatNumber(performance.value)} ${escape(performance.unit)}</strong></div>` : ''}</div>
      <ul class="tr-records">${list.map(row=>{
        const isBest=bestActivity(groups.get(activityGroup(row))).value===row.value;
        return `<li><div><b>${escape(activityLabel(row))}</b><small>${displayDate(row.date)}${isBest?' · Personal best':''}</small>${row.notes?`<p>${escape(row.notes)}</p>`:''}</div>
          <strong>${formatNumber(row.value)} <em>${escape(row.unit)}</em></strong>
          <div class="tr-record-actions"><button type="button" data-edit="${escape(row.id)}">Edit</button><button type="button" data-delete="${escape(row.id)}" aria-label="Delete ${escape(activityLabel(row))} from ${displayDate(row.date)}">Delete</button></div></li>`;
      }).join('')}</ul>${filtered.length>6?`<button type="button" class="tr-link" data-more>${displayAll?'Show recent entries':'Show all '+filtered.length+' entries'}</button>`:''}` :
      '<div class="tr-noactivity"><span class="tr-plus" aria-hidden="true">＋</span><div><b>No off-day activities yet</b><p>Your first result becomes the benchmark for your next attempt.</p></div></div>'}
    </section>`;
  }

  function render(container) {
    host = container;
    const info = summary();
    const program = plan();
    const day = program.find(item=>item.key===(selected || info.activeKey)) || program.find(item=>item.key===info.nextKey);
    const active = info.activeName;
    const resuming = active && info.activeKey===day.key;
    const performances = info.sessions.filter(session=>session.dayKey===day.key);
    host.innerHTML = `<div class="tr-view">
      <div class="tr-sectionhead tr-mainhead"><div><h1>Training<span class="period">.</span></h1><p>Your four-day upper/lower split.</p></div>
      <button class="tr-subtle" data-legacy="history" type="button">Workout history</button></div>
      ${active && !resuming?`<div class="tr-resume"><span><strong>${escape(active)}</strong> is in progress.</span><button class="tr-primary" data-start type="button">Resume workout</button></div>`:''}
      <div class="tr-split" role="group" aria-label="Select a workout">
        ${program.map((d,index)=>`<button class="tr-day ${d.key===day.key?'tr-selected':''}" data-day="${d.key}" aria-pressed="${d.key===day.key}" type="button">
          <span class="tr-day-meta"><span>Day ${index+1}</span>${d.key===(info.activeKey||info.nextKey)?`<span class="tr-rec">${active?'Active':'Up next'}</span>`:''}</span>
          <strong>${d.name}</strong><span class="tr-focus">${d.kicker}</span></button>`).join('')}
      </div>
      <section class="tr-detail"><div class="tr-detail-intro"><img class="tr-session-photo" src="${new URL('assets/exercises/'+imageKeys[day.key]+'-finish.jpg',legacyRoot)}" alt="">
        <div><p class="tr-eyebrow">${resuming?'Session in progress':day.key===info.nextKey?'Recommended session':'Rotation session'}</p>
        <h2>${day.name}</h2><p>${day.kicker}</p></div>
        <dl><div><dt>Exercises</dt><dd>${day.exercises.length}</dd></div><div><dt>Working sets</dt><dd>${day.exercises.reduce((count,ex)=>count+ex.sets,0)}</dd></div><div><dt>Est. duration</dt><dd>~${estimateMinutes(day)} <small>min</small></dd></div></dl>
        ${active && !resuming ? '<p class="tr-active-note">Finish the workout in progress to start this session.</p>' : `<button class="tr-primary" data-start="${day.key}" type="button">${window.ForgeIcons('play',16)} ${active?'Resume workout':'Start workout'}</button>`}
        ${performances.length?`<span class="tr-last">Last trained ${displayDate(performances[0].date)}</span>`:''}
        </div>
        <div class="tr-movements"><h3>Session exercises</h3><ol>${day.exercises.map((exercise,index)=>`<li><span class="tr-index">${String(index+1).padStart(2,'0')}</span><span>${escape(exercise.n)}</span><strong>${exercise.sets} × ${exercise.rep}</strong></li>`).join('')}</ol></div>
      </section>
      ${activitySection()}
      <div class="tr-tools"><button type="button" class="tr-subtle" data-legacy="program">Program settings</button><button type="button" class="tr-subtle" data-legacy="data">Workout backups &amp; coach reports</button></div>
      <div class="tr-status" aria-live="polite"></div>
    </div>`;
    host.querySelectorAll('[data-day]').forEach(button=>{ button.onclick=()=>{ selected=button.dataset.day; render(host); host.querySelector(`[data-day="${selected}"]`).focus({preventScroll:true}); }; });
    host.querySelectorAll('[data-legacy]').forEach(button=>{ button.onclick=()=>openLegacy(button.dataset.legacy); });
    host.querySelectorAll('[data-start]').forEach(button=>{ button.onclick=()=>start(button.dataset.start); });
    host.querySelector('[data-log]').onclick=()=>editActivity();
    const filter=host.querySelector('[data-filter]');
    if (filter) filter.onchange=()=>{ selectedFilter=filter.value; displayAll=false; render(host); host.querySelector('[data-filter]').focus({preventScroll:true}); };
    const more=host.querySelector('[data-more]');
    if (more) more.onclick=()=>{ displayAll=!displayAll; render(host); };
    host.querySelectorAll('[data-edit]').forEach(button=>{ button.onclick=()=>editActivity(activities().find(item=>item.id===button.dataset.edit)); });
    host.querySelectorAll('[data-delete]').forEach(button=>{ button.onclick=()=>{
      const entry=activities().find(row=>row.id===button.dataset.delete);
      if (!entry || !confirm(`Delete this ${activityLabel(entry)} entry from ${displayDate(entry.date)}?`)) return;
      try { localStorage.setItem(activityKey,JSON.stringify(activities().filter(row=>row.id!==entry.id))); }
      catch { feedback('This activity could not be removed.'); return; }
      render(host);
      window.dispatchEvent(new CustomEvent('forge:change',{detail:'activity'}));
      feedback('Activity removed');
    }; });
  }

  function selectDay(key) {
    if(!window.ForgeProgram.some(day=>day.key===key)) return;
    selected=key;
    window.ForgeUI.go('training');
  }
  window.ForgeTraining = {
    render, summary, start, selectDay, optional: editActivity,
    activities, groupActivities, activityLabel, bestActivity
  };
})();
