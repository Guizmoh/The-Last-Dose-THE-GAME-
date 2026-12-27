// planque.js [photos] : 1B, ecoute reussie en evitant la lumiere, puis repere ; et le commandant affaibli
const {chromium,sleep,open}=require('./lib');
(async()=>{const IM=process.argv[2];const b=await chromium.launch({args:['--no-sandbox']});
 const va=async mode=>{const p=await open(b,'#niveau-2',{w:1280,h:800});let ph=0;const im=async()=>{if(IM)await p.screenshot({path:'/tmp/pq_'+mode+(ph++)+'.png'});};
  const S=await p.evaluate(()=>window.__ld.sallesList()),i=S.findIndex(s=>s.type==='planque');if(i<0){console.log('pas de planque',S.map(s=>s.type).join());return;}
  await p.evaluate(i=>window.__ld.entrer(i),i);await sleep(900);await p.keyboard.press('KeyX');await im();
  // le heros avance a 200 px/s vers le bord du cercle, et recule quand un faisceau approche
  await p.evaluate(m=>{const L=window.__ld;let der=performance.now();window.__vu=0;const k=()=>{const q=L.planque(),n=performance.now(),dt=Math.min(.05,(n-der)/1000);der=n;if(!q||q.etat)return;let[x,y]=L.ici();
    const but=m==='ok'?[q.x-q.dir*150,q.y+70]:q.sp[0];let dx=but[0]-x,dy=but[1]-y;if(q.vu)window.__vu++;
    if(m==='ok')for(const[a,c]of q.sp){const d=Math.hypot((x-a)/1.5,y-c);if(d<125){dx=dx*.1+(x-a||1)*4;dy=dy*.1+(y-c||1)*4;}}
    const l=Math.hypot(dx,dy);if(l>6){x+=dx/l*Math.min(l,230*dt);y+=dy/l*Math.min(l,230*dt);}
    L.poser(Math.max(q.R[0]+20,Math.min(q.R[2]-20,x)),Math.max(q.R[1]+20,Math.min(q.R[3]-20,y)));requestAnimationFrame(k);};k();},mode);
  const w=Date.now();let q,h=0;do{await sleep(90);q=await p.evaluate(()=>window.__ld.planque());if(q.ec>2.8&&!h){h=1;await im();}}while(!q.etat&&Date.now()-w<40000);const T=Math.round((Date.now()-w)/1000);await sleep(700);await im();
  if(q.etat===3){await p.evaluate(()=>{window.__ld.dote(3,1);window.__ld.auto(1);setInterval(()=>window.__ld.soigne(),40);window.__ld.turbo(5);});for(let k=0;k<200&&!(await p.evaluate(()=>window.__ld.planque().ouvert));k++)await sleep(60);await p.evaluate(()=>{window.__ld.auto(0);window.__ld.turbo(1);});}
  await sleep(2300);await im();const f=await p.evaluate(()=>window.__ld.planque());if(!f){console.log(mode,'sorti de la salle',await p.evaluate(()=>[window.__ld.etat().etat,window.__ld.sallesList().findIndex(s=>s.cur)]),p.errs);return;}const B=await p.evaluate(i=>{window.__ld.entrer(i);window.__ld.turbo(3);return 1;},S.findIndex(s=>s.type==='boss'));await sleep(1500);const bo=await p.evaluate(()=>{const s=window.__ld.sonde();return s&&s.hp+'/'+s.max;});
  console.log(mode,'en',T,'s etat',q.etat,'puis',f.etat,'ouvert',f.ouvert,'ecoute',f.ec.toFixed(1),'images vues',await p.evaluate(()=>window.__vu),'preuve',f.preuve,'boss',bo,p.errs);await p.context().close();};
 await Promise.all([va('ok'),va('vu')]);await b.close();})();
