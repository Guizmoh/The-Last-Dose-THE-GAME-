// lent.js <s> <niveau> : ce qui fait durer les combats (qui reste, a quelle distance, large ou non)
const {chromium,sleep,open}=require('./lib');const DO={1:[0,0],2:[3,1],8:[17,7]};
(async()=>{const FIN=Date.now()+(+process.argv[2])*1000,N=process.argv[3];const b=await chromium.launch({args:['--no-sandbox']});const D={960:[],1392:[]},X=[];
 while(Date.now()<FIN-12000){const p=await open(b,'#niveau-'+N,{w:480,h:320});await p.evaluate(([o,w])=>{window.__ld.auto(1);window.__ld.dote(o,w);setInterval(()=>window.__ld.soigne(),40);},DO[N]);
  for(const s of (await p.evaluate(()=>window.__ld.sallesList())).filter(s=>s.type==='fight')){if(Date.now()>FIN)break;const t0=await p.evaluate(i=>{const t=window.__ld.etat().t;window.__ld.entrer(i);window.__ld.turbo(8);return t;},s.i);const w=Date.now();let e,vu=0;
   do{await sleep(60);e=await p.evaluate(()=>window.__ld.etat());if(!vu&&e.t-t0>40){vu=1;X.push(await p.evaluate(()=>window.__ld.large()+' '+Object.keys(window.__ld.charge().armes)+' | '+window.__ld.detail().map(d=>d.t+' '+d.hp+'/'+d.max+' d'+Math.round(Math.hypot(d.x-window.__ld.ici()[0],d.y-window.__ld.ici()[1]))).join(', ')));}}while(!e.ouvert&&Date.now()-w<14000);
   D[await p.evaluate(()=>window.__ld.large())].push(Math.round(e.t-t0));}
  await p.context().close();}
 for(const k in D){D[k].sort((a,b)=>a-b);console.log(k,'n',D[k].length,'med',D[k][D[k].length>>1],D[k].join(' '));}console.log(X.join('\n'));await b.close();})();
