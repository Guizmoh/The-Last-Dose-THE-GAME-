// survm.js : on laisse le survivant se faire tuer ; rien ne doit se bloquer ensuite
const {chromium,sleep,open}=require('./lib');
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const p=await open(b,'#niveau-6',{w:1280,h:800});await p.evaluate(()=>{setInterval(()=>window.__ld.soigne(),40);const S=window.__ld.surv();window.__ld.poser(S.x,S.y+(S.y<1500?50:-50));});await sleep(1600);await p.keyboard.press('KeyX');
 const S0=await p.evaluate(()=>window.__ld.surv());const s=S0.y<1500?1:-1;let S,i=0;const w=Date.now();
 do{await p.evaluate(([x,y,s,i])=>window.__ld.poser(x,y+s*(50+Math.abs((i*9)%560-(((i*9/560)|0)%2?560:0))),0),[S0.x,S0.y,s,i++]);await sleep(45);S=await p.evaluate(()=>window.__ld.surv());}while(S.etat===1&&Date.now()-w<55000);
 await sleep(500);await p.screenshot({path:'/tmp/s.png'});await sleep(1500);console.log(JSON.stringify(S),JSON.stringify(await p.evaluate(()=>window.__ld.etat())),p.errs);await b.close();})();
