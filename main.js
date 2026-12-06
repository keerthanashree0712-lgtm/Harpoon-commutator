import{LEVELS}from'./levels.js';
const W=960,H=540,CX=480,CY=300,TAU=Math.PI*2,RNG=95,TS=300,C=document.getElementById('c'),X=C.getContext('2d');C.width=W;C.height=H;
let S,scene='menu',mute=false,au,last=0,best={};const keys={};
try{best=JSON.parse(localStorage.getItem('hc')||'{}')}catch(e){}
const open=i=>i==0||best[i-1]>0,mod=(a,b)=>((a%b)+b)%b,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
function beep(f,d=.12,ty='sine'){if(mute)return;try{au=au||new AudioContext();const o=au.createOscillator(),g=au.createGain();o.type=ty;o.frequency.value=f;g.gain.value=.05;g.gain.exponentialRampToValueAtTime(1e-4,au.currentTime+d);o.connect(g);g.connect(au.destination);o.start();o.stop(au.currentTime+d)}catch(e){}}
function start(i){const L=LEVELS[i];S={i,L,t:0,ca:0,prog:0,integ:100,next:L.snap||1e9,msg:'',pend:-1,px:CX,py:CY+120,tgt:null,
  N:L.nodes.map(q=>({...q,th:0,flip:1,I:0,cab:true,sp:0,gx:q.x,gy:q.y,cue:false}))};scene='play'}
function end(w){scene=w?'win':'fail';if(w){S.stars=1+(S.integ>60)+(S.t<S.L.par);best[S.i]=Math.max(best[S.i]||0,S.stars);try{localStorage.setItem('hc',JSON.stringify(best))}catch(e){}beep(880,.5)}else beep(110,.6,'sawtooth')}
const flip=n=>{n.flip*=-1;beep(n.flip>0?500:350,.06)};
const dist=n=>Math.hypot(n.x-S.px,n.y-S.py);
function update(dt){const L=S.L;S.t+=dt;S.ca+=L.cs*dt;
  const k=keys,mx=(k.d||k.arrowright?1:0)-(k.a||k.arrowleft?1:0),my=(k.s||k.arrowdown?1:0)-(k.w||k.arrowup?1:0);
  if(mx||my){S.tgt=null;const l=Math.hypot(mx,my);S.px+=mx/l*TS*dt;S.py+=my/l*TS*dt}
  else if(S.tgt){const dx=S.tgt[0]-S.px,dy=S.tgt[1]-S.py,d=Math.hypot(dx,dy);if(d>4){const s=Math.min(d,TS*dt);S.px+=dx/d*s;S.py+=dy/d*s}else S.tgt=null}
  S.px=cl(S.px,20,W-20);S.py=cl(S.py,75,H-20);
  let good=0,bad=0,broken=0;
  S.N.forEach((n,i)=>{const dir=n.rev&&Math.floor(S.t/n.rev)%2?-1:1;n.th+=(n.w+n.amp*Math.sin(n.freq*S.t))*dir*dt;
    const seg=TAU/n.n,psi=mod(-n.th,TAU),d=mod(psi,seg),raw=Math.floor(psi/seg)%2?-1:1;
    n.cue=L.guide&&(d<.3||seg-d<.3);
    n.I=!n.cab?0:(d<.06||seg-d<.06)?0:raw*n.flip;                       // 0 = brush arcing across a gap
    const dx=n.gx-n.x,dy=n.gy-n.y,dd=Math.hypot(dx,dy);if(dd>2){const s=Math.min(dd,160*dt);n.x+=dx/dd*s;n.y+=dy/dd*s}  // recoil after snap
    const near=dist(n)<RNG;
    if(!n.cab){broken++;if(near){n.sp+=dt;if(n.sp>=.7){n.cab=true;n.sp=0;beep(600,.1)}}else n.sp=Math.max(0,n.sp-dt)}
    if(n.I>0)good++;else if(n.I<0)bad++;
    if(S.pend===i&&near){flip(n);S.pend=-1}});
  const N=S.N.length;S.prog=Math.max(0,S.prog+L.rate*(good-1.5*bad)/N*dt);
  S.integ=Math.min(100,S.integ+good/N*1.2*dt-bad/N*10*dt-broken*1.2*dt);
  if(L.snap&&(S.next-=dt)<=0){const ok=S.N.filter(n=>n.cab);if(ok.length){const n=ok[Math.floor(Math.random()*ok.length)];
    n.cab=false;n.gx=130+Math.random()*700;n.gy=150+Math.random()*300;S.msg=`CABLE ${S.N.indexOf(n)+1} SNAPPED!`;beep(180,.3,'square')}
    S.next=L.snap*(.7+Math.random()*.6)}
  if(S.prog>=100)end(true);else if(S.integ<=0)end(false)}
const txt=(s,x,y,sz=16,c='#e8d9b0',al='left')=>{X.font=sz+'px monospace';X.fillStyle=c;X.textAlign=al;X.fillText(s,x,y)};
const bar=(x,y,w,v,c)=>{X.fillStyle='#223';X.fillRect(x,y,w,10);X.fillStyle=c;X.fillRect(x,y,w*cl(v,0,1),10)};
function drawNode(n,i){const seg=TAU/n.n;
  X.strokeStyle=n.cab?'#789':'#f54';X.lineWidth=3;X.beginPath();X.moveTo(n.x,n.y-50);
  if(n.cab)X.lineTo(n.x,0);else{X.lineTo(n.x,n.y-90);X.moveTo(n.x+8,n.y-130);X.lineTo(n.x+8,0)}X.stroke();
  for(let k=0;k<n.n;k++){const a=-Math.PI/2+n.th+k*seg;X.fillStyle=k%2?'#d86a2a':'#2ab8d8';
    X.beginPath();X.arc(n.x,n.y,46,a,a+seg);X.arc(n.x,n.y,26,a+seg,a,true);X.closePath();X.fill();X.strokeStyle='#05070a';X.lineWidth=2;X.stroke()}
  X.fillStyle=n.flip>0?'#4f6':'#f54';X.fillRect(n.x-6,n.y-64,12,24);
  txt(i+1,n.x,n.y+6,16,'#fff','center');if(n.cue)txt('FLIP!',n.x,n.y-72,16,'#fd4','center')}
function draw(){X.fillStyle='#0a1020';X.fillRect(0,0,W,H);if(scene==='menu')return menu();
  const L=S.L;S.N.forEach(drawNode);
  X.fillStyle='rgba(2,4,10,.965)';X.beginPath();X.rect(0,0,W,H);X.moveTo(CX,CY);X.arc(CX,CY,450,S.ca-L.cone,S.ca+L.cone);X.closePath();X.fill('evenodd');
  S.N.forEach(n=>{if(!n.cab&&n.sp>0){X.strokeStyle='#4f6';X.lineWidth=4;X.beginPath();X.arc(n.x,n.y,56,0,TAU*n.sp/.7);X.stroke()}});
  // tender (always visible): a small ship with its reach ring
  X.strokeStyle='rgba(120,220,255,.25)';X.lineWidth=1;X.beginPath();X.arc(S.px,S.py,RNG,0,TAU);X.stroke();
  X.fillStyle='#fff';X.beginPath();X.moveTo(S.px,S.py-12);X.lineTo(S.px+10,S.py+9);X.lineTo(S.px-10,S.py+9);X.fill();
  txt(`${S.i+1}. ${L.name}`,16,24,18);txt('Dock',16,52,12);bar(60,44,260,S.prog/100,'#4cc');
  txt('🐋',60+260*cl(S.prog/100,0,1)-10,38,18);txt('Hull',340,52,12);bar(385,44,140,S.integ/100,S.integ>35?'#4f6':'#f54');
  S.N.forEach((n,i)=>txt(`N${i+1} ${!n.cab?'✖ CUT':n.I>0?'▲ OK':n.I<0?'▼ REV':'~ arc'}`,W-16,24+i*18,14,!n.cab?'#f54':n.I>0?'#4f6':n.I<0?'#f54':'#fd4','right'));
  txt(`Time ${S.t|0}s`,16,H-30,12,'#9ab');if(S.msg&&S.N.some(n=>!n.cab))txt(S.msg+' — move the tender next to it',W/2,100,20,'#f54','center');
  txt('WASD/arrows/tap: move tender · SPACE or tap node: flip brush · Backspace restart · Esc menu · M mute',W/2,H-10,11,'#876','center');
  if(S.t<14||S.i===0)txt(L.hint,W/2,H-48,12,'#cdb','center');
  if(scene!=='play'){X.fillStyle='rgba(0,0,0,.75)';X.fillRect(0,0,W,H);const w=scene==='win';
    txt(w?'WHALE DOCKED!':'HULL FAILED',W/2,230,44,w?'#4f6':'#f54','center');
    if(w)txt('★'.repeat(S.stars)+'☆'.repeat(3-S.stars),W/2,285,40,'#fd4','center');
    txt(w?(S.i<LEVELS.length-1?'Enter / click: next level':'All levels cleared! Enter: menu'):'Enter / click: retry · Esc: menu',W/2,340,18,'#ddd','center')}}
function menu(){txt('HARPOON COMMUTATOR',W/2,120,50,'#4cc','center');
  txt('Flip the brushes. Keep direct current flowing. Beat the dark and the snapping cables.',W/2,165,15,'#cdb','center');
  txt('Click / tap a level or press 1-4',W/2,200,14,'#9ab','center');
  LEVELS.forEach((L,i)=>{const x=90+i*200,ok=open(i);X.strokeStyle=ok?'#4cc':'#444';X.lineWidth=2;X.strokeRect(x,270,170,120);
    txt(ok?`Level ${i+1}`:'🔒 Locked',x+85,305,18,ok?'#fff':'#777','center');txt(L.name,x+85,332,12,'#cdb','center');
    txt('★'.repeat(best[i]||0)+'☆'.repeat(3-(best[i]||0)),x+85,370,22,'#fd4','center')})}
const act=()=>{if(scene==='win')S.i<LEVELS.length-1?start(S.i+1):scene='menu';else if(scene==='fail')start(S.i)};
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=true;if(k==='m')mute=!mute;if([' ','arrowup','arrowdown'].includes(k))e.preventDefault();
  if(scene==='menu'){const n=+e.key;if(n>=1&&n<=4&&open(n-1))start(n-1);if(k==='enter')start(0);return}
  if(k==='escape')scene='menu';if(scene!=='play'){if(k==='enter')act();return}
  if(k===' '){let b=null,bd=RNG;S.N.forEach(n=>{if(dist(n)<bd){bd=dist(n);b=n}});if(b)flip(b);else beep(150,.08,'square')}
  if(k==='backspace')start(S.i)});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});
C.addEventListener('pointerdown',e=>{const r=C.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
  if(scene==='menu'){LEVELS.forEach((L,i)=>{const bx=90+i*200;if(open(i)&&x>bx&&x<bx+170&&y>270&&y<390)start(i)});return}
  if(scene!=='play')return act();
  const i=S.N.findIndex(n=>Math.hypot(n.x-x,n.y-y)<55);
  if(i>=0){if(dist(S.N[i])<RNG)flip(S.N[i]);else{S.pend=i;S.tgt=[S.N[i].x,S.N[i].y+RNG*.6]}}else{S.pend=-1;S.tgt=[x,y]}});
(function loop(ts){const dt=Math.min(.05,(ts-last)/1e3||0);last=ts;if(scene==='play')update(dt);draw();requestAnimationFrame(loop)})(0);
