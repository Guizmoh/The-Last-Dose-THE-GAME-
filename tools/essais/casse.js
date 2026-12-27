// casse.js [img] : casse tout ce qui se casse, sur chaque etage ; compte et guette les erreurs
const {chromium,sleep,open}=require('./lib');
(async()=>{const IM=process.argv[2];const b=await chromium.launch({args:['--no-sandbox']});
 await Promise.all([[3,4],[5,6],[7,8,1]].map(async LV=>{for(const N of LV){const p=await open(b,'#niveau-'+N,{w:1280,h:800});const plan=await p.evaluate(()=>!!window.__ld.plan());const S=await p.evaluate(()=>window.__ld.sallesList());
  let tot=0,reste=0;const K={};const l=S.filter(s=>/fight|armory|challenge|treasure|stash|shop/.test(s.type)).slice(0,5);let ph=0;
  for(const s of l){await p.evaluate(i=>window.__ld.entrer(i),s.i);const C=(await p.evaluate(()=>window.__ld.casse())).filter(c=>!plan||c.salle===s.i);tot+=C.length;C.forEach(c=>K[c.k]=(K[c.k]||0)+1);
   if(IM&&C.length>1&&ph<1){ph++;await p.evaluate(c=>window.__ld.poser(c.x+90,c.y+70),C[0]);for(let i=0;i<8;i++){await p.evaluate(()=>window.__ld.soigne());await sleep(110);await p.keyboard.press('KeyX');}await p.screenshot({path:`/tmp/cs${N}a.png`});}
   for(const c of C){await p.evaluate(k=>{window.__ld.soigne();window.__ld.frappe(k,9);},c.k);}await sleep(170);if(IM&&ph===1){ph++;await p.screenshot({path:`/tmp/cs${N}b.png`});}await sleep(900);await p.evaluate(()=>window.__ld.soigne());}
  console.log('niveau '+N+' : '+tot+' objets dans '+l.length+' salles',JSON.stringify(K),p.errs);await p.context().close();}}));
 await b.close();})();
