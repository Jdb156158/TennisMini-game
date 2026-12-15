'use strict';
(()=>{
const T=THREE,pi=Math.PI,clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
function paint(size,draw){
 const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
function ground(index){
 return paint(2048,(c,n)=>{
  const [court,out,edge]=[['#3188ea','#109b9b','#137577'],['#ed7b57','#e3b579','#ce7e62'],['#453f9c','#254078','#12bacd']][index];
  c.fillStyle=out;c.fillRect(0,0,n,n);
  c.translate(n/2,n/2);c.scale(n/36,n/36);
  c.fillStyle=court;c.fillRect(-5.485,-11.89,10.97,23.78);
  for(let i=0;i<18;i++){
   c.fillStyle=i%2?'#ffffff05':'#341e5706';
   c.fillRect(-5.485,-11.89+23.78*i/18,10.97,23.78/18)
  }
  c.strokeStyle=edge;c.lineWidth=.16;c.strokeRect(-8.28,-16.81,16.56,33.62);
  c.beginPath();
  for(const s of [-1,1]){
   c.moveTo(4.115*s,-11.89);c.lineTo(4.115*s,11.89);
   c.moveTo(-4.115,s*6.4);c.lineTo(4.115,s*6.4);
   c.moveTo(0,11.89*s);c.lineTo(0,11.53*s)
  }
  c.moveTo(0,-6.4);c.lineTo(0,6.4);c.rect(-5.485,-11.89,10.97,23.78);
  c.strokeStyle='#fffef4';c.lineWidth=.082;c.stroke();
  c.fillStyle='#ffffff86';c.textAlign='center';c.font='italic 900 55px Arial Black';
  for(let j=0;j<2;j++){
   c.rotate(pi);c.save();c.scale(.01,.01);c.fillText('S P I N   /   C L U B',0,-1430);c.restore();
   for(let k=0;k<6;k++){
    c.fillStyle='#ffffff70';c.fillRect(7.6,9.87+k*.37,.43,.12)
   }
  }
  const data=c.getImageData(0,0,n,n),a=data.data;
  for(let i=0;i<a.length;i+=4){
   const noise=(Math.random()+Math.random()-1)*23;
   a[i]+=noise;a[i+1]+=noise;a[i+2]+=noise
  }
  c.putImageData(data,0,0)
 })
}
function blob(){
 return paint(128,c=>{
  const r=c.createRadialGradient(64,64,0,64,64,64);
  r.addColorStop(0,'white');r.addColorStop(.42,'#ffffffbb');r.addColorStop(1,'#fff0');c.fillStyle=r;c.fillRect(0,0,128,128)
 })
}
function gameFrame(m){
 return {
  players:m.players.map((p,i)=>({
   x:p.x,z:p.z,time:m.time,move:i?p.move:-p.move,run:m.phase==='point'?0:p.run,
   charge:i?0:Math.min(m.charge,1),swing:p.start<0||m.time>p.start+.58?-1:Math.max(0,(m.time-p.start)/.58),
   side:-p.side,hit:p.hit,serve:p.serve,win:m.phase==='point'&&!m.firstFault&&i===m.winner,home:false
  })),
  ball:{...m.ball},aim:m.canShoot?{...m.aim}:null,point:m.phase==='point',scored:m.phase==='point'&&!m.firstFault,
  flight:m.flight?{kind:m.flight.kind,by:m.flight.by,x:m.flight.tx,z:m.flight.tz,bounced:m.flight.bounced}:null,
  time:m.time,round:m.round,shot:m.rally
 }
}
class Stage{
 constructor(canvas){
  const r=this.renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
  const s=this.scene=new T.Scene();
  this.camera=new T.PerspectiveCamera(43,1,.05,240);
  const hemi=this.hemi=new T.HemisphereLight(0xfffeff,0xffdacc,1.88);
  const sun=this.sun=new T.DirectionalLight(0xffe7c2,2.05);
  sun.position.set(-9,18,7);
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:.2,far:60});
  sun.shadow.bias=-.00023;sun.shadow.normalBias=.016;
  s.add(hemi,sun);
  this.grounds=[];
  const floor=this.floor=new T.Mesh(new T.PlaneGeometry(36,36),new T.MeshLambertMaterial());
  floor.rotation.x=-pi/2;floor.receiveShadow=true;s.add(floor);
  const plain=this.outer=new T.Mesh(new T.PlaneGeometry(60,60),new T.MeshLambertMaterial());
  plain.position.y=-.01;plain.rotation.x=-pi/2;s.add(plain);
  this.net();
  const hue=this.blob=blob();
  const oval=(w,d,opacity)=>{
   const sh=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({color:0x10122c,transparent:true,opacity,map:hue,depthWrite:false}));
   sh.rotation.x=-pi/2;s.add(sh);return sh
  };
  this.players=[false,true].map(ai=>{
   const p=createAthlete(ai);s.add(p.root);p.shade=oval(1.53,.89,.49);return p
  });
  this.ballShadow=oval(.56,.36,.67);
  const ball=this.ball=new T.Group();s.add(ball);
  const ballGeo=new T.SphereGeometry(1,24,16);
  const shell=this.shell=new T.Mesh(ballGeo,new T.MeshPhongMaterial({color:0xd7ff17,emissive:0x608800,specular:0x444422}));
  ball.add(shell);
  const seam=new T.MeshBasicMaterial({color:0xffffee});
  const path=Array.from({length:84},(_,i)=>{
   const t=i*pi/42,lat=.76*Math.cos(2*t),v=Math.cos(lat);
   return new T.Vector3(v*Math.cos(t),v*Math.sin(t),Math.sin(lat))
  });
  ball.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(path,true),84,.043,5,true),seam));
  this.halo=new T.Sprite(new T.SpriteMaterial({map:hue,color:0xfbff45,depthWrite:false,blending:T.AdditiveBlending,transparent:true}));
  s.add(this.halo);
  this.trail=Array.from({length:16},(_,i)=>{
   const obj=new T.Mesh(ballGeo,new T.MeshBasicMaterial({transparent:true,opacity:.55*(1-i/16),depthWrite:false}));
   s.add(obj);return obj
  });
  this.history=[];this.tint=new T.Color();
  this.flare=new T.Sprite(new T.SpriteMaterial({map:hue,transparent:true,blending:T.AdditiveBlending,opacity:.71,depthWrite:false}));
  s.add(this.flare);
  const rim=new T.Mesh(ballGeo,new T.MeshBasicMaterial({side:T.BackSide,color:0x434411,transparent:true,opacity:.82}));
  rim.scale.setScalar(1.085);ball.add(rim);
  ball.children.forEach((part,i)=>{
   part.material.transparent=true;part.material.depthFunc=i===1?T.LessEqualDepth:T.AlwaysDepth;part.material.depthWrite=i===0;
   part.renderOrder=[51,52,50][i]
  });
  this.aim=this.circle(0xffffff,.47);this.landing=this.circle(0xffc519,.4);
  this.impacts=[];
  this.flash=new T.InstancedMesh(new T.OctahedronGeometry(.16),new T.MeshBasicMaterial(),20);
  this.flash.frustumCulled=false;this.flash.visible=false;s.add(this.flash);
  this.spark=new T.Object3D();
  this.cameraX=0;this.shake=0;this.round=-1;this.setArena(0);this.skin(0);this.resize()
 }
 net(){
  const netTexture=paint(256,c=>{
   c.fillStyle='#19264125';c.fillRect(0,0,256,256);
   c.fillStyle='#122035c4';
   for(let i=0;i<256;i+=32){c.fillRect(i,0,4,256);c.fillRect(0,i,256,4)}
  });
  netTexture.wrapS=netTexture.wrapT=T.RepeatWrapping;netTexture.repeat.set(15,1.26);
  const net=new T.Mesh(new T.PlaneGeometry(12.5,1),new T.MeshBasicMaterial({map:netTexture,side:T.DoubleSide,transparent:true,depthWrite:false}));
  net.position.y=.5;this.scene.add(net);
  const box=(x,y,z,w,h,d,col)=>{
   const o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:col}));
   o.position.set(x,y,z);o.castShadow=true;this.scene.add(o);return o
  };
  box(0,1,0,12.56,.068,.058,0xffffff);
  box(0,.5,0,.043,.99,.043,0xffffff);
  for(const s of [-1,1]){
   box(6.25*s,.56,0,.129,1.12,.129,0x0f2443);
   box(6.25*s,1.1,0,.145,.06,.145,0xffdb28);
   box(6.25*s,.082,0,.25,.16,.25,0x13274a)
  }
 }
 circle(c,r){
  const g=new T.Group();this.scene.add(g);
  for(const [a,b,o] of [[r*.87,r,1],[0,r*.26,.94],[r,r*1.42,.16]]){
   const m=new T.Mesh(new T.RingGeometry(a,b,54),new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false}));
   m.rotation.x=-pi/2;g.add(m)
  }
  return g
 }
 setArena(i){
  if(i===this.index)return;
  if(this.venue){this.scene.remove(this.venue.root);this.venue.dispose()}
  this.index=i;
  this.venue=createVenue(i);this.scene.add(this.venue.root);
  const map=this.grounds[i]??=ground(i);
  map.anisotropy=Math.min(8,this.renderer.capabilities.getMaxAnisotropy());
  this.floor.material.map=map;this.floor.material.needsUpdate=true;
  this.outer.material.color.setHex([0x109b9b,0xe3b579,0x254078][i]);
  this.scene.fog=new T.Fog([0xb3edff,0xffe4ed,0x302467][i],30,110);
  this.hemi.color.setHex(i===2?0xdedaff:0xfffeff);
  this.hemi.groundColor.setHex(i===2?0xe998fb:0xffdacc);
  this.sun.color.setHex(i===2?0xffd4ec:0xffebd6);
  this.sun.intensity=i===2?1.62:1.97;
 }
 skin(n){
  const c=[0xd4ff14,0xff7528,0xff74c9,0x49fbff,0xffffff,0xffc400,0xb69dff][n];
  this.shell.material.color.setHex(c);this.shell.material.emissive.setHex(c).multiplyScalar(.32);
  this.halo.material.color.setHex(c)
 }
 resize(){
  const w=innerWidth,h=innerHeight;
  this.renderer.setPixelRatio(Math.min(devicePixelRatio,2,2048/w,1700/h));
  this.renderer.setSize(w,h,false);this.camera.aspect=w/h
 }
 impact(x,y,z,power,hit){
  const o=this.circle(power?[0xff732b,0xff54ef,0x54eeff][this.index]:0xfffdd0,.43);
  o.position.set(x,y,z);if(hit){
   o.rotation.x=pi/2;this.shake=power?.127:.04;
   this.flash.position.set(x,y,z);this.flash.visible=true;this.flash.count=power?20:10;
   this.flashTime=0;this.flashScale=power?1.34:.75;
   for(let i=0;i<this.flash.count;i++){
    this.flash.setColorAt(i,new T.Color(i%2?0xfffece:power?[0xff9a16,0xff70c4,0x46faff][this.index]:0xffe019))
   }
   this.flash.instanceColor.needsUpdate=true
  }
  o.traverse(m=>{if(m.material)m.material.userData.alpha=m.material.opacity});
  this.impacts.push({o,t:0,life:power?.43:.29})
 }
 cameraFor(f,dt,t,cam,replay){
  const c=this.camera,aspect=c.aspect,portrait=aspect<=.86;
  if(!f){
   c.fov=portrait?43:39;
   c.position.set(0,portrait?1.8:1.38,14.7);
   c.lookAt(0,portrait?-.46:.66,5);
  }else{
   const b=f.ball,p=f.players[0];
   const target=portrait?p.x*.8+b.x*.15:p.x*.71+b.x*.07;
   const snap=f.round!==this.round||cam!==this.view||this.wasReplay!==replay;
   this.cameraX=snap?target:this.cameraX+(target-this.cameraX)*(1-Math.exp(-dt*6));
   const x=this.cameraX;
   if(replay){
    c.fov=46;
    c.position.set(clamp(b.x*.41+5.8,3,8),4.3,b.z+8.15);
    c.lookAt(b.x*.79,1.15,b.z-1.7)
   }else if(cam===2){
    c.fov=portrait?54:45;
    c.position.set(x*(portrait?.66:.22),portrait?16.4:12.25,portrait?25:23.55);
    c.lookAt(x*.23,0,portrait?5.8:5.93)
   }else if(cam===0&&aspect>1.23){
    const track=p.z-12.35;
    const nearX=x*1.2-clamp(1.04-Math.abs(x)*.1,.43,1.04);
    const lob=Math.max(0,b.y-2.2);
    c.fov=43;
    c.position.set(nearX,2.88,17.68+track*(track>0?1:.56));
    c.lookAt(x*.24,-.14+lob*.45,4.81+track*.46)
   }else{
    c.fov=portrait?54:46;
    c.position.set(x,portrait?9.6:5.6,(portrait?24.55:21.5)+Math.min(0,p.z-10)*.32);
    c.lookAt(x*(portrait?.48:.24),.38,portrait?5.35:3.5)
   }
   this.round=f.round;this.view=cam;this.wasReplay=replay;
   c.position.y+=Math.sin(t*103)*this.shake;
  }
  this.shake*=Math.exp(-dt*19);
  c.updateProjectionMatrix();c.updateMatrixWorld()
 }
 drawTrail(f,b,size,power,replay){
  const shot=f?.shot;
  if(!f?.flight||this.shot!==shot||this.lastReplay!==replay)this.history.length=0;
  this.shot=shot;this.lastReplay=replay;
  const trail=this.history;
  if(f?.flight&&!f.point&&trail[0]?.t!==f.time){
   trail.unshift({p:new T.Vector3(b.x,b.y,b.z),t:f.time});
   if(trail.length>24)trail.pop()
  }
  const colors=[[0xffec49,0xff391b],[0xffb8ee,0xec26a2],[0x54fcff,0x445fff]];
  const [core,edge]=power?colors[this.index]:[0xffffa4,0xffdd19];
  const up=new T.Vector3(0,1,0),dir=new T.Vector3();
  const span=power?.29:.14;
  this.trail.forEach((m,i)=>{
   const a=trail[i],v=trail[i+1];
   m.visible=!!v&&!f.point&&f.time-a.t<span;
   if(!m.visible)return;
   const k=(f.time-a.t)/span;
   dir.subVectors(a.p,v.p);
   const radius=size*(power?1.1:.61)*(1-k);
   m.material.color.setHex(core).lerp(this.tint.setHex(edge),Math.min(1,k*2.4));
   m.material.opacity=(1-k)*(power?.88:.6);
   m.position.lerpVectors(a.p,v.p,.5);
   m.scale.set(radius,dir.length()*.75+radius*.42,radius);
   m.quaternion.setFromUnitVectors(up,dir.normalize())
  });
  this.flare.visible=power&&!f.point;
  if(this.flare.visible){
   this.flare.material.color.setHex(edge);
   this.flare.position.copy(this.ball.position);
   this.flare.scale.setScalar(size*(6.7+.82*Math.sin(51*f.time)))
  }
 }
 draw(f,t,dt,cam=0,replay=false){
  const a=this.camera.aspect,portrait=a<=.86;
  this.cameraFor(f,dt,t,cam,replay);
  const homeZ=portrait?Math.min(7.7,14.7-3.55/a):Math.min(10.19,14.7-5.15/a);
  const homeX=portrait?.52:clamp(a*.69,.86,1.66);
  this.players.forEach(({root,pose,shade},i)=>{
   const p=f?f.players[i]:{x:i?-1.76:homeX,z:i?-10.5:homeZ,run:0,move:0,charge:0,home:!i,time:t,side:1,swing:-1,serve:false,win:false};
   root.position.set(p.x,.008,p.z);
   root.rotation.y=f?(i?0:pi)+Math.sin(p.time*1.1)*.022:(i?0:-.43+.075*Math.sin(t));
   shade.position.set(p.x,.018,p.z);
   pose(p)
  });
  const b=f?f.ball:{x:homeX-(portrait?.84:.79),y:.155+1.19*Math.abs(Math.sin(t*2.12)),z:homeZ+.23};
  this.ball.position.set(b.x,b.y,b.z);
  this.ball.rotation.set(t*5,t*3,0);
  const size=f?(portrait?.144:cam===0?.115:.122)+Math.max(0,8-b.z)*.0028:.127;
  this.ball.scale.setScalar(size);
  this.ball.visible=!f?.point||Math.abs(b.z)<14.9;
  this.halo.visible=this.ballShadow.visible=this.ball.visible;
  this.ballShadow.position.set(b.x,.021,b.z);
  this.ballShadow.material.opacity=.69/(1+b.y*.34);
  this.ballShadow.scale.setScalar(1+b.y*.1);
  this.halo.position.copy(this.ball.position);this.halo.scale.setScalar(size*3.9);
  const power=f?.flight?.kind==='power';
  this.halo.material.opacity=power?.73:.31;
  this.aim.visible=!!f?.aim&&!replay;this.landing.visible=!!f?.flight?.by&&!f.flight.bounced&&!replay;
  if(this.aim.visible){
   this.aim.position.set(f.aim.x,.015,f.aim.z);
   this.aim.scale.setScalar(1+Math.sin(t*7)*.093)
  }
  if(this.landing.visible)this.landing.position.set(f.flight.x,.015,f.flight.z);
  this.drawTrail(f,b,size,power,replay);
  if(this.flash.visible){
   const k=Math.min(1,(this.flashTime+=dt)/.3);
   this.flash.visible=k<1&&!!f&&!replay;
   for(let i=0;i<this.flash.count;i++){
    const a=i*2.4,r=(.14+Math.sqrt(k)*(.5+i%4*.23))*this.flashScale;
    this.spark.position.set(r*Math.cos(a),r*Math.sin(a),Math.sin(i)*k);
    this.spark.rotation.z=a;this.spark.scale.set(1.8*(1-k),.42*(1-k),.4*(1-k));
    this.spark.updateMatrix();this.flash.setMatrixAt(i,this.spark.matrix)
   }
   this.flash.instanceMatrix.needsUpdate=true
  }
  for(const it of this.impacts){
   const progress=(it.t+=dt)/it.life;
   it.o.scale.setScalar(.12+progress*2.45);it.o.traverse(m=>{if(m.material)m.material.opacity=m.material.userData.alpha*(1-progress)});
   if(progress>=1||!f||replay){
    this.scene.remove(it.o);it.o.traverse(m=>{if(m.material){m.material.dispose();m.geometry.dispose()}});it.t=it.life
   }
  }
  this.impacts=this.impacts.filter(i=>i.t<i.life);
  this.venue.update(t,f?.scored?1:0,a,!!f);this.renderer.render(this.scene,this.camera)
 }
}
window.Stage=Stage;window.gameFrame=gameFrame;
})();
