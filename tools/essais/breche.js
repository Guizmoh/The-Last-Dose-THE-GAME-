// breche.js <s> [img] : approche, vise la racine la plus proche (ou un monstre colle), sans soin
const {chromium,sleep,open}=require('./lib');
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const F=Date.now()+(+process.argv[2])*1000,IM=process.argv[3];let n=0;const R=[];
 while(Date.now()<F-(n?32000:0)){const p=await open(b,'#niveau-4',IM?{w:1280,h:800}:{w:640,h:480});
  await p.evaluate(()=>window.__ld.dote(6,2));const g=await p.evaluate(()=>window.__ld.breche());if(!n)console.log(JSON.stringify(g));
  await p.evaluate(([x,y])=>window.__ld.poser(x+20,y+60,0),[g.x,g.y-0]);if(IM){await sleep(100);await p.screenshot({path:'qa/bre_0.png'});}
  const held=new Set();const t0=Date.now();let r,sh=0;
  for(;;){r=await p.evaluate(()=>({g:window.__ld.breche(),h:window.__ld.ici(),e:window.__ld.etat(),m:window.__ld.detail().map(m=>[m.x,m.y,m.t])}));
   if(IM&&!sh&&Date.now()-t0>2600){sh=1;await p.screenshot({path:'qa/bre_1.png'});}
   if(r.e.etat!=='play'||r.g.etat===2||Date.now()-t0>32000)break;
   const [hx,hy]=r.h,w=new Set();let fx=(g.x-hx)/80,fy=(g.y+10-hy)/80,c=null,cd=1e9;
   for(const [x,y,t] of r.m){const d=Math.hypot(x-hx,y-hy)||1,v=t==='racine'?d+(d<400?0:999):d*1.0;if(v<cd){cd=v;c=[x,y];}if(d<90){fx+=(hx-x)/d*1.6;fy+=(hy-y)/d*1.6;}}
   if(fx>.35)w.add('KeyD');if(fx<-.35)w.add('KeyA');if(fy>.35)w.add('KeyS');if(fy<-.35)w.add('KeyW');
   if(c){const q=await p.evaluate(([x,y])=>{const L=window.__ld;return L.ecran?L.ecran(x,y):null;},c);const dx=c[0]-hx,dy=c[1]-hy;if(Math.abs(dx)>Math.abs(dy)*.41)w.add(dx>0?'ArrowRight':'ArrowLeft');if(Math.abs(dy)>Math.abs(dx)*.41)w.add(dy>0?'ArrowDown':'ArrowUp');}
   for(const k of held)if(!w.has(k)){await p.keyboard.up(k);held.delete(k);}for(const k of w)if(!held.has(k)){await p.keyboard.down(k);held.add(k);}
   await sleep(50);}
  n++;R.push((r.g.etat===2?'ok ':'NON ')+((Date.now()-t0)/1000).toFixed(0)+'s pv'+r.e.hp+'/'+r.e.max+' rac['+r.g.rac+'] trig'+r.g.trig+(r.e.etat!=='play'?' MORT':''));
  if(IM){await sleep(700);await p.screenshot({path:'qa/bre_2.png'});}
  if(p.errs.length)console.log(p.errs[0]);await p.context().close();}
 console.log(R.join(' | '));await b.close();})();
