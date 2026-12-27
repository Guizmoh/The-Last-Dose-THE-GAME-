// surv.js <essais> [photos] : escorte complete ; le heros marche, s'arrete pour se battre, sans soin
const {chromium,sleep,open}=require('./lib');
const CHAMP=()=>{const F=window.__ld.plan(),S=window.__ld.surv(),C=16,m=14,B=F.box,w=Math.ceil((B.x1-B.x0)/C),h=Math.ceil((B.y1-B.y0)/C),G=new Int32Array(w*h).fill(-1);
 const pose=(c,m)=>{for(let j=Math.max(0,Math.ceil((c.y0-m-B.y0)/C));j<=Math.min(h-1,(c.y1+m-B.y0)/C);j++)for(let i=Math.max(0,Math.ceil((c.x0-m-B.x0)/C));i<=Math.min(w-1,(c.x1+m-B.x0)/C);i++)G[j*w+i]=-2;};
 for(const c of[...F.murs,...F.meubles])pose(c,m);for(const s of F.portes)if(s.a!=='K'||s.b!=='K')pose(s.c,m);
 const K=(x,y)=>{let b=0,bd=1e9;for(let k=0;k<G.length;k++){if(G[k]===-2)continue;const d=Math.hypot(B.x0+k%w*C-x,B.y0+((k/w)|0)*C-y);if(d<bd){bd=d;b=k;}}return b;};
 const champ=(x,y)=>{const D=G.slice(),s=K(x,y),Q=[s];D[s]=0;for(let a=0;a<Q.length;a++){const k=Q[a];for(const q of[k-1,k+1,k-w,k+w])if(D[q]===-1){D[q]=D[k]+1;Q.push(q);}}return D;};
 window.__sortie=champ(S.sx,S.sy+20);const K2=(x,y)=>{let b=0,bd=1e9;const D=window.__sortie;for(let k=0;k<D.length;k++){if(D[k]<0)continue;const d=Math.hypot(B.x0+k%w*C-x,B.y0+((k/w)|0)*C-y);if(d<bd){bd=d;b=k;}}return b;};window.__pas=n=>{const D=window.__sortie;let[x,y]=window.__ld.ici();let k=K2(x,y+10);for(let i=0;i<n;i++){let m=k;for(const q of[k-1,k+1,k-w,k+w])if(D[q]>=0&&(D[k]<0||D[q]<D[m]))m=q;if(m===k)break;k=m;}window.__ld.poser(B.x0+k%w*C,B.y0+((k/w)|0)*C-10);return D[k];};
 return window.__sortie[K(S.x,S.y)];};
(async()=>{const n=+process.argv[2]||2,IM=process.argv[3];const b=await chromium.launch({args:['--no-sandbox']});const R=[];
 const un=async t=>{const p=await open(b,'#niveau-6',IM?{w:1280,h:800}:{w:480,h:320});await p.evaluate(()=>window.__ld.dote(11,4));const L=await p.evaluate(CHAMP);let ph=0;const im=async()=>{if(IM&&!t)await p.screenshot({path:'/tmp/s_'+(ph++)+'.png'});};
  const S0=await p.evaluate(()=>{const S=window.__ld.surv();window.__ld.poser(S.x,S.y+(S.y<1500?130:-130));return S;});await sleep(900);await p.keyboard.press('KeyX');await sleep(900);await im();
  await p.evaluate(()=>{const S=window.__ld.surv();window.__ld.poser(S.x,S.y+(S.y<1500?50:-50));});await sleep(1500);await im();await p.evaluate(()=>window.__ld.auto(1));
  const w=Date.now();let S,e,vu=0;while(Date.now()-w<48000){[S,e]=await p.evaluate(()=>{const L=window.__ld,e=L.detail().filter(d=>d.ici&&Math.hypot(d.x-L.ici()[0],d.y-L.ici()[1])<420).length;if(!e)window.__pas(1);return[L.surv(),e];});if(vu<3&&S.tr>0&&Math.hypot(S.x-S.sx,S.y-S.sy)<330){vu=3;await im();}if(e&&vu<2&&S.emb>vu){vu++;await sleep(500);await im();}if(S.etat>1)break;if((await p.evaluate(()=>window.__ld.etat().etat))!=='play')break;await sleep(62);}
  await sleep(700);await im();await sleep(1400);await im();const h=await p.evaluate(()=>window.__ld.etat());R.push(`depart ${Math.round(S0.x)},${Math.round(S0.y)} (${L} cases) etat ${S.etat} pv ${S.pv} emb ${S.emb} en ${Math.round((Date.now()-w)/1000)}s heros ${h.hp}/${h.max} objet ${S.item} ${p.errs}`);await p.context().close();};
 for(let t=0;t<n;t+=2)await Promise.all([un(t),t+1<n?un(t+1):0]);console.log(R.join('\n'));await b.close();})();
