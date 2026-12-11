// Authoritative game server: movement, shells, hits, damage, kills and respawns are all decided here.
const express=require('express'),http=require('http'),{Server}=require('socket.io'),SH=require('./public/shared.js');
const app=express(),srv=http.createServer(app),io=new Server(srv,{cors:{origin:'*'}});
const PORT=process.env.PORT||3000,LIM=+process.env.KILL_LIMIT||10,DOMLIM=+process.env.SCORE_LIMIT||100,CTFLIM=+process.env.CAPTURE_LIMIT||3,BOTFILL=+process.env.BOT_FILL||4,RESP=4,DT=1/30;
app.use(express.static(__dirname+'/public'));
const rooms=new Map(),cl=(v,a,b)=>Math.max(a,Math.min(b,+v||0));
const newCode=()=>{let c;do c=Math.random().toString(36).slice(2,6).toUpperCase();while(rooms.has(c));return c};
function mkRoom(map,pub,mode,bots){const r={code:newCode(),map,pub,mode,bots:bots!==false,boxes:SH.build(map),pl:new Map(),sh:[],sm:[],over:0,sc:[0,0]};r.pts=SH.points(r.boxes).map(p=>({x:p.x,z:p.z,c:0,o:-1}));r.fl=SH.BASES.map(b=>({x:b.x,z:b.z,c:null,h:1,t:0}));rooms.set(r.code,r);return r}
function spawn(r,p){
  if(r.mode==='ctf'&&p.tm>=0){const b=SH.BASES[p.tm];p.x=b.x+(Math.random()-.5)*26;p.z=b.z+(p.tm?-1:1)*Math.random()*8;p.h=Math.atan2(-p.x,-p.z);p.a=p.h;p.v=0;p.hp=SH.TANKS[p.tk].hp;p.al=1;p.cd=1;p.mh=p.mo=p.mc=0;return}
  let best=null,bd=-1;
  for(let i=0;i<12;i++){const a=Math.random()*6.28,x=Math.sin(a)*86,z=Math.cos(a)*86;
    if(r.boxes.some(b=>Math.abs(x-b.x)<b.w/2+4&&Math.abs(z-b.z)<b.d/2+4))continue;
    let d=1e9;for(const q of r.pl.values())if(q!==p&&q.al)d=Math.min(d,Math.hypot(q.x-x,q.z-z));
    if(d>bd){bd=d;best=[x,z]}}
  best=best||[0,86];p.x=best[0];p.z=best[1];p.h=Math.atan2(-p.x,-p.z);p.a=p.h;p.v=0;p.hp=SH.TANKS[p.tk].hp;p.al=1;p.cd=1;p.mh=p.mo=p.mc=0}
function leave(s){const r=s.data.room;if(!r)return;r.pl.delete(s.id);s.leave(r.code);s.data.room=null;if(!hum(r))rooms.delete(r.code)}
const teamFor=r=>{const c=[0,0];for(const p of r.pl.values())if(p.tm>=0)c[p.tm]++;return c[0]<=c[1]?0:1};
function enter(s,r,d){
  if(r.pl.size>=SH.MAX){const bb=[...r.pl.values()].find(x=>x.bot);if(!bb)return{err:'err_full'};r.pl.delete(bb.i)}
  const p={i:s.id,n:String(d.nick||'').replace(/[<>]/g,'').slice(0,14)||'Tank',tk:SH.TANKS[d.tank]?d.tank:'medium',k:0,d:0,rt:0,in:{},tm:r.mode!=='ffa'?teamFor(r):-1,mh:0,mo:0,mc:0,sk:5};
  spawn(r,p);r.pl.set(s.id,p);s.join(r.code);s.data.room=r;fillBots(r);return{id:s.id,code:r.code,map:r.map,lim:r.mode==='dom'?DOMLIM:r.mode==='ctf'?CTFLIM:LIM,mode:r.mode};
}
const mapOf=d=>SH.MAPS[d&&d.map]?d.map:'moscow';
io.on('connection',s=>{
  s.on('quick',(d,cb)=>{leave(s);const m=mapOf(d),md=['dom','ctf'].includes(d.mode)?d.mode:'ffa',r=[...rooms.values()].find(x=>x.pub&&x.map===m&&x.mode===md&&hum(x)<SH.MAX)||mkRoom(m,true,md,d.bots);cb(enter(s,r,d))});
  s.on('create',(d,cb)=>{leave(s);cb(enter(s,mkRoom(mapOf(d),false,['dom','ctf'].includes(d.mode)?d.mode:'ffa',d.bots),d))});
  s.on('join',(d,cb)=>{const r=rooms.get(String(d&&d.code||'').toUpperCase());if(!r)return cb({err:'err_nf'});if(s.data.room!==r)leave(s);cb(s.data.room===r?{id:s.id,code:r.code,map:r.map,lim:r.mode==='dom'?DOMLIM:r.mode==='ctf'?CTFLIM:LIM,mode:r.mode}:enter(s,r,d))});
  s.on('in',i=>{const r=s.data.room,p=r&&r.pl.get(s.id);if(p&&i)p.in={t:cl(i.t,-1,1),r:cl(i.r,-1,1),a:+i.a||0,f:!!i.f,s:!!i.s,b:!!i.b,m:!!i.m,k:!!i.k}});
  s.on('leave',()=>leave(s));s.on('disconnect',()=>leave(s));
});
function push(p,rad,boxes){for(const b of boxes){
  const cx=cl(p.x,b.x-b.w/2,b.x+b.w/2),cz=cl(p.z,b.z-b.d/2,b.z+b.d/2),dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz);
  if(d<rad){if(d>1e-3){p.x+=dx/d*(rad-d);p.z+=dz/d*(rad-d)}else p.x+=rad+b.w/2}}}
function hit(r,p,s){
  p.hp-=s.d;if(p.hp>0)return;
  p.hp=0;p.al=0;p.rt=RESP;p.d++;io.to(r.code).emit('boom',{x:p.x,y:1.5,z:p.z,big:1});const k=r.pl.get(s.o);
  if(k){k.k++;io.to(r.code).emit('kill',{k:k.n,v:p.n});
    if(r.mode==='ffa'&&k.k>=LIM&&!r.over){r.over=1;io.to(r.code).emit('over',{w:k.n});
      setTimeout(()=>{r.over=0;r.sh=[];for(const q of r.pl.values()){q.k=q.d=0;spawn(r,q)}},8000)}}
}
const BN=['Alpha','Bravo','Charlie','Delta','Echo','Foxtrot','Golf','Hotel'];let botN=0;
const hum=r=>{let n=0;for(const p of r.pl.values())if(!p.bot)n++;return n};
function addBot(r){const id='bot'+(++botN),p={i:id,n:'Bot '+BN[botN%BN.length],tk:Object.keys(SH.TANKS)[Math.floor(Math.random()*4)],k:0,d:0,rt:0,in:{},bot:1,ba:0,sd:0,rv:0,ls:{x:0,z:0,t:0},
  tm:r.mode!=='ffa'?teamFor(r):-1,mh:0,mo:0,mc:0,sk:8};spawn(r,p);p.ba=p.a;r.pl.set(id,p)}
function fillBots(r){const h=hum(r),want=r.bots&&h?Math.max(0,BOTFILL-h):0;let b=[...r.pl.values()].filter(p=>p.bot);
  while(b.length>want)r.pl.delete(b.pop().i);
  while(b.length<want&&r.pl.size<SH.MAX){addBot(r);b=[...r.pl.values()].filter(p=>p.bot)}}
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function los(r,ax,az,bx,bz){for(let i=1;i<8;i++){const x=ax+(bx-ax)*i/8,z=az+(bz-az)*i/8;
  if(r.boxes.some(b=>b.h>2&&Math.abs(x-b.x)<b.w/2&&Math.abs(z-b.z)<b.d/2)||r.sm.some(s=>Math.hypot(x-s.x,z-s.z)<7))return false}return true}
function think(r,p){
  const T=SH.TANKS[p.tk],dd=q=>Math.hypot(q.x-p.x,q.z-p.z),foes=[...r.pl.values()].filter(q=>q.al&&q!==p&&(r.mode==='ffa'||q.tm!==p.tm)).sort((a,b)=>dd(a)-dd(b));
  const tg=foes.find(q=>dd(q)<70&&los(r,p.x,p.z,q.x,q.z)),td=tg?dd(tg):1e9;
  let goal=foes[0]||{x:0,z:0};
  if(r.mode==='dom')goal=r.pts.filter(q=>q.o!==p.tm).sort((a,b)=>dd(a)-dd(b))[0]||r.pts[0];
  else if(r.mode==='ctf'){const ef=r.fl[1-p.tm],mf=r.fl[p.tm];
    if(r.fl.some(f=>f.c===p.i))goal=SH.BASES[p.tm];else if(mf.c)goal=r.pl.get(mf.c)||mf;else if(!mf.h)goal=mf;else goal=ef}
  const dist=dd(goal);let want=Math.atan2(goal.x-p.x,goal.z-p.z);
  const px=p.x+Math.sin(p.h)*7,pz=p.z+Math.cos(p.h)*7;
  if(r.boxes.some(b=>b.h>1&&Math.abs(px-b.x)<b.w/2+2.5&&Math.abs(pz-b.z)<b.d/2+2.5)){p.sd=p.sd||(Math.random()<.5?1:-1);want=p.h+p.sd*1.4}else p.sd=0;
  p.ls.t+=DT;if(p.ls.t>1.5){const mv=Math.hypot(p.x-p.ls.x,p.z-p.ls.z);p.ls={x:p.x,z:p.z,t:0};if(mv<1.5&&dist>6)p.rv=1.2}
  const df=wrap(want-p.h);let th=Math.abs(df)>1.3?.2:1,tr=cl(-df*2.5,-1,1);
  if(dist<4||(r.mode==='ffa'&&tg&&td<28))th=0;
  if(p.rv>0){p.rv-=DT;th=-1;tr=p.sd||1}
  const aim=tg?Math.atan2(tg.x-p.x,tg.z-p.z):p.h,da=wrap(aim-p.ba);p.ba+=cl(da,-2.4*DT,2.4*DT);
  p.in={t:th,r:tr,a:p.ba+(Math.random()-.5)*.03,f:!!tg&&Math.abs(da)<.07&&td<65,s:false,b:false,m:!!tg&&Math.abs(da)<.12&&td<45&&Math.random()<.6,k:!!tg&&p.hp<T.hp*.4&&p.sk<=0}
}
function ctf(r){
  if(r.mode!=='ctf'||r.over)return;
  const ev=(k,i,p)=>io.to(r.code).emit('ev',{k,tm:i,n:p?p.n:''}),home=i=>{const f=r.fl[i];f.x=SH.BASES[i].x;f.z=SH.BASES[i].z;f.c=null;f.h=1};
  r.fl.forEach((f,i)=>{
    if(f.c){const c=r.pl.get(f.c);if(c&&c.al){f.x=c.x;f.z=c.z}else{f.c=null;f.t=15;ev('drop',i,c)}}
    else{
      if(!f.h&&(f.t-=DT)<=0){home(i);ev('ret',i)}
      for(const p of r.pl.values()){
        if(!p.al||Math.hypot(p.x-f.x,p.z-f.z)>3.5)continue;
        if(p.tm===i){if(!f.h){home(i);ev('ret',i,p)}}
        else if(!r.fl.some(o=>o.c===p.i)){f.c=p.i;f.h=0;ev('pick',i,p);break}
      }
    }
  });
  for(const p of r.pl.values()){
    if(!p.al)continue;const j=r.fl.findIndex(f=>f.c===p.i),b=SH.BASES[p.tm];
    if(j>=0&&r.fl[p.tm].h&&Math.hypot(p.x-b.x,p.z-b.z)<5){
      r.sc[p.tm]++;home(j);ev('cap',j,p);
      if(r.sc[p.tm]>=CTFLIM){r.over=1;io.to(r.code).emit('over',{tm:p.tm});
        setTimeout(()=>{r.over=0;r.sh=[];r.sc=[0,0];r.fl.forEach((f,i)=>home(i));for(const q of r.pl.values()){q.k=q.d=0;spawn(r,q)}},8000)}
    }
  }
}
function dom(r){
  if(r.mode!=='dom'||r.over)return;
  for(const q of r.pts){
    const n=[0,0];for(const p of r.pl.values())if(p.al&&p.tm>=0&&Math.hypot(p.x-q.x,p.z-q.z)<9)n[p.tm]++;
    if(n[0]!==n[1]){q.c=cl(q.c+(n[0]>n[1]?1:-1)*Math.min(3,Math.abs(n[0]-n[1]))*.1*DT,-1,1);
      if(q.c>=1)q.o=0;else if(q.c<=-1)q.o=1;else if((q.o===0&&q.c<=0)||(q.o===1&&q.c>=0))q.o=-1}
  }
  if(tick%30===0){for(const q of r.pts)if(q.o>=0)r.sc[q.o]++;
    const w=r.sc[0]>=DOMLIM?0:r.sc[1]>=DOMLIM?1:-1;
    if(w>=0){r.over=1;io.to(r.code).emit('over',{tm:w});
      setTimeout(()=>{r.over=0;r.sh=[];r.sc=[0,0];r.pts.forEach(q=>{q.c=0;q.o=-1});for(const p of r.pl.values()){p.k=p.d=0;spawn(r,p)}},8000)}}
}
let tick=0;
function step(r){
  if(tick%30===0)fillBots(r);
  if(r.bots)for(const p of r.pl.values())if(p.bot&&p.al&&!r.over)think(r,p);
  for(const p of r.pl.values()){
    const T=SH.TANKS[p.tk],i=p.in;
    if(!p.al){if((p.rt-=DT)<=0)spawn(r,p);continue}
    p.cd=Math.max(0,p.cd-DT);
    const mx=T.spd*(i.s?1.4:1);
    p.v+=((i.b?0:(i.t||0)*mx)-p.v)*Math.min(1,DT*(i.b?5:1.6));
    p.h-=(i.r||0)*DT*1.7;p.a=i.a||0;
    p.x+=Math.sin(p.h)*p.v*DT;p.z+=Math.cos(p.h)*p.v*DT;
    push(p,2.2,r.boxes);
    for(const q of r.pl.values())if(q!==p&&q.al){const dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz);
      if(d<3.6&&d>1e-3){const f=(3.6-d)/2;p.x+=dx/d*f;p.z+=dz/d*f;q.x-=dx/d*f;q.z-=dz/d*f}}
    p.x=cl(p.x,-95,95);p.z=cl(p.z,-95,95);
    p.mc-=DT;p.sk-=DT;
    if(i.m&&!p.mo&&p.mc<=0&&!r.over){p.mc=.1;p.mh+=.06;if(p.mh>=1)p.mo=1;
      const aa=p.a+(Math.random()-.5)*.06,sa=Math.sin(aa),ca=Math.cos(aa);p.mn=(p.mn||0)+1;
      r.sh.push({o:p.i,m:1,x:p.x+sa*T.mz,y:1.9,z:p.z+ca*T.mz,vx:sa*75,vz:ca*75,l:1.5,d:4});
      if(p.mn%2)io.to(r.code).emit('shot',{x:p.x+sa*T.mz,z:p.z+ca*T.mz,a:aa,m:1})}
    p.mh=Math.max(0,p.mh-(i.m&&!p.mo?0:.5)*DT);if(p.mo&&p.mh<.3)p.mo=0;
    if(i.k&&p.sk<=0&&!r.over){p.sk=18;const sx=cl(p.x+Math.sin(p.a)*14,-95,95),sz=cl(p.z+Math.cos(p.a)*14,-95,95);r.sm.push({x:sx,z:sz,t:12});io.to(r.code).emit('smoke',{x:sx,z:sz})}
    if(i.f&&p.cd<=0&&!r.over){p.cd=T.rld;const sa=Math.sin(p.a),ca=Math.cos(p.a);
      r.sh.push({o:p.i,x:p.x+sa*T.mz,y:1.9,z:p.z+ca*T.mz,vx:sa*70,vz:ca*70,l:2.5,d:T.dmg});
      io.to(r.code).emit('shot',{x:p.x+sa*T.mz,z:p.z+ca*T.mz,a:p.a})}
  }
  r.sm=r.sm.filter(s=>(s.t-=DT)>0);
  r.sh=r.sh.filter(s=>{
    s.x+=s.vx*DT;s.z+=s.vz*DT;s.l-=DT;
    let h=s.l<=0||Math.abs(s.x)>100||Math.abs(s.z)>100||r.boxes.some(b=>b.h>s.y&&Math.abs(s.x-b.x)<b.w/2&&Math.abs(s.z-b.z)<b.d/2);
    if(!h)for(const p of r.pl.values())if(p.al&&p.i!==s.o&&!(r.mode!=='ffa'&&p.tm===(r.pl.get(s.o)||{}).tm)&&Math.hypot(p.x-s.x,p.z-s.z)<2.6){h=true;hit(r,p,s);break}
    if(h&&(!s.m||(s.l>0&&Math.random()<.4)))io.to(r.code).emit(s.m?'hit':'boom',{x:s.x,y:s.y,z:s.z});
    return!h});
  dom(r);ctf(r);if(tick%2===0){const f=n=>+n.toFixed(2);
    io.to(r.code).emit('st',{p:[...r.pl.values()].map(p=>({i:p.i,n:p.n,tk:p.tk,x:f(p.x),z:f(p.z),h:f(p.h),a:f(p.a),v:f(p.v),hp:p.hp,al:p.al,tm:p.tm,k:p.k,d:p.d,cd:f(p.cd),mh:f(p.mh),mo:p.mo,sk:f(Math.max(0,p.sk))})),s:r.sh.map(s=>[f(s.x),s.y,f(s.z),s.m?1:0]),pt:r.pts.map(q=>[+q.c.toFixed(2),q.o]),fl:r.mode==='ctf'?r.fl.map(f=>[+f.x.toFixed(1),+f.z.toFixed(1),f.c?1:0,f.h?1:0]):undefined,sc:r.sc})}
}
setInterval(()=>{tick++;rooms.forEach(step)},1000/30);
srv.listen(PORT,()=>console.log('Armor Front running on http://localhost:'+PORT));
