// accule.js <k> <n> : la part k/n des armes ; degats infliges en 5 s de jeu, accule puis au large
const {chromium,sleep,open}=require('./lib');
(async()=>{const [k,n]=[+process.argv[2],+process.argv[3]];const b=await chromium.launch({args:['--no-sandbox']});const p=await open(b,'#niveau-4',{w:480,h:320});
 const A=(await p.evaluate(()=>window.__ld.armesListe())).filter((_,i)=>i%n===k);
 await p.evaluate(()=>window.__ld.entrer(window.__ld.sallesList().findIndex(s=>1)&&1));
 const LC=[['larve',3075,1401],['nourrisson',3045,1410],['m5',3040,1435],['m5',3064,1404],['nourrisson',3056,1425],['nourrisson',3074,1433]],LL=LC.map(([t,x,y])=>[t,x,y+90]);
 const mes=async(a,x,y,L)=>{await p.evaluate(([a,x,y,L])=>{const l=window.__ld;l.accule(a,x,y,L);l.auto(1);},[a,x,y,L]);let v=0;for(let i=0;i<22;i++){await sleep(110);v=await p.evaluate(()=>{const l=window.__ld;l.soigne();return l.vies().reduce((a,b)=>a+b,0);});}return v;};
 for(const a of A){const c=await mes(a,3075,1391,LC),l=await mes(a,3075,1470,LL);console.log((c<l*.25||c<25?'!! ':'   ')+a.padEnd(11),'accule',c,'large',l);}
 if(p.errs.length)console.log(p.errs[0]);await b.close();})();
