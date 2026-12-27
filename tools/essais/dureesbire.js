// dureesbire.js <n> : secondes de tir (vie / dps affiche) pour abattre un sbire, sur n equipements tires au hasard par etage
const {chromium,open}=require('./lib');const DO={1:[0,0],2:[3,1],3:[4,1],4:[6,2],5:[9,3],6:[11,4],7:[14,5],8:[17,7]};
(async()=>{const n=+process.argv[2]||12,NV=(process.argv[3]||'1,2,3,4,5,6,7,8').split(',');const b=await chromium.launch({args:['--no-sandbox']});
 for(const N of NV){const T=[],D=[];for(let t=0;t<(N=='1'?1:n);t++){const p=await open(b,'#niveau-'+N,{w:480,h:320});await p.evaluate(([o,w])=>window.__ld.dote(o,w),DO[N]);
   const r=await p.evaluate(()=>{const L=window.__ld,d=L.etat().dps,o={};const F=L.poolEtage();for(const k of new Set(F))o[k]=L.pvDe(k)/d;return[d,o];});D.push(Math.round(r[0]));T.push(r[1]);await p.context().close();}
  const K=Object.keys(T[0]),q=(a,f)=>a.sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(a.length*f))].toFixed(1);
  console.log('niv '+N+' dps '+D.sort((a,b)=>a-b).join(',')+'\n   '+K.map(k=>k+' '+q(T.map(o=>o[k]),.15)+'/'+q(T.map(o=>o[k]),.5)+'/'+q(T.map(o=>o[k]),.85)).join(' · '));}
 await b.close();})();
