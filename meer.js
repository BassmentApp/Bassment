/* Bassment: Meer zoals deze, graven via supporters, kleine labels/compilaties, spoor (sinds v100 in de gewone versie; eerst getest achter ?test).
   1  "Meer zoals deze": zoekt alleen vanuit één plaat tot je stopt, met een schuif dichtbij ↔ ver weg.
   2  Graven via supporters: na bewaren de collecties van de supporters van die plaat, gouden supporters eerst.
   3  Kleine labels en compilaties: hele catalogus, andere kleine labels van die artiesten, eigen werk van de artiest.
   4  Spoor terug: de weg die je aflegde, en vanaf elke plaat opnieuw aftakken.
   In de testversie (?test) staat alles onder 't:' in localStorage (zie index.html). */
(()=>{
const TRT={
'Meer zoals deze':['More like this','Plus comme ça','Mehr davon','Más como este','更多类似的'],
'Meer zoals':['More like','Plus comme','Mehr wie','Más como','更多类似'],
'Stop':['Stop','Arrêter','Stopp','Parar','停止'],
'dichtbij':['close','proche','nah','cerca','相近'],
'ver weg':['far out','loin','weit weg','lejos','更远'],
'Spoor':['Trail','Parcours','Spur','Rastro','足迹'],
'Spoor ({0})':['Trail ({0})','Parcours ({0})','Spur ({0})','Rastro ({0})','足迹（{0}）'],
'Zoek vanaf deze':['Search from this one','Chercher à partir de celui-ci','Von hier aus suchen','Buscar desde este','从这首开始找'],
'Jouw spoor':['Your trail','Ton parcours','Deine Spur','Tu rastro','你的足迹'],
'Tik op Aftakken om vanaf die plaat opnieuw te zoeken.':['Tap Branch off to search again from that record.','Touchez Bifurquer pour chercher à partir de ce disque.','Tippe auf Abzweigen, um von dieser Platte aus neu zu suchen.','Toca Desviar para buscar de nuevo desde ese disco.','点“分支”从那张唱片重新开始找。'],
'Aftakken':['Branch off','Bifurquer','Abzweigen','Desviar','分支'],
'Spoor wissen':['Clear trail','Effacer le parcours','Spur löschen','Borrar rastro','清除足迹'],
'Nog geen spoor.':['No trail yet.','Pas encore de parcours.','Noch keine Spur.','Aún no hay rastro.','还没有足迹。'],
'vertrek':['start','départ','Start','inicio','起点'],
'meer zoals':['more like','plus comme','mehr wie','más como','类似'],
'via supporters':['via supporters','via les supporters','über Supporter','vía seguidores','通过支持者'],
'dieper graven':['digging deeper','creuser plus loin','tiefer graben','cavar más hondo','深挖'],
'vrij':['free','libre','frei','libre','自由'],
'Zoekt nu alleen vanuit “{0}”':['Now searching only from “{0}”','Cherche maintenant uniquement à partir de « {0} »','Sucht jetzt nur von „{0}“ aus','Ahora busca solo desde «{0}»','现在只从“{0}”出发'],
'Gestopt: weer vrij ontdekken':['Stopped: free discovery again','Arrêté : découverte libre','Gestoppt: wieder frei entdecken','Parado: descubrimiento libre otra vez','已停止：重新自由探索'],
'Lijkt op “{0}”: {1}':['Like “{0}”: {1}','Comme « {0} » : {1}','Wie „{0}“: {1}','Como «{0}»: {1}','类似“{0}”：{1}'],
'zelfde sfeer':['same vibe','même ambiance','gleiche Stimmung','mismo ambiente','同样的氛围'],
'{0} dezelfde supporters':['{0} shared supporters','{0} supporters en commun','{0} gemeinsame Supporter','{0} seguidores en común','{0} 位共同支持者'],
'1 dezelfde supporter':['1 shared supporter','1 supporter en commun','1 gemeinsamer Supporter','1 seguidor en común','1 位共同支持者'],
'zelfde label':['same label','même label','gleiches Label','mismo sello','同一厂牌'],
'{0} supporters van “{1}” hebben dit ook':['{0} supporters of “{1}” own this too','{0} supporters de « {1} » l’ont aussi','{0} Supporter von „{1}“ haben das auch','{0} seguidores de «{1}» también lo tienen','“{1}”的 {0} 位支持者也有这张'],
'Een supporter van “{0}” heeft dit ook':['A supporter of “{0}” owns this too','Un supporter de « {0} » l’a aussi','Ein Supporter von „{0}“ hat das auch','Un seguidor de «{0}» también lo tiene','“{0}”的一位支持者也有这张'],
'Gouden supporter {0} heeft dit ook':['Golden supporter {0} owns this too','Le supporter en or {0} l’a aussi','Gold-Supporter {0} hat das auch','El seguidor de oro {0} también lo tiene','金牌支持者 {0} 也有这张'],
'Eigen werk van {0} (van de compilatie)':['Own work by {0} (from the compilation)','Œuvre de {0} (de la compilation)','Eigenes Werk von {0} (von der Compilation)','Obra propia de {0} (de la recopilación)','{0} 自己的作品（来自合辑）'],
'{0} brengt ook uit op {1}':['{0} also releases on {1}','{0} sort aussi sur {1}','{0} veröffentlicht auch auf {1}','{0} también publica en {1}','{0} 也在 {1} 发行'],
'Meer van het kleine label {0}':['More from the small label {0}','Plus du petit label {0}','Mehr vom kleinen Label {0}','Más del pequeño sello {0}','更多来自小厂牌 {0}'],
'TESTVERSIE':['TEST VERSION','VERSION TEST','TESTVERSION','VERSIÓN DE PRUEBA','测试版'],
'Testversie: je echte bewaarde nummers en wat de app leerde blijven onaangeroerd.':['Test version: your real saved tracks and what the app learned stay untouched.','Version test : tes vrais morceaux sauvegardés et ce que l’app a appris restent intacts.','Testversion: deine echten gespeicherten Titel und was die App gelernt hat bleiben unberührt.','Versión de prueba: tus canciones guardadas reales y lo que aprendió la app no se tocan.','测试版：你真正保存的曲目和应用学到的内容都不会被改动。'],
};
Object.assign(TR,TRT);

const LSJ=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v;}catch(e){return d;}};
const W={sup:.35,tag:.30,lab:.15,ly:.10,fb:.10};          // gewichten van de score t.o.v. de vertrekplaat
const ML={a:localStorage.getItem('mla')||'',dist:+(localStorage.getItem('mldist')||20),picked:new Set(),rank:null};
let SUP={from:'',q:[],left:0};const SBY=LSJ('supby',{});   // sleutel -> supporters via wie het nummer kwam
let GOLD=LSJ('gold',{});                                   // supporter -> punten (wie al vaker iets opleverde dat je bewaarde)
let TRAIL=LSJ('mltrail',[]);                               // [{k, a (vertrekplaat), h (hoe), t}]
const keep=()=>{try{localStorage.setItem('gold',JSON.stringify(GOLD));localStorage.setItem('mltrail',JSON.stringify(TRAIL.slice(-150)));
  const ks=Object.keys(SBY);if(ks.length>400)ks.slice(0,ks.length-400).forEach(k=>delete SBY[k]);localStorage.setItem('supby',JSON.stringify(SBY));}catch(e){}};

/* ---------- supportersindex: per plaat de set supporters (van de plaatpagina en uit hun collecties) ---------- */
let SI=null;
function si(){if(SI&&SI.R===R&&SI.F===FANS&&SI.n===R.length)return SI;
  const by=new Map(),rev=FANS.map(()=>[]);
  // wie bijna alles koopt telt minder mee
  const w=FANS.map(f=>1/(1+Math.log1p(Math.max(f[1]||0,(f[3]||[]).length)/40)));
  const add=(k,i)=>{let m=by.get(k);if(!m)by.set(k,m=new Set());m.add(i);};
  R.forEach(r=>(r.sp||[]).forEach(i=>{if(i<FANS.length){add(r.key,i);rev[i].push(r.key);}}));
  FANS.forEach((f,i)=>(f[3]||[]).forEach(k=>add(k,i)));
  return SI={R,F:FANS,n:R.length,by,rev,w};}
const fanName=i=>(FANS[i]||[''])[0];
const goldOf=i=>GOLD[fanName(i)]||0;

/* ---------- score t.o.v. de vertrekplaat (ontbreekt een gegeven, dan telt de rest naar verhouding) ---------- */
let LKC=null;
function liked(){if(LKC&&LKC.n===ST.liked.length)return LKC;const a=new Set(),l=new Set();
  ST.liked.forEach(k=>{const r=byKey(k);if(r){artistsOf(r).forEach(x=>a.add(lc(x)));if(r.label&&!recGenL(lc(r.label)))l.add(lc(r.label));}});return LKC={n:ST.liked.length,a,l};}
function fbOf(c){const T=fbT(),o=T[c.key],A=fbA(),L=liked(),ar=artistsOf(c).map(lc);let v=0,n=0;
  if(o){v+=Math.max(-1,Math.min(1,o.w/2));n++;}                         // overgeslagen of goed beluisterd
  if(inCart(c.key)||(ST.later||[]).includes(c.key)){v+=.6;n++;}          // in de mand of voor later
  if(ar.some(a=>A[a]&&A[a].less)){v-=.6;n++;}
  if(ar.some(a=>L.a.has(a))){v+=.6;n++;}                                 // artiest die je al bewaarde
  if(L.l.has(lc(c.label))){v+=.3;n++;}
  return n?Math.max(0,Math.min(1,.5+v/2)):null;}
function parts(a,c,ix,s){const p={},why=[];
  const A=s.by.get(a.key),C=s.by.get(c.key);
  if(A&&C&&A.size&&C.size){let num=0,na=0,nc=0,n=0;A.forEach(i=>{na+=s.w[i];if(C.has(i)){num+=s.w[i];n++;}});C.forEach(i=>nc+=s.w[i]);
    p.sup=Math.min(1,1.6*num/Math.sqrt(na*nc));if(n)why.push(n>1?tx('{0} dezelfde supporters',n):tx('1 dezelfde supporter'));}
  if(a.tags.length&&c.tags.length){p.tag=cosv(tagVec(a,ix),tagVec(c,ix));      // zeldzame tags wegen zwaarder (idf)
    const sh=c.tags.filter(t=>a.tags.includes(t)&&!GENERIC.has(t)).sort((x,y)=>(ix.idf[y]||0)-(ix.idf[x]||0)).slice(0,2);
    if(sh.length&&p.tag>.12)why.push(sh.join(', '));}
  const la=lc(a.label),lx=lc(c.label);
  if(la&&lx&&!recGenL(la)){p.lab=la===lx?1:(ix.nb[la]&&ix.nb[la].has(lx)?.4:0);if(p.lab===1)why.push(tx('zelfde label'));}
  const q=[],ya=+yearOf(a),yc=+yearOf(c);
  if(a.loc&&c.loc){const ca=lc(a.loc).split(',').pop().trim(),cc=lc(c.loc).split(',').pop().trim(),v=lc(a.loc)===lc(c.loc)?1:ca===cc?.5:0;q.push(v);if(v===1)why.push(c.loc);}
  if(ya&&yc){q.push(Math.max(0,1-Math.abs(ya-yc)/12));if(Math.abs(ya-yc)<=2&&why.length<3)why.push(String(yc));}
  if(q.length)p.ly=q.reduce((x,y)=>x+y,0)/q.length;
  const f=fbOf(c);if(f!==null)p.fb=f;
  if(p.sup==null&&p.tag==null&&p.lab==null)return null;                  // niets om te vergelijken
  let v=0,ws=0;for(const k in p){v+=W[k]*p[k];ws+=W[k];}
  return {v:ws?v/ws:0,p,why};}
function mlRank(a){if(ML.rank&&ML.rank.a===a.key&&ML.rank.R===R&&ML.rank.n===R.length)return ML.rank.L;
  const ix=recIndex(),s=si(),L=[];
  R.forEach(c=>{if(c.key===a.key||!visible(c)||isLiked(c.key))return;const x=parts(a,c,ix,s);if(!x||x.v<=0)return;
    if(SEEN.has(c.key))x.v*=.85;L.push({r:c,v:x.v,why:x.why});});
  L.sort((x,y)=>y.v-x.v);ML.rank={a:a.key,R,n:R.length,L};return L;}
function mlPick(p){const a=byKey(ML.a);if(!a)return null;const ok=new Set(p.map(r=>r.key));
  const C=mlRank(a).filter(x=>ok.has(x.r.key)&&!ML.picked.has(x.r.key)&&x.r.key!==AU.key&&hasStream(x.r)&&!recBlocked(x.r));
  if(!C.length)return null;
  // dichtbij = de best passende; ver weg = verder in de lijst (nog verwant, maar meer afdwalen)
  const d=ML.dist/100,start=Math.min(C.length-1,Math.round(Math.pow(d,1.6)*Math.min(C.length*.6,400)));
  const win=C.slice(start,start+8),la=new Set(TRAIL.slice(-3).map(t=>{const r=byKey(t.k);return r?lc(r.artist):'';}));
  const w2=win.filter(x=>!la.has(lc(x.r.artist))),use=w2.length?w2:win;
  const x=use[d<.08?Math.floor(Math.random()*Math.min(2,use.length)):Math.floor(Math.random()*Math.min(4,use.length))];
  REC.why[x.r.key]=tx('Lijkt op “{0}”: {1}',a.title,x.why.slice(0,3).join(' · ')||tx('zelfde sfeer'));
  return x.r;}

/* ---------- graven via supporters, kleine labels en compilaties (na bewaren) ---------- */
function supStart(r){const s=si(),F=[...(s.by.get(r.key)||[])],cnt=new Map(),via=new Map(),Q=[];
  F.sort((i,j)=>(goldOf(j)-goldOf(i))||(s.w[j]-s.w[i]));                  // gouden supporters eerst
  F.slice(0,15).forEach(i=>{const w=s.w[i]*(1+Math.min(3,goldOf(i)/2)),ks=new Set([...(FANS[i][3]||[]),...s.rev[i]]);
    ks.forEach(k=>{if(k===r.key)return;cnt.set(k,(cnt.get(k)||0)+w);if(!via.has(k))via.set(k,[]);via.get(k).push(i);});});
  cnt.forEach((v,k)=>{const c=byKey(k);if(!c||isLiked(k))return;const n=via.get(k).length;
    const small=1/(1+Math.log1p(Math.max(0,c.fans||0)/15));                // weinig supporters = voorrang
    const g=via.get(k).find(i=>goldOf(i)>=2);
    Q.push({k,s:v*small*(n>1?1.6:1),why:n>1?tx('{0} supporters van “{1}” hebben dit ook',n,r.title):g!=null?tx('Gouden supporter {0} heeft dit ook',fanName(g)):tx('Een supporter van “{0}” heeft dit ook',r.title),fans:via.get(k).map(fanName)});});
  Q.sort((x,y)=>y.s-x.s);
  // kleine labels en compilaties: eerst eigen werk van de artiest, dan andere kleine labels van die artiesten
  const ex=[],ix=recIndex(),lb=lc(r.label);
  compArtists(r).forEach(a=>R.filter(c=>c.key!==r.key&&artistsOf(c).some(x=>lc(x)===lc(a))&&lc(c.label)!==lb).slice(0,4)
    .forEach(c=>ex.push({k:c.key,why:tx('Eigen werk van {0} (van de compilatie)',a),fans:[]})));
  if(isSmall(r)){const arts=new Set(R.filter(c=>lc(c.label)===lb).flatMap(c=>artistsOf(c).map(lc)));
    const other=new Map();arts.forEach(a=>(ix.a2l[a]||new Set()).forEach(l=>{if(l!==lb&&!recGenL(l)&&(ix.lab[l]||0)<80)other.set(l,a);}));
    [...other].slice(0,6).forEach(([l,a])=>{const c=R.find(x=>lc(x.label)===l&&!isLiked(x.key));if(c)ex.push({k:c.key,why:tx('{0} brengt ook uit op {1}',a,c.label),fans:[]});});
    const own=R.filter(c=>lc(c.label)===lb&&c.key!==r.key&&!isLiked(c.key));if(own.length)ex.push({k:pick(own).key,why:tx('Meer van het kleine label {0}',r.label),fans:[]});}
  SUP={from:r.key,q:[...ex,...Q],left:8};}
function supPick(p){if(SUP.left<=0||!SUP.q.length||Math.random()>.7)return null;const ok=new Set(p.map(r=>r.key));
  const C=SUP.q.filter(x=>ok.has(x.k)&&!ML.picked.has(x.k)&&x.k!==AU.key&&!isLiked(x.k)&&hasStream(byKey(x.k)));if(!C.length)return null;
  const x=C[Math.floor(Math.random()*Math.min(3,C.length))];SUP.q=SUP.q.filter(y=>y!==x);SUP.left--;
  if(x.fans.length)SBY[x.k]=x.fans.slice(0,8);REC.why[x.k]=x.why;return byKey(x.k);}
const isComp=r=>/\b(various|v\/a|va)\b|compilation|sampler|anthology/i.test(r.artist+' '+r.title)||new Set(trks(r).map(t=>lc(t.a||'')).filter(Boolean)).size>=3;
function compArtists(r){if(!isComp(r))return [];const T=trks(r),cur1=T.find(t=>t.t===r.track),a=[];
  if(cur1&&cur1.a)a.push(cur1.a);T.forEach(t=>{if(t.a&&!a.includes(t.a)&&a.length<5)a.push(t.a);});return a.filter(x=>!/various/i.test(x));}
function isSmall(r){const lb=lc(r.label);if(!lb||recGenL(lb))return false;const L=R.filter(c=>lc(c.label)===lb);
  if(L.length>=80)return false;const f=L.map(c=>c.fans).filter(x=>x>=0).sort((x,y)=>x-y);return !f.length||f[f.length>>1]<25;}
// wensen voor de testzoeker (via de Firebase-database, als die aan staat): gouden supporters, bewaarde platen, kleine labels, artiesten
function wishPush(r){let dev=localStorage.getItem('tdev');if(!dev){dev=Array.from({length:10},()=>RM_AB[Math.floor(Math.random()*RM_AB.length)]).join('');localStorage.setItem('tdev',dev);}
  const w=LSJ('wish',{small:[],arts:[]});if(isSmall(r)&&r.label_url&&!w.small.includes(r.label_url))w.small=[...w.small,r.label_url].slice(-20);
  compArtists(r).forEach(a=>{if(!w.arts.includes(a))w.arts=[...w.arts,a].slice(-20);});localStorage.setItem('wish',JSON.stringify(w));
  const gold=Object.keys(GOLD).filter(k=>GOLD[k]>=2).sort((a,b)=>GOLD[b]-GOLD[a]).slice(0,30);
  fetch(`${RM_DB}/wish/${dev}.json`,{method:'PUT',body:JSON.stringify({t:Date.now(),gold,keys:ST.liked.slice(-40),small:w.small,arts:w.arts})}).catch(()=>{});}

/* ---------- haakjes in index.html ---------- */
mlNext=p=>{if(!p)return null;if(ML.a)return mlPick(p);return supPick(p);};
mlSaved=r=>{const s=si();(s.by.get(r.key)||new Set()).forEach(i=>{const n=fanName(i);GOLD[n]=(GOLD[n]||0)+1;});   // wie deze plaat ook heeft: punt
  (SBY[r.key]||[]).forEach(n=>{GOLD[n]=(GOLD[n]||0)+2;});                                                       // kwam via die supporter: 2 punten
  LKC=null;ML.rank=null;keep();supStart(r);wishPush(r);};
mlSeen=r=>{if(!r)return;const l=TRAIL[TRAIL.length-1];if(l&&l.k===r.key)return;
  const h=ML.a?(r.key===ML.a?'start':'ml'):SBY[r.key]||SUP.q.some(x=>x.k===r.key)?'sup':REC.why[r.key]?'dig':'';
  if(ML.a)ML.picked.add(r.key);TRAIL.push({k:r.key,a:ML.a||'',h,t:Date.now()});keep();};
function mlStart(r){ML.a=r.key;ML.picked=new Set([r.key]);ML.rank=null;localStorage.setItem('mla',r.key);
  const l=TRAIL[TRAIL.length-1];if(l&&l.k===r.key)l.h='start';else TRAIL.push({k:r.key,a:r.key,h:'start',t:Date.now()});keep();
  toast(tx('Zoekt nu alleen vanuit “{0}”',r.title));nxPlan();mlCard();}
function mlStop(){ML.a='';ML.rank=null;localStorage.removeItem('mla');toast(tx('Gestopt: weer vrij ontdekken'));nxPlan();mlCard();}
mlCard=()=>{const old=$('mlx');if(old)old.remove();const w=$('why');if(!w||!cur)return;const a=ML.a&&byKey(ML.a);
  const d=document.createElement('div');d.id='mlx';d.className='mlx';
  d.innerHTML=a?`<div class="mlb">${a.cover?`<img src="${esc(a.cover)}" alt="" onerror="this.remove()">`:''}<div class="mlt"><span class="lbl">${tx('Meer zoals')}</span><b>${esc(a.title)}</b><span>${esc(a.artist||'')}</span></div><button id="mlX">${tx('Stop')}</button></div>
    <div class="mlr"><span>${tx('dichtbij')}</span><input type="range" id="mlD" min="0" max="100" value="${ML.dist}" aria-label="${tx('dichtbij')} – ${tx('ver weg')}"><span>${tx('ver weg')}</span></div>
    <div class="mlbt">${cur.key!==a.key?`<button id="mlH">↻ ${tx('Zoek vanaf deze')}</button>`:''}<button id="mlT">${tx('Spoor ({0})',TRAIL.length)}</button></div>`
   :`<div class="mlbt"><button id="mlG" class="go">↻ ${tx('Meer zoals deze')}</button><button id="mlT">${tx('Spoor ({0})',TRAIL.length)}</button></div>`;
  w.after(d);
  if($('mlG'))$('mlG').onclick=()=>mlStart(cur);if($('mlH'))$('mlH').onclick=()=>mlStart(cur);if($('mlX'))$('mlX').onclick=mlStop;$('mlT').onclick=trailSheet;
  if($('mlD')){$('mlD').oninput=e=>{ML.dist=+e.target.value;};$('mlD').onchange=e=>{ML.dist=+e.target.value;localStorage.setItem('mldist',ML.dist);nxPlan();};}};
const HOW={start:'vertrek',ml:'meer zoals',sup:'via supporters',dig:'dieper graven','':'vrij'};
function trailSheet(){const L=TRAIL.slice(-80).filter(t=>byKey(t.k));
  $('sb').innerHTML=`<h3 style="margin:0 0 4px">${tx('Jouw spoor')}</h3><p class="note" style="text-align:left;margin:0 0 8px">${tx('Tik op Aftakken om vanaf die plaat opnieuw te zoeken.')}</p>
  <div class="mltr">${L.length?L.map((t,i)=>{const r=byKey(t.k);return `${i?'<div class="mlar">↓</div>':''}<div class="mls${t.h==='start'?' st':''}${cur&&cur.key===r.key?' on':''}">${r.cover?`<img src="${esc(r.cover)}" alt="" onerror="this.remove()">`:'<i></i>'}<div class="mlm"><b>${esc(tname(r))}</b><span>${esc(r.artist||'')} · ${tx(HOW[t.h]||'vrij')}</span></div><button data-tp="${esc(r.key)}" aria-label="${tx('Speel een nummer')}">▶</button><button data-tb="${esc(r.key)}">${tx('Aftakken')}</button></div>`;}).join(''):`<p class="note">${tx('Nog geen spoor.')}</p>`}</div>
  <button class="opt" id="mlW"><b>${tx('Spoor wissen')}</b></button><button class="opt" id="mlC"><b>${tx('Sluiten')}</b></button>`;
  $('sb').querySelectorAll('[data-tp]').forEach(b=>b.onclick=()=>{const r=byKey(b.dataset.tp);if(!r)return;closeSheet();AU.want=true;cur=r;remember(r);go('d');});
  $('sb').querySelectorAll('[data-tb]').forEach(b=>b.onclick=()=>{const r=byKey(b.dataset.tb);if(!r)return;closeSheet();if(!cur||cur.key!==r.key){AU.want=true;cur=r;remember(r);go('d');}mlStart(r);});
  $('mlW').onclick=()=>{TRAIL=[];keep();trailSheet();};$('mlC').onclick=closeSheet;
  $('sheet').classList.add('open');const l=$('sb').querySelector('.mltr');if(l&&l.lastElementChild)l.lastElementChild.scrollIntoView({block:'end'});}

/* ---------- vormgeving en herkenning ---------- */
const st=document.createElement('style');st.textContent=`
.mlx{margin-top:6px;display:flex;flex-direction:column;gap:6px;font-family:var(--mono)}
.mlb{display:flex;align-items:center;gap:8px;border:2px solid var(--ink);background:var(--acc);padding:4px}
.mlb img{width:40px;height:40px;object-fit:cover;border:2px solid var(--ink);flex:none}
.mlt{flex:1;min-width:0;display:flex;flex-direction:column;font-size:.72rem;line-height:1.2}
.mlt b,.mlt span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mlt .lbl{font-size:.6rem;letter-spacing:.08em;text-transform:uppercase}
.mlb button,.mlbt button{border:2px solid var(--ink);background:var(--bg);color:var(--ink);border-radius:0;font-family:var(--mono);font-size:.72rem;padding:6px 10px;text-transform:uppercase;letter-spacing:.04em;cursor:pointer}
.mlbt{display:flex;gap:6px}.mlbt button{flex:1}.mlbt button.go{background:var(--ink);color:var(--acc);font-weight:700}
.mlr{display:flex;align-items:center;gap:8px;font-size:.66rem;text-transform:uppercase;letter-spacing:.05em}.mlr input{flex:1}
.mltr{display:flex;flex-direction:column;max-height:calc(calc(56*var(--VH,1vh)) / var(--z,1));overflow:auto;margin-bottom:8px}
.mls{display:flex;align-items:center;gap:8px;border:2px solid var(--ink);padding:4px;background:var(--bg)}.mls.st{background:var(--acc)}.mls.on{outline:3px solid var(--acc);outline-offset:-5px}
.mls img,.mls i{width:36px;height:36px;object-fit:cover;flex:none;background:#ccc}.mlm{flex:1;min-width:0;display:flex;flex-direction:column;font-size:.75rem}
.mlm b,.mlm span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mlm span{font-family:var(--mono);font-size:.62rem;text-transform:uppercase}
.mls button{border:2px solid var(--ink);background:var(--bg);color:var(--ink);border-radius:0;font-family:var(--mono);font-size:.66rem;padding:6px 8px;text-transform:uppercase;cursor:pointer}
.mlar{text-align:center;font-family:var(--mono);line-height:1.1}
.tbadge{position:fixed;left:50%;transform:translateX(-50%);top:calc(var(--SAT,env(safe-area-inset-top)) + 2px);z-index:30;background:var(--ink);color:var(--acc);font-family:var(--mono);font-size:.58rem;letter-spacing:.1em;padding:1px 6px;pointer-events:none}`;
document.head.appendChild(st);
if(TEST){const b=document.createElement('div');b.className='tbadge';b.textContent=tx('TESTVERSIE');document.body.appendChild(b);
setTimeout(()=>toast(tx('Testversie: je echte bewaarde nummers en wat de app leerde blijven onaangeroerd.')),1200);}
if(cur)mlCard();
window.__ml={ML,SUP:()=>SUP,GOLD:()=>GOLD,TRAIL:()=>TRAIL,mlStart,mlStop,si,parts};   // voor tests
})();
