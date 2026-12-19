(() => {
  'use strict';
  const icon = window.ForgeIcons;
  function today() {
    const date=new Date();
    return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
  }
  function esc(value) {
    return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  const format = new Intl.NumberFormat(undefined,{maximumFractionDigits:1});
  const host=document.getElementById('content');
  const pageNames={today:'Overview',training:'Training',progress:'Progress'};
  let page='today';
  let toastTimer;
  function toast(message) {
    const feedback=document.getElementById('feedback');
    feedback.textContent=message;
    if(/saved|logged|updated|restored/i.test(message) && !/could not|error|failed/i.test(message)) {
      const mark=document.createElement('span');
      mark.className='saved-mark';
      mark.innerHTML=icon('check',15);
      feedback.prepend(mark);
    }
    feedback.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>feedback.classList.remove('on'),2600);
  }
  function refresh() {
    if(page!=='today') return;
    home();
    host.querySelector('.overview').classList.add('refreshed');
  }
  function go(next) {
    if(!Object.hasOwn(pageNames,next)) return;
    if(location.hash.slice(1)===next) show(next);
    else location.hash=next;
  }
  window.ForgeUI={icon,today,go,refresh,toast};
  function show(next,scroll=true) {
    if (page!==next) document.getElementById('feedback').classList.remove('on');
    page=Object.hasOwn(pageNames,next)?next:'today';
    document.title=pageNames[page]+' · FORGE';
    document.querySelectorAll('[data-page]').forEach(link=>{
      if(link.dataset.page===page) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
    if(page==='today') home();
    else if(page==='training') ForgeTraining.render(host);
    else ForgeProgress.render(host);
    if(scroll) window.scrollTo(0,0);
  }
  function route() {
    if(location.hash==='#quick-log') {
      history.replaceState(history.state,'','#today');
      show('today');
      ForgeTraining.optional();
    } else if(location.hash==='#content') {
      if(!host.childElementCount) show('today',false);
      host.focus();
    } else {
      const target=location.hash.slice(1);
      if(target && !Object.hasOwn(pageNames,target)) history.replaceState(history.state,'','#today');
      show(target);
    }
  }
  function tile(iconName,color) { return '<span class="tile-icon '+color+'-color">'+icon(iconName,19)+'</span>'; }
  function home() {
    const training=ForgeTraining.summary();
    const date=new Date();
    const fullDate=date.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'});
    const smallDate=date.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
    const program=window.ForgeProgram;
    const activeDay=program.find(d=>d.key===training.activeKey);
    const session=activeDay||program[training.nextIndex];
    const active=!!training.activeName;
    const dayIndex=program.indexOf(session)+1;
    const days=['Mon','Tue','Thu','Fri'];
    const splitRows=program.map((d,i)=>{
      const chosen=d.key===session.key;
      const status=chosen?(active?'Active':'Up next'):'';
      return `<button type="button" class="split-row ${chosen?'chosen':''}" data-shell-action="session" data-key="${d.key}"
        aria-label="View ${esc(d.name)} session, ${days[i]}${status?', '+status:''}">
        <span class="row-num">0${i+1}</span><span class="split-name">${esc(d.name)}</span>
        ${status?`<span class="next-tag">${status}</span>`:''}<span class="split-day">${days[i]}</span>
      </button>`;
    }).join('');
    const recent=[
      ...training.sessions.map(r=>({name:r.name,detail:r.sets+' sets logged',date:r.date,stamp:r.ts,icon:'barbell',color:'training'})),
      ...ForgeTraining.activities().map(r=>({name:r.kind==='sprint'?r.distance+' m sprint':r.name,detail:format.format(r.value)+' '+r.unit,date:r.date,stamp:r.created||0,icon:'bolt',color:'optional'})),
    ].sort((a,b)=>b.date.localeCompare(a.date)||b.stamp-a.stamp).slice(0,4);
    host.innerHTML=`<div class="overview">
      <header class="overview-head"><div><div class="overline">Training journal</div><h1>Daily overview<span class="period">.</span></h1></div>
        <time class="date-block" datetime="${today()}">${icon('calendar',17)}<span class="long-date">${esc(fullDate)}</span><span class="short-date" style="display:none">${esc(smallDate)}</span></time></header>
      <div class="feature-grid">
        <section class="session-hero">
          <div class="hero-head">
            <div class="home-chip">${icon('bolt',16)} ${active?'Session in progress':'Next workout'}</div>
            <span class="hero-position"><span class="session-label">Session </span>0${dayIndex} / 04</span>
          </div>
          <h2 class="hero-title">${esc(session.name)}</h2>
          <div class="hero-meta"><span>${icon('barbell',17)} ${esc(session.kicker)}</span><i class="hero-sep"></i><span>${session.exercises.length} exercises</span></div>
          <button type="button" class="solid-action" data-shell-action="start">${icon('play',15)} ${active?'Resume workout':'Start workout'}</button>
        </section>
        <section class="split-panel" aria-label="Recommended four-day rotation"><div class="split-head"><h2>Weekly split</h2>${icon('stack',19)}</div>
          <div class="split-sub"><span>Sessions this week</span><strong>${training.weekCount} / 4</strong></div>
          <div class="track" aria-hidden="true">${days.map((_,i)=>'<i class="'+(i<training.weekCount?'filled':'')+'"></i>').join('')}</div>
          <div class="split-rows">${splitRows}</div>
        </section>
      </div>
      <div class="lower-grid"><section class="lower-panel"><div class="lower-head"><h2>Recent activity</h2>${icon('activity',18)}</div>
        ${recent.length?recent.map(r=>`<div class="activity-row">${tile(r.icon,r.color)}<div><span class="entry-name">${esc(r.name)}</span><small>${esc(r.detail)}</small></div><time datetime="${esc(r.date)}">${r.date===today()?'Today':esc(new Date(r.date+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric'}))}</time></div>`).join(''):'<div class="activity-empty"><span class="empty-icon">'+icon('book',21)+'</span><p>Your workouts and off-day activities will appear here as you log them.</p></div>'}
      </section><section class="lower-panel"><div class="lower-head"><h2>Off-day activity</h2>${icon('bolt',18)}</div><div class="offday-body"><p>Record a max set, sprint, or skill hold between training days.</p><button type="button" class="outline-action" data-shell-action="optional">Log activity</button></div></section></div>
    </div>`;
  }
  const actions={
    optional:()=>ForgeTraining.optional(),
    start:()=>ForgeTraining.start(),
    data:()=>ForgeJournal.open(),
    session:target=>ForgeTraining.selectDay(target.dataset.key)
  };
  document.addEventListener('click',event=>{
    const current=event.target.closest('.primary-nav [aria-current="page"]');
    if(current && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey){
      event.preventDefault();
      window.scrollTo(0,0);
      host.focus({preventScroll:true});
      return;
    }
    const target=event.target.closest('[data-shell-action]');
    if(target && Object.hasOwn(actions,target.dataset.shellAction)) actions[target.dataset.shellAction](target);
  });
  document.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=icon(el.dataset.icon,18);});
  window.addEventListener('hashchange',route);
  window.addEventListener('pageshow',e=>{if(e.persisted) show(page,false);});
  window.addEventListener('forge:change',event=>{
    if(page==='progress' || (!event.detail && page!=='today')) show(page,false);
    else refresh();
  });
  window.addEventListener('storage',()=>{if (!document.querySelector('dialog[open]')) show(page,false);});
  let shownDay=today();
  function rollover() {const current=today();if(current!==shownDay && !document.querySelector('dialog[open]')){shownDay=current;show(page,false);}}
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)rollover();});
  window.setInterval(rollover,60000);
  route();
  if('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
