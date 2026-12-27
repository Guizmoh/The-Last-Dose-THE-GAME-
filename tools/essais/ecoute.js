// ecoute.js [n] : taux de reussite de l'ecoute par un robot prudent (reaction 0,15 s), et cause des echecs
const {chromium,sleep,open}=require('./lib');const N=+process.argv[2]||5;
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const res=[];
 await Promise.all([0,1].map(async()=>{for(let r=0;r<N;r++){const p=await open(b,'#niveau-2',{w:900,h:600});
  const ok=await p.evaluate(()=>{const L=window.__ld,i=L.sallesList().findIndex(s=>s.type==='planque');if(i<0)return 0;L.entrer(i);return 1;});if(!ok){await p.context().close();continue;}await sleep(500);
  res.push(await p.evaluate(()=>new Promise(fin=>{const L=window.__ld,t0=performance.now();let der=t0,sp=null,ts=0,c='';const k=()=>{const q=L.planque(),n=performance.now(),dt=Math.min(.05,(n-der)/1000);der=n;
    if(!q||q.etat||n-t0>45000)return fin([q?q.etat:-1,Math.round((n-t0)/1000),c]);if(q.al>.05)c=q.vu?'lumiere':q.pres?'pres':c;
    if(n-ts>150){ts=n;sp=q.sp;}let[x,y]=L.ici(),bx=0,by=0,bs=-1e9;
    for(let a=0;a<17;a++){const v=a<16?230*dt:0,X=Math.max(q.R[0]+20,Math.min(q.R[2]-20,x+Math.cos(a*.3927)*v)),Y=Math.max(q.R[1]+20,Math.min(q.R[3]-20,y+Math.sin(a*.3927)*v));
      const d=Math.hypot(X-q.x,Y-q.y);let s=-Math.abs(d-135);if(d<100)s-=(100-d)*20;for(const f of sp){const e=Math.hypot((X-f[0])/1.5,Y-f[1]);if(e<105)s-=(105-e)*12;}if(s>bs){bs=s;bx=X;by=Y;}}
    L.poser(bx,by);requestAnimationFrame(k);};k();})));await p.context().close();}}));
 console.log('reussites',res.filter(r=>r[0]===2).length+'/'+res.length,JSON.stringify(res));await b.close();})();
