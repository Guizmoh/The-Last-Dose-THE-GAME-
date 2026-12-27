// divers.js : editeur ouvert/ferme, mort et rejouer, passage d'etage, reprise d'une partie, images par seconde
const {chromium,sleep,open}=require('./lib');
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const p=await open(b,'#niveau-1',{w:1280,h:800});const L=f=>p.evaluate(f);
 await L(()=>window.__ld.setOpen(true));await sleep(700);console.log('editeur',await L(()=>document.querySelectorAll('button').length),'boutons',p.errs);await L(()=>window.__ld.setOpen(false));await sleep(300);
 const av=await L(()=>{const S=window.__ld.sallesList(),i=S.findIndex(s=>s.type==='boss');window.__ld.entrer(i);return window.__ld.large();});console.log('boss 1A sur',av,'px');
 const f=await L(()=>new Promise(r=>{let n=0,t=performance.now();const k=()=>{n++;if(performance.now()-t>3000)r(Math.round(n/3));else requestAnimationFrame(k);};k();}));console.log('images/s avenue+boss',f);
 for(const n of[2,3,4,5,6,7,8]){await L(()=>window.__ld.descendre());await sleep(700);const e=await L(()=>[window.__ld.etat().etage,window.__ld.large(),window.__ld.etat().etat]);process.stdout.write(e.join(' ')+' | ');}
 console.log(p.errs);await L(()=>window.__ld.mourir());await sleep(2600);console.log('apres mort',await L(()=>window.__ld.etat().etat));await p.keyboard.press('Enter');await sleep(1200);console.log('rejouer',await L(()=>window.__ld.etat().etat+' '+window.__ld.etat().etage));
 await b.close();})();
