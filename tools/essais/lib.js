const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const URL='file://'+(process.env.JEU||require('path').resolve(__dirname,'../../index.html'));
async function open(b,h='',o={}){const c=await b.newContext({viewport:{width:o.w||960,height:o.h||640},deviceScaleFactor:o.dsf||1});const p=await c.newPage();p.errs=[];
 p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FILE|Failed to load/.test(m.text()))p.errs.push(m.text().slice(0,300));});
 await p.goto(URL+h);if(o.brut)return p;
 for(let i=0;i<120&&!await p.evaluate(()=>!!window.__ld);i++)await sleep(60);
 await sleep(250);await p.mouse.click((o.w||960)*.3,(o.h||640)*.4);
 for(let i=0;i<100;i++){const e=await p.evaluate(()=>{try{return window.__ld.etat().etat;}catch(e){return 'x';}});if(e==='play')break;if(i%12===11)await p.mouse.click((o.w||960)*.3,(o.h||640)*.4);await sleep(80);}
 await p.mouse.up();
 return p;}
module.exports={chromium,sleep,open};
