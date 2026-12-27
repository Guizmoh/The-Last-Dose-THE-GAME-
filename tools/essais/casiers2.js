// chaque casier doit etre atteignable et s'ouvrir ; 6 tirages
const {chromium,sleep,open}=require('./lib');
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const vus=new Set();let ok=0,tot=0,er=[];
 for(let k=0;k<6;k++){const p=await open(b,'#niveau-5',{w:640,h:480});const C=await p.evaluate(()=>window.__ld.casiers());
  for(let i=0;i<3;i++){const c=C[i];await p.evaluate(([x,y])=>window.__ld.poser(x,y,0),[c.x,c.y+14]);
   for(let j=0;j<12;j++){await p.evaluate(()=>window.__ld.soigne());await sleep(100);}
   const o=await p.evaluate(i=>window.__ld.casiers()[i].o,i);tot++;ok+=!!o;vus.add(c.x);
   if(c.bon)console.log(k,'bon',c.x,JSON.stringify(await p.evaluate(()=>window.__ld.butin())));}
  er.push(...p.errs);await p.context().close();}
 console.log('ouverts',ok+'/'+tot,'places vues',[...vus].sort().join(),er);await b.close();})();
