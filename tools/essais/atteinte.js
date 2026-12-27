// atteinte.js : chaque porte, chaque salle s'atteint-elle ? et aucune poche ou un monstre serait a l'abri
// atteinte.js <niveaux> <etages tires par niveau>
const {chromium,open}=require('./lib');
const PLAN=()=>{const F=window.__ld.plan(),C=8,m=9,B=F.box,x0=B.x0,y0=B.y0,w=Math.ceil((B.x1-x0)/C),h=Math.ceil((B.y1-y0)/C),G=new Uint8Array(w*h);
 for(const c of[...F.murs,...F.meubles])for(let j=Math.max(0,Math.ceil((c.y0-m-y0)/C));j<=Math.min(h-1,(c.y1+m-y0)/C);j++)for(let i=Math.max(0,Math.ceil((c.x0-m-x0)/C));i<=Math.min(w-1,(c.x1+m-x0)/C);i++)G[j*w+i]=1;
 const[px,py]=window.__ld.ici();let s=Math.round((py+10-y0)/C)*w+Math.round((px-x0)/C),Q=[s];if(G[s])return{depart:'mur'};G[s]=2;
 while(Q.length){const k=Q.pop();for(const q of[k-1,k+1,k-w,k+w])if(q>=0&&q<G.length&&!G[q]){G[q]=2;Q.push(q);}}
 const bad=[],po=[];for(const r of F.salles){if(r.id==='K')continue;let a=0,p=0;for(let j=((r.w.y0+30-y0)/C)|0;j<(r.w.y1-20-y0)/C;j++)for(let i=((r.w.x0+30-x0)/C)|0;i<(r.w.x1-30-x0)/C;i++){const v=G[j*w+i];if(v===2)a++;else if(!v)p++;}
  if(!a)bad.push(r.id);if(p>3)po.push(r.id+':'+p+'/'+a);}
 return{salles:F.salles.length-1,injoignables:bad,poches:po};};
const SALLE=()=>{const K=window.__ld.cadre(),C=8,m=9,w=Math.ceil((K.r-K.x)/C)+1,h=Math.ceil((K.b-K.y)/C)+1,G=new Uint8Array(w*h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=K.x+i*C,y=K.y+j*C;if(x<K.x+12||x>K.r-12||y<K.y+16||y>K.b-6)G[j*w+i]=1;else for(const c of K.obs)if(x>c.x0-m&&x<c.x1+m&&y>c.y0-m&&y<c.y1+m){G[j*w+i]=1;break;}}
 const k0=(x,y)=>{let b=-1,bd=1e9;for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(G[j*w+i]===1)continue;const d=Math.hypot(K.x+i*C-x,K.y+j*C-y);if(d<bd){bd=d;b=j*w+i;}}return bd<40?b:-1;};
 const D={l:[K.x+14,K.cy],r:[K.r-14,K.cy],t:[K.cx,K.y+18],b:[K.cx,K.b-8]},L=K.portes.map(p=>[p,k0(...D[p])]);const s=L[0][1];if(s<0)return{bad:L[0][0]};
 G[s]=2;const Q=[s];while(Q.length){const k=Q.pop();for(const q of[k-1,k+1,k-w,k+w])if(q>=0&&q<G.length&&!G[q]){G[q]=2;Q.push(q);}}
 let p=0;for(const v of G)if(!v)p++;return{bad:L.filter(l=>l[1]<0||G[l[1]]!==2).map(l=>l[0]).join(''),poche:p,large:K.large};};
(async()=>{const NV=(process.argv[2]||'1,2,3,4,5,6,7,8').split(','),n=+(process.argv[3]||4);const b=await chromium.launch({args:['--no-sandbox']});
 for(const N of NV){let S=0,A=0,bad=[],po=[];for(let t=0;t<n;t++){const p=await open(b,'#niveau-'+N,{w:480,h:320});
   if(await p.evaluate(()=>!!window.__ld.plan())){const r=await p.evaluate(PLAN);S+=r.salles;bad.push(...(r.injoignables||['depart']));po.push(...r.poches||[]);}
   else for(let i=0,l=(await p.evaluate(()=>window.__ld.sallesList())).length;i<l;i++){const r=await p.evaluate(`(${SALLE})((window.__ld.entrer(${i}),0))`);S++;if(r.large>960)A++;if(r.bad)bad.push(r.bad+(r.large>960?'*':''));if(r.poche>6)po.push(r.poche+(r.large>960?'*':''));}
   if(p.errs.length)console.log('ERR',N,p.errs[0]);await p.context().close();}
  console.log('niveau '+N+' : '+S+' salles'+(A?' dont '+A+' avenues':'')+', injoignables ['+bad+'], poches ['+[...new Set(po)].slice(0,8)+']');}
 await b.close();})();
