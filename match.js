'use strict';
(()=>{
const cap=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k;
const still=()=>({x:0,z:0,run:0,move:0,start:-1,serve:false,side:1});
const names={flat:'平击',cut:'切削',lob:'挑高',power:'绝招'};
const radius=.1;
function position(f,t){
 const k=Math.min(1,t/f.duration), u=Math.max(0,(t-f.duration)/f.after);
 return {
  x:mix(f.x,f.tx,k)+4*f.curve*k*(1-k)+f.dx*u,
  y:radius+(1-k)*(f.y-radius)+4*(f.lift*k*(1-k)+f.peak*u*(1-u)),
  z:mix(f.z,f.tz,k)+f.dz*u
 }
}
function move(p,x,z,speed,dt){
 const dx=x-p.x,dz=z-p.z,r=Math.hypot(dx,dz),k=Math.min(1,speed*dt/(r||1));
 p.run=mix(p.run,Math.min(1,r*4),dt*15);p.move=mix(p.move,dx/(r||1),dt*15);
 p.x=cap(p.x+dx*k,-6.55,6.55);p.z+=dz*k
}
class SoloMatch{
 constructor({mode='quick',level=0,stage=0,arena=0},event=()=>{}){
  Object.assign(this,{mode,level,stage,arena,event});
  this.practice=mode==='drill';
  this.target=this.practice?0:mode==='tour'?[3,4,4,5,6,7][stage]:7;
  this.skill=this.practice?0:cap([.13,.49,.86][level]+(mode==='tour'?stage*.058-.1:0),0,1);
  this.players=[still(),still()];this.points=[0,0];this.time=0;
  this.firstFault=false;this.energy=100;this.powers=0;this.round=0;
  this.reset()
 }
 reset(){
  this.round++;
  const count=this.points[0]+this.points[1];
  this.server=this.practice?1:Math.floor(count/2)%2;
  this.lane=count%2?-1:1;
  this.players.forEach((p,i)=>Object.assign(p,still(),{x:(i?-1:1)*this.lane*1.32,z:(i?-1:1)*(i===this.server?12.35:11.22)}));
  this.players[this.server].serve=true;
  this.rally=0;this.phase='ready';this.pending=this.hold=this.flight=null;this.wait=1.12;
  this.aim={x:-this.lane*2.14,z:-5.32};
  this.ball=this.restBall();this.event('ready')
 }
 restBall(){
  const p=this.players[this.server],dir=this.server?-1:1;
  return {x:p.x-dir*.59,z:p.z-dir*.12,y:.98+.047*Math.sin(this.time*5)}
 }
 get canShoot(){
  return !this.pending&&((this.phase==='ready'&&this.server===0)||(this.phase==='live'&&this.flight.by===1))
 }
 get charge(){return this.hold?this.time-this.hold.start:0}
 down(kind){
  if(this.hold||!this.canShoot)return;
  if(kind==='power'&&this.energy<100){this.event('note','能量未满');return}
  this.hold={kind,start:this.time};
 }
 up(kind){
  if(this.hold?.kind!==kind)return;
  const seconds=this.charge;
  this.hold=null;
  if(!this.canShoot)return;
  const serve=this.phase==='ready';
  const cmd={kind,seconds,aim:{...this.aim},at:this.time,precise:serve?seconds>.56&&seconds<=1.14:this.window().ok};
  if(serve)this.toss(cmd);
  else this.pending=cmd
 }
 toss(cmd){
  this.phase='toss';this.wait=.48;this.command=cmd;
  const p=this.players[this.server];p.side=1;p.serve=true;p.start=this.time+.48-.44*.58;
  this.event('toss')
 }
 // Predict a playable bounce before either player chooses a return.
 intercept(f){
  const target=Math.min(11.92,Math.max(Math.abs(f.tz)+1.4,9.45));
  const u=cap((target-Math.abs(f.tz))/Math.abs(f.dz),.17,.52);
  const s=position(f,f.duration+f.after*u);
  const side=s.x>0?1:-1;
  return {x:s.x-side*.83,z:s.z+(f.by?.55:-.55),time:f.duration+f.after*u}
 }
 window(){
  const f=this.flight;
  if(!f||this.phase!=='live'||!f.by)return {ok:false,eta:9};
  const p=this.players[0],b=this.ball,eta=f.stop.time-f.t;
  const ok=b.z>0&&(!f.serve||f.bounced)&&b.y<2.24&&Math.abs(b.x-p.x)<1.89&&b.z-p.z<.77&&b.z-p.z>-2.8;
  return {ok,eta}
 }
 strike(by,cmd,serve=false){
  const p=this.players[by],dir=by?-1:1,kind=cmd.kind,superShot=kind==='power';
  const bend=superShot&&this.arena===1,high=superShot&&this.arena===0,dash=superShot&&this.arena===2;
  let {x:tx,z:tz}=cmd.aim;
  const s=cmd.seconds;
  const strength=cap(.28+s*.64+(cmd.precise?.13:0),.28,1);
  const start=serve?{x:p.x+dir*.66,y:2.55,z:p.z-dir*.37}:{...this.ball};
  if(!by){
   if(s>(serve?1.48:2.3)){tz=serve?-7.56:-13.72;this.event('note','蓄力过久')}
   else if(!serve&&!cmd.precise&&!superShot){tx*=.92;tz*=.94}
   if(superShot){this.energy=0;this.powers++}
   else if(!serve)this.energy=cap(this.energy+(cmd.precise?22:15),0,100);
  }
  const dz=tz-start.z;
  let speed=(by?12.9+this.skill*5.5:14.5+strength*5.8);
  if(kind==='cut')speed*=.81;
  if(kind==='lob')speed*=.68;
  if(superShot)speed*=dash?1.26:1.12;
  const duration=Math.max(Math.abs(dz)/speed,kind==='lob'?1.32:.56);
  const net=-start.z/dz;
  const lift=Math.max(kind==='lob'?4.35:high?2.95:serve?.72:kind==='cut'?.99:1.32,
    (1.19-start.y*(1-net))/Math.max(.09,4*net*(1-net)));
  const after=high?1.04:kind==='cut'?.56:kind==='lob'?1.03:.82;
  const friction=dash?1.12:kind==='cut'?.63:kind==='lob'?.62:.72;
  const curve=bend?2.65*(tx<0?1:-1):kind==='cut'?.44*dir:0;
  const f=this.flight={...start,by,kind,serve,tx,tz,curve,lift,duration,after,t:0,bounced:false,
   dx:((tx-start.x)*.84-curve*1.53)/duration*after*friction,
   dz:dz/duration*after*friction,peak:high?2.25:kind==='lob'?1.61:kind==='cut'?.6:1.17,
   net:duration*net};
  f.stop=this.intercept(f);
  this.ball={...start};this.phase='live';this.pending=null;this.hold=null;
  p.hit={x:(p.x-start.x)*dir,y:start.y,z:(p.z-start.z)*dir};
  p.serve=serve;p.start=this.time-.44*.58;p.side=serve?1:(start.x-p.x)*dir>=0?1:-1;
  this.rally++;
  this.aim={x:by?(this.players[1].x>=0?-1.88:1.88):0,z:-9.34};
  this.aiDelay=this.practice?.03:mix(.42,.175,this.skill)+.115*Math.random()+(superShot?.186:0);
  this.event('strike',{kind,by,serve,speed:Math.round(Math.hypot(dz,tx-start.x+4*curve,radius-start.y+4*lift)*3.6/duration),perfect:!by&&cmd.precise,label:names[kind]})
 }
 cpuShot(serve=false){
  const s=this.skill,p=this.players[0],random=()=>Math.random()*2-1;
  const strong=!serve&&!this.practice&&this.rally>2&&Math.random()<.025+s*.13;
  const kind=strong?'power':serve||this.practice?'flat':p.z<6.8?'lob':Math.random()<.17?'cut':'flat';
  let x=serve?this.lane*(1.97+random()*1.36):
   (Math.random()<.45+s*.51?(p.x>=0?-1:1):Math.sign(random()))*(1.55+Math.random()*1.16+s*1.17);
  let z=serve?5.35+random()*.72:9.22+random()*1.52;
  if(this.practice){x=serve?this.lane*(.55+Math.random()*2.3):random()*2.85;z=serve?5.4:8.9}
  else if(!serve&&Math.random()<.092-.086*s+.018*Math.max(0,this.rally-8))z=12.47;
  return {kind,seconds:.7,aim:{x,z}}
 }
 score(winner,reason,fault=false){
  this.hold=this.pending=null;this.phase='point';this.wait=1.38;
  if(fault&&!this.firstFault){
   this.firstFault=true;this.event('fault');return
  }
  if(fault)reason='双误';
  this.firstFault=false;
  if(!this.practice)this.points[winner]++;
  const diff=this.points[winner]-this.points[1-winner];
  this.ended=!this.practice&&this.points[winner]>=this.target&&diff>=(this.mode==='quick'?2:1);
  this.energy=cap(this.energy+25,0,100);this.winner=winner;
  this.event('point',{winner,reason,rally:this.rally,ended:this.ended})
 }
 aimAt(dx,dz,dt){
  const a=this.aim,serve=this.phase==='ready';
  a.x=cap(a.x+dx*dt*6.2,-3.93,3.93);
  if(serve)a.x=-this.lane*cap(-this.lane*a.x,.3,3.93);
  a.z=cap(a.z+dz*dt*6.4,serve?-6.26:-11.65,serve?-2.95:-3.4)
 }
 step(dt,dx=0,dz=0){
  this.time+=dt;
  const [me,ai]=this.players;
  const manual=dx||dz;
  if(this.hold)this.aimAt(dx,dz,dt);
  if(this.phase==='point'){
   if((this.wait-=dt)<=0){
    if(this.ended){this.phase='end';this.event('end')}
    else this.reset()
   }
   return
  }
  if(this.phase==='ready'){
   if(!this.server&&!this.hold)this.aimAt(dx,dz,dt);
   this.ball=this.restBall();
   if(this.server&&(this.wait-=dt)<=0)this.toss(this.cpuShot(true));
   return
  }
  if(this.phase==='toss'){
   this.wait-=dt;
   const k=1-this.wait/.48;
   this.ball=this.restBall();this.ball.y=1.04+1.51*k+3*k*(1-k);this.ball.x+=(this.server?-1:1)*1.25*k;
   if(this.wait<=0)this.strike(this.server,this.command,true);
   return
  }
  if(this.phase!=='live')return;
  const f=this.flight,st=f.stop;
  f.t+=dt;
  if(manual&&!this.hold)move(me,me.x+dx,cap(me.z+dz,1.45,13.42),7.8,dt);
  else if(f.by&&(this.level!==2||this.practice)&&f.t>.076){
   move(me,st.x,st.z,this.level?6.55:8.45,dt)
  }else if(!f.by&&!manual&&this.level<2)move(me,me.x*.65,10.83,3.65,dt);
  else move(me,me.x,me.z,0,dt);
  if(!f.by&&f.t>this.aiDelay)move(ai,st.x,st.z,this.practice?12:(3.8+this.skill*2.35)*Math.max(.55,1-.041*Math.max(0,this.rally-4)),dt);
  else if(f.by)move(ai,0,-10.95,2+this.skill*1.85,dt);
  else move(ai,ai.x,ai.z,0,dt);
  this.ball=position(f,f.t);
  const receiver=this.players[1-f.by];
  const eta=st.time-f.t;
  if(eta<.31&&eta>0){
   const hit=position(f,st.time);
   receiver.serve=false;
   receiver.side=(hit.x-receiver.x)*(f.by?1:-1)<0?-1:1;
   if((!f.by||this.pending)&&receiver.start<this.time-.58){
    receiver.start=this.time+eta-.44*.58;
    receiver.hit={x:(receiver.x-hit.x)*(f.by?1:-1),y:hit.y,z:.55}
   }
  }
  if(!f.crossed&&f.t>=f.net){
   f.crossed=true;
   if(position(f,f.net).y<1.02){this.score(1-f.by,'触网',f.serve);return}
  }
  if(!f.bounced&&f.t>=f.duration){
   f.bounced=true;
   const valid=Math.abs(f.tx)<=4.115&&Math.abs(f.tz)<=(f.serve?6.4:11.89)&&(!f.serve||f.tx*f.x<=0);
   if(!valid){this.score(1-f.by,'出界',f.serve);return}
   this.event('bounce',{x:f.tx,z:f.tz,power:f.kind==='power'})
  }
  const b=this.ball;
  if(f.by&&this.pending){
   const window=this.window();
   if(!this.practice&&this.level>0&&this.time-this.pending.at>(this.level===1?.52:.34)&&!window.ok){
    this.pending=null;this.event('note','出拍过早，再按一次')
   }else if(window.ok&&(b.z>=me.z-1.12||window.eta<0)){
    this.strike(0,this.pending);return
   }
  }
  if(!f.by&&f.t>=st.time&&f.bounced&&Math.abs(b.x-ai.x)<(this.practice?2.6:1.18+this.skill*.33)&&Math.abs(b.z-ai.z)<1.65&&b.y<2.16){
   this.strike(1,this.cpuShot());return
  }
  if(f.t>=f.duration+f.after||Math.abs(b.z)>17.1||Math.abs(b.x)>8.55){
   this.score(f.by,f.kind==='power'?'绝招制胜':f.serve?'发球直得':'二次落地')
  }
 }
}
window.SoloMatch=SoloMatch;
})();
