// Shared by server (require) and client (script tag): tanks, maps, deterministic map layout.
var SH={
 MAX:6,BASES:[{x:0,z:-80},{x:0,z:80}],
 TANKS:{
  scout:{mz:3.4,hp:90,spd:16,dmg:18,rld:0.9,col:0x8a9a5b},
  medium:{mz:3.9,hp:140,spd:12,dmg:30,rld:1.6,col:0x6b7a4a},
  heavy:{mz:4.7,hp:230,spd:8,dmg:55,rld:2.8,col:0x5a5f66},
  destroyer:{mz:5.5,hp:110,spd:10,dmg:80,rld:4,col:0x7a6a4a}},
 MAPS:{
  moscow:{ground:0xdfe6ea,sky:0xb9c6d0,bld:[0x8c2f2f,0xc9b79c,0x6e7478],h:[6,14],rub:0x555a5e,dome:1,snow:1},
  newyork:{ground:0x3b3f44,sky:0x7aa0c8,bld:[0x5c6b7a,0x8a97a3,0x3e4a56],h:[16,42],rub:0x22262a},
  berlin:{ground:0x7d7a6e,sky:0xa8a59a,bld:[0x9a8f80,0x6d6558,0x84796a],h:[3,9],rub:0x5b5448,tower:1}},
 points:function(boxes){
  var c=[[0,0],[14,0],[-14,0],[0,14],[0,-14]].filter(function(q){return!boxes.some(function(b){return Math.abs(q[0]-b.x)<b.w/2+3&&Math.abs(q[1]-b.z)<b.d/2+3})})[0]||[0,0],p=[{x:c[0],z:c[1]}],free=function(x,z){return!boxes.some(function(b){return Math.abs(x-b.x)<b.w/2+7&&Math.abs(z-b.z)<b.d/2+7})};
  [90,270].forEach(function(d){var f=0;[52,42,62,32].forEach(function(r){for(var a=d;a<d+180&&!f;a+=9){var x=Math.sin(a*Math.PI/180)*r,z=Math.cos(a*Math.PI/180)*r;if(free(x,z)){p.push({x:x,z:z});f=1}}})});
  return p},
 rng:function(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}},
 build:function(m){
  var R=SH.rng(m.length*7919),M=SH.MAPS[m],b=[],pick=function(a){return a[Math.floor(R()*a.length)]};
  for(var gx=-75;gx<=75;gx+=25)for(var gz=-75;gz<=75;gz+=25){
   var d=Math.hypot(gx,gz);if(d<20||d>72||R()<0.25)continue;
   b.push({x:gx+(R()-.5)*5,z:gz+(R()-.5)*5,w:8+R()*5,d:8+R()*5,h:M.h[0]+R()*(M.h[1]-M.h[0]),c:pick(M.bld)});}
  for(var i=0;i<30;i++){var a=R()*6.28,r=15+R()*55;b.push({x:Math.sin(a)*r,z:Math.cos(a)*r,w:2+R()*3,d:2+R()*3,h:1.2,c:M.rub})}
  for(var i=0;i<8;i++){var a2=R()*6.28,r2=18+R()*50,hz=R()<.5;b.push({x:Math.sin(a2)*r2,z:Math.cos(a2)*r2,w:hz?7:1.4,d:hz?1.4:7,h:1.3,c:M.rub})}
  for(var j=0;j<6;j++){var a3=R()*6.28,r3=20+R()*48;b.push({x:Math.sin(a3)*r3,z:Math.cos(a3)*r3,w:2.2,d:4.6,h:1.1,c:0x4a3b2e,car:1})}
  if(M.tower)b.push({x:0,z:0,w:4,d:4,h:60,c:0xb0b4b8,tw:1});
  return b}
};
if(typeof module!=='undefined')module.exports=SH;
