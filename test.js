/* Bassment testversie: alleen geladen met ?test in de link of het vakje Testversie in Instellingen (zie TEST in index.html).
   Hier komen nieuwe ideeën eerst. Alles wat hier bewaard wordt staat onder 't:' in localStorage: je echte gegevens blijven onaangeroerd.
   Wat goed werkt, gaat (met akkoord) naar meer.js of index.html in de gewone versie. */

/* Automatisch mixen (v109): zoals een dj. Alle nummers op hetzelfde tempo (het BPM-slot = de schuif), het volgende nummer
   start op de tel, op het begin van een frase (32 tellen) in de laatste ~40 s, met zijn eigen begin (eerste tel) zodat na
   32 tellen zijn tweede frase (vaak de drop) binnenkomt. Het volgende nummer speelt op het derde element AU.c: eerst
   gedempt (fase gelijkzetten), dan hoorbaar. Kan de browser het volume regelen (pc, Android): zachte overgang over 32 tellen.
   Op iPhone kan een web-app het volume niet regelen: daar een strakke wissel op de tel (cut). Daarna neemt auLoad het
   derde element over zonder herladen (AU.mixIn). Geen galm/filters: Bandcamp laat geen geluidsbewerking toe (geen CORS). */
(()=>{
const MX={on:localStorage.getItem('amix')==='1',bpm:+localStorage.getItem('amixbpm')||124,s:null,iv:0};window.MX=MX;
const VOLOK=(()=>{try{const a=new Audio();a.volume=.5;return Math.abs(a.volume-.5)<.01;}catch(e){return false;}})();
const PH=32,FADE=32,PRE=1.6;              // frase = 32 tellen, overgang 32 tellen, 1,6 s gedempt vooraf
Object.assign(TR,{
 'Automatisch mixen':['Auto mix','Mix automatique','Automatisch mixen','Mezcla automática','自动混音'],
 'De app mixt de nummers in elkaar zoals een dj: alles op hetzelfde tempo en op de tel. Het nieuwe nummer komt rustig binnen zonder bas; op de drop komt de bas erin en verdwijnt het oude nummer met galm en echo. Die effecten werken bij Internet Archive en Audius; Bandcamp laat geen bewerking toe, daar wordt het een gewone overgang (op iPhone een wissel op de tel).':['The app mixes tracks like a DJ: same tempo, on the beat. The new track comes in calmly without bass; at the drop the bass comes in and the old track fades away with reverb and echo. These effects work with Internet Archive and Audius; Bandcamp does not allow processing, there it is a plain transition (on iPhone a cut on the beat).','L’app enchaîne les morceaux comme un DJ : même tempo, sur le temps. Le nouveau morceau arrive doucement sans basses ; au drop les basses arrivent et l’ancien morceau disparaît avec réverb et écho. Ces effets fonctionnent avec Internet Archive et Audius ; Bandcamp n’autorise pas le traitement, ce sera une transition simple (sur iPhone une coupe sur le temps).','Die App mischt die Titel wie ein DJ: gleiches Tempo, auf dem Beat. Der neue Titel kommt ruhig ohne Bass herein; beim Drop kommt der Bass und der alte Titel verschwindet mit Hall und Echo. Diese Effekte funktionieren mit Internet Archive und Audius; Bandcamp erlaubt keine Bearbeitung, dort gibt es einen einfachen Übergang (auf dem iPhone einen Schnitt auf dem Beat).','La app mezcla las canciones como un DJ: mismo tempo, en el beat. La nueva canción entra suave sin graves; en el drop entran los graves y la anterior desaparece con reverb y eco. Estos efectos funcionan con Internet Archive y Audius; Bandcamp no permite procesar el audio, allí será una transición simple (en iPhone un corte en el beat).','应用像 DJ 一样混音：统一速度、对拍。新曲目先无低音平稳进入；到 drop 时低音进入，旧曲目带着混响和回声淡出。这些效果适用于 Internet Archive 和 Audius；Bandcamp 不允许处理音频，那里是普通过渡（iPhone 上在节拍上切换）。'],
 'Komt eraan in de mix':['Coming up in the mix','Arrive dans le mix','Kommt in den Mix','Llega a la mezcla','即将混入'],
 'In de mix':['In the mix','Dans le mix','Im Mix','En la mezcla','混音中'],
 'over {0} s':['in {0} s','dans {0} s','in {0} s','en {0} s','{0} 秒后'],
 'drop over {0} tellen':['drop in {0} beats','drop dans {0} temps','Drop in {0} Schlägen','drop en {0} tiempos','{0} 拍后 drop'],
 'Drop!':['Drop!','Drop !','Drop!','¡Drop!','Drop!'],
 'Tempo van de mix':['Mix tempo','Tempo du mix','Mix-Tempo','Tempo de la mezcla','混音速度'],
 'Automatisch mixen aan: {0} BPM':['Auto mix on: {0} BPM','Mix automatique activé : {0} BPM','Automatisch mixen an: {0} BPM','Mezcla automática activada: {0} BPM','自动混音已开启：{0} BPM'],
 'Automatisch mixen uit':['Auto mix off','Mix automatique désactivé','Automatisch mixen aus','Mezcla automática desactivada','自动混音已关闭']});

window.mixBox=()=>`<div class="box"><label style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="mx1" style="width:auto;flex:none" ${MX.on?'checked':''}> <span><b>${tx('Automatisch mixen')}</b><br><small>${tx('De app mixt de nummers in elkaar zoals een dj: alles op hetzelfde tempo en op de tel. Het nieuwe nummer komt rustig binnen zonder bas; op de drop komt de bas erin en verdwijnt het oude nummer met galm en echo. Die effecten werken bij Internet Archive en Audius; Bandcamp laat geen bewerking toe, daar wordt het een gewone overgang (op iPhone een wissel op de tel).')}</small></span></label>
 <div id="mxs" style="margin-top:10px;${MX.on?'':'display:none'}"><b>${tx('Tempo van de mix')}: <span id="mxv">${MX.bpm}</span> BPM</b><input type="range" id="mx2" min="80" max="180" step="1" value="${MX.bpm}" style="width:100%;margin-top:6px"></div></div>`;
window.mixWire=()=>{const c=$('mx1'),r=$('mx2');if(!c)return;
 c.onchange=()=>{MX.on=c.checked;localStorage.setItem('amix',MX.on?'1':'0');$('mxs').style.display=MX.on?'':'none';
   NX=null;try{nxPlan();}catch(_){}
   if(MX.on){setLock(MX.bpm);toast(tx('Automatisch mixen aan: {0} BPM',MX.bpm));}else{mixAbort();setLock(0);toast(tx('Automatisch mixen uit'));}mixRun();};
 r.oninput=()=>{$('mxv').textContent=r.value;};
 r.onchange=()=>{MX.bpm=+r.value;localStorage.setItem('amixbpm',MX.bpm);if(MX.on){mixAbort();setLock(MX.bpm);NX=null;try{nxPlan();}catch(_){}}};};

const lockB=()=>AU.lock||MX.bpm;
const rateFor=r=>lockRate(r);
const okBpm=r=>r&&r.bpm>0&&[r.bpm,r.bpm*2,r.bpm/2].some(c=>Math.abs(lockB()/c-1)<=.16);
// lengte van één tel van het slot, in seconden van het nummer zelf (bij snelheid rt)
const beatT=rt=>60/lockB()*rt;
const IN=16,SW=32,OUT=8;                  // tellen: nieuw nummer zacht binnen (0-16), baswissel op de drop (32), oud nummer weg met galm (32-40)

/* ---- Eigen effecten (WebAudio): galm, echo op de tel, bas-/hoog-EQ en filters. Alleen voor bronnen die bewerken
   toelaten (Internet Archive, Audius); Bandcamp verbiedt het (geen CORS), daar blijft het een gewone mix. ---- */
MX.nocors={};
const DECKS=()=>[AU.d,AU.e];
const isDeck=el=>el===AU.d||el===AU.e;
const hostOf=u=>((u||'').match(/^https?:\/\/([^/]+)/)||[])[1]||'';
MX.corsRe=/(^|\.)archive\.org$|audius\.co$/;
const corsOk=u=>MX.corsRe.test(hostOf(u))&&!MX.nocors[hostOf(u)];
function fxGraph(){if(MX.g)return MX.g;const c=AU.det;if(!c||!c.createConvolver)return null;
 // master: zachte compressor, wat luider, en een begrenzer zodat twee nummers samen nooit kraken
 const cp=c.createDynamicsCompressor(),mk=c.createGain(),lim=c.createDynamicsCompressor();
 cp.threshold.value=-18;cp.knee.value=12;cp.ratio.value=3;cp.attack.value=.005;cp.release.value=.2;mk.gain.value=1.45;
 lim.threshold.value=-1.5;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.001;lim.release.value=.08;
 cp.connect(mk);mk.connect(lim);lim.connect(c.destination);
 // galm: zelfgemaakte 'zaal' van 2,6 s (ruis die uitdooft, links en rechts verschillend, hoog dooft sneller), zonder bas
 const n=Math.floor(c.sampleRate*2.6),ir=c.createBuffer(2,n,c.sampleRate);
 for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let lp=0;for(let k=0;k<n;k++){const t=k/c.sampleRate,w=Math.random()*2-1;lp+=(w-lp)*(0.6-0.45*Math.min(1,t/2.6));d[k]=lp*Math.pow(1-t/2.6,2.6)*(t<.02?t/.02:1);}}
 const vhp=c.createBiquadFilter(),conv=c.createConvolver(),vout=c.createGain();vhp.type='highpass';vhp.frequency.value=350;conv.buffer=ir;vout.gain.value=.6;
 vhp.connect(conv);conv.connect(vout);vout.connect(cp);
 // echo op de tel (3/4 tel), elke herhaling dunner en donkerder, zonder bas
 const ehp=c.createBiquadFilter(),dl=c.createDelay(2),fb=c.createGain(),ft=c.createBiquadFilter(),fh=c.createBiquadFilter(),eout=c.createGain();
 ehp.type='highpass';ehp.frequency.value=300;ft.type='lowpass';ft.frequency.value=3500;fh.type='highpass';fh.frequency.value=250;fb.gain.value=.52;eout.gain.value=1;
 ehp.connect(dl);dl.connect(ft);ft.connect(fh);fh.connect(fb);fb.connect(dl);dl.connect(eout);eout.connect(cp);eout.connect(vhp);
 return MX.g={c,vin:vhp,ein:ehp,dl,master:cp};}
function chain(el){if(el._fx)return el._fx;const g=fxGraph();if(!g)return null;const c=g.c;
 let src;try{src=c.createMediaElementSource(el);}catch(e){dlog('effecten: '+e.message);return null;}
 const f=(t,fr)=>{const b=c.createBiquadFilter();b.type=t;b.frequency.value=fr;return b;};
 const ls=f('lowshelf',200),hs=f('highshelf',5000),hp=f('highpass',20),lp=f('lowpass',20000),dry=c.createGain(),out=c.createGain(),send=c.createGain(),esend=c.createGain();
 hp.Q.value=lp.Q.value=.75;send.gain.value=0;esend.gain.value=0;out.gain.value=VOL*VOL;
 src.connect(ls);ls.connect(hs);hs.connect(hp);hp.connect(lp);lp.connect(dry);dry.connect(out);out.connect(g.master);
 lp.connect(send);send.connect(g.vin);lp.connect(esend);esend.connect(g.ein);
 return el._fx={ls,hs,hp,lp,dry,out,send,esend};}
function fx(el,v,tc){const x=el&&el._fx;if(!x)return;const c=MX.g.c,t=c.currentTime;tc=tc||.06;
 const st=(p,val)=>{try{p.setTargetAtTime(val,t,tc);}catch(e){}};
 if('bass' in v)st(x.ls.gain,v.bass);if('high' in v)st(x.hs.gain,v.high);if('hp' in v)st(x.hp.frequency,v.hp);if('lp' in v)st(x.lp.frequency,v.lp);
 if('dry' in v)st(x.dry.gain,v.dry);if('send' in v)st(x.send.gain,v.send);if('echo' in v)st(x.esend.gain,v.echo);st(x.out.gain,VOL*VOL);}
const NEUTRAL={bass:0,high:0,hp:20,lp:20000,dry:1,send:0,echo:0};
const fxReady=()=>!!(AU.det&&AU.det.state==='running'&&fxGraph());
// gewoon nummer laden: kan de bron bewerkt worden, dan op een speler met effecten (zodat het straks met galm kan uitlopen)
window.mixLoad=(r,plain)=>{if(!MX.on||!r||!corsOk(r.stream)||(!VOLOK&&document.hidden)||!fxReady())return false;
 const el=AU.el&&isDeck(AU.el)&&AU.el===AU.d?AU.e:AU.d;if(!chain(el))return false;
 DECKS().forEach(x=>{if(x!==el)try{x.pause();}catch(_){}});
 AU.el=el;el.muted=false;el.volume=1;fx(el,NEUTRAL,.01);el.src=r.stream;el.load();
 el.onerror=()=>{if(AU.key!==r.key||AU.el!==el)return;MX.nocors[hostOf(r.stream)]=1;dlog('effecten: bron weigert, gewoon spelen');plain();};
 if(AU.want)el.play().catch(()=>{});return true;};
// mixbaar = bron die bewerken toelaat (Internet Archive, Audius) en een gemeten tempo dat het slot haalt
window.mixOk=r=>!!(r&&corsOk(r.stream)&&r.bpm>0&&okBpm(r));
/* Waar zit de drop? Het begin van het nieuwe nummer (±1,2 MB) wordt gedecodeerd; per blok van 16 tellen meten we de
   basenergie. De drop = het eerste blok dat duidelijk luider is dan wat ervoor kwam. Zo start het nieuwe nummer op het
   juiste stuk: zijn drop valt precies op het moment dat het oude nummer weggaat. */
MX.an={};
function analyze(r){if(MX.an[r.key]!==undefined||MX.busy)return;MX.an[r.key]=null;MX.busy=1;const c=AU.det,t0=performance.now();
 const done=v=>{MX.an[r.key]=v;MX.busy=0;dlog('drop '+(v&&v.drop!=null?'gevonden op '+v.drop.toFixed(1)+' s':'niet gevonden')+' ('+Math.round(performance.now()-t0)+' ms): '+tname(r));};
 fetch(r.stream,{headers:{Range:'bytes=0-1250000'}}).then(x=>x.arrayBuffer()).then(buf=>new Promise((ok,no)=>{const p=c.decodeAudioData(buf,ok,no);if(p&&p.then)p.then(ok,no);}))
 .then(ab=>{const sr=ab.sampleRate,L=ab.getChannelData(0),R2=ab.numberOfChannels>1?ab.getChannelData(1):L,n=L.length,bt=60/r.bpm,b0=Math.max(0,+r.beat0||0),bl=16*bt;
   const a=Math.exp(-2*Math.PI*160/sr);let y=0;const E=[];let k=0,acc=0,cnt=0,edge=Math.floor((b0+bl)*sr);
   for(let i=Math.floor(b0*sr);i<n;i++){const v=(L[i]+R2[i])*.5;y=a*y+(1-a)*v;acc+=y*y;cnt++;if(i>=edge){E.push(acc/cnt);acc=0;cnt=0;k++;edge=Math.floor((b0+(k+1)*bl)*sr);}}
   if(E.length<3)return done({drop:null});const mx=Math.max(...E);let d=-1;
   for(let i=2;i<E.length;i++){const prev=Math.max(E[i-1],E[i-2]);if(E[i]>=.72*mx&&E[i]>=1.6*prev){d=i;break;}}
   if(d<0){let best=1.45,bi=-1;for(let i=1;i<E.length;i++){const q=E[i]/(E[i-1]+1e-9);if(q>best&&E[i]>.5*mx){best=q;bi=i;}}d=bi;}
   done({drop:d>0?b0+d*bl:null});})
 .catch(e=>done({drop:null,err:String(e&&e.name||e)}));}
window.mixKeep=el=>!!(MX.tail&&MX.tail.el===el);   // het oude nummer loopt nog uit met galm: niet meteen stilzetten
// iPhone vergrendeld: loopt het geluid via effecten en zet de gsm die stil, dan gewoon verder op de gewone speler
function deckGuard(){const el=AU.el;if(!document.hidden||!isDeck(el)||el.paused||!AU.det||AU.det.state==='running'||AU.call||AU.cm)return;
 if(typeof asBusy==='function'&&asBusy())return;const r=AU.r,t=el.currentTime;if(!r)return;dlog('effecten vallen stil (vergrendeld): gewone speler');
 AU.tp=performance.now();const b=AU.b;b.src=r.stream;b.load();const go=()=>{b.removeEventListener('loadedmetadata',go);try{b.currentTime=t;}catch(_){}
   b.play().then(()=>dlog('verder op gewone speler')).catch(e=>dlog('gewone speler: '+(e&&e.name||e)));};b.addEventListener('loadedmetadata',go);
 AU.el=b;try{el.pause();}catch(_){}}

function mixAbort(){const s=MX.s;MX.s=null;AU.mixIn=null;if(!s||!s.el)return;const e=s.el;if(e!==AU.el){try{e.pause();}catch(_){}e.muted=false;try{e.volume=VOL*VOL;}catch(_){}}
 if(s.o&&s.o===AU.el){s.o.muted=false;try{if(!isDeck(s.o))s.o.volume=VOL*VOL;}catch(_){}fx(s.o,NEUTRAL,.3);}}
window.mixAdopted=r=>{const s=MX.s;if(s&&s.r===r){s.done=1;MX.s=null;}};
// plan het volgende nummer en het wisselpunt (begin van een frase)
function plan(){const o=AU.r,e=AU.el;if(!o||!e||!e.duration||!isFinite(e.duration)||e.paused||!cur||cur.key!==o.key)return null;
 if(AU.fwd&&AU.fwd.length)return null;if(AU.hold||AU.cm)return null;
 let n=NX;
 // nog geen volgend nummer gekozen (of graven na bewaren): het mixen kiest het nu zelf, langs dezelfde weg als de app
 if((!n||n.from!==o.key||!n.r||!hasStream(n.r))&&MX.pk!==o.key){MX.pk=o.key;const pl=pool().filter(r=>hasStream(r)&&r.key!==o.key);
   const x=mlNext(pl)||digNext(pl)||recNext(pl,o)||choose(pl,true,o);if(x&&x.key!==o.key){NX=n={r:x,from:o.key};dlog('mix kiest zelf: '+tname(x));}}
 if(!n||n.from!==o.key||!n.r||!hasStream(n.r)||n.r.key===o.key)return null;const i=n.r;
 const D=e.duration,t=e.currentTime,ro=e.playbackRate||1;
 const fO=isDeck(e)&&!!e._fx,fI=corsOk(i.stream)&&(VOLOK||!document.hidden)&&fxReady();
 const el=fI?(e===AU.d?AU.e:AU.d):AU.c;if(fI&&!chain(el))return null;
 if(okBpm(o)&&okBpm(i)&&o.beat0>=0){                  // op de tel
   const L=beatT(AU.rate||ro),b0=+o.beat0||0,ph=PH*L;
   const lg=fI||fO;let IN_=lg?32:IN,SW_=lg?64:SW,si=Math.max(0,+i.beat0||0);
   const ri=rateFor(i),Lb=60/lockB()*ri;               // één tel van het slot in seconden van het nieuwe nummer
   if(fI){const A=MX.an[i.key];if(A===undefined){analyze(i);return null;}if(A===null)return null;   // even wachten tot de drop gevonden is
     if(A.drop!=null){for(const S of [64,32,16]){if(A.drop-S*Lb>=-.01){SW_=S;IN_=S/2;si=Math.max(0,A.drop-S*Lb);break;}}}}
   const cut=!VOLOK&&!fO;                              // iPhone en het oude nummer kan niet zacht weg: wissel op de drop
   const need=(cut?SW_:(fO?SW_+OUT:SW_))*L;               // hoeveel tijd de overgang nodig heeft
   let tb=b0+Math.floor((D-.6-need-b0)/ph)*ph;        // laatste frase-begin waarna de hele overgang nog past
   if(!fI&&!fO&&!VOLOK){const k=Math.round((D-35-b0)/ph);tb=b0+Math.max(1,k)*ph;if(tb>D-4)tb-=ph;while(tb<t+3&&tb+ph<D-4)tb+=ph;}  // iPhone zonder effecten: harde wissel, frase het dichtst bij 35 s voor het einde
   if(tb<t+3)return null;
   return {o,i,r:i,tb,ri,si,beat:1,L,el,fI,fO,cut,IN:IN_,SW:SW_};}
 if(VOLOK&&D>40){const tb=D-9;if(tb<t+3)return null;return {o,i,r:i,tb,ri:rateFor(i),si:0,beat:0,L:0,el:AU.c,fI:false,fO,cut:false,IN,SW};}   // zonder bpm: zachte overgang van 8 s
 return null;}
const sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const lin=(a,b,x)=>a+(b-a)*Math.max(0,Math.min(1,x));
function tick(){deckGuard();if(!MX.on){if(MX.s)mixAbort();banner(null);return;}
 const e=AU.el,s=MX.s;banner(s&&!s.done?s:null);
 if(NX&&NX.r&&mixOk(NX.r)&&MX.an[NX.r.key]===undefined&&AU.det)analyze(NX.r);   // drop van het volgende nummer alvast zoeken
 if(MX.tail){const T=MX.tail;if(performance.now()>T.end||T.el===AU.el){if(T.el!==AU.el){try{T.el.pause();}catch(_){}fx(T.el,NEUTRAL,.01);}MX.tail=null;}}
 if(s&&!s.done){
   if(AU.r===s.i&&AU.el===s.el)return;
   if(AU.r!==s.o||AU.el!==s.oe){mixAbort();return;}       // jij koos zelf iets anders of het nummer werd opnieuw geladen
   const o=e,ro=o.playbackRate||1,now=o.currentTime,left=(s.tb-now)/ro;   // seconden (echte tijd) tot het wisselpunt
   if(now<s.t0-1||(!s.started&&left<-.5)){dlog('mix: verspringen in het nummer, opnieuw plannen');mixAbort();return;}   // zelf verschoven
   s.t0=Math.max(s.t0,now);
   const x=s.el;
   if(!s.loaded&&left<28){s.loaded=1;x.muted=!s.fI;try{x.volume=s.fI?1:(VOLOK?0:1);}catch(_){}if(s.fI)fx(x,{bass:-30,high:-8,hp:20,lp:20000,dry:0,send:0},.01);
     x.src=s.i.stream;x.preload='auto';x.load();
     x.onerror=()=>{if(MX.s===s){if(s.fI)MX.nocors[hostOf(s.i.stream)]=1;dlog('mix: volgende laadt niet');mixAbort();}};
     try{x.preservesPitch=x.mozPreservesPitch=x.webkitPreservesPitch=true;}catch(_){}x.defaultPlaybackRate=x.playbackRate=s.ri;}
   const want=s.si+(now-s.tb)/ro*s.ri;                    // waar het volgende nu zou moeten zitten (sec van dat nummer)
   if(!s.started&&left<PRE+.15&&want>=-.03){   // start pas als het nieuwe nummer echt op die plek kan zitten (niet vóór zijn begin)
s.started=1;AU.tp=performance.now();x.muted=!s.fI;try{x.currentTime=Math.max(0,want);}catch(_){}x.playbackRate=s.ri;x.play().catch(()=>{});
     s.st=performance.now();dlog('mix: volgende start stil @'+now.toFixed(1)+' wissel @'+s.tb.toFixed(1)+(s.fI?' (effecten in)':'')+(s.fO?' (effecten uit)':''));}
   if(s.started&&!x.paused){
     // iOS speelt soms maar één element tegelijk: viel het huidige stil, dan meteen wisselen
     if(o.paused&&performance.now()-s.st<1500){dlog('mix: maar één tegelijk, meteen wisselen');x.muted=false;try{x.volume=VOL*VOL;}catch(_){}fx(x,NEUTRAL,.05);hand(s,false);return;}
     const err=x.currentTime-Math.max(0,want);
     const quiet=left>0.05||(s.fI&&(now-s.tb)/s.L<2)||(!s.fI&&!VOLOK&&left>-.05);   // nog (bijna) niet te horen
     if(quiet||Math.abs(err)>.25){if(Math.abs(err)>.06&&want>0)try{x.currentTime=want;}catch(_){}}           // nog stil of te ver ernaast: juist zetten
     else x.playbackRate=s.ri*(1-Math.max(-.015,Math.min(.015,err*.6)));                         // hoorbaar: zacht bijsturen zoals een dj
     if(left<=0){
       const v=VOL*VOL;
       if(!s.beat){const p=Math.min(1,-left/8);x.muted=false;try{x.volume=v*Math.sin(p*Math.PI/2);o.volume=v*Math.cos(p*Math.PI/2);}catch(_){}if(p>=1)hand(s,false);return;}
       const b=(now-s.tb)/s.L,IN=s.IN,SW=s.SW;          // tellen sinds het wisselpunt
       // het nieuwe nummer: zacht binnen zonder bas (en wat minder hoog), op de drop komt de bas erin
       if(s.fI)fx(x,{dry:Math.sin(Math.min(1,b/IN)*Math.PI/2),bass:b<SW-.25?-30:0,high:lin(-6,0,b/IN)},b>=SW-.5&&b<SW+.5?.015:.08);
       else if(VOLOK){x.muted=false;try{x.volume=v*Math.sin(Math.min(1,b/IN)*Math.PI/2);}catch(_){}}
       else if(b>=SW-.02){x.muted=false;}
       // het oude nummer: tot de drop zakken bas en laag stilaan en komt er wat galm bij; net voor de drop gaat de laatste
       // tel in de echo (echo-worp), op de drop is de bas weg en verdwijnt het met galm, echo en filters
       if(s.fO){const q=(b-SW)/OUT;
         fx(o,{bass:b<SW-.25?lin(0,-6,(b-SW+8)/8):-40,hp:b<SW?lin(20,110,(b-SW+8)/8):lin(110,900,q),lp:b<SW?20000:lin(20000,3000,q),high:b<SW?0:lin(0,-10,q),
           dry:b<SW?1:Math.cos(Math.min(1,q)*Math.PI/2),send:b<SW-4?0:(b<SW?lin(0,.35,(b-SW+4)/4):lin(.35,.6,q)),echo:b>=SW-1&&b<SW+1?1:0},b>=SW-1.5&&b<SW+1.5?.015:.08);
         try{MX.g.dl.delayTime.setTargetAtTime(Math.min(1.9,s.L/ro*.75),MX.g.c.currentTime,.05);}catch(_){}
         if(b>=SW+OUT){hand(s,true);return;}}
       else if(VOLOK){try{o.volume=v*Math.cos(Math.max(0,Math.min(1,(b-(SW-IN))/IN))*Math.PI/2);}catch(_){}if(b>=SW){hand(s,false);return;}}
       else if(b>=SW-.02){o.muted=true;hand(s,false);return;}}}       // iPhone: oud nummer stopt precies op de drop
   return;}
 if(MX.s&&MX.s.done)MX.s=null;
 if(isDeck(e)&&!MX.s)fx(e,{},.1);                         // volume bijhouden
 if(!AU.want||!e||e.paused)return;
 if(e.duration&&e.duration-e.currentTime<75&&!MX.s){const p=plan();if(p){p.oe=e;p.t0=e.currentTime;MX.s=p;dlog('mix gepland: '+(p.beat?'op de tel':'zacht')+(p.fI||p.fO?' met effecten':'')+' @'+p.tb.toFixed(1)+'/'+e.duration.toFixed(0)+' over '+Math.round((p.tb-e.currentTime)/(e.playbackRate||1))+' s');}}}
// balk onderaan: welk nummer er binnenkomt en hoe lang nog tot de drop
function banner(s){let el=document.getElementById('mxBan');
 if(!s||!s.loaded||document.body.classList.contains('tv')){if(el)el.style.display='none';return;}
 if(!el){el=document.createElement('div');el.id='mxBan';el.style.cssText='position:fixed;left:8px;right:8px;bottom:calc(var(--SAB,0px) + 74px);z-index:60;background:#111;color:#c6ff3d;border:2px solid #c6ff3d;font:600 12px/1.25 var(--mono,monospace);padding:7px 9px;display:flex;gap:9px;align-items:center;pointer-events:none;max-width:560px;margin:0 auto';document.body.appendChild(el);}
 const o=AU.el,ro=o.playbackRate||1,b=(o.currentTime-s.tb)/s.L,r=s.i;
 const head=b<0?tx('Komt eraan in de mix'):tx('In de mix'),tail=b<0?tx('over {0} s',Math.max(0,Math.ceil((s.tb-o.currentTime)/ro))):(b<s.SW?tx('drop over {0} tellen',Math.ceil(s.SW-b)):tx('Drop!'));
 const key=r.key+head+tail;if(el._k!==key){el._k=key;el.innerHTML=(r.cover?`<img src="${esc(r.cover)}" style="width:34px;height:34px;object-fit:cover;flex:none">`:'')+
   `<span style="flex:1;min-width:0"><span style="text-transform:uppercase;letter-spacing:.06em">${esc(head)} · ${esc(tail)}</span><br><span style="color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block">${esc(tname(r))} · ${esc(r.artist||'')}</span></span>`;}
 el.style.display='flex';}
function hand(s,tail){s.done=1;const x=s.el,o=s.o;AU.mixIn={key:s.i.key,el:x};AU.tp=performance.now();MX.s=null;
 if(tail)MX.tail={el:o,end:performance.now()+400};          // de galm rinkelt in de effecten zelf verder uit
 try{autoNext(true,false);}catch(e){dlog('mix fout: '+e.message);}
 // de kaart laadt soms pas een tel later (render): auLoad neemt dan het mengelement over. Gebeurt dat niet, opruimen.
 setTimeout(()=>{if(AU.mixIn){AU.mixIn=null;dlog('mix: app koos iets anders, gewoon verder');}
   if(AU.key!==s.i.key||AU.el!==x){try{if(x!==AU.el){x.pause();x.muted=false;}}catch(_){}}
   try{if(o&&o!==AU.el){o.pause();o.muted=false;if(!isDeck(o))o.volume=VOL*VOL;fx(o,NEUTRAL,.01);}}catch(_){}},1500);}
function mixRun(){clearInterval(MX.iv);if(MX.on)MX.iv=setInterval(tick,40);}
window.mixAbort=mixAbort;window.mixRun=mixRun;window.mixPlan=plan;
if(MX.on&&!AU.lock)setLock(MX.bpm);
window.mixFx=fx;window.mixChain=chain;window.mixG=()=>MX.g;
mixRun();
// het nummer eindigt voor de wissel (bv. scheef gemeten): de app neemt het mengelement over als het al speelt
})();

/* Lang duwen op 'volgende' (CarPlay, vergrendelscherm, beginscherm, oortjes): een web-app krijgt daar geen eigen melding van.
   De iPhone spoelt dan zelf vooruit: sneller afspelen of telkens een stapje vooruit. De app herkent dat en maakt er één sprong
   van 30 s van (elke 2 s dat je blijft duwen nog eens 30 s). ONGETEST op echte iPhone/CarPlay: zie het logboek ('lang duwen'). */
(()=>{const H={t:0,lt:0,lp:0};
const jump=(el,from,why)=>{const now=performance.now();if(now-H.t<2000)return;H.t=now;
  const d=isFinite(el.duration)?el.duration:1e9,to=Math.min(from+30,d-3);if(!(to>from))return;
  AU.seekT=now;AU.tp=now;try{el.currentTime=to;}catch(e){}dlog('lang duwen: 30 s verder ('+why+')');try{msState();}catch(e){}};
[AU.a,AU.b,AU.c,AU.d,AU.e].forEach(el=>{
  el.addEventListener('timeupdate',()=>{if(el===AU.el&&!el.seeking){H.lt=el.currentTime;H.lp=performance.now();}});
  // de iPhone speelt sneller af zolang je duwt: terug naar het gewone tempo en één sprong
  el.addEventListener('ratechange',()=>{if(el!==AU.el||AU.gl)return;const now=performance.now();if(now-(AU.rateT||0)<2500)return;
    const r=el.playbackRate,base=AU.rate||1;if(Math.abs(r-base)<.3)return;try{el.playbackRate=base;}catch(e){}
    if(r>base)jump(el,el.currentTime,'snel vooruit');});
  // of de iPhone springt telkens een stukje vooruit (alleen als de app niet open is: in de app spoel je zelf)
  el.addEventListener('seeking',()=>{if(el!==AU.el||!document.hidden)return;const now=performance.now();
    if(now-(AU.seekT||0)<1500||now-(AU.tp||0)<1500||now-H.t<2000)return;
    const d=el.currentTime-H.lt;if(d>.5&&d<15&&now-H.lp<3000)jump(el,H.lt,'stapjes vooruit');});
});})();
