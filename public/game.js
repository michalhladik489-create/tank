import * as THREE from 'three';
const $=s=>document.querySelector(s),TK=SH.TANKS,ls=(k,v)=>localStorage['af_'+k]=v;
const SRV=new URLSearchParams(location.search).get('server')||window.SERVER_URL||undefined;
const sock=typeof io==='function'?io(SRV):{on(){},emit(){},volatile:{emit(){}},offline:1};
const L={
en:{nick:'Callsign',map:'Battlefield',tank:'Vehicle',quick:'Quick play',create:'Create private room',join:'Join',code:'Code',ctrl:'Controls',close:'Close',reset:'Reset defaults',leave:'Leave match',
 fwd:'Drive forward',back:'Reverse',left:'Turn left',right:'Turn right',fire:'Fire',brake:'Handbrake',boost:'Boost',score:'Scoreboard',press:'Press a key…',
 moscow:'Moscow',newyork:'New York',berlin:'Berlin',scout:'Scout',medium:'Medium',heavy:'Heavy',destroyer:'Destroyer',
 dead:'Destroyed, respawning…',wins:'wins the match',err_full:'Room is full (6/6)',err_nf:'Room not found',room:'Room',lim:'first to {n} kills',hp:'Health',spd:'Speed',dmg:'Damage',rld:'Reload',mode:'Game mode',ffa:'Free for all',dom:'Domination (capture flags)',team0:'BLUE',team1:'RED',ctf:'Capture the Flag',pick:'took the {t} flag',cap:'captured the {t} flag!',ret:'returned the {t} flag',drop:'dropped the {t} flag',noserver:'Cannot reach the game server. Start it with npm start and open http://localhost:3000',player:'Player',sens:'Mouse sensitivity',quality:'Graphics',low:'Low',high:'High',disc:'Connection lost',keys:'Controls',click:'Click the screen to aim with the mouse'},
cs:{nick:'Přezdívka',map:'Bojiště',tank:'Vozidlo',quick:'Rychlá hra',create:'Vytvořit soukromou místnost',join:'Připojit',code:'Kód',ctrl:'Ovládání',close:'Zavřít',reset:'Výchozí nastavení',leave:'Opustit zápas',
 fwd:'Jízda vpřed',back:'Zpátečka',left:'Zatáčet doleva',right:'Zatáčet doprava',fire:'Střelba',brake:'Ruční brzda',boost:'Zrychlení',score:'Tabulka skóre',press:'Stiskni klávesu…',
 moscow:'Moskva',newyork:'New York',berlin:'Berlín',scout:'Průzkumný',medium:'Střední',heavy:'Těžký',destroyer:'Stíhač tanků',
 dead:'Zničen, obnovuje se…',wins:'vyhrává zápas',err_full:'Místnost je plná (6/6)',err_nf:'Místnost nenalezena',room:'Místnost',lim:'do {n} zničení',hp:'Zdraví',spd:'Rychlost',dmg:'Poškození',rld:'Nabíjení',mode:'Herní režim',ffa:'Každý proti každému',dom:'Obsazování (vlajky)',team0:'MODRÝ',team1:'ČERVENÝ',ctf:'Dobývání vlajky',pick:'vzal vlajku týmu {t}',cap:'získal vlajku týmu {t}!',ret:'vrátil vlajku týmu {t}',drop:'upustil vlajku týmu {t}',noserver:'Nelze se připojit k herní serveru. Spusť ho příkazem npm start a otevři http://localhost:3000',player:'Hráč',sens:'Citlivost myši',quality:'Grafika',low:'Nízká',high:'Vysoká',disc:'Spojení ztraceno',keys:'Ovládání',click:'Klikni do obrazovky pro míření myší'}};
const DEF={fwd:'KeyW',back:'KeyS',left:'KeyA',right:'KeyD',fire:'Mouse0',brake:'Space',boost:'ShiftLeft',score:'Tab'};
let modeSel=localStorage.af_mode||'ffa',q=+(localStorage.af_q??1),sens=+(localStorage.af_sens||.0025),lang=localStorage.af_lang||(navigator.language.startsWith('cs')?'cs':'en'),B={...DEF,...JSON.parse(localStorage.af_keys||'{}')},
 tank=localStorage.af_tank||'medium',mapSel=localStorage.af_map||'moscow',rb=null;
const t=k=>L[lang][k]||k,kn=c=>c.startsWith('Mouse')?'Mouse '+(+c[5]+1):c.replace(/^(Key|Digit|Arrow)/,'').replace(/(Left|Right)$/,' $1');
$('#nick').value=localStorage.af_nick||'';$('#sens').value=sens*1000;$('#sens').oninput=e=>{sens=e.target.value/1000;ls('sens',sens)};
function ui(){
 document.documentElement.lang=lang;document.querySelectorAll('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));$('#code').placeholder=t('code');
 $('#maps').innerHTML=Object.keys(SH.MAPS).map(m=>`<button data-m="${m}" class="${m==mapSel?'on':''}">${t(m)}</button>`).join('');
 $('#modes').innerHTML=['ffa','dom','ctf'].map(m=>`<button data-g="${m}" class="${m==modeSel?'on':''}">${t(m)}</button>`).join('');
 $('#tanks').innerHTML=Object.keys(TK).map(k=>`<button data-t="${k}" class="${k==tank?'on':''}">${t(k)}</button>`).join('');
 const T=TK[tank];$('#tstat').textContent=`${t('hp')} ${T.hp}, ${t('spd')} ${T.spd}, ${t('dmg')} ${T.dmg}, ${t('rld')} ${T.rld} s`;
 $('#klist').innerHTML=Object.keys(DEF).map(a=>`<div><span>${t(a)}</span><button data-k="${a}">${rb==a?t('press'):kn(B[a])}</button></div>`).join('');
 document.querySelectorAll('[data-l]').forEach(b=>b.classList.toggle('on',b.dataset.l==lang));document.querySelectorAll('[data-q]').forEach(b=>b.classList.toggle('on',+b.dataset.q==q));setPrev();
}
// ---- 3D setup
const R=new THREE.WebGLRenderer({canvas:$('#c'),antialias:true});R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.25;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(65,1,.5,600);
const sun=new THREE.DirectionalLight(0xfff2d8,2.2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-70,right:70,top:70,bottom:-70,far:250});
scene.add(sun,sun.target,new THREE.HemisphereLight(0xbcd0e8,0x444433,1.1));
const size=()=>{R.setPixelRatio(q?Math.min(devicePixelRatio,2):1);R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};
addEventListener('resize',size);const applyQ=()=>{size();sun.castShadow=!!q};applyQ();
const wc=document.createElement('canvas');wc.width=wc.height=64;
{const x=wc.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,64,64);x.fillStyle='#39434d';x.fillRect(10,10,44,34)}
const wtx=new THREE.CanvasTexture(wc);wtx.wrapS=wtx.wrapT=THREE.RepeatWrapping;wtx.colorSpace=THREE.SRGBColorSpace;
function wm(b){const f=rx=>{const x=wtx.clone();x.needsUpdate=true;x.repeat.set(rx,Math.max(1,Math.round(b.h/4)));return new THREE.MeshLambertMaterial({color:b.c,map:x})},
 a=f(Math.round(b.d/3.5)),c=f(Math.round(b.w/3.5)),r=mat(b.c);return[a,a,r,r,c,c]}
let world,bx=[];
const mat=c=>new THREE.MeshLambertMaterial({color:c});
function loadMap(m){
 if(world)scene.remove(world);const M=SH.MAPS[m];world=new THREE.Group();scene.add(world);
 dustC=M.ground;
 const sk=document.createElement('canvas');sk.width=2;sk.height=256;{const c2=sk.getContext('2d'),gr=c2.createLinearGradient(0,0,0,256),c=new THREE.Color(M.sky);
  gr.addColorStop(0,'#'+c.clone().multiplyScalar(.6).getHexString());gr.addColorStop(.5,'#'+c.getHexString());gr.addColorStop(1,'#'+c.getHexString());c2.fillStyle=gr;c2.fillRect(0,0,2,256)}
 const stx=new THREE.CanvasTexture(sk);stx.colorSpace=THREE.SRGBColorSpace;scene.background=stx;scene.fog=new THREE.Fog(M.sky,90,330);
 const cv=document.createElement('canvas');cv.width=cv.height=1024;const x=cv.getContext('2d'),hx=n=>'#'+n.toString(16).padStart(6,'0'),u=1024/400;
 x.fillStyle=hx(M.ground);x.fillRect(0,0,1024,1024);
 for(let i=0;i<9000;i++){x.fillStyle=i%2?'rgba(0,0,0,.06)':'rgba(255,255,255,.06)';x.fillRect(Math.random()*1024,Math.random()*1024,3,3)}
 x.fillStyle=hx(M.rub);x.globalAlpha=.55;for(let k=-7;k<=6;k++){const c=(200+k*25+12.5)*u;x.fillRect(c-4*u,0,8*u,1024);x.fillRect(0,c-4*u,1024,8*u)}
 x.globalAlpha=.5;x.fillStyle='#d8c46a';for(let k=-7;k<=6;k++){const c=(200+k*25+12.5)*u;for(let d=0;d<1024;d+=28){x.fillRect(c-1,d,2,14);x.fillRect(d,c-1,14,2)}}x.globalAlpha=1;
 const tx=new THREE.CanvasTexture(cv);tx.anisotropy=8;tx.colorSpace=THREE.SRGBColorSpace;
 const g=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.MeshLambertMaterial({map:tx}));g.rotation.x=-Math.PI/2;g.receiveShadow=true;world.add(g);
 for(let i=0;i<14;i++){const c=new THREE.Mesh(SG,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55,fog:false}));
  c.scale.set(25+Math.random()*25,5,15+Math.random()*15);c.position.set((Math.random()-.5)*500,110+Math.random()*30,(Math.random()-.5)*500);world.add(c)}
 bx=SH.build(m);pp=[[0,0],[0,14],[14,0],[-14,0],[0,-14],[30,0],[0,30],[-30,0],[0,-30]].map(([x,z])=>({x,z})).find(q=>!bx.some(b=>Math.abs(q.x-b.x)<b.w/2+9&&Math.abs(q.z-b.z)<b.d/2+9))||{x:0,z:0};flags.length=0;pts3=SH.points(bx);
 pts3.forEach(p=>{const gp=new THREE.Group(),ring=new THREE.Mesh(new THREE.CylinderGeometry(9,9,.15,40),new THREE.MeshBasicMaterial({color:0x888888,transparent:true,opacity:.35})),
  pole=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,9,6),mat(0xcccccc)),fl=new THREE.Mesh(new THREE.PlaneGeometry(3,1.8),new THREE.MeshBasicMaterial({color:0x888888,side:THREE.DoubleSide}));
  ring.position.y=.1;pole.position.y=4.5;fl.position.set(1.5,1,0);gp.add(ring,pole,fl);gp.position.set(p.x,0,p.z);gp.visible=gmode==='dom';world.add(gp);flags.push({ring,fl})});
 ctfm.length=0;if(gmode==='ctf')SH.BASES.forEach((b,i)=>{const col=i?0xd9533b:0x4a90d9,rg=new THREE.Mesh(new THREE.CylinderGeometry(5,5,.15,32),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.4})),
  gp=new THREE.Group(),pole=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,7,6),mat(0xcccccc)),cl=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.6),new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide}));
  rg.position.set(b.x,.1,b.z);world.add(rg);pole.position.y=3.5;cl.position.set(1.3,6,0);gp.add(pole,cl);gp.position.set(b.x,0,b.z);world.add(gp);ctfm.push(gp)});
 for(const b of bx){
  const e=new THREE.Mesh(new THREE.BoxGeometry(b.w,b.h,b.d),b.h>2?wm(b):mat(b.c));e.position.set(b.x,b.h/2,b.z);e.castShadow=e.receiveShadow=true;world.add(e);
  const top=(r,y,c)=>{const d=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),mat(c));d.position.set(b.x,y,b.z);d.castShadow=true;world.add(d)};
  if(M.dome&&b.h>8&&b.w>10.5)top(b.w/3,b.h+b.w/6,0xc8a64b);
  if(b.tw)top(5,45,0xb0b4b8);
 }
}
// ---- tanks
const SG=new THREE.SphereGeometry(1,10,8),WG=new THREE.CylinderGeometry(.42,.42,.14,10);
function label(n){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.font='bold 34px sans-serif';x.textAlign='center';
 x.lineWidth=6;x.strokeStyle='#000';x.strokeText(n,128,44);x.fillStyle='#fff';x.fillText(n,128,44);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c)}));s.scale.set(6,1.5,1);s.position.y=4.2;return s}
function track(){const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');x.fillStyle='#1d1f1b';x.fillRect(0,0,16,16);x.fillStyle='#555';x.fillRect(0,0,5,16);
 const tx=new THREE.CanvasTexture(c);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(10,1);return tx}
const CC={};
function camo(c){if(CC[c])return CC[c];const cv=document.createElement('canvas');cv.width=cv.height=256;const x=cv.getContext('2d'),b=new THREE.Color(c);
 x.fillStyle='#'+b.getHexString();x.fillRect(0,0,256,256);
 for(let i=0;i<16;i++){const k=i%2?b.clone().multiplyScalar(.6):b.clone().offsetHSL(.03,0,-.08);x.fillStyle='#'+k.getHexString();x.beginPath();x.ellipse(Math.random()*256,Math.random()*256,20+Math.random()*40,10+Math.random()*24,Math.random()*3,0,6.3);x.fill()}
 for(let i=0;i<1200;i++){x.fillStyle=i%2?'rgba(0,0,0,.08)':'rgba(255,255,255,.05)';x.fillRect(Math.random()*256,Math.random()*256,2,2)}
 const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return CC[c]=t}
const TD={scout:{sc:.85,T:.8,gr:.09},medium:{sc:1,T:1,gr:.13},heavy:{sc:1.25,T:1.25,gr:.18},destroyer:{sc:1.05,T:.9,gr:.15}};
function mk(p){
 const D=TD[p.tk],sc=D.sc,T=D.T,rd=p.tk=='scout'||p.tk=='medium',hv=p.tk=='heavy'||p.tk=='destroyer',
  tc=p.tm>=0?new THREE.Color(TK[p.tk].col).lerp(new THREE.Color(p.tm?0xa8453a:0x3d6ea8),.55).getHex():TK[p.tk].col;
 const g=new THREE.Group(),tr=[track(),track()],sm=(c,o)=>new THREE.MeshStandardMaterial({color:c,roughness:.8,metalness:.2,...o}),
  bm=sm(0xffffff,{map:camo(tc)}),dk=sm(0x25282a),mt=sm(0x4a4d4f),gm=sm(0x17181a),wd=sm(0x6b5a3c),lamp=new THREE.MeshBasicMaterial({color:0xffe9a8}),
  acc=sm(p.tm>=0?(p.tm?0xff5a3c:0x4aa3ff):0xc8a64b);
 const box=(w,h,d,m,x,y,z,par,rx)=>{const e=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);e.position.set(x,y,z);if(rx)e.rotation.x=rx;e.castShadow=true;(par||g).add(e);return e};
 const cyl=(r1,r2,h,m,x,y,z,par,ax)=>{const e=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,12),m);if(ax=='x')e.rotation.z=Math.PI/2;if(ax=='z')e.rotation.x=Math.PI/2;e.position.set(x,y,z);e.castShadow=true;(par||g).add(e);return e};
 box(2.3*sc,.55,4.4*sc,bm,0,.75,0);box(1.9*sc,.5,2.6*sc,bm,0,1.2,-.5*sc);box(2*sc,.12,1.5*sc,bm,0,1.235,1.5*sc,g,.45);
 box(1.7*sc,.08,1.2*sc,dk,0,1.06,-1.7*sc);cyl(.22,.22,.1,mt,-.5*sc,1.47,.5*sc);box(.3,.08,.3,gm,.5*sc,1.47,.5*sc);
 if(hv)box(1.3,.12,.35,dk,0,1.33,1.55*sc,g,.45);
 for(const s of[-1,1]){
  cyl(.1,.1,.6,dk,s*.7*sc,1.1,-2.3*sc,g,'z');box(.25,.15,.1,lamp,s*.8*sc,1.05,2.18*sc);
  box(.95,.08,4.6*sc,bm,s*1.5*sc,1.12,0);box(.05,.3,1.2*sc,acc,s*1.17*sc,.95,0);
  box(.9,1,4.8*sc,new THREE.MeshLambertMaterial({map:tr[s>0?0:1]}),s*1.5*sc,.55,0);
  cyl(.55,.55,.85,dk,s*1.5*sc,.55,-2.2*sc,g,'x');cyl(.5,.5,.85,dk,s*1.5*sc,.55,2.25*sc,g,'x');
  for(let i=0;i<5;i++){const z=(i-2)*.95*sc,w=new THREE.Mesh(WG,dk);w.rotation.z=Math.PI/2;w.position.set(s*2.02*sc,.5,z);g.add(w);cyl(.18,.18,.04,mt,s*2.12*sc,.5,z,g,'x')}
  box(.3,.42,.2,mt,s*1.5*sc,1.37,-1.5*sc);box(.3,.42,.2,mt,s*1.5*sc,1.37,-1.85*sc);box(.55,.22,.3,wd,s*1.5*sc,1.27,-.6*sc);cyl(.18,.18,1,dk,s*1.5*sc,1.3,.9*sc,g,'z');
  if(hv)box(.05,.6,3.6*sc,mt,s*1.98*sc,.7,.2*sc)}
 const tu=new THREE.Group();tu.position.y=1.45;g.add(tu);cyl(.9*T,.9*T,.12,mt,0,0,0,tu);
 if(p.tk=='destroyer'){box(1.9*sc,.7,2.4*sc,bm,0,.4,-.3,tu);box(1.9*sc,.12,.9*sc,bm,0,.55,1,tu,.5)}
 else if(rd){const tb=new THREE.Mesh(new THREE.SphereGeometry(1,16,10),bm);tb.scale.set(.95*T,.42,1.2*T);tb.position.set(0,.32,-.05);tb.castShadow=true;tu.add(tb);box(.9*T,.4,.7,bm,0,.35,-1.1*T,tu)}
 else{box(1.9*T,.6,2.3*T,bm,0,.35,-.2,tu);box(1.9*T,.12,.9*T,bm,0,.52,1.05*T,tu,.5);box(1.1*T,.45,.8,bm,0,.4,-1.3*T,tu)}
 box(.9*T,.5*T,.5,mt,0,.42,.95*T,tu);
 cyl(.28,.28,.22,dk,.45*T,.8,-.2,tu);cyl(.03,.03,.7,dk,.45*T,.98,.1,tu,'z');cyl(.32,.32,.1,mt,-.4*T,.74,-.3,tu);
 for(let i=0;i<4;i++)box(.08,.08,.08,gm,.45*T+Math.cos(i*1.57)*.28,.93,-.2+Math.sin(i*1.57)*.28,tu);
 const an=cyl(.015,.015,2.4,dk,-.8*T,1.6,-1*T,tu);an.rotation.z=.12;
 const bg=new THREE.Group();bg.position.set(0,.42,.8);tu.add(bg);const L=TK[p.tk].mz-.8;
 cyl(D.gr*1.6,D.gr*1.6,.9,mt,0,0,.3,bg,'z');cyl(D.gr,D.gr,L,gm,0,0,L/2,bg,'z');cyl(D.gr*1.25,D.gr*1.25,.35,mt,0,0,L*.45,bg,'z');
 if(hv){box(D.gr*3.4,D.gr*3.4,.14,gm,0,0,L-.1,bg);box(D.gr*3.4,D.gr*3.4,.14,gm,0,0,L-.4,bg)}else cyl(D.gr*1.3,D.gr*1.3,.3,gm,0,0,L,bg,'z');
 if(p.n)g.add(label(p.n));g.rotation.y=p.h;scene.add(g);return{g,tu,tr,bg,ta:p.a,t:p}}
// ---- effects & sound
const fx=[],flash=new THREE.PointLight(0xffa040,0,70),RG=new THREE.RingGeometry(.8,1,40),CG=new THREE.CircleGeometry(1,24);let ac,fi=0,shake=0;scene.add(flash);
function fxp(x,y,z,c,r,life,o={}){const m=new THREE.Mesh(o.geo||SG,new THREE.MeshBasicMaterial({color:c,transparent:true,depthWrite:false,blending:o.add?THREE.AdditiveBlending:THREE.NormalBlending}));
 m.position.set(x,y,z);m.scale.setScalar(r);if(o.flat)m.rotation.x=-Math.PI/2;scene.add(m);const f={m,l:life,L:life,r,rise:o.rise||0,gr:o.gr,d:o.d,v:o.v,op:o.op};fx.push(f);return f}
function spark(x,y,z){fxp(x,y,z,0xffc866,.13,.5+Math.random()*.4,{add:1,d:1,v:new THREE.Vector3((Math.random()-.5)*28,Math.random()*15+3,(Math.random()-.5)*28)})}
function chunk(x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(2,.8,2.2),new THREE.MeshStandardMaterial({color:0x3a3d38}));m.position.set(x,y+1,z);m.castShadow=true;scene.add(m);
 fx.push({m,l:1.6,L:1.6,r:1,rise:0,d:1,spin:4,v:new THREE.Vector3((Math.random()-.5)*7,15,(Math.random()-.5)*7)})}
function boomSnd(v,big){try{ac=ac||new AudioContext();const n=ac.currentTime,d=big?1.6:.9,b=ac.createBuffer(1,ac.sampleRate*d,ac.sampleRate),a=b.getChannelData(0);
 for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length)**2;
 const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='lowpass';f.frequency.setValueAtTime(1800,n);f.frequency.exponentialRampToValueAtTime(120,n+d);
 g.gain.value=v*(big?2:1.4);s.connect(f).connect(g).connect(ac.destination);s.start();snd(70,d,v*1.2)}catch{}}
function debris(x,y,z){puff(x,y,z,0x3a3a36,.22,.9);const f=fx[fx.length-1];f.v=new THREE.Vector3((Math.random()-.5)*14,Math.random()*10+4,(Math.random()-.5)*14);f.d=1}
function puff(x,y,z,c,r,life,rise=0){const m=new THREE.Mesh(SG,new THREE.MeshBasicMaterial({color:c,transparent:true}));m.position.set(x,y,z);m.scale.setScalar(r);scene.add(m);fx.push({m,l:life,L:life,r,rise})}
function snd(f,d,v){try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type='sawtooth';o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(30,n+d);
 g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(ac.destination);o.start();o.stop(n+d)}catch{}}
const vol=(x,z)=>.4/(1+Math.hypot(cam.position.x-x,cam.position.z-z)/30);
sock.on('boom',e=>{
 const big=!!e.big,k=big?1.8:1,y=Math.max(e.y,1),d=Math.hypot(cam.position.x-e.x,cam.position.z-e.z),rn=()=>Math.random()-.5;
 fxp(e.x,y,e.z,0xfff2c0,1.6*k,.25,{add:1,gr:1.5});
 fxp(e.x,y,e.z,0xff9a2a,2.6*k,.55,{add:1,gr:1.8});
 fxp(e.x,y+.5,e.z,0xd2400f,3.2*k,.85,{add:1,gr:1.4,rise:2});
 for(let i=0;i<(big?5:3);i++)fxp(e.x+rn()*3,y+i*.7,e.z+rn()*3,0x2c2c2c,2.2*k,2.4+Math.random(),{rise:3+Math.random()*2,gr:2.6,op:.8});
 fxp(e.x,.12,e.z,0xffd9a0,1,.45,{geo:RG,flat:1,gr:big?20:11,add:1});
 fxp(e.x,.06,e.z,0x151412,3.4*k,14,{geo:CG,flat:1,gr:.15,op:.7});
 for(let i=0;i<(big?24:12);i++)spark(e.x,y,e.z);
 for(let i=0;i<(big?10:5);i++)debris(e.x,y,e.z);
 if(big){chunk(e.x,y,e.z);for(let i=0;i<14;i++)setTimeout(()=>{fxp(e.x+rn()*2,1.2,e.z+rn()*2,0x222222,1.3,2,{rise:3,gr:2.2,op:.7});if(i%2)fxp(e.x+rn(),1,e.z+rn(),0xff7a1a,.9,.4,{add:1,gr:.8,rise:1.5})},i*250)}
 fi=Math.max(fi,big?1600:700);flash.position.set(e.x,y+3,e.z);shake=Math.max(shake,Math.min(1.5,30/(8+d))*(big?1.5:1));
 boomSnd(vol(e.x,e.z),big)});
sock.on('shot',e=>{puff(e.x,1.9,e.z,0xffe08a,.9,.12);snd(180,.25,vol(e.x,e.z))});
sock.on('kill',e=>{const d=document.createElement('div');d.textContent=`${e.k}  >  ${e.v}`;$('#feed').append(d);setTimeout(()=>d.remove(),5000)});
sock.on('ev',e=>{const d=document.createElement('div');d.textContent=`${e.n} ${t(e.k).replace('{t}',t('team'+e.tm))}`.trim();$('#feed').append(d);setTimeout(()=>d.remove(),6000)});
sock.on('over',e=>{$('#banner').textContent=`${e.tm!=null?t('team'+e.tm):e.w} ${t('wins')}`;setTimeout(()=>$('#banner').textContent='',8000)});
// ---- state
let pp={x:0,z:0},gmode='ffa',pts3=[],flags=[],ctfm=[],dustC=0xb8ad96,lastHp=0,me=null,code='',lim=10,playing=false,S=null,aim=0,aimYaw=0,pitch=.1;const players=new Map(),shm=[],keys={};
const la=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
sock.on('st',s=>{
 S=s;const ids=new Set();
 for(const p of s.p){ids.add(p.i);let o=players.get(p.i);if(!o){o=mk(p.i==me?{...p,n:''}:p);o.g.position.set(p.x,0,p.z);players.set(p.i,o)}o.t=p}
 for(const[i,o]of players)if(!ids.has(i)){scene.remove(o.g);players.delete(i)}
 while(shm.length<s.s.length){const m=new THREE.Mesh(SG,new THREE.MeshBasicMaterial({color:0xffd27a}));m.scale.setScalar(.35);scene.add(m);shm.push(m)}
 shm.forEach((m,i)=>{const q=s.s[i];m.visible=!!q;if(q)m.position.set(...q)});
 const m=players.get(me)?.t;
 if(m){$('#hp').style.width=100*m.hp/TK[m.tk].hp+'%';$('#hpt').textContent=m.hp;if(m.hp<lastHp&&m.al){$('#flash').style.opacity=.7;setTimeout(()=>$('#flash').style.opacity=0,250)}lastHp=m.hp;
  $('#score').innerHTML=gmode!=='ffa'&&s.sc?`<span style="color:#6fb1ee">${t('team0')} ${s.sc[0]}</span>  :  <span style="color:#ef7a63">${s.sc[1]} ${t('team1')}</span>`:'';
  if(s.fl)s.fl.forEach((f,i)=>{const gp=ctfm[i];if(!gp)return;gp.position.set(f[0],f[2]?2.4:0,f[1]);gp.scale.setScalar(f[2]?.55:1)});
  if(s.pt)s.pt.forEach(([c,o],i)=>{const f=flags[i];if(!f)return;const col=o==0?0x4a90d9:o==1?0xd9533b:c>0?0x7aa8d6:c<0?0xd98a7a:0x888888;
   f.fl.material.color.setHex(col);f.ring.material.color.setHex(col);f.fl.position.y=1+Math.abs(c)*6.5});$('#rl').style.width=100*(1-m.cd/TK[m.tk].rld)+'%';$('#dead').hidden=!!m.al;
  $('#info').textContent=`${t('room')} ${code}, ${gmode!=='ffa'?t(gmode)+' '+lim:t('lim').replace('{n}',lim)+', '+m.k+'/'+lim}`}
 $('#sb').innerHTML='<table><tr><th>'+t('player')+'<th>K<th>D</tr>'+[...s.p].sort((a,b)=>b.k-a.k).map(p=>`<tr class="${p.i==me?'me':''}"><td>${p.n.replace(/&/g,'&amp;')}<td>${p.k}<td>${p.d}`).join('')+'</table>';
});
// ---- frame
const mm=$('#mm').getContext('2d');
function minimap(){
 const k=.75;mm.fillStyle='#161a14dd';mm.fillRect(0,0,150,150);mm.fillStyle='#69705a';
 for(const b of bx)if(b.h>2)mm.fillRect((b.x-b.w/2+100)*k,(b.z-b.d/2+100)*k,b.w*k,b.d*k);
 const mt=players.get(me)?.t.tm;
 if(gmode==='ctf'){SH.BASES.forEach((b,i)=>{mm.strokeStyle=i?'#d9533b':'#4a90d9';mm.lineWidth=2;mm.strokeRect((b.x+100)*.75-6,(b.z+100)*.75-6,12,12)});(S&&S.fl||[]).forEach((f,i)=>{mm.fillStyle=i?'#d9533b':'#4a90d9';mm.fillRect((f[0]+100)*.75-3,(f[1]+100)*.75-3,6,6)})}
 if(gmode==='dom')pts3.forEach((p,i)=>{const ow=S&&S.pt&&S.pt[i]?S.pt[i][1]:-1;mm.strokeStyle=ow==0?'#4a90d9':ow==1?'#d9533b':'#999';mm.lineWidth=2;mm.beginPath();mm.arc((p.x+100)*.75,(p.z+100)*.75,7,0,6.3);mm.stroke()});
 for(const[i,o]of players)if(o.t.al){mm.fillStyle=i==me?'#c8a64b':gmode!=='ffa'&&o.t.tm==mt?'#6fd18a':'#d9533b';mm.beginPath();mm.arc((o.t.x+100)*k,(o.t.z+100)*k,i==me?4:3,0,6.3);mm.fill()}
}
let last=performance.now();
function loop(now){
 const dt=Math.min(.05,(now-last)/1000);last=now;
 if(!playing){const a=now/7000;cam.position.set(pp.x+Math.sin(a)*15,5,pp.z+Math.cos(a)*15);cam.lookAt(pp.x,1.4,pp.z);sun.position.set(pp.x+40,60,pp.z+30);sun.target.position.set(pp.x,0,pp.z);if(prev)prev.g.position.set(pp.x,0,pp.z);
  if(innerWidth>800)cam.setViewOffset(innerWidth,innerHeight,-230,0,innerWidth,innerHeight);else cam.clearViewOffset();if(prev)prev.g.visible=true}
 else{
  cam.clearViewOffset();if(prev)prev.g.visible=false;const k=1-Math.exp(-dt*14);
  for(const[i,o]of players){const p=o.t,g=o.g;g.visible=!!p.al;
   g.position.x+=(p.x-g.position.x)*k;g.position.z+=(p.z-g.position.z)*k;g.rotation.y=la(g.rotation.y,p.h,k);
   o.ta=la(o.ta,i==me?aimYaw:p.a,i==me?1:k);o.tu.rotation.y=o.ta-g.rotation.y;
   o.tr[0].offset.x+=p.v*dt*2.2;o.tr[1].offset.x-=p.v*dt*2.2;
   if(p.cd>(o.cd0||0)+.2)o.rc=1;o.cd0=p.cd;o.rc=Math.max(0,(o.rc||0)-dt*4);o.bg.position.z=.8-o.rc*.6;o.dd=(o.dd||0)-dt;if(o.dd<0&&p.al&&Math.abs(p.v)>3){o.dd=.09;const sg=Math.sign(p.v);puff(g.position.x-Math.sin(g.rotation.y)*2.3*sg,.5,g.position.z-Math.cos(g.rotation.y)*2.3*sg,dustC,.6,.7,.8)}}
  const o=players.get(me);
  if(o){const q=o.g.position;
   let dist=13;const cy=6-pitch*6;
   for(let s=2;s<=13;s++){const bx2=q.x-Math.sin(aim)*s,bz2=q.z-Math.cos(aim)*s;
    if(bx.some(b=>b.h>cy-.5&&Math.abs(bx2-b.x)<b.w/2+.6&&Math.abs(bz2-b.z)<b.d/2+.6)){dist=Math.max(3,s-1.5);break}}
   cam.position.set(q.x-Math.sin(aim)*dist,cy,q.z-Math.cos(aim)*dist);cam.lookAt(q.x+Math.sin(aim)*25,2+pitch*20,q.z+Math.cos(aim)*25);
   const dr=new THREE.Vector3();cam.getWorldDirection(dr);const tt=dr.y<-.01?Math.min(120,(1.9-cam.position.y)/dr.y):120,
    ax=cam.position.x+dr.x*tt,az=cam.position.z+dr.z*tt;aimYaw=Math.hypot(ax-q.x,az-q.z)>6?Math.atan2(ax-q.x,az-q.z):aim;if(!isFinite(aimYaw))aimYaw=aim;
   sun.position.set(q.x+60,90,q.z+40);sun.target.position.copy(q)}
  minimap();if(eng&&o)eng.o.frequency.value=38+Math.abs(o.t.v)*5;
 }
 for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.l-=dt;if(f.l<=0){scene.remove(f.m);f.m.material.dispose();fx.splice(i,1);continue}
  const u=1-f.l/f.L;f.m.scale.setScalar(f.d?f.r:f.r*(1+u*(f.gr??2)));f.m.material.opacity=(f.op??1)*(1-u);f.m.position.y+=f.rise*dt;if(f.v){f.m.position.addScaledVector(f.v,dt);f.v.y-=22*dt}if(f.spin){f.m.rotation.x+=f.spin*dt;f.m.rotation.z+=f.spin*.6*dt}}
 fi*=Math.exp(-dt*7);flash.intensity=fi;shake*=Math.exp(-dt*5);
 if(playing&&shake>.02){cam.position.x+=(Math.random()-.5)*shake*1.2;cam.position.y+=(Math.random()-.5)*shake*.8;cam.position.z+=(Math.random()-.5)*shake*1.2}
 R.render(scene,cam);requestAnimationFrame(loop);
}
let prev=null,eng;
function setPrev(){if(prev&&prev.k==tank)return;if(prev)scene.remove(prev.g);prev=mk({tk:tank,n:'',h:0,a:0});prev.k=tank}
function engine(on){try{ac=ac||new AudioContext();if(on&&!eng){const o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.value=40;o.connect(g).connect(ac.destination);o.start();eng={o,g}}if(eng)eng.g.gain.value=on?.03:0}catch{}}
sock.on('connect',()=>$('#msg').textContent='');sock.on('connect_error',()=>{if(!playing)$('#msg').textContent=t('noserver')});
sock.on('disconnect',()=>{if(playing)$('#leave').click();$('#msg').textContent=t('disc')});
document.addEventListener('pointerlockchange',()=>{$('#lock').hidden=!playing||document.pointerLockElement===R.domElement;if(!document.pointerLockElement)for(const k in keys)keys[k]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
loadMap(mapSel);ui();requestAnimationFrame(loop);
// ---- input
const press=(c,down,e)=>{
 if(down&&rb){e.preventDefault();if(c!='Escape'){B[rb]=c;ls('keys',JSON.stringify(B))}rb=null;ui();return}
 keys[c]=down;if(playing&&(c==B.score||c=='Space'||c=='Tab'))e.preventDefault();
 if(c==B.score)$('#sb').hidden=!(down&&playing)};
addEventListener('keydown',e=>{if(playing&&e.code!='Escape'&&document.pointerLockElement!==R.domElement)try{const r=R.domElement.requestPointerLock();r&&r.catch&&r.catch(()=>{})}catch{}if(!e.repeat)press(e.code,true,e)});addEventListener('keyup',e=>press(e.code,false,e));
addEventListener('mousedown',e=>{if(e.target.closest('button')&&!rb)return;if(playing&&document.pointerLockElement!==R.domElement)R.domElement.requestPointerLock();press('Mouse'+e.button,true,e)});
addEventListener('mouseup',e=>press('Mouse'+e.button,false,e));
addEventListener('contextmenu',e=>playing&&e.preventDefault());
addEventListener('mousemove',e=>{if(playing&&(document.pointerLockElement===R.domElement||e.target===R.domElement)){aim-=e.movementX*sens;pitch=Math.max(-.4,Math.min(.5,pitch-e.movementY*sens))}});
setInterval(()=>{if(playing)sock.volatile.emit('in',{t:(keys[B.fwd]?1:0)-(keys[B.back]?1:0),r:(keys[B.right]?1:0)-(keys[B.left]?1:0),a:aimYaw,f:!!keys[B.fire],s:!!keys[B.boost],b:!!keys[B.brake]})},33);
// ---- menu
function go(ev,extra={}){
 if(sock.offline||!sock.connected){$('#msg').textContent=t('noserver');return}
 const n=$('#nick').value.trim()||'Tank'+Math.floor(Math.random()*90+10);ls('nick',n);
 sock.emit(ev,{nick:n,tank,map:mapSel,mode:modeSel,...extra},r=>{
  if(r.err){$('#msg').textContent=t(r.err);return}
  $('#msg').textContent='';me=r.id;lim=r.lim;gmode=r.mode;code=r.code;for(const o of players.values())scene.remove(o.g);players.clear();
  loadMap(r.map);aim=0;playing=true;engine(true);$('#lock').hidden=false;$('#menu').hidden=true;$('#hud').hidden=false;R.domElement.requestPointerLock?.()})
}
$('#quick').onclick=()=>go('quick');$('#create').onclick=()=>go('create');$('#join').onclick=()=>go('join',{code:$('#code').value});
$('#ctrl').onclick=()=>$('#keys').hidden=false;$('#kclose').onclick=()=>{rb=null;$('#keys').hidden=true;ui()};
$('#kreset').onclick=()=>{B={...DEF};ls('keys','{}');rb=null;ui()};
$('#leave').onclick=()=>{sock.emit('leave');playing=false;gmode='ffa';$('#lock').hidden=true;$('#score').innerHTML='';engine(false);document.exitPointerLock();$('#hud').hidden=true;$('#menu').hidden=false;$('#sb').hidden=true;
 for(const o of players.values())scene.remove(o.g);players.clear();shm.forEach(m=>m.visible=false);loadMap(mapSel)};
document.addEventListener('click',e=>{const d=e.target.dataset||{};
 if(d.l){lang=d.l;ls('lang',lang)}else if(d.m){mapSel=d.m;ls('map',d.m);loadMap(d.m)}else if(d.t){tank=d.t;ls('tank',d.t)}else if(d.k){rb=d.k}else if(d.g){modeSel=d.g;ls('mode',d.g)}else if(d.q){q=+d.q;ls('q',q);applyQ()}else return;ui()});
