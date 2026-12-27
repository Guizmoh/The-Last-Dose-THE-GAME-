// bruit.js : dans la planque, tirer (souris, puis clavier) doit alerter ; courbe de la jauge
const {chromium,sleep,open}=require('./lib');
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});
 await Promise.all(['clavier','clavier'].map(async m=>{const p=await open(b,'#niveau-2',{w:1280,h:800});
  await p.evaluate(()=>{const L=window.__ld;L.entrer(L.sallesList().findIndex(s=>s.type==='planque'));});await sleep(1500);await p.keyboard.press('KeyX');
  await p.evaluate(()=>{const L=window.__ld;setInterval(()=>{const q=L.planque();if(!q||q.etat)return;const c=[[q.R[0]+40,q.R[3]-30],[q.R[2]-40,q.R[3]-30],[q.R[0]+40,q.R[1]+40],[q.R[2]-40,q.R[1]+40]].filter(a=>Math.hypot(a[0]-q.x,a[1]-q.y)>330);let bst=c[0],bd=0;for(const a of c){const d=Math.min(...q.sp.map(s=>Math.hypot(s[0]-a[0],s[1]-a[1])));if(d>bd){bd=d;bst=a;}}L.poser(bst[0],bst[1]);},16);});
  if(m==='souris'){await p.mouse.move(640,380);await p.mouse.down();}else await p.keyboard.down('ArrowUp');
  const o=[],t=Date.now();let q;do{await sleep(200);q=await p.evaluate(()=>window.__ld.planque());o.push(q.al.toFixed(2)+(q.vu?'L':''));}while(!q.etat&&Date.now()-t<6000);
  console.log(m,'etat',q.etat,'en',Date.now()-t,'ms',o.join(' '),p.errs);await p.context().close();}));await b.close();})();
