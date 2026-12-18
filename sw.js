/* أداة النشر Tools/release.py بتكتب VERSION وFILES. لا تعدّلهم بالإيد. */
const VERSION='1.65.0';
const FILES=["./", "css/app.css", "css/fonts/TwemojiCountryFlags.woff2", "css/legacy.css", "img/icon-192.png", "img/icon-512.png", "js/amana.js", "js/assets.js", "js/attach.js", "js/attimport.js", "js/auth.js", "js/build.js", "js/buildmain.js", "js/calc.js", "js/cashbox.js", "js/ccbar.js", "js/checks.js", "js/clean.js", "js/clr.js", "js/crypto.js", "js/daily.js", "js/data.js", "js/db.js", "js/dbx.js", "js/faces.js", "js/fields.js", "js/files.js", "js/fmt.js", "js/form.js", "js/fresh.js", "js/fx.js", "js/hints.js", "js/hover.js", "js/i18n.js", "js/import.js", "js/journal.js", "js/keys.js", "js/kinds.js", "js/letter.js", "js/lg.js", "js/lg_core.js", "js/lg_shim.js", "js/lgperson.js", "js/lgsel.js", "js/lgss.js", "js/lists.js", "js/log.js", "js/main.js", "js/map.js", "js/matpdf.js", "js/matui.js", "js/memo.js", "js/money.js", "js/moneyplan.js", "js/myland.js", "js/notebook.js", "js/oldmoney.js", "js/oldsite.js", "js/pages.js", "js/papers.js", "js/passkey.js", "js/people.js", "js/plan.js", "js/pmatch.js", "js/prefs.js", "js/prices.js", "js/recon.js", "js/records.js", "js/rents.js", "js/repc.js", "js/reports.js", "js/repwin.js", "js/safe.js", "js/search.js", "js/sel.js", "js/shop.js", "js/stmt.js", "js/sugg.js", "js/sumbar.js", "js/sync.js", "js/syncui.js", "js/templates.js", "js/tree.js", "js/trips.js", "js/ui.js", "js/update.js", "js/vault.js", "js/version.js", "js/viewer.js", "js/wealth.js", "js/xlsx.js", "lib/pdf.min.js", "lib/pdf.worker.min.js", "manifest.webmanifest"];
const NAME='j1-'+VERSION;
self.addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>Promise.all(FILES.map(async f=>{const r=await fetch(f+'?v='+VERSION,{cache:'reload'});if(!r.ok)throw new Error(f);await c.put(f,r)})))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('j1-')&&x!==NAME).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='go')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.open(NAME).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)));
});
