// courbe de difficulte : courbe.js <s> <niveaux,...>   equipement moyen d'une vraie partie a l'entree de chaque etage
const {chromium,sleep,open}=require('./lib');
const DO={1:[0,0],2:[3,1],3:[4,1],4:[6,2],5:[9,3],6:[11,4],7:[14,5],8:[17,7]},ECO={1:[2.6,.6],2:[1.9,.9],3:[1.9,.9],4:[3,1],5:[2.1,1.1],6:[3.2,1.2],7:[2.2,1.2],8:[2.5,.7]};
const med=a=>a.length?a.slice().sort((x,y)=>x-y)[a.length>>1]:null,ORD={fight:0,armory:1,challenge:2,mini:3,boss:4};
(async()=>{const FIN=Date.now()+(+process.argv[2])*1000,NV=process.argv[3].split(',');const b=await chromium.launch({args:['--no-sandbox']});const R={};let k=0;
 await Promise.all([0,1].map(async()=>{while(Date.now()<FIN-14000){const N=NV[k++%NV.length];const p=await open(b,'#niveau-'+N,{w:480,h:320});
  const r=R[N]=R[N]||{n:0,m:0,t:{},pv:0,sal:0,dps:[],x:[]};
  const d0=await p.evaluate(([o,w])=>{const L=window.__ld;L.auto(1);if(o+w)L.dote(o,w);return L.etat().dps;},DO[N]);r.dps.push(d0);
  const l=(await p.evaluate(()=>window.__ld.sallesList())).filter(s=>/fight|challenge|mini|boss|armory/.test(s.type));l.sort((a,b)=>ORD[a.type]-ORD[b.type]);
  let arme=0,mort=0,fini=1;
  for(const s of l){if(Date.now()>FIN){fini=0;break;}
   if(/mini|boss/.test(s.type)&&!arme){arme=1;const E=ECO[N];await p.evaluate(([o,w])=>window.__ld.dote(o,w),[Math.round(E[0]),Math.random()<E[1]?1:0]);}
   const a=await p.evaluate(i=>{const L=window.__ld,h=L.etat();L.entrer(i);L.turbo(10);return h;},s.i);const w0=Date.now();let e;
   for(;;){await sleep(60);e=await p.evaluate(()=>window.__ld.etat());if(e.etat!=='play'||e.ouvert||Date.now()-w0>17000)break;}
   const d=Math.round(e.t-a.t);(r.t[s.type]=r.t[s.type]||[]).push(d);r.pv+=a.hp-Math.max(0,e.hp);r.sal++;
   if(e.etat!=='play'){mort=1;r.x.push(s.type[0]+d+'M');break;}if(d>60)r.x.push(s.type[0]+d);}
  if(mort||fini){r.n++;r.m+=mort;}if(p.errs.length)console.log('ERR',p.errs[0]);await p.context().close();}}));
 for(const N in R){const r=R[N],T=q=>r.t[q]?med(r.t[q])+'/'+Math.max(...r.t[q]):'-';console.log('etage '+N+' parties '+r.n+' morts '+r.m+' | combat '+T('fight')+' defi '+T('challenge')+' mini '+T('mini')+' boss '+T('boss')+' | pv/salle '+(r.pv/Math.max(1,r.sal)).toFixed(2)+' | dps '+r.dps.join()+' | '+r.x.join(' '));}
 await b.close();})();
