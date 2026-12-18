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
 'De app mixt de nummers in elkaar zoals een dj: alles op hetzelfde tempo, op de tel, bij het begin van een nieuwe frase in de laatste ~40 seconden. Op iPhone kan een web-app het volume niet regelen: daar wordt het een strakke wissel op de tel.':['The app mixes tracks like a DJ: all at the same tempo, on the beat, at the start of a new phrase in the last ~40 seconds. On iPhone a web app cannot control volume: there it becomes a tight cut on the beat.','L’app enchaîne les morceaux comme un DJ : même tempo, sur le temps, au début d’une nouvelle phrase dans les ~40 dernières secondes. Sur iPhone, une web-app ne peut pas régler le volume : ce sera une coupe nette sur le temps.','Die App mischt die Titel wie ein DJ: gleiches Tempo, auf dem Beat, am Anfang einer neuen Phrase in den letzten ~40 Sekunden. Auf dem iPhone kann eine Web-App die Lautstärke nicht steuern: dort wird es ein harter Schnitt auf dem Beat.','La app mezcla las canciones como un DJ: mismo tempo, en el beat, al inicio de una nueva frase en los últimos ~40 segundos. En iPhone una web-app no puede controlar el volumen: allí será un corte limpio en el beat.','应用像 DJ 一样混音：统一速度、对拍、在最后约 40 秒的新乐句开头切入。iPhone 上网页应用无法控制音量：会在节拍上直接切换。'],
 'Tempo van de mix':['Mix tempo','Tempo du mix','Mix-Tempo','Tempo de la mezcla','混音速度'],
 'Automatisch mixen aan: {0} BPM':['Auto mix on: {0} BPM','Mix automatique activé : {0} BPM','Automatisch mixen an: {0} BPM','Mezcla automática activada: {0} BPM','自动混音已开启：{0} BPM'],
 'Automatisch mixen uit':['Auto mix off','Mix automatique désactivé','Automatisch mixen aus','Mezcla automática desactivada','自动混音已关闭']});

window.mixBox=()=>`<div class="box"><label style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="mx1" style="width:auto;flex:none" ${MX.on?'checked':''}> <span><b>${tx('Automatisch mixen')}</b><br><small>${tx('De app mixt de nummers in elkaar zoals een dj: alles op hetzelfde tempo, op de tel, bij het begin van een nieuwe frase in de laatste ~40 seconden. Op iPhone kan een web-app het volume niet regelen: daar wordt het een strakke wissel op de tel.')}</small></span></label>
 <div id="mxs" style="margin-top:10px;${MX.on?'':'display:none'}"><b>${tx('Tempo van de mix')}: <span id="mxv">${MX.bpm}</span> BPM</b><input type="range" id="mx2" min="80" max="180" step="1" value="${MX.bpm}" style="width:100%;margin-top:6px"></div></div>`;
window.mixWire=()=>{const c=$('mx1'),r=$('mx2');if(!c)return;
 c.onchange=()=>{MX.on=c.checked;localStorage.setItem('amix',MX.on?'1':'0');$('mxs').style.display=MX.on?'':'none';
   if(MX.on){setLock(MX.bpm);toast(tx('Automatisch mixen aan: {0} BPM',MX.bpm));}else{mixAbort();setLock(0);toast(tx('Automatisch mixen uit'));}mixRun();};
 r.oninput=()=>{$('mxv').textContent=r.value;};
 r.onchange=()=>{MX.bpm=+r.value;localStorage.setItem('amixbpm',MX.bpm);if(MX.on){mixAbort();setLock(MX.bpm);}};};

const lockB=()=>AU.lock||MX.bpm;
const rateFor=r=>lockRate(r);
const okBpm=r=>r&&r.bpm>0&&[r.bpm,r.bpm*2,r.bpm/2].some(c=>Math.abs(lockB()/c-1)<=.16);
// lengte van één tel van het slot, in seconden van het nummer zelf (bij snelheid rt)
const beatT=rt=>60/lockB()*rt;
function mixAbort(){const s=MX.s;MX.s=null;AU.mixIn=null;if(!s||!s.el)return;const e=s.el;if(e!==AU.el){try{e.pause();}catch(_){}e.muted=false;try{e.volume=VOL*VOL;}catch(_){}}
 if(s.o&&s.o===AU.el){s.o.muted=false;try{s.o.volume=VOL*VOL;}catch(_){}}}
window.mixAdopted=r=>{const s=MX.s;if(s&&s.r===r){s.done=1;MX.s=null;}};
// plan het volgende: alleen als de app het volgende nummer al gekozen heeft (NX) en het ook echt dat nummer zal nemen
function plan(){const o=AU.r,e=AU.el;if(!o||!e||!e.duration||!isFinite(e.duration)||e.paused||!cur||cur.key!==o.key)return null;
 if(AU.fwd&&AU.fwd.length)return null;if(AU.hold||AU.cm)return null;
 let n=NX;
 // nog geen volgend nummer gekozen (of graven na bewaren): het mixen kiest het nu zelf, langs dezelfde weg als de app
 if((!n||n.from!==o.key||!n.r||!hasStream(n.r))&&MX.pk!==o.key){MX.pk=o.key;const pl=pool().filter(r=>hasStream(r)&&r.key!==o.key);
   const x=mlNext(pl)||digNext(pl)||recNext(pl,o)||choose(pl,true,o);if(x&&x.key!==o.key){NX=n={r:x,from:o.key};dlog('mix kiest zelf: '+tname(x));}}
 if(!n||n.from!==o.key||!n.r||!hasStream(n.r)||n.r.key===o.key)return null;const i=n.r;
 const D=e.duration,t=e.currentTime,ro=e.playbackRate||1;
 if(okBpm(o)&&okBpm(i)&&o.beat0>=0){                  // op de tel
   const L=beatT(AU.rate||ro),b0=+o.beat0||0;let tb;
   if(VOLOK){const k=Math.floor((D-1-b0)/L/PH-FADE/PH);tb=b0+Math.max(0,k)*PH*L;}          // laatste frase waarna nog 32 tellen overgang passen
   else{const k=Math.round((D-35-b0)/L/PH);tb=b0+Math.max(1,k)*PH*L;if(tb>D-4)tb-=PH*L;while(tb<t+3&&tb+PH*L<D-4)tb+=PH*L;}  // iPhone: frase-begin het dichtst bij 35 s voor het einde
   if(tb<t+3)return null;
   const ri=rateFor(i),si=Math.max(0,+i.beat0||0);
   return {o,i,r:i,tb,ri,si,beat:1,L,el:AU.c};}
 if(VOLOK&&D>40){const tb=D-9;if(tb<t+3)return null;return {o,i,r:i,tb,ri:rateFor(i),si:0,beat:0,L:0,el:AU.c};}   // zonder bpm: zachte overgang van 8 s
 return null;}
function tick(){if(!MX.on){if(MX.s)mixAbort();return;}
 const e=AU.el,s=MX.s;
 if(s&&!s.done){
   if(AU.r===s.i&&AU.el===s.el)return;
   if(AU.r!==s.o||AU.el!==s.oe){mixAbort();return;}       // jij koos zelf iets anders of het nummer werd opnieuw geladen
   const o=e,ro=o.playbackRate||1,now=o.currentTime,left=(s.tb-now)/ro;   // seconden (echte tijd) tot het wisselpunt
   if(now<s.t0-1||(!s.started&&left<-.5)){dlog('mix: verspringen in het nummer, opnieuw plannen');mixAbort();return;}   // zelf verschoven
   s.t0=Math.max(s.t0,now);
   const x=s.el;
   if(!s.loaded&&left<28){s.loaded=1;x.muted=true;try{x.volume=VOLOK?0:1;}catch(_){}x.src=s.i.stream;x.preload='auto';x.load();
     try{x.preservesPitch=x.mozPreservesPitch=x.webkitPreservesPitch=true;}catch(_){}x.defaultPlaybackRate=x.playbackRate=s.ri;}
   const want=s.si+(now-s.tb)/ro*s.ri;                    // waar het volgende nu zou moeten zitten (sec van dat nummer)
   if(!s.started&&left<PRE+.15){s.started=1;AU.tp=performance.now();x.muted=true;try{x.currentTime=Math.max(0,want);}catch(_){}x.playbackRate=s.ri;x.play().catch(()=>{});
     s.st=performance.now();dlog('mix: volgende start gedempt @'+now.toFixed(1)+' wissel @'+s.tb.toFixed(1));}
   if(s.started&&!x.paused){
     // iOS speelt soms maar één element tegelijk: viel het huidige stil, dan meteen wisselen
     if(o.paused&&performance.now()-s.st<1500){dlog('mix: maar één tegelijk, meteen wisselen');x.muted=false;try{x.volume=VOL*VOL;}catch(_){}hand(s);return;}
     const err=x.currentTime-Math.max(0,want);
     if(left>0.05){if(Math.abs(err)>.08&&want>0)try{x.currentTime=want;}catch(_){}}           // gedempt: gewoon juist zetten
     else x.playbackRate=s.ri*(1-Math.max(-.015,Math.min(.015,err*.6)));                         // hoorbaar: zacht bijsturen zoals een dj
     if(left<=0){
       if(!VOLOK){x.muted=false;o.muted=true;hand(s);return;}                                      // iPhone: wissel op de tel
       if(x.muted){x.muted=false;}
       const p=s.beat?Math.min(1,(-left*ro)/(FADE*beatT(ro))):Math.min(1,-left/8);
       const gi=Math.sin(Math.min(1,p/.5)*Math.PI/2),go=Math.cos(Math.max(0,Math.min(1,(p-.5)/.5))*Math.PI/2),v=VOL*VOL;
       try{x.volume=v*gi;o.volume=v*go;}catch(_){}
       if(p>=1){hand(s);return;}}}
   return;}
 if(MX.s&&MX.s.done)MX.s=null;
 if(!AU.want||!e||e.paused)return;
 if(e.duration&&e.duration-e.currentTime<45&&!MX.s){const p=plan();if(p){p.oe=e;p.t0=e.currentTime;MX.s=p;dlog('mix gepland: '+(p.beat?'op de tel':'zacht')+' @'+p.tb.toFixed(1)+'/'+e.duration.toFixed(0)+' over '+Math.round((p.tb-e.currentTime)/(e.playbackRate||1))+' s');}}}
function hand(s){s.done=1;const x=s.el,o=s.o;AU.mixIn={key:s.i.key,el:x};AU.tp=performance.now();MX.s=null;
 try{autoNext(true,false);}catch(e){dlog('mix fout: '+e.message);}
 // de kaart laadt soms pas een tel later (render): auLoad neemt dan het mengelement over. Gebeurt dat niet, opruimen.
 setTimeout(()=>{if(AU.mixIn){AU.mixIn=null;dlog('mix: app koos iets anders, gewoon verder');}
   if(AU.key!==s.i.key||AU.el!==x){try{if(x!==AU.el){x.pause();x.muted=false;}}catch(_){}}
   try{if(o&&o!==AU.el){o.pause();o.muted=false;o.volume=VOL*VOL;}}catch(_){}},1500);}
function mixRun(){clearInterval(MX.iv);if(MX.on)MX.iv=setInterval(tick,40);}
window.mixAbort=mixAbort;window.mixRun=mixRun;window.mixPlan=plan;
if(MX.on&&!AU.lock)setLock(MX.bpm);
mixRun();
// het nummer eindigt voor de wissel (bv. scheef gemeten): de app neemt het mengelement over als het al speelt
})();
