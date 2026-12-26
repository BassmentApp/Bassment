/* Bassment testversie: alleen geladen met ?test in de link of het vakje Testversie in Instellingen (zie TEST in index.html).
   Hier komen nieuwe ideeën eerst. Alles wat hier bewaard wordt staat onder 't:' in localStorage: je echte gegevens blijven onaangeroerd.
   Wat goed werkt, gaat (met akkoord) naar mix.js, meer.js of index.html in de gewone versie. Leeg sinds v120 (mixen staat nu in mix.js). */

/* v121 Beatgrid zichtbaar (zoals Rekordbox), alleen in de testversie, om te controleren of de tellen kloppen.
   Bovenaan een strook per speler: de bas die je hoort (live, via de effectspeler) en de beatgrid van de app:
   witte streepjes = tellen, rood = tel 1 van elke maat (4 tellen), dik rood = begin van een frase (16 tellen),
   geteld vanaf de eerste kick. Valt elke kick (piek) op een streepje, dan klopt de grid. Tijdens een mix staat het
   volgende nummer eronder: de rode lijnen van beide moeten samenvallen. Later weer weg (gebruiker: 'eerst met, dan zonder'). */
(()=>{const W=()=>window.MX&&typeof AU!=='undefined'&&AU.a;
 const go=()=>{if(!W())return setTimeout(go,300);
  const box=document.createElement('div');box.id='bgrid';
  box.style.cssText='position:absolute;left:0;right:0;bottom:0;z-index:5;background:rgba(8,8,10,.82);display:none;pointer-events:none';   // onderaan in het beeldvak: de filters blijven bereikbaar
  const cv=document.createElement('canvas');cv.style.cssText='position:static!important;display:block;width:100%!important;height:58px!important;cursor:default';box.appendChild(cv);
  const H={};   // per speler: analyser + geschiedenis
  const tap=el=>{const x=el&&el._fx;if(!x||!MX.g)return null;if(el._bg)return el._bg;const c=MX.g.c;
    const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=150;const an=c.createAnalyser();an.fftSize=512;
    try{x.ls.connect(lp);lp.connect(an);}catch(e){return null;}return el._bg={an,buf:new Float32Array(512),h:[],mx:1e-4,key:null};};
  const AHEAD=1.4,BACK=2.6,PH=BACK/(AHEAD+BACK);
  const gridOf=(r,now)=>{const E=r._ksE!=null&&r._eT>0&&now>=r._eT;return E?[+r._ksE,r._bpmE>0?+r._bpmE:+r.bpm,true]:[r._ks!=null?+r._ks:null,+r.bpm,false];};
  const row=(g,y,hh,el,r,lbl,W_)=>{
    g.fillStyle='#151519';g.fillRect(0,y,W_,hh);
    if(!el||!r){return;}
    const rt=el.playbackRate||1,now=el.currentTime,X=t=>(PH+(t-now)/rt/(AHEAD+BACK))*W_;
    // live bas (de analyser hoort het geluid iets later dan currentTime: die vertraging gaat eraf)
    const b=tap(el);if(b){if(b.key!==r.key){b.key=r.key;b.h=[];b.mx=1e-4;}
      if(!el.paused){b.an.getFloatTimeDomainData(b.buf);let q=0;for(let i=0;i<b.buf.length;i++)q+=b.buf[i]*b.buf[i];q=Math.sqrt(q/b.buf.length);
        const c=MX.g.c,lat=(c.baseLatency||0)+(c.outputLatency||0)+256/c.sampleRate;b.h.push([now-lat*rt,q]);b.mx=Math.max(b.mx*.9995,q);}
      while(b.h.length&&b.h[0][0]<now-BACK*rt-.2)b.h.shift();
      g.fillStyle='#3fa7ff';for(const [t,q] of b.h){const x=X(t),hq=Math.min(1,q/b.mx)*(hh-12);g.fillRect(x,y+12+(hh-12)/2-hq/2,2,hq);}}
    // beatgrid
    const [k0,bpm,E]=gridOf(r,now);   // v125: op het einde de grid van het einde (eigen tel 1 en frase, eventueel eigen tempo)
    if(bpm>0&&k0!=null){const bt=60/bpm,n0=Math.ceil((now-BACK*rt-k0)/bt),n1=Math.floor((now+AHEAD*rt-k0)/bt);
      for(let n=n0;n<=n1;n++){if(n<0&&!E)continue;const x=X(k0+n*bt),m16=((n%16)+16)%16;
        if(m16===0){g.fillStyle='#ff2a2a';g.fillRect(x-1.5,y,3,hh);}else if(m16%4===0){g.fillStyle='#ff4d4d';g.fillRect(x-1,y,2,hh);}else{g.fillStyle='rgba(255,255,255,.55)';g.fillRect(x-.5,y+hh*.62,1,hh*.38);}}
      const n=Math.floor((now-k0)/bt+1e-6);
      lbl+=E?'  einde: tel '+((((n%16)+16)%16)+1)+'/16 van de frase':(n>=0?'  maat '+(Math.floor(n/4)+1)+'.'+(n%4+1)+'  frase '+(Math.floor(n/16)+1):'  vóór de eerste kick');
      lbl+='  '+bpm.toFixed(2)+' bpm';}
    else lbl+='  (geen beatgrid: '+(r.stream&&!/archive\.org|audius/.test(r.stream)?'Bandcamp, niet te meten':'nog niet gemeten')+')';
    g.fillStyle='#c6ff3d';g.font='bold 10px monospace';g.fillText(lbl,4,y+10);};
  let lt=0;const loop=(ts)=>{requestAnimationFrame(loop);if(ts-lt<33)return;lt=ts;   // 30 beelden per seconde is genoeg
    const vw=document.getElementById('vw');if(vw&&box.parentNode!==vw){vw.appendChild(box);}
    const on=!!(vw&&MX.on&&AU.r&&AU.el&&!document.hidden&&!(typeof GAME!=='undefined'&&GAME.open)&&!vw.classList.contains('fill'));box.style.display=on?'':'none';if(!on)return;
    const dpr=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=58;if(cv.width!==Math.round(w*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);}
    const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
    const s=MX.s&&!MX.s.done?MX.s:null;
    row(g,0,28,AU.el,AU.r,'A',w);
    let lb='B';if(s&&s.started&&AU.r&&AU.r._ks!=null&&s.i._ks!=null&&AU.r.bpm>0&&s.i.bpm>0){   // hoeveel ms de tellen van B naast die van A liggen (echte tijd)
      const ph=(el,r)=>{const [k0,bpm]=gridOf(r,el.currentTime),bt=60/bpm,x=(el.currentTime-k0)/bt;return [x-Math.round(x),bt/(el.playbackRate||1)];};
      const [pa,ta]=ph(AU.el,AU.r),[pb]=ph(s.el,s.i);let d=(pb-pa);d-=Math.round(d);lb='B  '+(d>=0?'+':'')+Math.round(d*ta*1000)+' ms';}
    if(s&&s.started)row(g,30,28,s.el,s.i,lb,w);else{g.fillStyle='#151519';g.fillRect(0,30,w,28);g.fillStyle='#888';g.font='10px monospace';g.fillText(s?'B: volgende komt eraan…':'B: nog geen mix',4,42);}
    g.fillStyle='#fff';g.fillRect(PH*w-1,0,2,h);};
  loop();};
 go();})();
