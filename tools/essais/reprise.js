// reprise.js : une partie quittee se reprend au bon etage
const {chromium,sleep,open}=require('./lib');
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const p=await open(b,'',{w:1280,h:800});await p.evaluate(()=>{window.__ld.descendre();});await sleep(500);await p.evaluate(()=>window.__ld.descendre());await sleep(600);await p.reload();
 for(let i=0;i<60&&!await p.evaluate(()=>!!window.__ld);i++)await sleep(80);await sleep(1500);await p.keyboard.press('KeyC');await sleep(1200);console.log('reprise',await p.evaluate(()=>window.__ld.etat().etat+' '+window.__ld.etat().etage),p.errs);await b.close();})();
