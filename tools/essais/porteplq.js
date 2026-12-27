// porteplq.js : on tire depuis l'embrasure de chaque porte de la planque ; l'alerte ferme, le heros ne doit pas rester coince
const {chromium,sleep,open}=require('./lib');
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});
 await Promise.all([[0,'ArrowUp'],[1,'ArrowDown'],[2,'ArrowLeft'],[3,'ArrowRight']].map(async([n])=>{const p=await open(b,'#niveau-2',{w:1000,h:700});const out=[];
  for(let t=0;t<3;t++){const S=await p.evaluate(()=>window.__ld.sallesList()),i=S.findIndex(s=>s.type==='planque');if(i<0)break;await p.evaluate(i=>window.__ld.entrer(i),i);await sleep(1500);
   const q=await p.evaluate(()=>window.__ld.planque());if(!q){out.push('hors');continue;}const[x0,y0,x1,y1]=q.R,cx=(x0+x1)/2,cy=(y0+y1)/2;
   const pos=[[cx,y0-14],[cx,y1+14],[x0-14,cy],[x1+14,cy]][n];
   await p.evaluate(a=>{window.__k=setInterval(()=>window.__ld.poser(a[0],a[1]),16);},pos);
   const tir=['ArrowDown','ArrowUp','ArrowRight','ArrowLeft'][n];await p.keyboard.press('KeyX');await p.keyboard.down(tir);for(let k=0;k<40&&(await p.evaluate(()=>(window.__ld.planque()||{etat:9}).etat))===0;k++)await sleep(80);await p.keyboard.up(tir);
   await p.evaluate(()=>{clearInterval(window.__k);setInterval(()=>window.__ld.soigne(),40);});await sleep(300);
   const e=await p.evaluate(()=>{const q=window.__ld.planque();return q&&{etat:q.etat,ouvert:q.ouvert,ici:window.__ld.ici().map(Math.round)};});
   const key=['KeyS','KeyW','KeyD','KeyA'][n];await p.keyboard.down(key);await sleep(700);await p.keyboard.up(key);const f=await p.evaluate(()=>window.__ld.ici().map(Math.round));
   out.push(JSON.stringify(e)+' -> '+f);await p.goto(p.url().split('#')[0]+'#niveau-2');await p.reload();await sleep(1800);}
  console.log('porte',n,out.join(' | '),p.errs);await p.context().close();}));await b.close();})();
