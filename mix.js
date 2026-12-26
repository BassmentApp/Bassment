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
const ANK=RB?'mxan4':'mxan2';let ANC={};try{ANC=JSON.parse(localStorage.getItem(ANK)||'{}')||{};}catch(e){}
function anSave(k,v){ANC[k]=[v.bpm||0,v.b0||0,v.ks==null?-1:v.ks,v.drop==null?-1:v.drop,v.kick==null?-1:v.kick];const ks=Object.keys(ANC);if(ks.length>400)delete ANC[ks[0]];try{localStorage.setItem(ANK,JSON.stringify(ANC));}catch(e){}}
function anApply(r,v){if(!v||!(v.bpm>0))return;if(r._bpmZ==null){r._bpmZ=r.bpm;r._b0Z=r.beat0;}
 r.bpm=Math.round(v.bpm*1000)/1000;r.beat0=v.b0;r._ks=v.ks;
 if(AU.r===r&&AU.lock){const q=lockRate(r);if(Math.abs(q-AU.rate)>.0003){AU.rate=q;try{rateApply();}catch(e){}}}}
function beatGrid(L,R2,sr,prior){
 const hop=Math.max(32,Math.round(sr*.004)),hs=hop/sr,nF=Math.floor(L.length/hop);if(nF<2000)return null;
 const a=Math.exp(-2*Math.PI*150/sr),env=new Float32Array(nF);let y1=0,y2=0,i=0;
 for(let f=0;f<nF;f++){let q=0;for(let j=0;j<hop;j++,i++){const v=(L[i]+R2[i])*.5;y1=a*y1+(1-a)*v;y2=a*y2+(1-a)*y1;q+=y2*y2;}env[f]=Math.sqrt(q/hop);}
 const on=new Float32Array(nF),sm=new Float32Array(nF);for(let f=1;f<nF;f++){const d=env[f]-env[f-1];on[f]=d>0?d:0;}
 for(let f=1;f<nF-1;f++)sm[f]=on[f-1]*.5+on[f]+on[f+1]*.5;
 const comb=P=>{const nb=Math.ceil(P);let best=-1,bp=0;for(let ph=0;ph<nb;ph++){let q=0,c=0;for(let t=ph;t<nF-1;t+=P){q+=sm[Math.round(t)];c++;}q/=c||1;if(q>best){best=q;bp=ph;}}return [best,bp];};
 const lb=lockB(),lo=lb/1.17,hi=lb*1.17,pri=[prior,prior*2,prior/2].filter(x=>x>=lo&&x<=hi);
 const score=bpm=>{const [q]=comb(60/bpm/hs);let w=1;pri.forEach(x=>{w=Math.max(w,1+.12*Math.exp(-Math.pow((bpm-x)/1.2,2)));});return q*w;};
 let bb=0,bs=-1;for(let b=lo;b<=hi;b+=.1){const q=score(b);if(q>bs){bs=q;bb=b;}}
 let fb=bb;bs=-1;for(let b=bb-.12;b<=bb+.12;b+=.005){const q=score(b);if(q>bs){bs=q;fb=b;}}
 const P=60/fb/hs,ph=comb(P)[1];
 // elke tel: de kick zoeken rond de voorspelde plek
 const pts=[];for(let n=-Math.floor(ph/P);ph+n*P<nF-2;n++){const c=ph+n*P,w=Math.max(2,Math.round(P*.1));let m=-1,mf=1;
   for(let f=Math.max(1,Math.round(c-w));f<=Math.min(nF-2,Math.round(c+w));f++)if(on[f]>m){m=on[f];mf=f;}
   const u0=on[mf-1],u1=on[mf],u2=on[mf+1],den=u0-2*u1+u2;pts.push([n,mf+(den<0?.5*(u0-u2)/den:0),m]);}
 const st=pts.map(p=>p[2]).sort((x,y)=>y-x),thr=.35*(st[Math.floor(st.length/4)]||0);
 let A=ph,B=P;if(RB){const dv=pts.filter(p=>p[2]>=thr&&p[2]>0).map(p=>p[1]-(ph+P*p[0])).sort((x,y)=>x-y);if(dv.length)A=ph+dv[dv.length>>1];}   // eerst het raster op de mediaan van de kicks leggen
 let use=pts.filter(p=>p[2]>=thr&&p[2]>0&&Math.abs(p[1]-(A+B*p[0]))<3);
 for(let it=0;it<3&&use.length>=16;it++){let sx=0,sy=0,sxx=0,sxy=0;const k=use.length;use.forEach(([n,t])=>{sx+=n;sy+=t;sxx+=n*n;sxy+=n*t;});
   B=(k*sxy-sx*sy)/(k*sxx-sx*sx);A=(sy-B*sx)/k;use=use.filter(([n,t])=>Math.abs(t-(A+B*n))<2.5);}
 if(use.length<16||!(B>0))return null;
 // test (v124): de kick preciezer plaatsen. De steilste stijging van een zwaar gefilterde bas valt bij een lange sub-kick
 // later dan bij een korte kick: twee nummers stonden daardoor 10-30 ms naast elkaar. Nu per kick het moment waarop de
 // bas (fijn, per 0,5 ms) de helft van zijn piek haalt; daar opnieuw een rechte lijn door.
 if(RB)try{const a1=Math.exp(-2*Math.PI*150/sr),a2=Math.exp(-2*Math.PI*35/sr),w0=Math.round(Math.min(.11,.3*B*hs)*sr),w1=Math.round(.05*sr),st=Math.max(1,Math.round(sr*.0005)),R=[];
   for(const [n,t] of use){const c=Math.round((A+B*n)*hop),i0=c-w0,i1=c+w1;if(i0<0||i1>=L.length)continue;
     let y=0,y2=0,pk=0,pi=-1;const ev=[];for(let i=i0;i<i1;i++){const v=(L[i]+R2[i])*.5;y=a1*y+(1-a1)*Math.abs(v);y2=a2*y2+(1-a2)*y;if((i-i0)%st===0){ev.push(y2);if(i>c-Math.round(.08*sr)&&y2>pk){pk=y2;pi=ev.length-1;}}}
     if(pi<1||pk<=0)continue;let base=pk;for(let z=0;z<pi;z++)if(ev[z]<base)base=ev[z];let k=pi;const th=base+(pk-base)*.3;while(k>0&&ev[k]>th)k--;
     const fr=k+(ev[k+1]>ev[k]?(th-ev[k])/(ev[k+1]-ev[k]):0);R.push([n,(i0+fr*st)/hop]);}
   // alleen de vaste verschuiving overnemen (mediaan), niet elke kick apart: echte nummers zijn te rommelig per kick
   if(R.length>=16){const dv=R.map(([n,t])=>t-(A+B*n)).sort((x,y)=>x-y),md=dv[dv.length>>1],mad=dv.map(v=>Math.abs(v-md)).sort((x,y)=>x-y)[dv.length>>1];
     if(mad*hs<.008){A+=md;use=use.map(([n,t])=>[n,t+md]);}}}catch(e){}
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
 const C=ANC[r.key];if(C){const v={bpm:C[0]||0,b0:C[1],ks:C[2]<0?null:C[2],drop:C[3]<0?null:C[3],kick:C[4]==null||C[4]<0?null:C[4]};MX.an[r.key]=v;anApply(r,v);return;}
 MX.an[r.key]=null;MX.busy=1;const c=AU.det,t0=performance.now();
 const done=v=>{MX.an[r.key]=v;MX.busy=0;anApply(r,v);if(!v.err)anSave(r.key,v);
   dlog('beat '+(v.bpm?v.bpm.toFixed(2)+' bpm (zoeker '+(r._bpmZ||r.bpm)+'), kick vanaf '+(v.ks!=null?v.ks.toFixed(2):'?')+' s':'niet gemeten')+', drop '+(v.drop!=null?v.drop.toFixed(1)+' s':'?')+' ('+Math.round(performance.now()-t0)+' ms): '+tname(r));};
 fetch(r.stream,{headers:{Range:'bytes=0-1250000'}}).then(x=>x.arrayBuffer()).then(buf=>{if(buf.byteLength>1400000)buf=buf.slice(0,1250000);
   return new Promise((ok,no)=>{const p=c.decodeAudioData(buf,ok,no);if(p&&p.then)p.then(ok,no);});})
 .then(ab=>anBody(r,ab,done))
 .catch(e=>done({drop:null,err:String(e&&e.name||e)}));}
function anBody(r,ab,done){const sr=ab.sampleRate,N=Math.min(ab.length,Math.floor(150*sr)),L=ab.getChannelData(0).subarray(0,N),R2=ab.numberOfChannels>1?ab.getChannelData(1).subarray(0,N):L,n=L.length;   // hoogstens de eerste 150 s
   let G=null;try{G=beatGrid(L,R2,sr,+r.bpm||lockB());}catch(e){dlog('beat: '+e.message);}
   if(RB&&G&&G.k1!=null){G.ks=G.k1;dlog('beatgrid: tel 1 = eerste kick op '+G.k1.toFixed(3)+' s, '+G.bpm.toFixed(2)+' bpm');}   // vaste beatgrid: geen gok, gewoon tellen vanaf de eerste kick
   const kick=G?G.ks:null;                            // waar de kick echt begint
   if(G&&!RB)try{const P=barPhase(L,R2,sr,G);if(P&&P.conf>=.5){dlog('maat: tel 1 op '+P.ph.toFixed(2)+' s (kick '+(G.ks!=null?G.ks.toFixed(2):'?')+', zeker '+P.conf.toFixed(1)+')');G.ks=P.ph;}}catch(e){dlog('maat: '+e.message);}
   // drop: per maat (niet per 16 tellen) de grootste sprong in de bas; 8 tellen erna t.o.v. 8 tellen ervoor
   const bt=G?G.bt:60/r.bpm,b0=G?(G.ks!=null?G.ks:G.b0):Math.max(0,+r.beat0||0);
   const a=Math.exp(-2*Math.PI*160/sr);let y=0;const E=[];let k=0,acc=0,cnt=0,edge=Math.floor((b0+bt)*sr);
   for(let i=Math.floor(b0*sr);i<n;i++){const v=(L[i]+R2[i])*.5;y=a*y+(1-a)*v;acc+=y*y;cnt++;if(i>=edge){E.push(acc/cnt);acc=0;cnt=0;k++;edge=Math.floor((b0+(k+1)*bt)*sr);}}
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
function anBuf(r){if(MX.an[r.key]!==undefined)return;const C=ANC[r.key];if(C){const v={bpm:C[0]||0,b0:C[1],ks:C[2]<0?null:C[2],drop:C[3]<0?null:C[3],kick:C[4]==null||C[4]<0?null:C[4]};MX.an[r.key]=v;anApply(r,v);return;}
 MX.an[r.key]=null;BufEl.get(r.stream).then(ab=>{if(MX.an[r.key]===null)anNow(r,ab);}).catch(e=>{MX.an[r.key]={drop:null,err:String(e&&e.message||e)};});}
function anNow(r,ab){const t0=performance.now();
 const done=v=>{MX.an[r.key]=v;anApply(r,v);if(!v.err)anSave(r.key,v);
   dlog('beat '+(v.bpm?v.bpm.toFixed(2)+' bpm (zoeker '+(r._bpmZ||r.bpm)+'), tel 1 op '+(v.ks!=null?v.ks.toFixed(3):'?')+' s':'niet gemeten')+', drop '+(v.drop!=null?v.drop.toFixed(1)+' s':'?')+' ('+Math.round(performance.now()-t0)+' ms, hele nummer): '+tname(r));};
 try{anBody(r,ab,done);}catch(e){done({drop:null,err:String(e&&e.message||e)});}}
window.bufHook=(u,ab)=>{const L=[AU.r,NX&&NX.r,MX.s&&MX.s.i,cur].filter(Boolean);let r=L.find(x=>x.stream===u);if(!r&&typeof R!=='undefined')r=R.find(x=>x.stream===u);
 if(r&&!(MX.an[r.key]&&MX.an[r.key].bpm>0))anNow(r,ab);};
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
   const Ao=MX.an[o.key],L=beatT(AU.rate||ro),b0=!RB&&Ao&&Ao.drop!=null?Ao.drop:(o._ks!=null?o._ks:(+o.beat0||0)),ph=PH*L;   // frases tellen vanaf de drop (begin van een frase), anders vanaf tel 1 waar de kick begint
   const lg=fI||fO;let IN_=lg?32:IN,SW_=lg?64:SW,si=Math.max(0,+i.beat0||0);
   const ri=rateFor(i),Lb=60/lockB()*ri;               // één tel van het slot in seconden van het nieuwe nummer
   if(fI||mixOk(i)){const A=MX.an[i.key];if(A===undefined){analyze(i);return null;}if(A===null)return null;   // even wachten tot tel 1 en de drop gevonden zijn
     // het nieuwe nummer start waar zijn kick begint (op de tel); zijn drop valt dan op de wissel
     // de drop is het begin van een frase: tel vanaf de drop terug in hele frases (16 tellen) tot vóór de kick
     const ks=A.ks!=null?A.ks:si,kick=A.kick!=null?A.kick:ks;
     if(A.drop!=null&&A.drop>=16*Lb-.05){let m=1;while(m<4&&A.drop-16*m*Lb>kick+.05&&A.drop-16*(m+1)*Lb>=-.02)m++;si=A.drop-16*m*Lb;SW_=16*m;}
     else{si=ks;SW_=fO?64:32;}
     si=Math.max(0,si);IN_=Math.max(8,Math.round(SW_/2));}
   const cut=!VOLOK&&!fO;                              // iPhone en het oude nummer kan niet zacht weg: wissel op de drop
   const need=(cut?SW_:(fO?SW_+OUT:SW_))*L;               // hoeveel tijd de overgang nodig heeft
   let tb=b0+Math.floor((D-.6-need-b0)/ph)*ph;        // laatste frase-begin waarna de hele overgang nog past
   if(!fI&&!fO&&!VOLOK){const k=Math.round((D-35-b0)/ph);tb=b0+Math.max(1,k)*ph;if(tb>D-4)tb-=ph;while(tb<t+3&&tb+ph<D-4)tb+=ph;}  // iPhone zonder effecten: harde wissel, frase het dichtst bij 35 s voor het einde
   if(tb<t+3)return null;
   // vanaf het begin meespelen (stil) i.p.v. erin te springen: verspringen in een mp3 is vaak een fractie ernaast
   const early=si/ri<55&&(tb-t)/ro>si/ri+4;
   return {o,i,r:i,tb,ri,si,beat:1,L,el,fI,fO,cut,early,IN:IN_,SW:SW_,k:ri/(rateFor(o)||ro)};}   // k = tempoverhouding nieuw/oud: blijft gelijk als je de tempo-schuif verschuift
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
       if(RB&&s.fI&&s.fO){mixRB(s,x,o,b);if(b>=SW+16){hand(s,true);return;}return;}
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
 if(e.duration&&e.duration-e.currentTime<110&&!MX.s){const p=plan();if(p){p.oe=e;p.t0=e.currentTime;MX.s=p;dlog('mix gepland: '+(p.beat?'op de tel':'zacht')+(p.fI||p.fO?' met effecten':'')+' @'+p.tb.toFixed(1)+'/'+e.duration.toFixed(0)+' over '+Math.round((p.tb-e.currentTime)/(e.playbackRate||1))+' s');}}}
// test (v123): properdere overgang zoals een dj met EQ. Alles glijdt (geen sprongen):
// tellen 0..SW/2: nieuw nummer komt zacht binnen zonder bas; SW/2..SW: nieuw op volle sterkte, oud verliest wat hoog
// en krijgt in de laatste 8 tellen een beetje galm; laatste tel een korte echo; op de drop (SW) wisselt de bas in één tel
// (nieuw erbij, oud weg) en daarna dooft het oude nummer in 8 tellen uit. Het nieuwe nummer staat dus al vóór de drop
// helder en luid in de mix.
function mixRB(s,x,o,b){const SW=s.SW,h=SW/2,sm=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);},bt=s.L/(o.playbackRate||1);
 // v124 (gebruiker: 'professioneel, zachte reverb, niet te veel, traag wegfilteren'):
 // nieuw: komt binnen achter een hoogdoorlaatfilter dat traag opengaat (300 Hz → 20 Hz tot de drop), volume in de eerste helft,
 //        bas pas op de drop (wissel over één tel)
 // oud:   tot de drop gewoon, op het einde iets minder hoog; na de drop 16 tellen lang traag wegfilteren (hoogdoorlaat 20 Hz → 1,8 kHz,
 //        logaritmisch zoals een filterknop), iets zachter, met een beetje zachte galm die mee uitdooft; geen echo
 const swp=sm((b-(SW-.5))/1),q=Math.max(0,Math.min(1,(b-SW)/16)),qs=sm(q);
 fx(x,{dry:.9*sm(b/h)+.1*sm((b-h)/h),bass:lin(-26,0,swp),high:lin(-4,0,sm(b/SW)),hp:300*Math.pow(20/300,sm(b/SW)),lp:20000,send:0,echo:0},.12);
 fx(o,{dry:(1-.08*sm((b-h)/h))*Math.cos(qs*Math.PI/2),bass:lin(0,-30,swp),high:lin(0,-3,sm((b-h)/h))-3*qs,hp:20*Math.pow(90,q),lp:20000*Math.pow(.25,qs),
   send:.06*sm((b-(SW-8))/8)+.16*Math.sin(Math.min(1,q*1.15)*Math.PI),echo:0},.15);}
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
