// tour.js <s> <niveaux> : le robot visite toutes les salles, on ne guette que les erreurs et les salles qui ne finissent pas
const {chromium,sleep,open}=require('./lib');
(async()=>{const FIN=Date.now()+(+process.argv[2])*1000,NV=(process.argv[3]||'1,2,3,4,5,6,7,8').split(',');const b=await chromium.launch({args:['--no-sandbox']});let n=0;const E=new Set(),L=[];let k=0;
 await Promise.all([0,1].map(async()=>{while(k<NV.length||Date.now()<FIN-15000){const N=NV[k++%NV.length];if(Date.now()>FIN)break;const p=await open(b,'#niveau-'+N,{w:480,h:320});
  await p.evaluate(()=>{window.__ld.auto(1);window.__ld.dote(8,5);window.__T=setInterval(()=>window.__ld.soigne(),40);});
  for(const s of await p.evaluate(()=>window.__ld.sallesList())){if(Date.now()>FIN)break;await p.evaluate(i=>{window.__ld.entrer(i);window.__ld.turbo(10);},s.i);const w=Date.now();let e;
   do{await sleep(70);e=await p.evaluate(()=>window.__ld.etat());}while(!e.ouvert&&e.etat==='play'&&Date.now()-w<16000);n++;if(!e.ouvert&&Date.now()<FIN)L.push(N+s.type+' '+JSON.stringify((await p.evaluate(()=>window.__ld.detail())).slice(0,2)));}
  p.errs.forEach(x=>E.add(N+' '+x));await p.context().close();}}));
 console.log(n+' salles, erreurs',[...E],'non finies',L);await b.close();})();
