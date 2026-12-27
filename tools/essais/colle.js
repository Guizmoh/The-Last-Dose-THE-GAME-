// un monstre a 0, 1, 2, 3, 8 px du heros, souris posee sur le heros : le tir part-il et touche-t-il ?
const {chromium,sleep,open}=require('./lib');
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const p=await open(b,'#niveau-2',{w:960,h:640});await p.evaluate(()=>window.__ld.entrer(1));await sleep(600);
 for(const d of [0,1,2,3,8]){await p.evaluate(d=>{const l=window.__ld;l.poser(480,320,0);l.accule('larmes',480,320,[['policier2',480+d,320]]);},d);
  const c=await p.evaluate(()=>{const k=document.querySelector('canvas').getBoundingClientRect();return[k.x+k.width/2,k.y+k.height/2,k.width];});
  const s0=await p.evaluate(()=>window.__ld.sonde().shots);await p.mouse.move(c[0],c[1]);await p.mouse.down();await sleep(900);
  console.log(d+' px',JSON.stringify(await p.evaluate(s0=>({tirs:window.__ld.sonde().shots-s0,degats:window.__ld.vies(),h:window.__ld.ici().map(Math.round)}),s0)));await p.mouse.up();}
 console.log(p.errs);await b.close();})();
