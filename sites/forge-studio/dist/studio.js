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
  const dialog=document.getElementById('shell-dialog');
  const pageNames={today:'Overview',training:'Training',nutrition:'Nutrition',progress:'Progress'};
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
    const oldValues=Array.from(host.querySelectorAll('.snapshot-value'),el=>el.textContent);
    home();
    host.querySelector('.overview').classList.add('refreshed');
    host.querySelectorAll('.snapshot-value').forEach((el,index)=>{
      if(oldValues[index]!==el.textContent) el.closest('.snapshot-card').classList.add('just-logged');
    });
  }
  function go(next) {
    if(!Object.hasOwn(pageNames,next)) return;
    if(location.hash.slice(1)===next) show(next);
    else location.hash=next;
  }
  window.ForgeUI={icon,today,go,refresh,toast};
  function show(next,scroll=true) {
    page=Object.hasOwn(pageNames,next)?next:'today';
    document.title=pageNames[page]+' · FORGE';
    document.querySelectorAll('[data-page]').forEach(link=>{
      if(link.dataset.page===page) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
    if(dialog.open) dialog.close();
    if(page==='today') home();
    else if(page==='training') ForgeTraining.render(host);
    else if(page==='nutrition') ForgeNutrition.render(host,{tab:'library',date:today()});
    else ForgeMetrics.render(host);
    if(scroll) window.scrollTo(0,0);
  }
  function route() {
    if(location.hash==='#quick-log') {
      history.replaceState(history.state,'','#today');
      show('today');
      quick();
    } else if(location.hash.startsWith('#forge-steps?')) {
      show('today');
      ForgeMetrics.receive();
    } else if(location.hash==='#content') {
      if(!host.childElementCount) show('today',false);
      host.focus();
    } else show(location.hash.slice(1));
  }
  function smallButton(action,label) {
    return '<button class="add-small" type="button" data-shell-action="'+action+'" aria-label="'+label+'" title="'+label+'">'+icon('plus',16)+'</button>';
  }
  function sparkline(series) {
    const points=series.slice(-14);
    if(points.length<2) return '';
    const vals=points.map(row=>row.value);
    const min=Math.min(...vals), max=Math.max(...vals);
    const start=Date.parse(points[0].date), end=Date.parse(points.at(-1).date);
    const coords=points.map(row=>{
      const x=2+72*(Date.parse(row.date)-start)/(end-start);
      const y=max===min?16:28-(row.value-min)*24/(max-min);
      return x.toFixed(2)+','+y.toFixed(2);
    });
    return '<svg class="small-trend" viewBox="0 0 76 32" aria-label="Recent weight trend"><polyline points="'+coords.join(' ')+'" fill="none" stroke="#7896ba" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  function tile(iconName,color) { return '<span class="tile-icon '+color+'-color">'+icon(iconName,19)+'</span>'; }
  function home() {
    const training=ForgeTraining.summary();
    const metrics=ForgeMetrics.summary();
    const fuel=ForgeNutrition.totals(today());
    const date=new Date();
    const fullDate=date.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'});
    const smallDate=date.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
    const program=window.ForgeProgram;
    const activeDay=program.find(d=>d.key===training.activeKey);
    const session=activeDay||program[training.nextIndex];
    const active=!!training.activeName;
    const dayIndex=program.indexOf(session)+1;
    const days=['Mon','Tue','Thu','Fri'];
    const goalPercent=Math.min(100,100*metrics.steps/metrics.goal);
    const recent=[
      ...training.sessions.map(r=>({name:r.name,detail:r.sets+' sets logged',date:r.date,stamp:r.ts,icon:'barbell',color:'training'})),
      ...ForgeTraining.activities().map(r=>({name:r.kind==='sprint'?r.distance+' m sprint':r.name,detail:format.format(r.value)+' '+r.unit,date:r.date,stamp:r.created||0,icon:'bolt',color:'optional'})),
      ...ForgeNutrition.entries().map(r=>({name:r.name,detail:format.format(r.calories)+' kcal',date:r.date,stamp:Date.parse(r.createdAt)||0,icon:'utensils',color:'food'})),
      ...metrics.weightSeries.map(r=>({name:'Weigh-in',detail:format.format(r.value)+' '+metrics.weightUnit,date:r.date,stamp:0,icon:'scale',color:'weight'})),
      ...metrics.weekSteps.filter(r=>r.value!==null).map(r=>({name:'Daily steps',detail:format.format(r.value)+' steps',date:r.date,stamp:0,icon:'steps',color:'steps'}))
    ].sort((a,b)=>b.date.localeCompare(a.date)||b.stamp-a.stamp).slice(0,4);
    host.innerHTML=`<div class="overview">
      <header class="overview-head"><div><div class="overline">Training journal</div><h1>Daily overview<span class="period">.</span></h1></div>
        <time class="date-block" datetime="${today()}">${icon('calendar',17)}<span class="long-date">${esc(fullDate)}</span><span class="short-date" style="display:none">${esc(smallDate)}</span></time></header>
      <div class="feature-grid">
        <section class="session-hero"><div class="home-chip">${icon('bolt',16)} ${active?'Session in progress':'Next workout'}</div>
          <h2 class="hero-title">${esc(session.name)}</h2>
          <div class="hero-meta"><span>${icon('barbell',17)} ${esc(session.kicker)}</span><i class="hero-sep"></i><span>${session.exercises.length} exercises</span></div>
          <button type="button" class="solid-action" data-shell-action="start">${icon('play',15)} ${active?'Resume workout':'Start workout'}</button>
          <span class="hero-position">Session 0${dayIndex} / 04</span>
        </section>
        <section class="split-panel" aria-label="Recommended four-day rotation"><div class="split-head"><h2>Weekly split</h2>${icon('stack',19)}</div>
          <div class="split-sub"><span>Sessions this week</span><strong>${training.weekCount} / 4</strong></div>
          <div class="track" aria-hidden="true">${days.map((_,i)=>'<i class="'+(i<training.weekCount?'filled':'')+'"></i>').join('')}</div>
          <div class="split-rows">${program.map((d,i)=>`<button type="button" class="split-row ${d.key===training.nextKey?'chosen':''}" data-shell-action="session" data-key="${d.key}" aria-label="View ${esc(d.name)} session"><span class="row-num">0${i+1}</span><span class="split-name">${esc(d.name)}</span>${d.key===training.nextKey?'<span class="next-tag">Up next</span>':''}<span class="split-day">${days[i]}</span></button>`).join('')}</div>
        </section>
      </div>
      <div class="section-title"><h2>Daily trackers</h2><a href="#progress" class="flat-link">${icon('chart',16)} View progress</a></div>
      <div class="snapshot-grid">
        <section class="snapshot-card"><div class="snapshot-top">${tile('steps','steps')}<h3>Daily steps</h3>${smallButton('steps','Log daily steps')}</div>
          <div class="snapshot-body"><div><div class="snapshot-value">${metrics.hasSteps?format.format(metrics.steps):'—'} <small>/ 10,000</small></div><p class="snapshot-desc">${metrics.hasSteps?(metrics.steps>=metrics.goal?'Daily goal reached':format.format(metrics.goal-metrics.steps)+' steps to go'):'Log today’s step count'}</p></div></div>
          <div class="snapshot-bottom"><div class="mini-meter" aria-hidden="true"><i style="width:${goalPercent}%"></i></div></div></section>
        <section class="snapshot-card"><div class="snapshot-top">${tile('scale','weight')}<h3>Body weight</h3>${smallButton('weight','Log body weight')}</div>
          <div class="snapshot-body"><div><div class="snapshot-value">${esc(metrics.weightLabel)} <small>${esc(metrics.weightUnit)}</small></div><p class="snapshot-desc">${esc(metrics.weightChangeLabel)}</p></div>${sparkline(metrics.weightSeries)}</div>
          <div class="snapshot-bottom"><div class="weight-rule" aria-hidden="true"></div></div></section>
        <section class="snapshot-card"><div class="snapshot-top">${tile('utensils','food')}<h3>Nutrition</h3>${smallButton('meal','Log a meal')}</div>
          <div class="snapshot-body"><div><div class="snapshot-value">${format.format(Math.round(fuel.calories))} <small>kcal</small></div><p class="snapshot-desc">${fuel.count===1?'1 meal logged':fuel.count+' meals logged'}</p></div></div>
          <div class="snapshot-bottom nutrition-macros">${[['Protein',fuel.protein,'#ba7240'],['Carbs',fuel.carbs,'#818f54'],['Fat',fuel.fat,'#8e84a5']].map(([n,v,c])=>`<span title="${n}"><i style="background:${c}"></i>${n[0]} ${Math.round(v)}g</span>`).join('')}</div></section>
      </div>
      <div class="lower-grid"><section class="lower-panel"><div class="lower-head"><h2>Recent activity</h2>${icon('activity',18)}</div>
        ${recent.length?recent.map(r=>`<div class="activity-row">${tile(r.icon,r.color)}<div><span class="entry-name">${esc(r.name)}</span><small>${esc(r.detail)}</small></div><time datetime="${esc(r.date)}">${r.date===today()?'Today':esc(new Date(r.date+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric'}))}</time></div>`).join(''):'<div class="activity-empty"><span class="empty-icon">'+icon('book',21)+'</span><p>Your workouts, meals, and check-ins will appear here as you log them.</p></div>'}
      </section><section class="lower-panel"><div class="lower-head"><h2>Off-day activity</h2>${icon('bolt',18)}</div><div class="offday-body"><p>Record a max set, sprint, or skill hold between training days.</p><button type="button" class="outline-action" data-shell-action="optional">Log activity</button></div></section></div>
    </div>`;
  }
  function quick() {
    const options=[['weight','scale','weight','Body weight','Record a weigh-in'],['steps','steps','steps','Daily steps','Update your 10,000-step goal'],['meal','utensils','food','Meal','Choose a recipe or enter your own'],['optional','bolt','optional','Off-day activity','Track a max set, sprint, or hold']];
    dialog.innerHTML='<div class="dialog-head"><h2 id="dialog-title">Quick log</h2><button type="button" class="add-small dialog-close" data-shell-action="close-quick" aria-label="Close">'+icon('close',17)+'</button></div><div class="log-menu">'+options.map(([key,ic,color,name,detail])=>'<button type="button" data-shell-action="'+key+'">'+tile(ic,color)+'<span>'+name+'<small>'+detail+'</small></span></button>').join('')+'</div>';
    dialog.showModal();
  }
  const actions={
    quick,'close-quick':()=>dialog.close(),steps:()=>ForgeMetrics.steps(),weight:()=>ForgeMetrics.weight(),
    optional:()=>ForgeTraining.optional(),meal:()=>go('nutrition'),start:()=>ForgeTraining.start(),data:()=>ForgeJournal.open(),session:target=>ForgeTraining.selectDay(target.dataset.key)
  };
  document.addEventListener('click',e=>{
    const target=e.target.closest('[data-shell-action]');
    if(target && Object.hasOwn(actions,target.dataset.shellAction)) {
      if(dialog.open && target.dataset.shellAction!=='close-quick') dialog.close();
      actions[target.dataset.shellAction](target);
    }
  });
  dialog.addEventListener('click',e=>{if(e.target===dialog && (e.clientX<dialog.getBoundingClientRect().left||e.clientX>dialog.getBoundingClientRect().right||e.clientY<dialog.getBoundingClientRect().top||e.clientY>dialog.getBoundingClientRect().bottom))dialog.close();});
  document.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=icon(el.dataset.icon,18);});
  window.addEventListener('hashchange',route);
  window.addEventListener('pageshow',e=>{if(e.persisted) show(page,false);});
  window.addEventListener('forge:change',event=>{
    if(!event.detail && page!=='today') show(page,false);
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
