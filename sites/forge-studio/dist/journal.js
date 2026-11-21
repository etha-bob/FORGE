(() => {
  'use strict';
  const format = 'forge-personal-journal';
  const version = 1;
  const historyKey = 'forge_history_v1';
  const activeKey = 'forge_active_v1';
  const settingsKey = 'forge_settings_v2';
  const timerKey = 'forge_timer_v3';
  const safetyKey = 'forge_safety_snapshot_v2';
  const mealsKey = 'forgeFuel.meals.v1';
  const activityKey = 'forgeActivity.entries';
  const unitKey = 'forgeMetrics.unit';
  const recognized = new Set([historyKey, activeKey, settingsKey, timerKey, safetyKey, mealsKey, activityKey, unitKey]);
  const metricKey = /^forgeMetrics\.(weight|steps)\.(\d{4}-\d{2}-\d{2})$/;
  const isJournalKey = key => recognized.has(key) || metricKey.test(key);
  const plain = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const text = (value, max = 1000) => typeof value === 'string' && value.length <= max;
  const finite = value => typeof value === 'number' && Number.isFinite(value);
  const number = value => finite(value) || (text(value,50) && /^-?\d+(?:\.\d+)?$/.test(value) && Number.isFinite(Number(value)));
  const optional = (value, validate) => value == null || validate(value);
  const timestamp = value => number(value) && Number(value) >= 0 && Number(value) < 8640000000000000;
  const bool = value => typeof value === 'boolean';
  const unitIds = new Set(['reps','sec','min','m','km','mi','lb','kg']);
  const kinds = new Set(['pushups','sprint','handstand','deadHang','plank','custom']);
  const today = () => {
    const date = new Date();
    return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
  };

  function validDay(value) {
    if (!text(value,10) || !/^\d{4}-\d\d-\d\d$/.test(value) || value > today()) return false;
    const date = new Date(value+'T12:00:00Z');
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0,10) === value;
  }
  function uniqueRows(value, valid) {
    if (!Array.isArray(value) || !value.every(valid)) return false;
    return new Set(value.map(row=>row.id)).size === value.length;
  }
  function validWorkout(row, active = false) {
    if (!plain(row) || !text(row.dayKey,140) || !text(row.dayName,140) || !timestamp(row.ts) ||
      !optional(row.notes,value=>text(value,4096)) || !optional(row.finishedTs,timestamp) ||
      !optional(row.durationMs,number) || !Array.isArray(row.exercises) || row.exercises.length > 256) return false;
    if (active && (!Number.isInteger(row.current) || row.current<0 || row.current>=row.exercises.length ||
      !optional(row.resumedAt,timestamp) || !optional(row.elapsedMs,number) || !optional(row.trackRir,bool))) return false;
    return row.exercises.every(ex => plain(ex) && text(ex.name,240) && optional(ex.id,value=>text(value,120)) &&
      optional(ex.note,value=>text(value,2000)) && optional(ex.metric,value=>value==='reps'||value==='sec') &&
      (!active || (text(ex.rep,48) && number(ex.rest) && ex.rest>0)) && Array.isArray(ex.sets) && ex.sets.length <= 512 &&
      ex.sets.every(set=>plain(set) && number(set.weight) && number(set.reps) &&
        optional(set.rir,number) && (!active || optional(set.done,bool))));
  }
  const validHistory = value => Array.isArray(value) && value.every(row=>validWorkout(row));

  function validSettings(value) {
    return plain(value) && optional(value.trackRir,bool) && optional(value.lockTimer,bool) &&
      optional(value.lastExportAt,timestamp) && optional(value.programOverrides, overrides=>plain(overrides) &&
        Object.entries(overrides).every(([slot,id])=>/^(upper|lower)[AB]:\d+$/.test(slot) && text(id,100) && /^[a-z0-9-]+$/.test(id)));
  }
  function validActivity(row) {
    return plain(row) && text(row.id,128) && row.id.length>0 && validDay(row.date) && kinds.has(row.kind) &&
      text(row.name,120) && row.name.trim().length>0 && unitIds.has(row.unit) && ['higher','lower'].includes(row.better) &&
      finite(row.value) && row.value>0 && row.value<=1000000 && timestamp(row.created) &&
      (row.kind!=='sprint' || (Number.isInteger(row.distance) && row.distance>=1 && row.distance<=100000)) &&
      optional(row.notes,value=>text(value,400));
  }
  function validValue(key, value) {
    if (key === historyKey) return validHistory(value);
    if (key === activeKey) return value===null || validWorkout(value,true);
    if (key === settingsKey) return validSettings(value);
    if (key === safetyKey) return plain(value) && timestamp(value.savedAt) && validHistory(value.history) &&
      (value.active == null || validWorkout(value.active,true));
    if (key === timerKey) return plain(value) && finite(value.total) && value.total>0 && timestamp(value.endAt) &&
      optional(value.nextLabel,s=>text(s,2000)) && optional(value.nextHTML,s=>text(s,4096));
    if (key === mealsKey) return uniqueRows(value, row=>window.ForgeNutrition.validEntry(row));
    if (key === activityKey) return uniqueRows(value,validActivity);
    if (key === unitKey) return value==='kg' || value==='lb';
    const metric = metricKey.exec(key);
    return !!metric && validDay(metric[2]) && (metric[1]==='weight' ? finite(value) && value>0 && value<=1500 :
      Number.isSafeInteger(value) && value>=0 && value<=1000000);
  }

  function cleanRecords(records) {
    if (!plain(records)) throw new Error('This file has no journal records.');
    const result=Object.create(null);
    for (const [key,value] of Object.entries(records)) {
      if (!isJournalKey(key) || !validValue(key,value)) throw new Error('This file contains an unrecognized or invalid journal entry.');
      // The old workout timer persisted generated HTML. The human-readable caption carries its complete meaning.
      result[key] = key===timerKey ? {endAt:Number(value.endAt),total:value.total,nextLabel:value.nextLabel || 'Rest timer'} : value;
    }
    return result;
  }
  function snapshot() {
    const entries=Object.create(null);
    for (let i=0;i<localStorage.length;i++) {
      const key=localStorage.key(i);
      if (key && isJournalKey(key)) entries[key]=JSON.parse(localStorage.getItem(key));
    }
    return cleanRecords(entries);
  }
  function decode(file) {
    const backup=JSON.parse(file);
    if (!plain(backup) || backup.format!==format || backup.version!==version)
      throw new Error('Choose a FORGE journal backup. Use Workout data for older workout backups.');
    return cleanRecords(backup.records);
  }
  function writeRecords(records) {
    const keys=Object.keys(records);
    const obsolete=[];
    for (let i=0;i<localStorage.length;i++) {
      const key=localStorage.key(i);
      if (key && isJournalKey(key) && !Object.hasOwn(records,key)) obsolete.push(key);
    }
    obsolete.forEach(key=>localStorage.removeItem(key));
    keys.forEach(key=>localStorage.setItem(key,JSON.stringify(records[key])));
  }
  function replace(records,before) {
    try { writeRecords(records); }
    catch (cause) {
      try { writeRecords(before); }
      catch { throw new Error('Storage became unavailable. Use your downloaded pre-restore backup to recover.'); }
      throw new Error('Storage could not save this backup. The previous journal was restored.');
    }
  }
  function saveFile(records, label='journal') {
    const exportedAt = new Date().toISOString();
    const blob = new Blob([JSON.stringify({format,version,exportedAt,records},null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob);
    const link=document.createElement('a');
    link.href=url;
    link.download='forge-'+label+'-'+exportedAt.replace(/[:.]/g,'-')+'.json';
    document.body.append(link); link.click(); link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),20000);
  }
  function describe(records) {
    const counts=[
      [(records[historyKey]||[]).length,'workout','workouts'],
      [(records[mealsKey]||[]).length,'meal','meals'],
      [(records[activityKey]||[]).length,'off-day activity','off-day activities'],
      [Object.keys(records).filter(key=>key.startsWith('forgeMetrics.weight.')).length,'weigh-in','weigh-ins'],
      [Object.keys(records).filter(key=>key.startsWith('forgeMetrics.steps.')).length,'step total','step totals']
    ];
    if (records[activeKey]) counts.push([1,'active workout','active workouts']);
    return counts.map(([n,one,many])=>n+' '+(n===1?one:many)).join(' · ');
  }
  function fingerprint(records) {
    return JSON.stringify(Object.keys(records).sort().map(key=>[key,records[key]]));
  }

  function open() {
    const previous=document.getElementById('forge-journal-dialog');
    if (previous?.open) return;
    const dialog=document.createElement('dialog');
    dialog.className='shell-dialog';
    dialog.id='forge-journal-dialog';
    dialog.setAttribute('aria-labelledby','journal-title');
    dialog.innerHTML=`<div class="dialog-head"><h2 id="journal-title">Journal data</h2><button class="dialog-close tr-close" type="button" aria-label="Close">×</button></div>
      <p>Your journal is stored in this browser. Download a backup to move it to another device.</p>
      <button class="data-action" type="button" data-export>Download journal backup</button>
      <button class="data-action" type="button" data-import>Restore journal backup</button>
      <input type="file" accept=".json,application/json" hidden>
      <button class="data-action" type="button" data-legacy>Workout data &amp; older FORGE backups</button>
      <div data-review hidden><h3>Review this backup</h3><p data-count></p>
        <p>Restoring replaces this browser’s journal, including settings. A copy of the current journal downloads first.</p>
        <button type="button" class="data-action" data-apply>Back up current journal and restore</button>
        <button type="button" class="data-action" data-cancel>Cancel restore</button></div>
      <p data-message role="status" aria-live="polite"></p>`;
    const get=selector=>dialog.querySelector(selector);
    let pending, seen;
    const input=get('input');
    const message=(value,error=false)=>{
      get('[data-message]').textContent=value;
      get('[data-message]').classList.toggle('dialog-error',error);
    };
    function cancel() {
      pending=null;
      get('[data-review]').hidden=true;
      input.value='';
    }
    get('.dialog-close').onclick=()=>dialog.close();
    dialog.addEventListener('click',e=>{ if(e.target===dialog) dialog.close(); });
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    get('[data-export]').onclick=()=>{
      try { saveFile(snapshot()); message('Journal backup downloaded.'); }
      catch { message('Could not read the current journal for backup.',true); }
    };
    get('[data-legacy]').onclick=()=>location.assign('legacy/index.html#view=data');
    get('[data-import]').onclick=()=>{cancel();message('');input.click();};
    get('[data-cancel]').onclick=()=>{cancel();message('Restore canceled.');};
    input.onchange=async()=>{
      const file=input.files[0];
      if (!file) return;
      try {
        if (file.size>32*1024*1024) throw new Error('This file is too large for a browser journal.');
        pending=decode(await file.text());
        seen=fingerprint(snapshot());
        get('[data-count]').textContent=describe(pending);
        get('[data-review]').hidden=false;
        message('');
        get('[data-apply]').focus();
      } catch (error) {
        cancel();
        message(error instanceof SyntaxError ? 'This file does not contain readable JSON.' : error.message,true);
      }
    };
    get('[data-apply]').onclick=()=>{
      if (!pending) return;
      try {
        const before=snapshot();
        if (seen!==fingerprint(before)) { cancel(); message('Your journal changed after this file was selected. Select it again to review.',true); return; }
        saveFile(before,'before-restore');
        replace(pending,before);
        cancel();
        message('Journal restored. Your previous entries are in the pre-restore download.');
        window.dispatchEvent(new CustomEvent('forge:change'));
      } catch(error) {message(error.message,true);}
    };
    document.body.append(dialog);dialog.showModal();
  }

  window.ForgeJournal = { open, validWorkout, validHistory };
})();
