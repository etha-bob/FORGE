const CACHE = 'forge-journal-fd21860fa149';
const ASSETS = [
  'index.html','shell.js','studio.js','studio.css','nutrition.js','nutrition.css','nutrition-bowl.webp',
  'metrics.js','metrics.css','training.js','training.css','journal.js','manifest.webmanifest',
  'media/forge-mark.svg','media/pullup.webp','media/app-192.png','media/app-512.png',
  'legacy/program.js','legacy/forge-core.js','legacy/index.html',
  'legacy/logger.css','legacy/workout.css','legacy/records.css','legacy/panels.css',
  'legacy/assets/icon-192.png','legacy/assets/icon-512.png','legacy/assets/rest-silence.m4a',
  'fonts/fonts.css','fonts/barlow-condensed-italic-700.woff2','fonts/barlow-condensed-italic-800.woff2',
  'fonts/barlow-condensed-normal-600.woff2','fonts/barlow-condensed-normal-700.woff2','fonts/barlow-condensed-normal-800.woff2',
  'fonts/ibm-plex-mono-normal-500.woff2','fonts/inter-normal-400.woff2'
];
const MOVEMENTS = ['arnold-press','bicep-curl','bulgarian-split-squat','calf-raise','chest-supported-row','flat-db-bench','goblet-squat','hammer-curl','hanging-leg-raise','hip-thrust','incline-db-press','lateral-raise','one-arm-row','overhead-triceps','plank','pull-up','pullover','reverse-lunge','romanian-deadlift','shoulder-press','single-leg-rdl','skull-crusher'];
for (const move of MOVEMENTS) {
  ASSETS.push('legacy/assets/exercises/'+move+'-start.jpg','legacy/assets/exercises/'+move+'-finish.jpg');
}
const absolute = path => new URL(path,self.registration.scope).href;
const known = new Set(ASSETS.map(absolute));
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('forge-journal-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET') return;
  const url=new URL(req.url);
  url.hash='';
  url.search='';
  if(url.href===absolute('')) url.pathname+='index.html';
  if(url.href===absolute('legacy/')) url.pathname+='index.html';
  if(!known.has(url.href)) return;
  event.respondWith(caches.open(CACHE).then(async cache=>{
    const local=await cache.match(url.href);
    return local||fetch(req);
  }));
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(windows=>{
    const workout=windows.find(win=>win.url.startsWith(absolute('legacy/')));
    return workout?workout.focus():clients.openWindow(absolute('legacy/index.html#view=workout'));
  }));
});
