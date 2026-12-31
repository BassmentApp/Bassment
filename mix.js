/* Bassment: automatisch mixen en lang duwen op 'volgende' (v120: uit de testversie naar de gewone versie, altijd geladen).
   Werd gebouwd in test.js (v109–v119); geschiedenis staat in CLAUDE.md onder Testversie. */

/* Automatisch mixen (v109): zoals een dj. Alle nummers op hetzelfde tempo (het BPM-slot = de schuif), het volgende nummer
   start op de tel, op het begin van een frase (32 tellen) in de laatste ~40 s, met zijn eigen begin (eerste tel) zodat na
   32 tellen zijn tweede frase (vaak de drop) binnenkomt. Het volgende nummer speelt op het derde element AU.c: eerst
   gedempt (fase gelijkzetten), dan hoorbaar. Kan de browser het volume regelen (pc, Android): zachte overgang over 32 tellen.
   Op iPhone kan een web-app het volume niet regelen: daar een strakke wissel op de tel (cut). Daarna neemt auLoad het
   derde element over zonder herladen (AU.mixIn). Geen galm/filters: Bandcamp laat geen geluidsbewerking toe (geen CORS). */
(()=>{
const MX={on:localStorage.getItem('amix')==='1',bpm:+localStorage.getItem('amixbpm')||124,s:null,iv:0};window.MX=MX;
const RB=typeof TEST!=='undefined'&&!!TEST;MX.RB=RB;   // testversie (v121): vaste beatgrid zoals Rekordbox: tel 1 = eerste kick, daarna gewoon tellen op de bpm
const VOLOK=(()=>{try{const a=new Audio();a.volume=.5;return Math.abs(a.volume-.5)<.01;}catch(e){return false;}})();
const PH=16,FADE=32,PRE=1.6;              // frase = 4 maten (16 tellen), zoals rekordbox telt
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
 c.onchange=()=>{MX.on=c.checked;amixCls();localStorage.setItem('amix',MX.on?'1':'0');$('mxs').style.display=MX.on?'':'none';
   NX=null;try{nxPlan();}catch(_){}
   if(MX.on){setLock(MX.bpm);toast(tx('Automatisch mixen aan: {0} BPM',MX.bpm));}else{mixAbort();setLock(0);toast(tx('Automatisch mixen uit'));}mixRun();};
 r.oninput=()=>{$('mxv').textContent=r.value;};
 r.onchange=()=>{MX.bpm=+r.value;localStorage.setItem('amixbpm',MX.bpm);if(MX.on){mixAbort();setLock(MX.bpm);NX=null;try{nxPlan();}catch(_){}}};};

const lockB=()=>AU.lock||MX.bpm;
const rateFor=r=>lockRate(r);
const okBpm=r=>r&&r.bpm>0&&[r.bpm,r.bpm*2,r.bpm/2].some(c=>Math.abs(lockB()/c-1)<=.16);
// lengte van één tel van het slot, in seconden van het nummer zelf (bij snelheid rt)
const beatT=rt=>60/lockB()*rt;
const IN=16,SW=32,OUT=16;                 // tellen: nieuw nummer zacht binnen, baswissel op de drop (SW), oud nummer dooft 16 tellen uit in galm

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
 if(RB){cp.threshold.value=0;cp.ratio.value=1;mk.gain.value=1;lim.threshold.value=-1;lim.attack.value=.003;lim.release.value=.25;}   // v127 test: zuiver, alleen een vangnet tegen kraken
 cp.connect(mk);mk.connect(lim);lim.connect(c.destination);
 // galm: zelfgemaakte 'zaal' van 2,6 s (ruis die uitdooft, links en rechts verschillend, hoog dooft sneller), zonder bas
 const IRL=VOLOK?2.6:1.8,n=Math.floor(c.sampleRate*IRL),ir=c.createBuffer(2,n,c.sampleRate);   // iPhone: kortere galm = minder rekenwerk
 for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let lp=0;for(let k=0;k<n;k++){const t=k/c.sampleRate,w=Math.random()*2-1;lp+=(w-lp)*(0.6-0.45*Math.min(1,t/IRL));d[k]=lp*Math.pow(1-t/IRL,2.6)*(t<.02?t/.02:1);}}
 const vhp=c.createBiquadFilter(),conv=c.createConvolver(),vout=c.createGain();vhp.type='highpass';vhp.frequency.value=350;conv.buffer=ir;vout.gain.value=.42;
 conv.connect(vout);vout.connect(cp);   // vhp→conv pas tijdens een mix (rev): de galm rekent anders altijd mee
 // echo op de tel (3/4 tel), elke herhaling dunner en donkerder, zonder bas
 const ehp=c.createBiquadFilter(),dl=c.createDelay(2),fb=c.createGain(),ft=c.createBiquadFilter(),fh=c.createBiquadFilter(),eout=c.createGain();
 ehp.type='highpass';ehp.frequency.value=300;ft.type='lowpass';ft.frequency.value=3500;fh.type='highpass';fh.frequency.value=250;fb.gain.value=.48;eout.gain.value=.7;
 ehp.connect(dl);dl.connect(ft);ft.connect(fh);fh.connect(fb);fb.connect(dl);dl.connect(eout);eout.connect(cp);eout.connect(vhp);
 let ron=false;const rev=on=>{if(on===ron)return;ron=on;try{if(on)vhp.connect(conv);else vhp.disconnect(conv);}catch(e){}};
 return MX.g={c,vin:vhp,ein:ehp,dl,master:cp,rev};}
function chain(el){if(el._fx)return el._fx;const g=fxGraph();if(!g)return null;const c=g.c;
 let src;try{src=el.isBuf?el.out():c.createMediaElementSource(el);}catch(e){dlog('effecten: '+e.message);return null;}   // bufferspeler (test): heeft zelf een uitgang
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
window.mixOk=r=>!!(r&&corsOk(r.stream)&&r.bpm>0&&okBpm(r)&&(!RB||Math.abs(lockRate(r)-1)<=.06));   // test: bufferspeler verandert de toonhoogte mee, dus hoogstens 6%
// zo dicht mogelijk bij het mix-tempo (minder versnellen = properder geluid): eerst ±3%, anders ±6%, ±10%, anders alles
window.mixNear=q=>{const d=r=>Math.abs(lockRate(r)-1);for(const m of [.03,.06,.1]){const n=q.filter(r=>d(r)<=m);if(n.length>=6)return n;}return q;};
const amixCls=()=>{try{document.documentElement.classList.toggle('amix',!!MX.on);}catch(e){}};amixCls();
/* Waar zit de drop? Het begin van het nieuwe nummer (±1,2 MB) wordt gedecodeerd; per blok van 16 tellen meten we de
   basenergie. De drop = het eerste blok dat duidelijk luider is dan wat ervoor kwam. Zo start het nieuwe nummer op het
   juiste stuk: zijn drop valt precies op het moment dat het oude nummer weggaat. */
MX.an={};
/* Echte beat meten (v115): het begin van het nummer (±1,2 MB) wordt gedecodeerd. Uit de bas (kick) halen we elke tel op
   ~1 ms nauwkeurig: tempo en fase via een kam over alle tellen, daarna een rechte lijn door de gevonden kicks.
   Zo krijgt elk nummer zijn echte BPM (niet die van de zoeker) en weten we waar de kick begint (ks) en waar de drop zit. */
const ANK=RB?'mxan5':'mxan2';   // test v125: nieuwe maatzoeker, oude metingen tellen niet meer
let ANC={};try{ANC=JSON.parse(localStorage.getItem(ANK)||'{}')||{};}catch(e){}
function anSave(k,v){ANC[k]=[v.bpm||0,v.b0||0,v.ks==null?-1:v.ks,v.drop==null?-1:v.drop,v.kick==null?-1:v.kick];if(RB)ANC[k].push(v.ksE==null?-1:v.ksE,v.bpmE||0,v.eT||0);const ks=Object.keys(ANC);if(ks.length>400)delete ANC[ks[0]];try{localStorage.setItem(ANK,JSON.stringify(ANC));}catch(e){}}
function anFrom(C){const v={bpm:C[0]||0,b0:C[1],ks:C[2]<0?null:C[2],drop:C[3]<0?null:C[3],kick:C[4]==null||C[4]<0?null:C[4]};if(C.length>5){v.ksE=C[5]<0?null:C[5];v.bpmE=C[6]||0;v.eT=C[7]||0;}return v;}
function anApply(r,v){if(!v||!(v.bpm>0))return;if(r._bpmZ==null){r._bpmZ=r.bpm;r._b0Z=r.beat0;}
 r.bpm=Math.round(v.bpm*1000)/1000;r.beat0=v.b0;r._ks=v.ks;r._ksE=v.ksE!=null?v.ksE:null;r._bpmE=v.bpmE||0;r._eT=v.eT||0;
 if(AU.r===r&&AU.lock){const q=lockRate(r);if(Math.abs(q-AU.rate)>.0003){AU.rate=q;try{rateApply();}catch(e){}}}}
// biquad-filters (RBJ): [b0,b1,b2,a1,a2]
// test v125: piepklein afwisselend signaal bij de invoer, zodat de filters in stille stukken niet in 'denormale' getallen
// vallen (dat maakte de meting tot 50 keer trager); -240 dB, onhoorbaar en zonder invloed op de meting
const DNZ=RB?1e-12:0;
function bqHP(f,Q,sr){const w=2*Math.PI*f/sr,c=Math.cos(w),al=Math.sin(w)/(2*Q),a0=1+al;return [(1+c)/2/a0,-(1+c)/a0,(1+c)/2/a0,-2*c/a0,(1-al)/a0];}
function bqLP(f,Q,sr){const w=2*Math.PI*f/sr,c=Math.cos(w),al=Math.sin(w)/(2*Q),a0=1+al;return [(1-c)/2/a0,(1-c)/a0,(1-c)/2/a0,-2*c/a0,(1-al)/a0];}
function beatGrid(L,R2,sr,prior,rng){let dn=DNZ;
 const hop=Math.max(32,Math.round(sr*.004)),hs=hop/sr,nF=Math.floor(L.length/hop);if(nF<2000)return null;
 const a=Math.exp(-2*Math.PI*150/sr),env=new Float32Array(nF);let y1=0,y2=0,i=0;
 for(let f=0;f<nF;f++){let q=0;for(let j=0;j<hop;j++,i++){const v=(L[i]+R2[i])*.5+(dn=-dn);y1=a*y1+(1-a)*v;y2=a*y2+(1-a)*y1;q+=y2*y2;}env[f]=Math.sqrt(q/hop);}
 const on=new Float32Array(nF),sm=new Float32Array(nF);for(let f=1;f<nF;f++){const d=env[f]-env[f-1];on[f]=d>0?d:0;}
 for(let f=1;f<nF-1;f++)sm[f]=on[f-1]*.5+on[f]+on[f+1]*.5;
 // test (v125): ook de clap/snare (1-5 kHz) telt mee voor waar de tel valt. Bij breaks, UK garage en electro staat de kick
 // niet op elke tel (bv. op 2,5): met alleen de bas lag de grid dan een kwart of een halve tel naast de echte tel.
 let om=null;
 if(RB){const c1=Math.exp(-2*Math.PI*1000/sr),c5=Math.exp(-2*Math.PI*5000/sr),em=new Float32Array(nF);let u1=0,u2=0,w1=0,w2=0;i=0;
   for(let f=0;f<nF;f++){let q=0;for(let j=0;j<hop;j++,i++){const v=(L[i]+R2[i])*.5+(dn=-dn);u1=c1*u1+(1-c1)*v;u2=c1*u2+(1-c1)*u1;w1=c5*w1+(1-c5)*v;w2=c5*w2+(1-c5)*w1;const m=w2-u2;q+=m*m;}em[f]=Math.sqrt(q/hop);}
   om=new Float32Array(nF);let sb=0,sM=0;for(let f=1;f<nF;f++){const d=em[f]-em[f-1];om[f]=d>0?d:0;sM+=om[f];sb+=sm[f];}
   const kb=1/(sb/nF+1e-12),kM=.8/(sM/nF+1e-12);for(let f=1;f<nF-1;f++)sm[f]=sm[f]*kb+(om[f-1]*.5+om[f]+om[f+1]*.5)*kM;}
 const comb=P=>{const nb=Math.ceil(P);let best=-1,bp=0;for(let ph=0;ph<nb;ph++){let q=0,c=0;for(let t=ph;t<nF-1;t+=P){q+=sm[Math.round(t)];c++;}q/=c||1;if(q>best){best=q;bp=ph;}}return [best,bp];};
 const lb=rng?prior:lockB(),lo=lb/(1+(rng||.17)),hi=lb*(1+(rng||.17)),pri=[prior,prior*2,prior/2].filter(x=>x>=lo&&x<=hi);   // rng: alleen dicht bij prior zoeken (einde van een nummer, v125)
 const score=bpm=>{const [q]=comb(60/bpm/hs);let w=1;pri.forEach(x=>{w=Math.max(w,1+.12*Math.exp(-Math.pow((bpm-x)/1.2,2)));});return q*w;};
 let bb=0,bs=-1;for(let b=lo;b<=hi;b+=rng?.02:.1){const q=score(b);if(q>bs){bs=q;bb=b;}}
 let fb=bb;bs=-1;for(let b=bb-.12;b<=bb+.12;b+=.005){const q=score(b);if(q>bs){bs=q;fb=b;}}
 const P=60/fb/hs;let ph=comb(P)[1];
 // test (v125): tel of halve tel? De kam kiest de plek met gemiddeld de meeste aanslagen; met hihats en bas op de tussentel
 // (house, breaks, dnb) ligt dat soms een halve tel naast de echte tel. Op de echte tel hebben de drums een patroon per maat
 // (snare/clap op 2 en 4, kick op 1); op de tussentel is alles even sterk. Dus: welke van de twee heeft het duidelijkste patroon?
 // snare/clap apart: steile band 1,5-4,5 kHz (4e orde), zodat kick en bas er niet in lekken
  let osn=null;if(RB&&om){const e2=new Float32Array(nF);i=0;const [fA,fB,fC,fD]=[bqHP(1500,.5412,sr),bqHP(1500,1.3066,sr),bqLP(4500,.5412,sr),bqLP(4500,1.3066,sr)];const fA0=fA[0],fA1=fA[1],fA2=fA[2],fA3=fA[3],fA4=fA[4],fB0=fB[0],fB1=fB[1],fB2=fB[2],fB3=fB[3],fB4=fB[4],fC0=fC[0],fC1=fC[1],fC2=fC[2],fC3=fC[3],fC4=fC[4],fD0=fD[0],fD1=fD[1],fD2=fD[2],fD3=fD[3],fD4=fD[4];let fAs=0,fAt=0,fBs=0,fBt=0,fCs=0,fCt=0,fDs=0,fDt=0;
   for(let f=0;f<nF;f++){let q=0;for(let j=0;j<hop;j++,i++){const v=(L[i]+R2[i])*.5+(dn=-dn);const fAy=fA0*v+fAs;fAs=fA1*v-fA3*fAy+fAt;fAt=fA2*v-fA4*fAy;const fBy=fB0*fAy+fBs;fBs=fB1*fAy-fB3*fBy+fBt;fBt=fB2*fAy-fB4*fBy;const fCy=fC0*fBy+fCs;fCs=fC1*fBy-fC3*fCy+fCt;fCt=fC2*fBy-fC4*fCy;const fDy=fD0*fCy+fDs;fDs=fD1*fCy-fD3*fDy+fDt;fDt=fD2*fCy-fD4*fDy;q+=fDy*fDy;}e2[f]=Math.sqrt(q/hop);}
   osn=new Float32Array(nF);for(let f=1;f<nF;f++){const d=e2[f]-e2[f-1];osn[f]=d>0?d:0;}}
 if(RB&&om){const sl=(X,c)=>{const f=Math.round(c);let v=0;for(let k=f-2;k<=f+2;k++)if(k>=0&&k<nF&&X[k]>v)v=X[k];return v;};
   const nb=Math.floor((nF-4-ph)/P);if(nb>=32){const K=new Float64Array(2*nb),S=new Float64Array(2*nb);let mk=0,ms=0;
     for(let j=0;j<2*nb;j++){const c=ph+j*P/2;K[j]=sl(on,c);S[j]=sl(osn,c);mk+=K[j];ms+=S[j];}mk/=2*nb;ms/=2*nb;
     for(let j=0;j<2*nb;j++){K[j]=K[j]/(mk+1e-12)-1;S[j]=S[j]/(ms+1e-12)-1;}
     // maatpatronen: [kick per tel], [snare per tel]
     const TP=[[[1,0,.6,0],[0,1,0,1]],[[1,0,0,0],[0,0,1,0]],[[1,1,1,1],[0,1,0,1]],[[1,0,0,0],[0,1,0,1]],[[1,1,1,1],[0,0,0,0]]];
     // snare zonder gemiddelde: een hihat op elke (tussen)tel geeft geen patroon, alleen snare op 2 en 4 (of 3) telt
     const tsc=phi=>{let b=-1e9,bt=-1;TP.forEach(([wk,ws0],ti)=>{const sm0=ws0.reduce((a,x)=>a+x,0)/4,ws=ws0.map(x=>x-sm0),nk=wk.reduce((a,x)=>a+x,0),ns=ws.reduce((a,x)=>a+Math.abs(x),0)/2;
       for(let o=0;o<4;o++){let qk=0,qs=0;for(let n=0;n<nb;n++){const p=(n-o)&3;qk+=K[phi+2*n]*wk[p];qs+=S[phi+2*n]*ws[p];}const q=.7*qk/(nb*nk/4)+(ns>0?qs/(nb*ns/4):0);if(q>b){b=q;bt=ti*4+o;}}});return [b,bt];};
     const t1=tsc(0),t2=tsc(1);
     if(globalThis.DBG){const pr=X=>{const m=new Array(8).fill(0),c=new Array(8).fill(0);for(let j=0;j<2*nb;j++){m[j&7]+=X[j];c[j&7]++;}return m.map((v,i)=>(v/c[i]).toFixed(2)).join(' ');};console.log('K8',pr(K),'| S8',pr(S),'| ph',(ph*hs).toFixed(3));}
     if(globalThis.DBG)console.log('halve tel: sjabloon',t1[0].toFixed(2),'('+t1[1]+') ↔',t2[0].toFixed(2),'('+t2[1]+')');
     // alleen omdraaien bij een duidelijk snarepatroon op de andere plek (zonder snare/clap, bv. minimal, beslist de kam)
     if(t2[0]>=1.8&&t2[0]>=2*t1[0]+.2){ph=(ph+P/2)%P;if(globalThis.DBG)console.log('halve tel: omgedraaid');}}}
 // elke tel: de kick zoeken rond de voorspelde plek
 const pts=[];for(let n=-Math.floor(ph/P);ph+n*P<nF-2;n++){const c=ph+n*P,w=Math.max(2,Math.round(P*.1));let m=-1,mf=1;
   for(let f=Math.max(1,Math.round(c-w));f<=Math.min(nF-2,Math.round(c+w));f++)if(on[f]>m){m=on[f];mf=f;}
   const u0=on[mf-1],u1=on[mf],u2=on[mf+1],den=u0-2*u1+u2;pts.push([n,mf+(den<0?.5*(u0-u2)/den:0),m]);}
 const st=pts.map(p=>p[2]).sort((x,y)=>y-x),thr=.35*(st[Math.floor(st.length/4)]||0);
 let A=ph,B=P,use;
 if(RB&&om){   // test (v125): de tel ligt waar de drums aanslaan: bas én clap/snare/klik (1-5 kHz), niet alleen de bas
   const oc=new Float32Array(nF);let sb=0,sM=0;for(let f=0;f<nF;f++){sb+=on[f];sM+=om[f];}const kb=1/(sb/nF+1e-12),kM=.8/(sM/nF+1e-12);for(let f=0;f<nF;f++)oc[f]=on[f]*kb+om[f]*kM;
   const pc=[];for(let n=-Math.floor(ph/P);ph+n*P<nF-2;n++){const c=ph+n*P,w=Math.max(2,Math.round(P*.1));let m=-1,mf=1;
     for(let f=Math.max(1,Math.round(c-w));f<=Math.min(nF-2,Math.round(c+w));f++)if(oc[f]>m){m=oc[f];mf=f;}
     const u0=oc[mf-1],u1=oc[mf],u2=oc[mf+1],den=u0-2*u1+u2;pc.push([n,mf+(den<0?.5*(u0-u2)/den:0),m,om[mf]*kM>on[mf]*kb?1:0]);}
   const sc=pc.map(p=>p[2]).sort((x,y)=>y-x),thc=.35*(sc[Math.floor(sc.length/4)]||0);
   const dv=pc.filter(p=>p[2]>=thc&&p[2]>0).map(p=>p[1]-(ph+P*p[0])).sort((x,y)=>x-y);if(dv.length)A=ph+dv[dv.length>>1];
   use=pc.filter(p=>p[2]>=thc&&p[2]>0&&Math.abs(p[1]-(A+B*p[0]))<3);}
 else{if(RB){const dv=pts.filter(p=>p[2]>=thr&&p[2]>0).map(p=>p[1]-(ph+P*p[0])).sort((x,y)=>x-y);if(dv.length)A=ph+dv[dv.length>>1];}   // eerst het raster op de mediaan van de kicks leggen
   use=pts.filter(p=>p[2]>=thr&&p[2]>0&&Math.abs(p[1]-(A+B*p[0]))<3);}
 // rechte lijn door de aanslagen. Test (v125): een klik/snare-aanslag ligt een paar ms anders dan een bas-aanslag; als het
 // intro vooral hihats heeft en later kicks, trok dat de lijn scheef (verkeerd tempo). Daarom krijgt elke soort zijn eigen verschuiving.
 let dM=0;
 for(let it=0;it<3&&use.length>=16;it++){const k=use.length,nm=use.filter(p=>p[3]===1).length;
   if(RB&&nm>=8&&k-nm>=8){let S=[[0,0,0],[0,0,0],[0,0,0]],Y=[0,0,0];for(const p of use){const x=[1,p[0],p[3]===1?1:0];for(let a=0;a<3;a++){Y[a]+=x[a]*p[1];for(let b=0;b<3;b++)S[a][b]+=x[a]*x[b];}}
     const det=m=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]),D0=det(S);
     const sol=[0,1,2].map(c=>det(S.map((r,i)=>r.map((v,j)=>j===c?Y[i]:v)))/D0);A=sol[0];B=sol[1];dM=sol[2];}
   else{let sx=0,sy=0,sxx=0,sxy=0;use.forEach(([n,t])=>{sx+=n;sy+=t;sxx+=n*n;sxy+=n*t;});B=(k*sxy-sx*sy)/(k*sxx-sx*sx);A=(sy-B*sx)/k;dM=0;}
   use=use.filter(p=>Math.abs(p[1]-(A+B*p[0]+(p[3]===1?dM:0)))<2.5);}
 if(dM)use=use.map(p=>p[3]===1?[p[0],p[1]-dM,p[2],p[3]]:p);
 if(use.length<16||!(B>0))return null;
 // test (v124/v125): de aanslag precies plaatsen (per 0,5 ms). Per sterke tel: waar de bas 30% van zijn piek haalt
 // (bij een lange 808 ligt de steilste stijging tot 45 ms later) en waar de klik/snare (1-5 kHz) dat doet. Van elke band
 // de mediaan over alle tellen; is een band regelmatig genoeg, dan telt hij; zijn beide goed, dan de vroegste (het
 // begin van de aanslag, zoals Rekordbox). Per tel apart is te rommelig op echte nummers: alleen één vaste verschuiving.
 if(RB)try{const w0=Math.round(Math.min(.11,.3*B*hs)*sr),w1=Math.round(.05*sr),stp=Math.max(1,Math.round(sr*.0005)),warm=Math.round(.03*sr);
   const aB1=Math.exp(-2*Math.PI*150/sr),aB2=Math.exp(-2*Math.PI*35/sr),m1=Math.exp(-2*Math.PI*1000/sr),m5=Math.exp(-2*Math.PI*5000/sr),aM=Math.exp(-2*Math.PI*250/sr);
   const sv=use.map(p=>p[2]).sort((x,y)=>x-y),smd=sv[sv.length>>1],RBs=[[],[],[],[]],RMs=[[],[],[],[]];
   const rise=(ev,c0,from,lo,hi)=>{let pk=0,pi=-1;for(let z=from;z<ev.length;z++)if(ev[z]>pk){pk=ev[z];pi=z;}if(pi<1||pk<=0)return null;
     let base=pk,bi=0;for(let z=0;z<pi;z++)if(ev[z]<base){base=ev[z];bi=z;}if(pk<1.8*base)return null;
     // begin van de aanslag op 4 manieren: waar de stijging 8%, 15% of 30% haalt, en de raaklijn op het steilste stuk
     const out=[.08,.15,.3].map(f=>{const th=base+(pk-base)*f;let k=pi;while(k>bi&&ev[k]>th)k--;const z0=k+(ev[k+1]>ev[k]?(th-ev[k])/(ev[k+1]-ev[k]):0),pos=c0+z0*stp;return pos>=lo&&pos<=hi?pos:null;});
     let sx=0,zs=-1;for(let z=Math.max(bi,1);z+2<=pi;z++){const d=(ev[z+2]-ev[z-1])/3;if(d>sx){sx=d;zs=z;}}
     if(zs>=0&&sx>0){const pos=c0+Math.max(bi,zs+.5-(ev[zs]-base+.5*(ev[zs+1]-ev[zs]))/sx)*stp;out.push(pos>=lo&&pos<=hi?pos:null);}else out.push(null);
     return out;};
   for(const [n,t,sg] of use){if(sg<smd)continue;const c=Math.round((A+B*n)*hop),i0=c-w0,i1=c+w1;if(i0-warm<0||i1>=L.length)continue;
     let y=0,y2=0,u1=0,u2=0,v1=0,v2=0,e=0;const eb=[],em=[];
     for(let i=i0-warm;i<i1;i++){const v=(L[i]+R2[i])*.5+(dn=-dn);y=aB1*y+(1-aB1)*Math.abs(v);y2=aB2*y2+(1-aB2)*y;u1=m1*u1+(1-m1)*v;u2=m1*u2+(1-m1)*u1;v1=m5*v1+(1-m5)*v;v2=m5*v2+(1-m5)*v1;e=aM*e+(1-aM)*Math.abs(v2-u2);
       if(i>=i0&&(i-i0)%stp===0){eb.push(y2);em.push(e);}}
     const pb=rise(eb,i0,Math.max(1,Math.round((w0-.04*sr)/stp)),c-.07*sr,c+.02*sr);if(pb)pb.forEach((x,q)=>{if(x!=null)RBs[q].push(x/hop-(A+B*n));});
     const pm=rise(em,i0,Math.max(1,Math.round((w0-.03*sr)/stp)),c-.05*sr,c+.02*sr);if(pm)pm.forEach((x,q)=>{if(x!=null)RMs[q].push(x/hop-(A+B*n));});}
   const med=a=>{if(a.length<12)return null;const q=a.slice().sort((x,y)=>x-y),m=q[q.length>>1],d=q.map(v=>Math.abs(v-m)).sort((x,y)=>x-y)[q.length>>1];return d*hs<.007?m:null;};
   // per band de laagste drempel die over alle tellen regelmatig genoeg blijft (op echte nummers is het vóór de aanslag vaak rommelig)
   const pick=R=>{for(const a of R){const m=med(a);if(m!=null)return m;}return null;};
   const mb=pick(RBs),mm=pick(RMs),mo=mb!=null&&mm!=null?Math.min(mb,mm):(mb!=null?mb:mm);
   if(globalThis.DBG)console.log('rise bas',mb==null?'-':(mb*hs*1000).toFixed(1),RBs[0].length,'mid',mm==null?'-':(mm*hs*1000).toFixed(1),RMs[0].length);
   if(mo!=null){A+=mo;use=use.map(p=>[p[0],p[1]+mo,p[2],p[3]]);}}catch(e){}
 let rs=0;use.forEach(([n,t])=>{rs+=(t-(A+B*n))**2;});rs=Math.sqrt(rs/use.length)*hs;
 const bpm=60/(B*hs);if(bpm<lo||bpm>hi||rs>.012)return null;
 // de eerste tel waarop de kick echt begint: 4 tellen na elkaar een duidelijke kick
 const K=pts.map(p=>p[2]>=thr);let ksn=null;for(let q=0;q+3<pts.length;q++)if(K[q]&&K[q+1]&&K[q+2]&&K[q+3]){ksn=pts[q][0];break;}
 const bt=B*hs;let b0=A*hs;while(b0-bt>=-.002)b0-=bt;while(b0<-.002)b0+=bt;b0=Math.max(0,b0);
 let k1=null;for(let q=0;q+1<pts.length;q++)if(K[q]&&K[q+1]){k1=pts[q][0];break;}   // Rekordbox: de eerste kick (twee na elkaar, zodat één losse tik niet telt)
 // kick al vanaf het allereerste begin (geen stijging te meten): even sterke bas op de tel ervoor = ook een kick
 const pk=c=>{let m=0;for(let f=Math.max(0,Math.round(c-1));f<=Math.min(nF-1,Math.round(c+P*.15));f++)m=Math.max(m,env[f]);return m;};
 if(k1!=null)while(A+B*(k1-1)>=-2&&pk(A+B*(k1-1))>=.6*pk(A+B*k1))k1--;
 return {bpm,b0,ks:ksn==null?null:Math.max(0,(A+B*ksn)*hs),k1:k1==null?null:Math.max(0,(A+B*k1)*hs),bt,rs,n:use.length};}
// maat en frase (v119): waar valt tel 1 van de maat en het begin van een frase (4 maten)?
// Per tel de energie in laag/midden/hoog. Een nieuwe maat of frase is waar de klank verandert (iets komt erbij of valt weg):
// elke verandering telt als één stem voor haar plek in de maat (mod 4) en in de frase (mod 16). Clap/snare op tel 2 en 4 helpt.
// Geeft de tijd van het frasebegin op of vlak vóór de plek waar de kick begint.
function barPhase(L,R2,sr,G){if(!G||!(G.bt>0))return null;
 const bt=G.bt,b0=G.b0,nB=Math.floor((L.length/sr-b0)/bt)-1;if(nB<40)return null;
 const a1=Math.exp(-2*Math.PI*150/sr),a2=Math.exp(-2*Math.PI*1000/sr),a3=Math.exp(-2*Math.PI*5000/sr);
 const eL=new Float64Array(nB),eM=new Float64Array(nB),eH=new Float64Array(nB),cM=new Float64Array(nB);
 let y1=0,y2=0,m=0,h=0;const step=(v)=>{y1=a1*y1+(1-a1)*v;y2=a1*y2+(1-a1)*y1;m=a2*m+(1-a2)*v;h=a3*h+(1-a3)*v;};
 for(let i=Math.max(0,Math.floor((b0-bt)*sr));i<Math.floor(b0*sr);i++)step((L[i]+R2[i])*.5);
 for(let n=0;n<nB;n++){const i0=Math.floor((b0+n*bt)*sr),i1=Math.floor((b0+(n+1)*bt)*sr),iq=i0+((i1-i0)>>2);let l=0,mm=0,hh=0,cq=0;
   for(let i=i0;i<i1;i++){step((L[i]+R2[i])*.5);const md=h-y2,hi=(L[i]+R2[i])*.5-h,cl=h-m;l+=y2*y2;mm+=md*md;hh+=hi*hi;if(i<iq)cq+=cl*cl;}
   const k=i1-i0||1;eL[n]=l/k;eM[n]=mm/k;eH[n]=hh/k;cM[n]=Math.log(cq/k+1e-10);}
 // ruisvloer: stille stukken niet laten meetellen als grote sprongen
 const fl=e=>{const s=Array.from(e).sort((x,y)=>x-y);return Math.max(1e-9,s[Math.floor(s.length*.9)]*1e-3);};
 const F=[eL,eM,eH].map(e=>{const f0=fl(e);return Array.from(e,x=>Math.log(x+f0));});
 const nov=(n,w)=>{let d=0;for(const f of F){let A=0,B=0;for(let j=0;j<w;j++){A+=f[n-1-j];B+=f[n+j];}d+=Math.min(3,Math.abs(B-A)/w);}return d;};
 const d=new Float64Array(nB);for(let n=4;n+4<=nB;n++)d[n]=nov(n,4);
 const V4=[0,0,0,0],V16=new Array(16).fill(0);let tot=0;
 for(let n=6;n+6<=nB;n++){const v=d[n];if(v<.25||v<d[n-1]||v<d[n+1]||v<d[n-2]||v<d[n+2])continue;const w=Math.sqrt(v);V4[n%4]+=w;V16[n%16]+=w;tot+=w;}
 // clap/snare op tel 2 en 4: midden-hoog vooraan in de tel, t.o.v. de buren
 let cb=0,cc=0;for(let n=1;n+1<nB;n++){const x=cM[n]-(cM[n-1]+cM[n+1])/2;cb+=n%2?x:-x;cc++;}cb/=cc||1;   // >0: clap op oneven tellen
 const sc4=V4.map((v,p)=>v/(tot||1)*4+(Math.abs(cb)>.3?Math.sign(cb)*(p%2===0?1:-1)*Math.min(.8,Math.abs(cb)*.4):0));
 let best=-1e9,bq=0;for(let q=0;q<16;q++){const s=sc4[q%4]*2+V16[q]/(tot||1)*4+(q===0?.05:0);if(s>best){best=s;bq=q;}}
 const r4=[...sc4].sort((x,y)=>y-x),conf=r4[0]-r4[1];
 const ksn=G.ks!=null?Math.max(0,Math.round((G.ks-b0)/bt)):0;
 let n=ksn-((ksn-bq)%16+16)%16;                                          // frasebegin op of vóór de kick
 if(n<0){n=ksn-((ksn-bq)%4+4)%4;if(n<0)n+=4;}                            // geen hele frase ervoor: dan de maat
 return {ph:b0+n*bt,q:bq,conf,cb,n};}
function analyze(r){if(MX.RB&&typeof BufEl!=='undefined'){anBuf(r);return;}   // test: het hele nummer (zelfde bestand als de speler)
if(MX.an[r.key]!==undefined||MX.busy)return;
 const C=ANC[r.key];if(C){const v=anFrom(C);MX.an[r.key]=v;anApply(r,v);return;}
 MX.an[r.key]=null;MX.busy=1;const c=AU.det,t0=performance.now();
 const done=v=>{MX.an[r.key]=v;MX.busy=0;anApply(r,v);if(!v.err)anSave(r.key,v);
   dlog('beat '+(v.bpm?v.bpm.toFixed(2)+' bpm (zoeker '+(r._bpmZ||r.bpm)+'), kick vanaf '+(v.ks!=null?v.ks.toFixed(2):'?')+' s':'niet gemeten')+', drop '+(v.drop!=null?v.drop.toFixed(1)+' s':'?')+' ('+Math.round(performance.now()-t0)+' ms): '+tname(r));};
 fetch(r.stream,{headers:{Range:'bytes=0-1250000'}}).then(x=>x.arrayBuffer()).then(buf=>{if(buf.byteLength>1400000)buf=buf.slice(0,1250000);
   return new Promise((ok,no)=>{const p=c.decodeAudioData(buf,ok,no);if(p&&p.then)p.then(ok,no);});})
 .then(ab=>anBody(r,ab,done))
 .catch(e=>done({drop:null,err:String(e&&e.name||e)}));}
function anBody(r,ab,done){let dn=DNZ;const sr=ab.sampleRate,N=Math.min(ab.length,Math.floor(150*sr)),L=ab.getChannelData(0).subarray(0,N),R2=ab.numberOfChannels>1?ab.getChannelData(1).subarray(0,N):L,n=L.length;   // hoogstens de eerste 150 s
   let G=null;try{G=beatGrid(L,R2,sr,+r.bpm||lockB());}catch(e){dlog('beat: '+e.message);}
   if(RB&&G&&G.k1!=null){G.ks=G.k1;dlog('beatgrid: tel 1 = eerste kick op '+G.k1.toFixed(3)+' s, '+G.bpm.toFixed(2)+' bpm');}   // vaste beatgrid: geen gok, gewoon tellen vanaf de eerste kick
   const kick=G?G.ks:null;                            // waar de kick echt begint
   if(G&&!RB)try{const P=barPhase(L,R2,sr,G);if(P&&P.conf>=.5){dlog('maat: tel 1 op '+P.ph.toFixed(2)+' s (kick '+(G.ks!=null?G.ks.toFixed(2):'?')+', zeker '+P.conf.toFixed(1)+')');G.ks=P.ph;}}catch(e){dlog('maat: '+e.message);}
   // drop: per maat (niet per 16 tellen) de grootste sprong in de bas; 8 tellen erna t.o.v. 8 tellen ervoor
   const bt=G?G.bt:60/r.bpm,b0=G?(G.ks!=null?G.ks:G.b0):Math.max(0,+r.beat0||0);
   const a=Math.exp(-2*Math.PI*160/sr);let y=0;const E=[];let k=0,acc=0,cnt=0,edge=Math.floor((b0+bt)*sr);
   for(let i=Math.floor(b0*sr);i<n;i++){const v=(L[i]+R2[i])*.5+(dn=-dn);y=a*y+(1-a)*v;acc+=y*y;cnt++;if(i>=edge){E.push(acc/cnt);acc=0;cnt=0;k++;edge=Math.floor((b0+(k+1)*bt)*sr);}}
   const mean=(i,j)=>{let q=0;for(let z=i;z<j;z++)q+=E[z];return q/(j-i);},post=i=>mean(i,i+8),ratio=i=>post(i)/(mean(i-8,i)+1e-12);
   let d=-1;
   if(RB&&E.length>=24){let mx=0;for(let i=8;i+8<=E.length;i++)mx=Math.max(mx,post(i));   // drop per tel zoeken (een drop valt altijd op het begin van een frase)
     for(let i=8;i+8<=E.length;i++)if(post(i)>=.72*mx&&ratio(i)>=1.6){d=i;for(let j=i+1;j<=i+8&&j+8<=E.length;j++)if(ratio(j)>ratio(d))d=j;break;}
     if(d<0){let best=1.45;for(let i=8;i+8<=E.length;i++){const q=ratio(i);if(q>best&&post(i)>.5*mx){best=q;d=i;}}}
     // tel 1 van de grid: terugtellen vanaf de drop in frases van 16 tellen, tot aan de eerste kick (een roffel of opmaat ervoor telt dan niet mee)
     if(d>0&&G){let m=0;while(d-16*(m+1)>=-.6)m++;const ks=b0+(d-16*m)*bt;if(Math.abs(ks-G.ks)>.02)dlog('beatgrid: tel 1 verschoven naar '+ks.toFixed(3)+' s (16·'+m+' tellen voor de drop)');G.ks=ks;}}
   else if(E.length>=24){let mx=0;for(let i=8;i+8<=E.length;i+=4)mx=Math.max(mx,post(i));
     for(let i=8;i+8<=E.length;i+=4)if(post(i)>=.72*mx&&ratio(i)>=1.6){d=i;for(let j=i+4;j<=i+8&&j+8<=E.length;j+=4)if(ratio(j)>ratio(d))d=j;break;}   // de echte sprong, niet een maat te vroeg
     if(d<0){let best=1.45;for(let i=8;i+8<=E.length;i+=4){const q=ratio(i);if(q>best&&post(i)>.5*mx){best=q;d=i;}}}}
   done({drop:d>0?b0+d*bt:null,bpm:G?G.bpm:0,b0:G?G.b0:null,ks:G?G.ks:null,kick});}
// test (v122): ontleden op de buffer die de speler zelf gebruikt; meteen na het binnenhalen, nog vóór het nummer start
function anBuf(r){if(MX.an[r.key]!==undefined)return;const C=ANC[r.key];if(C){const v=anFrom(C);MX.an[r.key]=v;anApply(r,v);return;}
 MX.an[r.key]=null;BufEl.get(r.stream).then(ab=>{if(MX.an[r.key]===null)anNow(r,ab);}).catch(e=>{MX.an[r.key]={drop:null,err:String(e&&e.message||e)};});}
function anNow(r,ab){const t0=performance.now();if(!MX.anP)MX.anP={};if(MX.anP[r.key])return;MX.anP[r.key]=1;
 const done=v=>{delete MX.anP[r.key];MX.an[r.key]=v;anApply(r,v);if(!v.err)anSave(r.key,v);
   dlog('beat '+(v.bpm?v.bpm.toFixed(2)+' bpm (zoeker '+(r._bpmZ||r.bpm)+'), tel 1 op '+(v.ks!=null?v.ks.toFixed(3):'?')+' s':'niet gemeten')+', drop '+(v.drop!=null?v.drop.toFixed(1)+' s':'?')+' ('+Math.round(performance.now()-t0)+' ms, hele nummer): '+tname(r));};
 if(RB){anBodyRB(r,ab,done).catch(e=>done({drop:null,err:String(e&&e.message||e)}));return;}   // test v125: maat en frase over het hele nummer
 try{anBody(r,ab,done);}catch(e){done({drop:null,err:String(e&&e.message||e)});}}
// ==== RB-ANALYSE BEGIN (testversie v125: maat en frase zoals een dj ze hoort) ====
/* Waar valt tel 1 van de maat, waar begint een frase (4 maten), waar zit de drop, en waar beginnen de frases op het
   einde van het nummer (daar gebeurt de mix)? Een dj hoort dat aan veel dingen tegelijk; de app nu ook:
   1. akkoorden en baslijn wisselen bijna altijd op tel 1 (chroma per tel: welke toonhoogtes klinken);
   2. clap/snare op tel 2 en 4 (of op 3 bij half-time zoals dubstep en reggae one-drop);
   3. bij breaks/dnb/garage staat de kick het sterkst op tel 1;
   4. nieuwe stukken (iets komt erbij of valt weg, crash) beginnen op een frase: per band (sub, bas, laag-midden,
      midden, hoog, lucht) wordt gemeten waar de klank verandert;
   5. de eerste kick, het begin van de muziek en de drop zelf vallen meestal op tel 1 van een frase.
   Elk spoor geeft een score voor elk van de 16 mogelijke plaatsen; samen beslissen ze (geen enkel spoor kan alleen
   alles omgooien). De drop wordt daarna alleen nog op tel 1 van een maat gezocht (vroeger kon een basnoot vlak vóór de
   drop de hele maat één tel verschuiven). Het einde van het nummer krijgt zijn eigen frase-meting en, als het tempo of
   de tel daar verschoven is, een eigen grid. Het hele nummer wordt in stukjes verwerkt zodat het beeld niet hapert. */
const yieldUI=()=>new Promise(ok=>setTimeout(ok,0));
function fftIP(re,im,cs,sn){const N=re.length;
 for(let i=1,j=0;i<N;i++){let b=N>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t;}}
 for(let len=2;len<=N;len<<=1){const h=len>>1,st=N/len;for(let i=0;i<N;i+=len)for(let j=0;j<h;j++){const wr=cs[j*st],wi=sn[j*st],a=i+j,b=a+h,xr=re[b]*wr-im[b]*wi,xi=re[b]*wi+im[b]*wr;re[b]=re[a]-xr;im[b]=im[a]-xi;re[a]+=xr;im[a]+=xi;}}}
// per tel (in 4 stukjes van een zestiende): energie in 6 banden; per tel: chroma (12 toonhoogtes) voor de akkoorden en de bas
// één doorgang over de samples [jA,jB) van songMap; synchroon en met gewone lokale variabelen (in een async-functie
// staan ze in een context-object en is dezelfde lus ~5 keer trager). S = toestand van alle filters tussen de stukken.
function smScan(L,R2,jA,jB,S,se,NG,E,ES,cnt,xd,D,KK,FS,FL){
 const [k0,k1,k2,k3,k4]=KK,j0=1-k0,j1=1-k1,j2=1-k2,j3=1-k3,j4=1-k4;
 const [sA,sB,sC,sD]=FS,sA0=sA[0],sA1=sA[1],sA2=sA[2],sA3=sA[3],sA4=sA[4],sB0=sB[0],sB1=sB[1],sB2=sB[2],sB3=sB[3],sB4=sB[4],sC0=sC[0],sC1=sC[1],sC2=sC[2],sC3=sC[3],sC4=sC[4],sD0=sD[0],sD1=sD[1],sD2=sD[2],sD3=sD[3],sD4=sD[4];
 const [f1,f2,f3]=FL,a10=f1[0],a11=f1[1],a12=f1[2],a13=f1[3],a14=f1[4],a20=f2[0],a21=f2[1],a22=f2[2],a23=f2[3],a24=f2[4],a30=f3[0],a31=f3[1],a32=f3[2],a33=f3[3],a34=f3[4];
 let p0=S[0],q0=S[1],p1=S[2],q1=S[3],p2=S[4],q2=S[5],p3=S[6],q3=S[7],p4=S[8],q4=S[9],sAs=S[10],sAt=S[11],sBs=S[12],sBt=S[13],sCs=S[14],sCt=S[15],sDs=S[16],sDt=S[17];
 let s11=S[18],s12=S[19],s21=S[20],s22=S[21],s31=S[22],s32=S[23],g=S[24],nx=S[25],dc=S[26],di=S[27],d=S[28];
 for(let j=jA;j<jB;j++){const i=j<<1,v=(L[i]+L[i+1]+R2[i]+R2[i+1])*.25+(d=-d);
   p0=k0*p0+j0*v;q0=k0*q0+j0*p0;p1=k1*p1+j1*v;q1=k1*q1+j1*p1;p2=k2*p2+j2*v;q2=k2*q2+j2*p2;p3=k3*p3+j3*v;q3=k3*q3+j3*p3;p4=k4*p4+j4*v;q4=k4*q4+j4*p4;
   while(j>=nx&&g<NG){g++;nx=g<NG?se[g]:Infinity;}
   const sAy=sA0*v+sAs;sAs=sA1*v-sA3*sAy+sAt;sAt=sA2*v-sA4*sAy;const sBy=sB0*sAy+sBs;sBs=sB1*sAy-sB3*sBy+sBt;sBt=sB2*sAy-sB4*sBy;const sCy=sC0*sBy+sCs;sCs=sC1*sBy-sC3*sCy+sCt;sCt=sC2*sBy-sC4*sCy;const u=sD0*sCy+sDs;sDs=sD1*sCy-sD3*u+sDt;sDt=sD2*sCy-sD4*u;
   if(g>=0&&g<NG){const o=g*6,b1=q1-q0,b2=q2-q1,b3=q3-q2,b4=q4-q3,b5=v-q4;E[o]+=q0*q0;E[o+1]+=b1*b1;E[o+2]+=b2*b2;E[o+3]+=b3*b3;E[o+4]+=b4*b4;E[o+5]+=b5*b5;ES[g]+=u*u;cnt[g]++;}
   const y1=a10*v+s11;s11=a11*v-a13*y1+s12;s12=a12*v-a14*y1;
   const y2=a20*y1+s21;s21=a21*y1-a23*y2+s22;s22=a22*y1-a24*y2;
   const y3=a30*y2+s31;s31=a31*y2-a33*y3+s32;s32=a32*y2-a34*y3;
   if(++dc>=D){dc=0;xd[di++]=y3;}}
 S[0]=p0;S[1]=q0;S[2]=p1;S[3]=q1;S[4]=p2;S[5]=q2;S[6]=p3;S[7]=q3;S[8]=p4;S[9]=q4;S[10]=sAs;S[11]=sAt;S[12]=sBs;S[13]=sBt;S[14]=sCs;S[15]=sCt;S[16]=sDs;S[17]=sDt;
 S[18]=s11;S[19]=s12;S[20]=s21;S[21]=s22;S[22]=s31;S[23]=s32;S[24]=g;S[25]=nx;S[26]=dc;S[27]=di;S[28]=d;}
async function songMap(L,R2,sr,tau){
 const nB=tau.length-1,NS=4,NG=nB*NS,sr2=sr/2,n2=Math.floor(L.length/2);
 const E=new Float64Array(NG*6),ES=new Float64Array(NG),cnt=new Float64Array(NG),se=new Float64Array(NG);
 for(let g=0;g<NG;g++){const n=(g/NS)|0,s=g%NS;se[g]=(tau[n]+(tau[n+1]-tau[n])*(s+1)/NS)*sr2;}
 const KK=[90,250,1000,4000,9000].map(f=>Math.exp(-2*Math.PI*f/sr2));
 // snare/clap: steile band 1,5-4,5 kHz (4e orde): de klik van een kick en de bas lekken er niet in
 const FS=[bqHP(1500,.5412,sr2),bqHP(1500,1.3066,sr2),bqLP(4500,.5412,sr2),bqLP(4500,1.3066,sr2)],FL=[bqLP(2300,.5176,sr2),bqLP(2300,.7071,sr2),bqLP(2300,1.9319,sr2)];
 const D=Math.max(1,Math.round(sr2/5500)),fsd=sr2/D,xd=new Float32Array(Math.floor(n2/D)+2);
 const S=new Float64Array(29);S[24]=-1;S[25]=tau[0]*sr2;S[28]=DNZ;
 for(let j=0;j<n2;j+=262144){smScan(L,R2,j,Math.min(n2,j+262144),S,se,NG,E,ES,cnt,xd,D,KK,FS,FL);await yieldUI();}
 const di=S[27];
 for(let q=0;q<NG;q++)if(cnt[q]>0){for(let b=0;b<6;b++)E[q*6+b]/=cnt[q];ES[q]/=cnt[q];}
 // chroma: één venster van 2048 (±0,37 s) midden in elke tel; twee tellen tegelijk door één FFT
 const NF=2048,half=NF/2,win=new Float64Array(NF),cs=new Float64Array(half),sn=new Float64Array(half);
 for(let i=0;i<NF;i++)win[i]=.5-.5*Math.cos(2*Math.PI*i/NF);for(let k=0;k<half;k++){cs[k]=Math.cos(2*Math.PI*k/NF);sn[k]=-Math.sin(2*Math.PI*k/NF);}
 const pcB=new Int8Array(half).fill(-1),pcT=new Int8Array(half).fill(-1);
 for(let b=1;b<half;b++){const f=b*fsd/NF,p=Math.round(12*Math.log2(f/440)+69),pc=((p%12)+12)%12;if(f>=38&&f<170)pcB[b]=pc;else if(f>=170&&f<=2100)pcT[b]=pc;}
 const CH=new Float64Array(nB*12),CB=new Float64Array(nB*12),re=new Float64Array(NF),im=new Float64Array(NF);
 const frame=(n,a)=>{const c=Math.round((tau[n]+tau[n+1])*.5*fsd)-half;for(let i=0;i<NF;i++){const q=c+i;a[i]=q>=0&&q<di?xd[q]*win[i]:0;}};
 for(let n=0;n<nB;n+=2){frame(n,re);if(n+1<nB)frame(n+1,im);else im.fill(0);fftIP(re,im,cs,sn);
   for(let b=1;b<half;b++){if(pcB[b]<0&&pcT[b]<0)continue;const ar=re[b],ai=im[b],br=re[NF-b],bi=im[NF-b];
     const P1=((ar+br)*.5)**2+((ai-bi)*.5)**2,P2=((ai+bi)*.5)**2+((br-ar)*.5)**2,A=pcB[b]>=0?CB:CH,pc=pcB[b]>=0?pcB[b]:pcT[b];
     A[n*12+pc]+=P1;if(n+1<nB)A[(n+1)*12+pc]+=P2;}
   if((n&63)===62)await yieldUI();}
 const nrm=A=>{let mx=0;const tot=new Float64Array(nB);for(let n=0;n<nB;n++){let s=0;for(let p=0;p<12;p++)s+=A[n*12+p];tot[n]=s;if(s>mx)mx=s;}
   for(let n=0;n<nB;n++){if(tot[n]<mx*1e-5){for(let p=0;p<12;p++)A[n*12+p]=0;continue;}let s=0;for(let p=0;p<12;p++){const v=Math.sqrt(A[n*12+p]);A[n*12+p]=v;s+=v*v;}s=Math.sqrt(s)||1;for(let p=0;p<12;p++)A[n*12+p]/=s;}};
 nrm(CH);nrm(CB);
 return {nB,E,ES,CH,CB};}
// de sporen samen: per mogelijke plaats van het frasebegin (q = 0..15: tel n begint een frase als n%16==q) een score
function phraseFind(M,X){const {nB,E,CH,CB}=M;
 const BE=new Float64Array(nB*6);for(let n=0;n<nB;n++)for(let b=0;b<6;b++){let s=0;for(let q=0;q<4;q++)s+=E[(n*4+q)*6+b];BE[n*6+b]=s/4;}
 const fl=new Float64Array(6),sig=new Float64Array(6),LE=new Float64Array(nB*6);
 for(let b=0;b<6;b++){const a=[];for(let n=0;n<nB;n++)a.push(BE[n*6+b]);a.sort((x,y)=>x-y);fl[b]=Math.max(1e-14,a[Math.floor(a.length*.9)]*1e-3);
   let m=0;for(let n=0;n<nB;n++){LE[n*6+b]=Math.log(BE[n*6+b]+fl[b]);m+=LE[n*6+b];}m/=nB;let v=0;for(let n=0;n<nB;n++)v+=(LE[n*6+b]-m)**2;sig[b]=Math.max(.15,Math.sqrt(v/nB));}
 const PS=new Float64Array((nB+1)*6);for(let n=0;n<nB;n++)for(let b=0;b<6;b++)PS[(n+1)*6+b]=PS[n*6+b]+LE[n*6+b];
 const wm=(b,i,j)=>(PS[j*6+b]-PS[i*6+b])/(j-i);
 const EN=(n,w)=>{if(n<w||n+w>nB)return 0;let d=0;for(let b=0;b<6;b++)d+=Math.min(3,Math.abs(wm(b,n,n+w)-wm(b,n-w,n))/sig[b]);return d;};
 const ta=new Float64Array(12),tb=new Float64Array(12);
 const HN=(A,n,w)=>{if(n<w||n+w>nB)return 0;ta.fill(0);tb.fill(0);for(let k=n-w;k<n;k++)for(let p=0;p<12;p++)ta[p]+=A[k*12+p];for(let k=n;k<n+w;k++)for(let p=0;p<12;p++)tb[p]+=A[k*12+p];
   let d=0,x=0,y=0;for(let p=0;p<12;p++){d+=ta[p]*tb[p];x+=ta[p]*ta[p];y+=tb[p]*tb[p];}return x>1e-9&&y>1e-9?1-d/Math.sqrt(x*y):0;};
 const H4=new Float64Array(nB),B4=new Float64Array(nB),STR=new Float64Array(nB),SO=new Float64Array(nB),KO=new Float64Array(nB);
 const sl=(n,q,b)=>E[(n*4+q)*6+b];
 const SOW=.5,ES=M.ES,flS=ES?Math.max(1e-14,Array.from(ES).sort((x,y)=>x-y)[Math.floor(ES.length*.9)]*1e-3):0;
 for(let n=0;n<nB;n++){H4[n]=HN(CH,n,4);B4[n]=HN(CB,n,4);STR[n]=EN(n,4)+EN(n,8)+2*HN(CH,n,8)+HN(CB,n,8);
   // aanslag óp de tel: het eerste zestiende van de tel tegenover het laatste zestiende ervoor (wat later in de tel gebeurt,
   // zoals een kick op 2,5 bij electro, telt dan niet mee)
   const pv=n>0?n-1:0;const so0=Math.log(sl(n,0,3)+.5*sl(n,0,2)+fl[3])-Math.log(sl(pv,3,3)+.5*sl(pv,3,2)+fl[3]);SO[n]=ES?SOW*(Math.log(ES[n*4]+flS)-Math.log(ES[pv*4+3]+flS))+(1-SOW)*so0:so0;
   KO[n]=Math.log(sl(n,0,0)+fl[0])-Math.log(sl(pv,3,0)+fl[0]);}
 // t-toets: tellen in set A tegenover de rest (per gebied)
 const tt=(v,i0,i1,inA)=>{let sa=0,ca=0,sb=0,cb=0,S=0,SS=0;for(let n=i0;n<i1;n++){const x=v[n];S+=x;SS+=x*x;if(inA(n)){sa+=x;ca++;}else{sb+=x;cb++;}}
   const C=ca+cb;if(ca<6||cb<6)return 0;const m=S/C,sd=Math.sqrt(Math.max(1e-12,SS/C-m*m));return (sa/ca-sb/cb)/(sd*Math.sqrt(1/ca+1/cb));};
 const cap=(z,c)=>c*Math.tanh(z/c),mod=(a,m)=>((a%m)+m)%m;
 const F16=[1,0,0,0,.25,0,0,0,.55,0,0,0,.25,0,0,0],fM=F16.reduce((a,b)=>a+b)/16,fS=Math.sqrt(F16.reduce((a,b)=>a+b*b,0)/16-fM*fM);
 const PRI=[1,0,0,0,.6,0,0,0,.75,0,0,0,.6,0,0,0];
 const peaks=(i0,i1)=>{const P=[];for(let n=Math.max(i0,4);n<Math.min(i1,nB-4);n++){const v=STR[n];if(v<=0)continue;let ok=true;
     for(let d=1;d<=3&&ok;d++){if(STR[n-d]>v||STR[n+d]>=v)ok=false;}if(!ok)continue;let mn=v;for(let d=-6;d<=6;d++){const q=n+d;if(q>=0&&q<nB&&STR[q]<mn)mn=STR[q];}P.push([n,v-mn]);}
   let mx=0;for(const p of P)mx=Math.max(mx,p[1]);return P.filter(p=>p[1]>=.18*mx&&p[1]>.5);};
 const FE=[1,0,0,0,.1,0,0,0,.2,0,0,0,.1,0,0,0];   // scherper: om op het einde een verschuiving van 8 tellen te zien
 const strZ=(P,K)=>{K=K||F16;const kM=K.reduce((a,b)=>a+b)/16,kS=Math.sqrt(K.reduce((a,b)=>a+b*b,0)/16-kM*kM);const s=new Float64Array(16);let w2=0;for(const [n,w] of P){w2+=w*w;for(let q=0;q<16;q++)s[q]+=w*K[mod(n-q,16)];}
   const m=s.reduce((a,b)=>a+b)/16,den=Math.sqrt(w2)*kS+1e-9;return Array.from(s,x=>w2>0?(x-m)/den:0);};
 // alle sporen voor één gebied [i0,i1); pri = lijst [tel, gewicht] (eerste kick, begin, drop)
 const score=(i0,i1,pri)=>{const z4=(v,i0_)=>[0,1,2,3].map(p=>tt(v,i0_,i1,n=>(n&3)===p));
   const zH=z4(H4,i0+4),zB=z4(B4,i0+4);
   // clap/snare: tel 2 en 4 (backbeat) of alleen tel 3 (half-time)
   const zBB=[0,1,2,3].map(p=>tt(SO,i0,i1,n=>((n-p)&1)===1)),zHT=[0,1,2,3].map(p=>tt(SO,i0,i1,n=>((n-p)&3)===2));
   const mBB=Math.max(...zBB),mHT=Math.max(...zHT),wBB=1/(1+Math.exp(-(mBB-mHT)/1.5));
   const zS=[0,1,2,3].map(p=>wBB*cap(zBB[p],3)+(1-wBB)*cap(zHT[p],3));
   let zK=z4(KO,i0);const pK=zK.indexOf(Math.max(...zK)),pS=zHT.indexOf(mHT);
   if(wBB<.5&&mod(pK-pS,4)===2)zK=zK.map(()=>0);          // reggae one-drop: kick samen met de snare op tel 3: kick zegt dan niets over tel 1
   // one-drop met skank op 2 en 4 (die telt nu als backbeat): één kick per maat, en precies daar ook een rim/snare (tel 3),
   // terwijl de andere tel tussen de skanks leeg is. Dan staat de kick op tel 3 en niet op tel 1.
   else if(wBB>=.5&&X.bpm>0&&X.bpm<100){const zs=zK.slice().sort((x,y)=>y-x),pB=zBB.indexOf(mBB);   // alleen trage nummers (reggae 60-95 bpm)
     if(zs[0]-zs[1]>=3&&((pK-pB)&1)===0){const so=[0,1,2,3].map(p=>{let a=0,c=0;for(let n=i0;n<i1;n++)if((n&3)===p){a+=SO[n];c++;}return c?a/c:0;});
       if(so[pK]-so[(pK+2)&3]>=1.2){const z0=zK.slice();zK=z0.map((_,p)=>z0[(p+2)&3]);}}}
   const P=peaks(i0,i1),zT=strZ(P),zTs=strZ(P,FE);
   const S=new Float64Array(16),part={h:0,b:0,s:0,k:0,t:0};
   for(let q=0;q<16;q++){const p=q&3;S[q]=.8*cap(zH[p],3)+.5*cap(zB[p],3)+.9*zS[p]+.5*cap(zK[p],3)+1.1*cap(zT[q],5);
     for(const [e,w] of pri)if(e!=null)S[q]+=w*PRI[mod(e-q,16)];}
   const B4s=[0,1,2,3].map(p=>.8*cap(zH[p],3)+.5*cap(zB[p],3)+.9*zS[p]+.5*cap(zK[p],3));   // alleen de maat-sporen (zonder structuur en zonder gok)
   if(globalThis.DBG){const pm=v=>[0,1,2,3].map(p=>{let a=0,c=0;for(let n=i0;n<i1;n++)if((n&3)===p){a+=v[n];c++;}return a/c;});return {S,zH,zB,zS,zK,zT,zTs,P,wBB,B4s,soM:pm(SO),koM:pm(KO)};}
   return {S,zH,zB,zS,zK,zT,zTs,P,wBB,B4s};};
 const best=S=>{let q=0;for(let i=1;i<16;i++)if(S[i]>S[q])q=i;let o=-1e9,o2=-1e9;for(let i=0;i<16;i++){if((i&3)!==(q&3))o=Math.max(o,S[i]);else if(i!==q)o2=Math.max(o2,S[i]);}return {q,cb:S[q]-o,cp:S[q]-o2};};
 // eerste muziek: eerste tel met duidelijke klank
 let tot=[];for(let n=0;n<nB;n++){let s=0;for(let b=0;b<6;b++)s+=BE[n*6+b];tot.push(s);}const tmed=tot.slice().sort((a,b)=>a-b)[nB>>1];let on0=null;for(let n=0;n<nB;n++)if(tot[n]>.05*tmed){on0=n;break;}
 // drop zonder beperking (enkel als spoor): eerste tel die het nieuwe basniveau haalt
 const eb=n=>BE[n*6]+BE[n*6+1],i1S=Math.min(nB,X.i1S),post=n=>{let s=0;for(let k=n;k<n+8;k++)s+=eb(k);return s/8;},pre=n=>{let s=0;for(let k=n-8;k<n;k++)s+=eb(k);return s/8;};
 const findDrop=allow=>{let mx=0;for(let n=8;n+8<=i1S;n++)mx=Math.max(mx,post(n));if(!(mx>0))return null;let d=null;
   for(let n=8;n+8<=i1S;n++){if(!allow(n))continue;if(post(n)>=.72*mx&&post(n)/(pre(n)+1e-12)>=1.6){d=n;for(let j=n+1;j<=n+8&&j+8<=i1S;j++)if(allow(j)&&post(j)/(pre(j)+1e-12)>post(d)/(pre(d)+1e-12))d=j;break;}}
   if(d==null){let bq=1.45;for(let n=8;n+8<=i1S;n++){if(!allow(n))continue;const q=post(n)/(pre(n)+1e-12);if(q>bq&&post(n)>.5*mx){bq=q;d=n;}}}
   return d;};
 let d0=findDrop(()=>true);
 if(d0!=null){const lv=post(d0);while(d0+1<i1S&&eb(d0)<.6*lv&&eb(d0+1)>=.6*lv)d0++;}   // een zwakke basnoot vlak vóór de drop is de drop niet
 const nE=X.nE,pri=[[X.k1,1.5]];if(on0!=null&&on0!==X.k1)pri.push([on0,.6]);if(d0!=null&&d0!==X.k1)pri.push([d0,1.3]);   // eerste kick en drop vallen soms samen: niet dubbel tellen
 const bar=R=>{const b=[0,1,2,3].map(p=>Math.max(...[0,1,2,3].map(k=>R.S[p+4*k])));let p=0;for(let i=1;i<4;i++)if(b[i]>b[p])p=i;const o=Math.max(...b.filter((_,i)=>i!==p));return {p,c:b[p]-o};};
 let RS;
 if(X.cons){const RA=score(0,nB,pri);RS=RA;
   // een ingevoegde halve maat (zeldzaam) verschuift tel 1: het begin apart nakijken; alleen bij een duidelijk ander antwoord telt dat
   const nS=Math.min(nB,Math.max(64,Math.min(nE,X.i1S||nE)));if(nS<nB-32){const R0=score(0,nS,pri),a=bar(RA),b=bar(R0);if(b.p!==a.p&&b.c>=2.5&&b.c>a.c)RS=R0;}}
 else RS=score(0,Math.min(nB,Math.max(nE,48)),pri);
 const bS=best(RS.S),pS=bS.q&3;
 if(globalThis.DBG){const o=[];for(let w=0;w+64<=nB;w+=32){const b=bar(score(w,w+64,[]));o.push(w+':'+b.p+'/'+b.c.toFixed(1));}console.log('win',o.join(' '),'d0',d0);}
 // drop: alleen op tel 1 van een maat
 let d=findDrop(n=>(n&3)===pS),pD=pS;
 // rond de drop zelf nog eens de maat nakijken (een ingevoegde halve maat in het intro verschuift tel 1 daar)
 if(d0!=null){const w0=Math.max(0,d0-48),w1=Math.min(nB,d0+64);if(w1-w0>=64){const RL=score(w0,w1,[[d0,1.3]]),bl=bar(RL),bg=bar(RS);
   if(bl.p!==pS&&bl.c>=2.5&&bl.c>bg.c+.5){pD=bl.p;const dl=findDrop(n=>(n&3)===pD);if(dl!=null){d=dl;dlog('maat: rond de drop ligt tel 1 anders (zeker '+bl.c.toFixed(1)+' t.o.v. '+bg.c.toFixed(1)+')');}else pD=pS;}}}
 // het einde: frase uit de veranderingen in de laatste 150 s; maat van het hele nummer, tenzij het einde zelf duidelijk iets anders zegt
 let qE=bS.q,cE=0,pE=pS;
 if(nB-nE>=48){const RE=score(nE,nB,[]);if(globalThis.DBG)console.log('RE bar',JSON.stringify(bar(RE)),'RS bar',JSON.stringify(bar(RS)),'S',Array.from(RE.S,x=>x.toFixed(1)).join(' '));
   if(X.cons){const b=bar(RE),bg=bar(RS);if(b.p!==pS&&b.c>=1.2&&(b.c>=2.5||b.c>=bg.c+.8)){pE=b.p;dlog('maat: op het einde ligt tel 1 anders (zeker '+b.c.toFixed(1)+' t.o.v. '+bg.c.toFixed(1)+')');}}
   else{const b=bar(RE);pE=b.p;}
   const SE=new Float64Array(16);for(let q=0;q<16;q++)SE[q]=(q&3)===pE?cap(RE.zTs[q],5)+.25*cap(RE.zT[q],5)+(q===bS.q?.4:0)+(X.cons?0:.3*RE.S[q]):-1e9;
   let bE=best(SE);
   // frase-volger (test v125): loopt de structuurwissels in volgorde af; een verschuiving (bv. 2 extra maten) kost TAU, daarna
   // telt de nieuwe plek. Zo bepalen de laatste wissels (waar de mix gebeurt) de frase op het einde, niet het gemiddelde.
   const TAU=1;if(RE.P.length>=3&&TAU<50){const Pq=RE.P.slice().sort((x,y)=>x[0]-y[0]),rm=Math.sqrt(Pq.reduce((a,p)=>a+p[1]*p[1],0)/Pq.length)+1e-9,fM=FE.reduce((a,x)=>a+x,0)/16;
     let dp=[0,1,2,3].map(k=>{const q=(pE+4*k)&15;return (q===bS.q?.4:0)+(X.cons?0:.1*RE.S[q]);});
     for(const [n,w] of Pq){const wn=w/rm,bm=Math.max(...dp);dp=dp.map((v,k)=>Math.max(v,bm-TAU)+wn*(FE[mod(n-((pE+4*k)&15),16)]-fM));}
     const o=[0,1,2,3].sort((x,y)=>dp[y]-dp[x]),qV=(pE+4*o[0])&15;
     if(globalThis.DBG)console.log('volger',dp.map(x=>x.toFixed(2)).join(' '),'→',qV,'(SE',bE.q+')');
     if(qV!==bE.q){dlog('frase op het einde: de laatste wissels zeggen '+qV+' i.p.v. '+bE.q);bE={q:qV,cp:dp[o[0]]-dp[o[1]],cb:bE.cb};}}
   qE=bE.q;cE=bE.cp;if(globalThis.DBG)console.log('SE',Array.from(SE,x=>x<-1e8?'.':x.toFixed(1)).join(' '),'zTs',Array.from(RE.zTs,x=>x.toFixed(1)).join(' '),'peaks',RE.P.map(([n,w])=>(n%16)+':'+w.toFixed(1)).join(' '));}
 return {q:bS.q,cb:bS.cb,cp:bS.cp,d,d0,qE,cE,on0,part:RS,peaks:RS.P.length};}
// hoe goed valt een grid op de aanslagen in [t0,t1)? (gemiddelde aanslag op de tellen t.o.v. gemiddeld; >1 = beter dan toeval)
function gridFit(L,R2,sr,t0,t1,b0,bt){let dn=DNZ;const hop=Math.round(sr*.004),i0=Math.max(0,Math.floor(t0*sr)),i1=Math.min(L.length,Math.floor(t1*sr)),nF=Math.floor((i1-i0)/hop);if(nF<500)return 0;
 const a=Math.exp(-2*Math.PI*150/sr),c1=Math.exp(-2*Math.PI*1000/sr),c5=Math.exp(-2*Math.PI*5000/sr);let y1=0,y2=0,u1=0,u2=0,w1=0,w2=0,pb=0,pm=0,sb=0,sm=0;
 const ob=new Float32Array(nF),om=new Float32Array(nF);
 for(let f=0,i=i0;f<nF;f++){let qb=0,qm=0;for(let j=0;j<hop;j++,i++){const v=(L[i]+R2[i])*.5+(dn=-dn);y1=a*y1+(1-a)*v;y2=a*y2+(1-a)*y1;u1=c1*u1+(1-c1)*v;u2=c1*u2+(1-c1)*u1;w1=c5*w1+(1-c5)*v;w2=c5*w2+(1-c5)*w1;const m=w2-u2;qb+=y2*y2;qm+=m*m;}
   qb=Math.sqrt(qb/hop);qm=Math.sqrt(qm/hop);ob[f]=Math.max(0,qb-pb);om[f]=Math.max(0,qm-pm);pb=qb;pm=qm;sb+=ob[f];sm+=om[f];}
 const kb=1/(sb/nF+1e-12),kM=.8/(sm/nF+1e-12);let s=0,c=0;
 for(let t=b0+Math.ceil((t0-b0)/bt)*bt;t<t1;t+=bt){const f=Math.round((t-t0)*sr/hop);let m=0;for(let k=f-2;k<=f+3;k++)if(k>=0&&k<nF){const v=ob[k]*kb+om[k]*kM;if(v>m)m=v;}s+=m;c++;}
 return c?s/c/1.8:0;}
async function anBodyRB(r,ab,done){const t0=performance.now();
 const sr=ab.sampleRate,L=ab.getChannelData(0),R2=ab.numberOfChannels>1?ab.getChannelData(1):L,Dur=L.length/sr,N1=Math.min(L.length,Math.floor(150*sr));
 let G=null;try{G=beatGrid(L.subarray(0,N1),R2.subarray(0,N1),sr,+r.bpm||lockB());}catch(e){dlog('beat: '+e.message);}
 if(!G){done({drop:null,bpm:0,b0:null,ks:null,kick:null});return;}
 await yieldUI();
 // het einde apart meten: zelfde grid (dan een nog preciezer tempo over het hele nummer) of verschoven (dan een eigen grid)
 let bt=G.bt,b0=G.b0,cons=true,EG=null;const tS=Math.max(0,Dur-150);
 if(tS>45){const s0=Math.floor(tS*sr);let GE=null;try{GE=beatGrid(L.subarray(s0),R2.subarray(s0),sr,G.bpm,.012);}catch(e){}
   if(GE){const tE=tS+GE.b0,n=Math.round((tE-b0)/bt),dph=tE-(b0+n*bt),rt=GE.bt/bt-1;
     if(Math.abs(dph)<.012&&Math.abs(rt)<2e-4){if(n>64)bt=(tE-b0)/n;}
     else{const fG=gridFit(L,R2,sr,tS,Dur,b0,bt),fE=gridFit(L,R2,sr,tS,Dur,tE,GE.bt);   // de meting van het einde kan zelf een halve tel mis zijn: welke grid past daar echt?
       if(fE>1.15*fG){cons=false;EG={b0:tE,bt:GE.bt};dlog('beatgrid: einde verschoven ('+Math.round(dph*1000)+' ms, tempo '+(rt*100).toFixed(3)+'%, past '+fE.toFixed(2)+' t.o.v. '+fG.toFixed(2)+'): eigen grid voor het einde');}
       else dlog('beatgrid: einde gemeten op '+Math.round(dph*1000)+' ms, maar de grid van het begin past daar beter ('+fG.toFixed(2)+' t.o.v. '+fE.toFixed(2)+')');}}
   await yieldUI();}
 const tau=[];let nE=0;
 if(cons){for(let n=0;b0+(n+1)*bt<=Dur;n++)tau.push(b0+n*bt);nE=Math.max(0,Math.ceil((tS-b0)/bt));}
 else{for(let n=0;b0+(n+1)*bt<tS;n++)tau.push(b0+n*bt);const last=tau.length?tau[tau.length-1]:b0-bt;let m=Math.ceil((last+.5*EG.bt-EG.b0)/EG.bt);nE=tau.length;for(;EG.b0+(m+1)*EG.bt<=Dur;m++)tau.push(EG.b0+m*EG.bt);}
 if(tau.length<64){done({drop:null,bpm:G.bpm,b0:G.b0,ks:G.k1,kick:G.k1});return;}
 tau.push(tau[tau.length-1]+(cons?bt:EG.bt));
 const idx=t=>t==null?null:Math.round((t-b0)/bt);
 let M=null;try{M=await songMap(L,R2,sr,tau);}catch(e){dlog('maat: '+e.message);}
 let P=null;if(M)try{P=phraseFind(M,{cons,nE,k1:idx(G.k1),i1S:idx(150),bpm:60/bt});}catch(e){dlog('maat: '+e.message);}
 const bpm=60/bt;
 if(!P){done({drop:null,bpm,b0,ks:G.k1,kick:G.k1});return;}
 const k1i=idx(G.k1)!=null?idx(G.k1):0;
 // ks: frasebegin vanaf de drop terug (op of na de eerste kick), anders het frasebegin op of vóór de eerste kick
 let ksn;if(P.d!=null){let m=0;while(P.d-16*(m+1)>=k1i)m++;ksn=P.d-16*m;}
 else{ksn=k1i-rbM16(k1i-P.q);if(ksn<0)ksn=k1i-((k1i-P.q)%4+4)%4;if(ksn<0)ksn+=4;}
 const tAt=n=>tau[Math.max(0,Math.min(tau.length-1,n))];
 // einde: het eerste frasebegin in het laatste stuk
 let ksE=null;{let n=nE;while(n<tau.length-1&&rbM16(n-P.qE)!==0)n++;if(n<tau.length-1)ksE=tAt(n);}
 const v={drop:P.d!=null?tAt(P.d):null,bpm,b0,ks:tAt(ksn),kick:G.k1,ksE,bpmE:cons?0:60/EG.bt,eT:tS,cb:P.cb,cp:P.cp};
 if(globalThis.DBG)v._d={b0,bt,nE,tau,P,cons,EG};
 const R=P.part,f=a=>a.map(x=>x.toFixed(1)).join('/');
 dlog('maat: tel 1 '+(P.cb>=2?'zeker':P.cb>=.8?'vrij zeker':'onzeker')+' ('+P.cb.toFixed(1)+'), frase '+P.cp.toFixed(1)+' | akkoord '+f(R.zH)+' bas '+f(R.zB)+' clap '+f(R.zS)+(R.wBB<.5?' (half-time)':'')+' kick '+f(R.zK)+' | '+P.peaks+' wissels'+
   (P.d0!=null&&P.d!=null&&P.d0!==P.d?' | drop van tel '+rbMod(P.d0-P.q,4)+' naar tel 1 gezet':'')+' | einde: frase '+(rbM16(P.qE-P.q)?'verschoven '+rbM16(P.qE-P.q)+' tellen':'zelfde')+' ('+P.cE.toFixed(1)+') | '+Math.round(performance.now()-t0)+' ms');
 done(v);}
const rbM16=a=>((a%16)+16)%16,rbMod=(a,m)=>((a%m)+m)%m;
// ==== RB-ANALYSE END ====
window.bufHook=(u,ab)=>{const L=[AU.r,NX&&NX.r,MX.s&&MX.s.i,cur].filter(Boolean);let r=L.find(x=>x.stream===u);if(!r&&typeof R!=='undefined')r=R.find(x=>x.stream===u);
 if(r&&!(MX.an[r.key]&&MX.an[r.key].bpm>0)&&!(MX.anP&&MX.anP[r.key]))anNow(r,ab);};
window.mixKeep=el=>!!(MX.tail&&MX.tail.el===el);   // het oude nummer loopt nog uit met galm: niet meteen stilzetten
// iPhone vergrendeld: loopt het geluid via effecten en zet de gsm die stil, dan gewoon verder op de gewone speler
function deckGuard(){const el=AU.el;if(!document.hidden||!isDeck(el)||el.paused||!AU.det||AU.det.state==='running'||AU.call||AU.cm)return;
 if(typeof asBusy==='function'&&asBusy())return;const r=AU.r,t=el.currentTime;if(!r)return;dlog('effecten vallen stil (vergrendeld): gewone speler');
 AU.tp=performance.now();const b=AU.b;b.src=r.stream;b.load();const go=()=>{b.removeEventListener('loadedmetadata',go);try{b.currentTime=t;}catch(_){}
   b.play().then(()=>dlog('verder op gewone speler')).catch(e=>dlog('gewone speler: '+(e&&e.name||e)));};b.addEventListener('loadedmetadata',go);
 AU.el=b;try{el.pause();}catch(_){}}

/* iPhone: app dicht mag de muziek niet stoppen (v115). Geluid via de effecten (WebAudio) valt op het beginscherm stil.
   Daarom speelt de gewone speler AU.b hetzelfde nummer stil mee (schaduw, op dezelfde plek). Gaat de app dicht, dan wordt
   de schaduw meteen hoorbaar en stopt de effectspeler: geen gat, niets herladen. App terug open = weer naar de effectspeler,
   op dezelfde plek (zodat de volgende mix weer met galm en echo kan). */
MX.sh=null;MX.back=null;
const clamp=(v,m)=>Math.max(-m,Math.min(m,v));
function shadow(){if(VOLOK||!MX.on||document.hidden)return;const e=AU.el,b=AU.b,r=AU.r,now=performance.now();
 if(MX.back){backStep();return;}
 if(e===b){if(MX.sh)MX.sh=null;backStart();return;}
 if(!isDeck(e)||!r||e.paused||!AU.want||AU.cm||AU.call||(MX.s&&MX.s.loaded)||now-(MX.hT||0)<8000){if(MX.sh){try{b.pause();}catch(_){}MX.sh=null;}return;}   // tijdens en net na een mix: geen extra speler (minder werk voor de gsm)
 if(!MX.sh||MX.sh.key!==r.key||MX.sh.el!==e){MX.sh={key:r.key,el:e,t:now,sk:0};b.muted=true;
   if(b.src!==r.stream){b.src=r.stream;b.preload='auto';b.load();}b.onerror=null;b.playbackRate=e.playbackRate;b.play().catch(()=>{});return;}
 b.muted=true;if(b.preservesPitch!==false)try{b.preservesPitch=b.webkitPreservesPitch=b.mozPreservesPitch=false;}catch(_){}   // stil: geen 'master tempo' nodig (minder rekenwerk)
 if(b.paused){if(b.readyState>=2&&now-MX.sh.t>1500){MX.sh.t=now;b.play().catch(()=>{});}return;}
 if(b.readyState<2)return;
 const d=b.currentTime-e.currentTime;
 if(Math.abs(b.playbackRate-e.playbackRate)>.001)b.playbackRate=e.playbackRate;
 if(Math.abs(d)>.25&&now-MX.sh.sk>3000){MX.sh.sk=now;try{b.currentTime=e.currentTime+.03;}catch(_){}}}   // alleen grof gelijk houden: geen snelheidswissels
function toPlain(why){if(VOLOK||!MX.on)return;const e=AU.el,b=AU.b,r=AU.r;
 if(MX.back){try{MX.back.d.pause();}catch(_){}MX.back=null;}
 if(!isDeck(e)||!r||e.paused||AU.cm||AU.call)return;
 if(MX.s&&!MX.s.done)mixAbort();if(MX.tail){try{MX.tail.el.pause();}catch(_){}MX.tail=null;}
 AU.tp=performance.now();const t=e.currentTime,sh=MX.sh;MX.sh=null;
 if(sh&&sh.key===r.key&&sh.el===e&&!b.paused&&b.readyState>=2&&Math.abs(b.currentTime-t)<.3){
   try{b.preservesPitch=b.webkitPreservesPitch=b.mozPreservesPitch=!RB;}catch(_){}b.playbackRate=e.playbackRate;b.muted=false;AU.el=b;try{e.pause();}catch(_){}dlog(why+': verder op gewone speler (zonder gat)');}
 else{try{b.preservesPitch=b.webkitPreservesPitch=b.mozPreservesPitch=!RB;}catch(_){}b.muted=false;if(b.src!==r.stream){b.src=r.stream;b.load();}AU.el=b;b.playbackRate=e.playbackRate;
   const go=()=>{try{if(Math.abs(b.currentTime-t)>.3)b.currentTime=t;}catch(_){}};if(b.readyState>=1)go();else b.addEventListener('loadedmetadata',go,{once:true});
   b.play().then(()=>dlog(why+': verder op gewone speler')).catch(err=>dlog('gewone speler: '+(err&&err.name||err)));try{e.pause();}catch(_){}}
 try{auUi();}catch(_){}}
function backStart(){const b=AU.b,r=AU.r;
 if(!r||b.paused||!AU.want||MX.s||AU.cm||AU.call||!corsOk(r.stream)||!fxReady()||b.readyState<2)return;
 if(!b.duration||b.duration-b.currentTime<20||performance.now()-(MX.bkT||0)<15000)return;MX.bkT=performance.now();
 const d=AU.d.paused?AU.d:AU.e;if(!chain(d))return;
 d.muted=false;d.volume=1;fx(d,Object.assign({},NEUTRAL,{dry:0}),.005);
 if(d.src!==r.stream){d.src=r.stream;d.preload='auto';d.load();}d.playbackRate=b.playbackRate;
 MX.back={d,key:r.key,t:performance.now(),st:0,ok:0};}
function backStep(){const B=MX.back,b=AU.b,d=B.d,r=AU.r;
 const stop=m=>{try{d.pause();}catch(_){}fx(d,NEUTRAL,.01);MX.back=null;if(m)dlog(m);};
 if(!r||r.key!==B.key||AU.el!==b||b.paused||MX.s)return stop();
 if(performance.now()-B.t>12000)return stop('terug naar de effecten lukt niet');
 if(!B.st){if(d.readyState>=1){B.st=1;try{d.currentTime=b.currentTime+.35;}catch(_){}d.play().catch(()=>{});}return;}
 if(d.paused||d.readyState<3)return;
 const err=d.currentTime-b.currentTime;
 if(Math.abs(err)>.3){try{d.currentTime=b.currentTime+.15;}catch(_){}B.ok=0;return;}
 if(Math.abs(err)>.012){d.playbackRate=b.playbackRate*(1-clamp(err*1.5,.06));B.ok=0;return;}
 if(++B.ok<4)return;
 d.playbackRate=b.playbackRate;AU.tp=performance.now();fx(d,NEUTRAL,.003);b.muted=true;AU.el=d;
 MX.sh={key:r.key,el:d,t:performance.now(),sk:performance.now()};MX.back=null;dlog('app open: terug op de effectspeler');try{auUi();}catch(_){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)toPlain('app dicht');});
window.addEventListener('pagehide',()=>toPlain('app dicht'));
window.mixToPlain=toPlain;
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
 const fO=isDeck(e)&&!!e._fx,fI=fO&&corsOk(i.stream)&&(VOLOK||!document.hidden)&&fxReady();   // beide via de effecten of beide gewoon: zelfde vertraging (bluetooth)
 const el=fI?(e===AU.d?AU.e:AU.d):AU.c;if(fI&&!chain(el))return null;
 if(okBpm(o)&&okBpm(i)&&o.beat0>=0){                  // op de tel
   if(mixOk(o)){const Ao=MX.an[o.key];if(Ao===undefined){analyze(o);return null;}if(Ao===null)return null;}   // eerst de echte beat van het huidige nummer
   const Ao=MX.an[o.key];let L=beatT(AU.rate||ro),b0=!RB&&Ao&&Ao.drop!=null?Ao.drop:(o._ks!=null?o._ks:(+o.beat0||0)),kE=1;
   // test v125: het oude nummer telt zijn frases op het einde vanaf de meting van het einde (en met het tempo van het einde)
   if(RB&&Ao&&Ao.ksE!=null&&Ao.bpm>0){b0=Ao.ksE;if(Ao.bpmE>0&&Math.abs(Ao.bpmE/Ao.bpm-1)<.04){kE=Ao.bpmE/Ao.bpm;L/=kE;}}
   const ph=PH*L;   // frases tellen vanaf de drop (begin van een frase), anders vanaf tel 1 waar de kick begint
   const lg=fI||fO;let IN_=lg?32:IN,SW_=lg?64:SW,si=Math.max(0,+i.beat0||0),dc=0;
   const sty=RB&&fI&&fO?mxStyle(o,i):null,OUT_=sty?sty.out:OUT;   // v127 test: overgang per genre
   const ri=rateFor(i),Lb=60/lockB()*ri;               // één tel van het slot in seconden van het nieuwe nummer
   if(fI||mixOk(i)){const A=MX.an[i.key];if(A===undefined){analyze(i);return null;}if(A===null)return null;   // even wachten tot tel 1 en de drop gevonden zijn
     // het nieuwe nummer start waar zijn kick begint (op de tel); zijn drop valt dan op de wissel
     // de drop is het begin van een frase: tel vanaf de drop terug in hele frases (16 tellen) tot vóór de kick
     const ks=A.ks!=null?A.ks:si,kick=A.kick!=null?A.kick:ks;
     if(A.drop!=null&&A.drop>=16*Lb-.05){let m=1;while(m<4&&A.drop-16*m*Lb>kick+.05&&A.drop-16*(m+1)*Lb>=-.02)m++;
       if(sty){if(sty.m>m){while(m<sty.m&&A.drop-16*(m+1)*Lb>=-.02)m++;}else m=Math.min(m,sty.m);}   // house: langer en rustig, dnb: korter
       si=A.drop-16*m*Lb;SW_=16*m;dc=1;}
     else{si=ks;SW_=fO?64:32;}
     si=Math.max(0,si);IN_=Math.max(8,Math.round(SW_/2));}
   const cut=!VOLOK&&!fO;                              // iPhone en het oude nummer kan niet zacht weg: wissel op de drop
   let need=(cut?SW_:(fO?SW_+OUT_:SW_))*L;               // hoeveel tijd de overgang nodig heeft
   let tb=b0+Math.floor((D-.6-need-b0)/ph)*ph;
   while(sty&&dc&&tb<t+3&&SW_>16){SW_-=16;si+=16*Lb;need=(SW_+OUT_)*L;tb=b0+Math.floor((D-.6-need-b0)/ph)*ph;}   // past de lange overgang niet meer: korter        // laatste frase-begin waarna de hele overgang nog past
   if(!fI&&!fO&&!VOLOK){const k=Math.round((D-35-b0)/ph);tb=b0+Math.max(1,k)*ph;if(tb>D-4)tb-=ph;while(tb<t+3&&tb+ph<D-4)tb+=ph;}  // iPhone zonder effecten: harde wissel, frase het dichtst bij 35 s voor het einde
   if(tb<t+3)return null;
   // vanaf het begin meespelen (stil) i.p.v. erin te springen: verspringen in een mp3 is vaak een fractie ernaast
   const early=si/ri<55&&(tb-t)/ro>si/ri+4;
   return {o,i,r:i,tb,ri,si,beat:1,L,el,fI,fO,cut,early,IN:IN_,SW:SW_,OUT:OUT_,st:sty,k:ri/(rateFor(o)||ro)*kE};}   // k = tempoverhouding nieuw/oud: blijft gelijk als je de tempo-schuif verschuift
 if(VOLOK&&D>40){const tb=D-9;if(tb<t+3)return null;return {o,i,r:i,tb,ri:rateFor(i),si:0,beat:0,L:0,el:AU.c,fI:false,fO,cut:false,IN,SW};}   // zonder bpm: zachte overgang van 8 s
 return null;}
const sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const lin=(a,b,x)=>a+(b-a)*Math.max(0,Math.min(1,x));
function tick(){deckGuard();shadow();if(MX.g)MX.g.rev(!!((MX.s&&MX.s.loaded&&(MX.s.fO||MX.s.fI))||MX.tail||performance.now()-(MX.hT||-1e9)<7000));if(!MX.on){if(MX.s)mixAbort();banner(null);return;}
 const e=AU.el,s=MX.s;banner(s&&!s.done?s:null);
 if(NX&&NX.r&&mixOk(NX.r)&&MX.an[NX.r.key]===undefined&&AU.det)analyze(NX.r);   // drop van het volgende nummer alvast zoeken
 if(AU.r&&mixOk(AU.r)&&MX.an[AU.r.key]===undefined&&AU.det)analyze(AU.r);     // ook het nummer dat nu speelt
 if(MX.tail){const T=MX.tail;if(performance.now()>T.end||T.el===AU.el){if(T.el!==AU.el){try{T.el.pause();}catch(_){}fx(T.el,NEUTRAL,.01);}MX.tail=null;}}
 if(s&&!s.done){
   if(AU.r===s.i&&AU.el===s.el)return;
   if(AU.r!==s.o||AU.el!==s.oe){mixAbort();return;}       // jij koos zelf iets anders of het nummer werd opnieuw geladen
   const o=e,ro=o.playbackRate||1,now=o.currentTime,left=(s.tb-now)/ro;   // seconden (echte tijd) tot het wisselpunt
   if(now<s.t0-1||(!s.started&&left<-.5)){dlog('mix: verspringen in het nummer, opnieuw plannen');mixAbort();return;}   // zelf verschoven
   s.t0=Math.max(s.t0,now);
   const x=s.el;
   if(!s.loaded&&left<(s.early?Math.max(28,s.si/s.ri+16):28)){s.loaded=1;x.muted=!s.fI;try{x.volume=s.fI?1:(VOLOK?0:1);}catch(_){}if(s.fI)fx(x,{bass:-30,high:-8,hp:20,lp:20000,dry:0,send:0},.01);
     x.src=s.i.stream;x.preload='auto';x.load();
     x.onerror=()=>{if(MX.s===s){if(s.fI)MX.nocors[hostOf(s.i.stream)]=1;dlog('mix: volgende laadt niet');mixAbort();}};
     try{x.preservesPitch=x.mozPreservesPitch=x.webkitPreservesPitch=!RB;}catch(_){}x.defaultPlaybackRate=x.playbackRate=s.ri;}
   if(s.k){s.ri=ro*s.k;}                                   // tempo-schuif verschoven tijdens de mix: het nieuwe nummer volgt mee (anders dubbel/naast elkaar)
   const want=s.si+(now-s.tb)*(s.k||s.ri/ro);              // waar het volgende nu zou moeten zitten (sec van dat nummer)
   // bufferspelers (test): op het sample precies starten, op de klok van het geluid; daarna nooit meer bijsturen
   if(!s.started&&x.isBuf&&o.isBuf&&x.buf&&left<(s.early?Math.max(20,s.si/s.ri+6):PRE+2)){const c=AU.det,lead=.12,when=c.currentTime+lead;
     const sw=c.currentTime+(s.tb-now)/ro,off=s.si-(sw-when)*s.ri;   // wisselmoment op de klok, en waar het nieuwe nummer dan moet zitten
     s.started=1;s.exact=1;AU.tp=performance.now();x.muted=false;x.playbackRate=s.ri;x.playAt(when,off);s.st=performance.now();
     dlog('mix: volgende start op het sample @'+now.toFixed(2)+' (wissel '+s.tb.toFixed(2)+', nieuw op '+off.toFixed(3)+' s)');}
   if(!s.started&&!(x.isBuf&&o.isBuf)&&want>=-.03&&(s.early||left<PRE+.15)){   // start pas als het nieuwe nummer echt op die plek kan zitten (niet vóór zijn begin)
s.started=1;AU.tp=performance.now();x.muted=!s.fI;try{x.currentTime=Math.max(0,want);}catch(_){}x.playbackRate=s.ri;x.play().catch(()=>{});
     s.st=performance.now();dlog('mix: volgende start stil @'+now.toFixed(1)+' wissel @'+s.tb.toFixed(1)+(s.fI?' (effecten in)':'')+(s.fO?' (effecten uit)':''));}
   if(s.started&&!x.paused){
     // iOS speelt soms maar één element tegelijk: viel het huidige stil, dan meteen wisselen
     if(o.paused&&performance.now()-s.st<1500){dlog('mix: maar één tegelijk, meteen wisselen');x.muted=false;try{x.volume=VOL*VOL;}catch(_){}fx(x,NEUTRAL,.05);hand(s,false);return;}
     const err=x.currentTime-Math.max(0,want);
     const quiet=left>0.05||(s.fI&&(now-s.tb)/s.L<2)||(!s.fI&&!VOLOK&&left>-.05);   // nog (bijna) niet te horen
     // bijsturen zoals een dj aan de pitch: niet elke 40 ms (dat hapert op iPhone), maar af en toe één korte duw.
     // Het verschil wordt gemiddeld over ~0,5 s (de klok van de speler verspringt in stapjes van enkele ms).
     if(s.exact){if(Math.abs(x.playbackRate-s.ri)>.0002)x.playbackRate=s.ri;   // tempo-schuif: meteen mee (zelfde klok, dus samen)
       else if(!AU.gl&&Math.abs(err)>.02&&performance.now()-(s.rs||0)>3000&&left>1){s.rs=performance.now();const c=AU.det,w=c.currentTime+.05;x.playAt(w,s.si+(o.currentTime+(w-c.currentTime)*ro-s.tb)*(s.k||s.ri/ro));dlog('mix: opnieuw gelijkgezet ('+Math.round(err*1000)+' ms)');}}   // tempo veranderd: opnieuw exact zetten
     else{
     const pn=performance.now();s.eb=s.eb||[];s.eb.push(err);if(s.eb.length>12)s.eb.shift();
     if(Math.abs(err)>.25||(quiet&&!s.early&&Math.abs(err)>.06)){if(want>0)try{x.currentTime=want;}catch(_){}s.eb=[];s.pz=0;}   // te ver ernaast: juist zetten
     else if(s.pz){if(pn>s.pz){x.playbackRate=s.ri;s.pz=0;s.eb=[];s.lc=pn;}}                      // duw voorbij: terug op het juiste tempo
     else if(Math.abs(x.playbackRate-s.ri)>.0015){x.playbackRate=s.ri;s.eb=[];}                    // tempo van het oude nummer veranderde: meteen mee
     else if(s.eb.length>=10&&pn-(s.lc||0)>(quiet?600:4000)){const m=s.eb.slice().sort((a,b)=>a-b)[s.eb.length>>1],thr=quiet?.005:.015;
       if(Math.abs(m)>thr){const mx=quiet?.04:.008,T=Math.max(.4,Math.min(quiet?1.5:4,Math.abs(m)/mx));
         x.playbackRate=s.ri*(1-m/T);s.pz=pn+T*1000;}else s.lc=pn;}}
     if(left<=0){
       const v=VOL*VOL;
       if(!s.beat){const p=Math.min(1,-left/8);x.muted=false;try{x.volume=v*Math.sin(p*Math.PI/2);o.volume=v*Math.cos(p*Math.PI/2);}catch(_){}if(p>=1)hand(s,false);return;}
       const b=(now-s.tb)/s.L,IN=s.IN,SW=s.SW;          // tellen sinds het wisselpunt
       // het nieuwe nummer: zacht binnen zonder bas (en wat minder hoog), op de drop komt de bas erin
       if(RB&&s.fI&&s.fO){mixRB(s,x,o,b);if(b>=SW+(s.OUT||16)){hand(s,true);return;}return;}
       if(s.fI)fx(x,{dry:b<SW-.25?.72*Math.sin(Math.min(1,b/IN)*Math.PI/2):1,bass:b<SW-.25?-30:0,high:lin(-6,0,b/IN)},b>=SW-.5&&b<SW+.5?.015:.08);
       else if(VOLOK){x.muted=false;try{x.volume=v*Math.sin(Math.min(1,b/IN)*Math.PI/2);}catch(_){}}
       else if(b>=SW-.02){x.muted=false;}
       // het oude nummer: vanaf het begin van het aftellen vloeit het stilaan weg: galm en (in de tweede helft) echo
       // groeien mee, bas en laag zakken, het wordt wat zachter. Net voor de drop een echo-worp; op de drop is de bas weg
       // en dooft het in 16 tellen zacht uit in galm en echo.
       if(s.fO){const q=Math.min(1,(b-SW)/OUT),c=Math.max(0,Math.min(1,b/SW)),c2=Math.max(0,Math.min(1,(b-SW/2)/(SW/2)));
         fx(o,{bass:b<SW-.25?lin(0,-3,c):-40,hp:b<SW?lin(20,45,c):lin(140,900,q),lp:b<SW?20000:lin(20000,3200,q),high:b<SW?lin(0,-3,c):lin(-3,-12,q),
           dry:b<SW?lin(1,.75,c):.75*Math.cos(q*Math.PI/2),send:b<SW?.32*Math.pow(c,1.3):lin(.32,.5,q),
           echo:b>=SW-1&&b<SW+1?.7:(b<SW?.28*c2:lin(.35,0,q))},b>=SW-1.5&&b<SW+1.5?.015:.12);
         try{MX.g.dl.delayTime.setTargetAtTime(Math.min(1.9,s.L/ro*.75),MX.g.c.currentTime,.05);}catch(_){}
         if(b>=SW+OUT){hand(s,true);return;}}
       else if(VOLOK){try{o.volume=v*Math.cos(Math.max(0,Math.min(1,(b-(SW-IN))/IN))*Math.PI/2);}catch(_){}if(b>=SW){hand(s,false);return;}}
       else if(b>=SW-.02){o.muted=true;hand(s,false);return;}}}       // iPhone: oud nummer stopt precies op de drop
   return;}
 if(MX.s&&MX.s.done)MX.s=null;
 if(isDeck(e)&&!MX.s)fx(e,{},.1);                         // volume bijhouden
 if(!AU.want||!e||e.paused)return;
 if(e.duration&&e.duration-e.currentTime<(RB?190:110)&&!MX.s){const p=plan();if(p){p.oe=e;p.t0=e.currentTime;MX.s=p;dlog('mix gepland: '+(p.st?p.st.n+' ('+p.SW/4+' maten) ':'')+(p.beat?'op de tel':'zacht')+(p.fI||p.fO?' met effecten':'')+' @'+p.tb.toFixed(1)+'/'+e.duration.toFixed(0)+' over '+Math.round((p.tb-e.currentTime)/(e.playbackRate||1))+' s');}}}
// test (v123): properdere overgang zoals een dj met EQ. Alles glijdt (geen sprongen):
// tellen 0..SW/2: nieuw nummer komt zacht binnen zonder bas; SW/2..SW: nieuw op volle sterkte, oud verliest wat hoog
// en krijgt in de laatste 8 tellen een beetje galm; laatste tel een korte echo; op de drop (SW) wisselt de bas in één tel
// (nieuw erbij, oud weg) en daarna dooft het oude nummer in 8 tellen uit. Het nieuwe nummer staat dus al vóór de drop
// helder en luid in de mix.
// v127 (test, gebruiker: 'house en lange nummers mogen langer duren en rustig op gang komen, de mix aangepast per genre'):
// stijl per genre (mxStyle): lang = house/techno/minimal/disco of nummers > 6,5 min: tot 32 maten vóór de drop, het nieuwe nummer
// komt heel traag op gang (eerst alleen hoog en zacht, filter gaat traag open), bas wisselt over 2 tellen, het oude dooft 32 tellen uit;
// midden = breaks/electro/garage: tot 16 maten, 16 tellen uitdoven; kort = drum and bass/jungle/dubstep: 8 maten, snelle baswissel,
// 8 tellen uitdoven; dub = reggae/dub/trip-hop/trager dan 100 bpm: 8 maten, het oude nummer verdwijnt in een echo op de wissel.
// Beide nummers samen worden een fractie zachter (geen samendrukken meer in de master: dat pompte en klonk slechter).
function mxStyle(o,i){const tg=r=>((r&&r.tags)||[]).join(' ').toLowerCase(),T=tg(o)+' | '+tg(i),bp=lockB()||124,d=(AU.el&&AU.el.duration)||0;
 if(/drum ?(and|&|n|'n'|&amp;)? ?bass|\bdnb\b|jungle|dubstep|grime|footwork|juke|hardcore|neurofunk|halftime/.test(T))return {n:'kort',m:2,out:8,bs:1,hp0:250};
 if((/reggae|\bdub\b|dubwise|steppers|roots|downtempo|trip ?hop|hip ?hop/.test(T)&&!/techno|house/.test(T))||bp<100)return {n:'dub',m:2,out:8,bs:1,hp0:220,echo:1};
 if(/house|techno|minimal|\bdeep\b|progressive|trance|disco|microhouse/.test(T)||d>390)return {n:'lang',m:8,out:32,bs:2,hp0:420};
 return {n:'midden',m:4,out:16,bs:1,hp0:300};}
function mixRB(s,x,o,b){const SW=s.SW,st=s.st||{n:'midden',out:16,bs:1,hp0:300},OB=s.OUT||16,h=SW/2,sm=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
 const lang=st.n==='lang',dub=!!st.echo,swp=sm((b-(SW-st.bs/2))/st.bs),q=Math.max(0,Math.min(1,(b-SW)/OB)),qs=sm(q);
 // nieuw nummer: volume en filter
 const up=lang?.82*Math.pow(sm(b/(SW*.85)),1.7)+.18*sm((b-(SW-8))/8):.9*sm(b/h)+.1*sm((b-h)/h);
 const op=lang?Math.pow(sm(b/SW),1.5):sm(b/SW),hpN=st.hp0*Math.pow(20/st.hp0,op);
 // oud nummer: tot de drop bijna gewoon, daarna wegfilteren (lang = trager en verder)
 const oDry=b<SW?1-(lang?.12:.08)*sm((b-h)/h):(dub?Math.cos(sm(q*1.6)*Math.PI/2):Math.cos(qs*Math.PI/2));
 const head=1-.2*Math.min(up,oDry);   // samen een fractie zachter: geen pompen, geen begrenzer die ingrijpt
 fx(x,{dry:up*head,bass:lin(-26,0,swp),high:lin(lang?-6:-4,0,sm(b/SW)),hp:hpN,lp:20000,send:0,echo:0},lang?.2:.12);
 fx(o,{dry:oDry*head,bass:lin(0,-30,swp),high:lin(0,-3,sm((b-h)/h))-(lang?4:3)*qs,hp:20*Math.pow(lang?60:90,lang?Math.pow(q,1.3):q),lp:20000*Math.pow(lang?.3:.25,qs),
   send:(dub?0:.05*sm((b-(SW-8))/8))+(lang?.12:.16)*Math.sin(Math.min(1,q*1.15)*Math.PI),
   echo:dub?(b>=SW-1&&b<SW+.5?.65:.35*(1-q)*(b>=SW?1:0)):0},lang?.2:.15);}
// balk onderaan: welk nummer er binnenkomt en hoe lang nog tot de drop
function banner(s){let el=document.getElementById('mxBan');
 if(!s||!s.loaded||document.body.classList.contains('tv')){if(el)el.style.display='none';return;}
 if(!el){el=document.createElement('div');el.id='mxBan';el.style.cssText='position:fixed;left:8px;right:8px;bottom:calc(var(--SAB,0px) + 74px);z-index:60;background:#111;color:#c6ff3d;border:2px solid #c6ff3d;font:600 12px/1.25 var(--mono,monospace);padding:7px 9px;display:flex;gap:9px;align-items:center;pointer-events:none;max-width:560px;margin:0 auto';document.body.appendChild(el);}
 const o=AU.el,ro=o.playbackRate||1,b=(o.currentTime-s.tb)/s.L,r=s.i;
 const head=b<0?tx('Komt eraan in de mix'):tx('In de mix'),tail=b<0?tx('over {0} s',Math.max(0,Math.ceil((s.tb-o.currentTime)/ro))):(b<s.SW?tx('drop over {0} tellen',Math.ceil(s.SW-b)):tx('Drop!'));
 const key=r.key+head+tail;if(el._k!==key){el._k=key;el.innerHTML=(r.cover?`<img src="${esc(r.cover)}" style="width:34px;height:34px;object-fit:cover;flex:none">`:'')+
   `<span style="flex:1;min-width:0"><span style="text-transform:uppercase;letter-spacing:.06em">${esc(head)} · ${esc(tail)}</span><br><span style="color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block">${esc(tname(r))} · ${esc(r.artist||'')}</span></span>`;}
 el.style.display='flex';}
function hand(s,tail){s.done=1;MX.hT=performance.now();const x=s.el,o=s.o;AU.mixIn={key:s.i.key,el:x};AU.tp=performance.now();MX.s=null;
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
