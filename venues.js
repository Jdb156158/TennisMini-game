'use strict';
(()=>{
 const T=THREE,pi=Math.PI,tau=pi*2,{sin,cos}=Math;
 const ink=0x133559,cream=0xfff5de,gold=0xffc62c,red=0xff503b,aqua=0x21e8d1;
 function texture(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  paint(c.getContext('2d'));
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex
 }
 window.createVenue=index=>{
  const night=index===2,spring=index===1;
  let seed=121+index;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const pick=arr=>arr[Math.floor(rnd()*arr.length)];
  const root=new T.Group(),tmp=new T.Object3D(),batches=new Map();
  const accent=[0xffb523,0xff5788,0x49e9ff][index],rail=[0x083c59,0x54264c,0x281454][index];
  const cube=new T.BoxGeometry(),orb=new T.SphereGeometry(1,10,7),rock=new T.IcosahedronGeometry(1,0);
  const flag=new T.CylinderGeometry(.05,1,1,4,1,false,pi/4),pipe=new T.CylinderGeometry(1,1,1,10),pyramid=new T.CylinderGeometry(.38,1,1,4,1,false,pi/4);
  const lit=new T.MeshLambertMaterial(),flat=new T.MeshBasicMaterial();
  const rot=(x=0,y=0,z=0)=>new T.Euler(x,y,z);
  function add(g,c,x,y,z,w,h,d,r=null,unlit=false){
   const key=g.id*2+Number(unlit);
   if(!batches.has(key))batches.set(key,{g,mat:unlit?flat:lit,parts:[]});
   tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(0,0,0);
   if(r?.isQuaternion)tmp.quaternion.copy(r);else if(r)tmp.rotation.copy(r);
   tmp.updateMatrix();batches.get(key).parts.push([tmp.matrix.clone(),new T.Color(c)])
  }
  const box=(...a)=>add(cube,...a),ball=(...a)=>add(orb,...a);
  const up=new T.Vector3(0,1,0);
  function link(c,a,b,r,unlit=false){
   const v=new T.Vector3(...b).sub(new T.Vector3(...a));
   const mid=v.clone().multiplyScalar(.5).add(new T.Vector3(...a)),length=v.length();
   add(pipe,c,...mid.toArray(),r,length,r,new T.Quaternion().setFromUnitVectors(up,v.normalize()),unlit)
  }
  function mesh(geo,mat,x=0,y=0,z=0){
   const m=new T.Mesh(geo,mat);root.add(m);m.position.set(x,y,z);return m
  }
  const sky=new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,fog:false,
   uniforms:{
    top:{value:new T.Color([0x008dea,0x6e9ff7,0x190d52][index])},
    low:{value:new T.Color([0xc2fffc,0xffddd8,0xd553c9][index])},
    night:{value:night?1:0},clock:{value:0}
   },
   vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 dir;uniform vec3 top,low;uniform float night,clock;
    void main(){
     vec3 p=normalize(dir);float t=smoothstep(-.065,.44,p.y);
     vec3 col=mix(low,top,t);
     if(night>0.){
      float y=p.y-.28-.047*sin(10.*p.x+clock*.25);
      col+=vec3(.015,.53,.43)*exp(-abs(y)*24.)*(.87+.13*cos(150.*p.x+clock*.9));
     }
     gl_FragColor=vec4(col,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`
  });
  mesh(new T.SphereGeometry(109,36,24),sky).renderOrder=-2;
  if(!night){
   for(let i=-5;i<=5;i++){
    const x=i*12.5,y=(i%2?11:19)+rnd()*5;
    for(let j=-2;j<=2;j++){
     const r=(3.4-Math.abs(j)*.72)*(.7+rnd()*.43);
     const z=-53+rnd();
     ball(spring?0xffdeed:0xc4efff,x+j*3.2,y-r*.24,z-.5,r*1.76,r,r,null,true);
     ball(0xfffaf5,x+j*3.2,y,z,r*1.72,r,r,null,true)
    }
   }
  }
  // Stadium rails and tiered seating.
  const fans=[];
  function stand(x,z,yaw,len,rows){
   const point=(u,h,v)=>[x+cos(yaw)*u-sin(yaw)*v,h,z-sin(yaw)*u-cos(yaw)*v];
   const beam=(c,u,h,v,w,b,d,unlit=false)=>box(c,...point(u,h,v),w,b,d,rot(0,yaw),unlit);
   beam(rail,0,.39,0,len,.8,.21);
   beam(accent,0,.78,0,len,.065,.24,true);
   beam(aqua,0,.12,0,len,.045,.24,true);
   const segments=Math.round(len/5.5);
   for(let i=0;i<segments;i++){
    const u=len*((i+.5)/segments-.5);
    const sign=mesh(adGeo,adMat,...point(u,.47,-.114));sign.rotation.y=yaw;
    if(i)beam(accent,u-len/segments/2,.46,-.11,.12,.28,.03,true)
   }
   for(let j=0;j<rows;j++){
    const y=.58+j*.83;
    beam(rail,0,y*.5,.71+j*1.16,len,y,1.22);
    beam(j%2?accent:0x348dc3,0,y,.71+j*1.16,len,.085,1.22,true);
    for(let u=-len/2+.57+j%2*.45;u<len/2-.4;u+=1.055){
     const pos=point(u,y,.72+j*1.14),i=fans.length;
     const hand=rnd()<.5?1:-1;
     const nearTeam=yaw&&j===0&&Math.abs(pos[2]+6.85)<2.2;
     const gear=nearTeam?-1:i%3===0?(i/3+j+index)%8:i%3===1?8+i%4:-1;
     const id=(i*5+j*3+Math.floor(i/8)+index)%16;
     fans.push({pos,yaw:yaw*(.34+.023*Math.max(0,pos[2]+5)),row:j,id,gear,hand,phase:rnd()*tau})
    }
   }
  }
  const adTex=texture(512,96,c=>{
   c.fillStyle='#fff9d6';c.font='italic 1000 64px Arial';c.textBaseline='middle';c.textAlign='center';
   c.fillText('SPIN CLUB',284,50);
   c.fillStyle='#ccff36';c.beginPath();c.arc(68,47,30,0,tau);c.fill();
   c.globalCompositeOperation='destination-out';c.lineWidth=6;
   c.beginPath();c.moveTo(39,65);c.bezierCurveTo(53,23,83,78,98,31);c.stroke()
  });
  const adGeo=new T.PlaneGeometry(2.31,.433),adMat=new T.MeshBasicMaterial({map:adTex,alphaTest:.35});
  for(const s of [-1,1]){
   stand(s*8.79,-1.9,-pi*.5*s,31.72,3);
   stand(s*6.35,-17.81,0,5.1,3)
  }
  stand(0,-17.81,0,7.63,0);
  const animateFans=createCrowd(root,fans);
  const team=createCheerTeam(index);
  root.add(team.root);
  function bunting(s){
   const pole=night?0xae6ceb:0xfae6b4;
   for(let i=0;i<=3;i++)link(pole,[s*12,0,-17+i*10],[s*12,6.1,-17+i*10],.054,night);
   for(let i=0;i<3;i++){
    const path=j=>[s*12,5.8-sin(j*pi/10)*1.14,-17+i*10+j];
    for(let j=0;j<10;j++){
     const [x,y,z]=path(j);
     link(pole,path(j),path(j+1),.023,night);
     if(night)ball(j%2?0x29fff4:0xff66ce,x,y-.14,z,.104,.145,.104,null,true);
     else add(flag,[red,gold,aqua,cream][j%4],x,y-.34,z,.032,.69,.62,rot(pi,-s*.26,0),true)
    }
   }
  }
  bunting(-1);bunting(1);
  const floating=[];let wheel;
  function balloon(x,y,z,r,color){
   const p=new T.Group();p.position.set(x,y,z);
   const geo=new T.SphereGeometry(r,24,14),colors=[];
   const pos=geo.attributes.position;
   for(let i=0;i<pos.count;i++){
    const u=geo.attributes.uv.getX(i),k=pos.getY(i)/r;
    pos.setXYZ(i,pos.getX(i)*(1+.23*k),pos.getY(i)*1.13,pos.getZ(i)*(1+.23*k));
    colors.push(...new T.Color(Math.round(12*u)%2?color:cream).toArray())
   }
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   const skin=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true}));p.add(skin);
   const basket=new T.Mesh(cube,new T.MeshLambertMaterial({color:0xa9532b}));p.add(basket);
   basket.position.y=-r*1.39;basket.scale.set(r*.52,r*.44,r*.52);
   const lip=new T.Mesh(pipe,new T.MeshLambertMaterial({color:gold}));p.add(lip);
   lip.position.y=-r*1.09;lip.scale.set(r*.31,r*.24,r*.31);
   root.add(p);floating.push({p,y})
  }
  function palm(x,z,h){
   const lean=(rnd()-.5)*2;
   for(let i=0;i<9;i++)link(i%2?0xc07738:0xa65427,[x+lean*i/9,h*i/9,z],[x+lean*(i+1)/9,h*(i+1)/9,z],.18);
   for(let j=0;j<10;j++){
    const a=j*tau/10,r=1.32+rnd()*.53;
    const c=[0x008a65,0x2dbc53,0x81db44][j%3],v=(j%2?.8:.26);
    add(rock,c,x+lean+cos(a)*r*.78,h+v*.87,z+sin(a)*r*.78,r*1.25,.195,.67,rot(0,-a,v*.53));
    add(rock,c,x+lean+cos(a)*r*2,h+v-.3,z+sin(a)*r*2,r*.96,.127,.46,rot(0,-a,-.86));
    for(const side of [-1,1]){
     const k=a+side*.151;
     add(rock,c,x+lean+cos(k)*r*1.49,h+v-.14,z+sin(k)*r*1.49,r*.81,.14,.36,rot(0,-k,-.43))
    }
   }
   ball(0x7a4b27,x+lean,h,z,.46,.43,.49)
  }
  function coast(){
   box(0x22d5e3,0,.78,-45,100,.13,54,null,true);
   for(let i=0;i<100;i++)box(0xa9f4ff,rnd()*46-23,.86,-18-rnd()*28,1+rnd()*4,.02,.19,null,true);
   for(let i=-5;i<=5;i++){
    const x=i*11,y=rnd()*2.9+1;
    add(rock,0x71bccc,x,0,-53,10,y,8);
    add(rock,0x4aa996,x,.72,-53,9.8,y*.94,7.9)
   }
   for(const s of [-1,1]){
    for(let i=0;i<6;i++)palm((i?13.6:8.82)*s,i?-21+(i-1)*7.88:-18.58,i?7+rnd()*3.2:6.4);
    for(let i=0;i<17;i++){
     const x=s*(13+(i%6)*4.17),z=-32+Math.floor(i/6)*6,h=2.4+rnd()*6;
     box(pick([0xffb574,0xff8b5e,cream,0xffb9bd,0x6ec9ed]),x,h/2,z,4,h,5.6);
     add(pyramid,pick([0xd6352e,0xe76a39,0x269cad]),x,h+.84,z,3.3,1.95,4.36);
     for(const dx of [-.97,.97])for(let v=1.4;v<h;v+=1.77){
      box(ink,x+dx,v,z+2.83,.67,.94,.1);
      box(cream,x+dx,v-.49,z+2.96,.94,.11,.42);
      box(0x47afb7,x+dx-.47,v,z+2.9,.23,.94,.1);
      box(0x47afb7,x+dx+.47,v,z+2.9,.23,.94,.1)
     }
    }
   }
   // Beacon hill at the far end of the court.
   const x=4.3,z=-35;
   for(let i=0;i<10;i++)add(rock,i%2?0x86ce4c:0x6da351,x+sin(i*2)*4.7,.41,z+cos(i*2)*3.3,3,1.95+rnd()*1.56,3.3);
   for(let i=0;i<6;i++)add(pipe,i%2?red:cream,x,2.8+1.28*i,z,1.52-i*.089,1.31,1.52-i*.089);
   add(pipe,ink,x,9.93,z,1.69,.36,1.69);add(pipe,gold,x,10.88,z,.93,1.77,.93,null,true);
   for(let j=0;j<8;j++)add(pipe,ink,x+cos(j*pi/4),10.89,z+sin(j*pi/4),.093,1.86,.093);
   const cap=new T.ConeGeometry(1,1,10);add(cap,red,x,12.31,z,1.53,1.39,1.53);ball(gold,x,13.07,z,.24,.24,.24);
   balloon(-5.7,10.5,-28,2.36,0xff6151);balloon(12,14,-36,1.83,0x36cace);balloon(-2.8,7.1,-39,1.13,gold)
  }
  function sakura(){
   const peak=new T.ConeGeometry(1,1,12);
   for(let i=-4;i<=4;i++){
    const x=i*13-5,h=i===0?16:6+rnd()*7;
    add(peak,0x736cbd,x,h*.5,-53,18,h,18);
    add(peak,cream,x,h*.852,-53,5.52,h*.31,5.52)
   }
   for(const s of [-1,1])for(let i=0;i<13;i++){
    const x=s*(i<3?10+rnd()*6:14.7),z=i<3?-22-i*4:-19+(i-3)*3.87;
    const h=4.36+rnd()*3;
    link(0x693353,[x,0,z],[x,h,z],.27);
    for(let j=0;j<11;j++){
     const a=j*2.4,dx=cos(a)*1.94,dz=sin(a)*1.97;
     ball(pick([0xff82ad,0xff91bc,0xffc2d2,0xffdbef]),x+dx,h+rnd()*1.7,z+dz,1.98,1.5,1.99)
    }
   }
   for(let i=0;i<4;i++){
    const y=i*2.73,w=4.7-i*.62;
    box(0xd5352e,5.85,y+1.23,-31,w*1.26,2.76,w*1.26);
    for(let j=-2;j<=2;j++)box(gold,5.85+j*w*.25,y+1.36,-31+w*.64,w*.17,1.11,.13);
    add(pyramid,0x393370,5.85,y+2.74,-31,w*1.62,1.62,w*1.62);
    box(0xffae31,5.85,y+1.92,-31,w*2.27,.14,w*2.27)
   }
   link(gold,[5.85,10,-31],[5.85,13.58,-31],.086);
   for(let j=0;j<6;j++)ball(gold,5.85,11.73+j*.31,-31,.42-j*.054,.11,.42-j*.054)
  }
  function city(){
   for(let j=0;j<110;j++){
    const r=.04+.092*rnd();
    add(rock,0xfaffdd,rnd()*91-45,8+rnd()*25,-63,r,r,r,null,true)
   }
   for(let j=0;j<32;j++){
    const x=(j%16-7.5)*4.5,z=j<16?-51:-36;
    const w=2.2+2*rnd(),h=j===10?19:2+rnd()*11+(j<16?1:-1);
    const neon=pick([0x69efff,0xff46cb,0xa672ff,0xffdb80]);
    box(pick([0x19175f,0x194990,0x0b1876]),x,h/2,z,w,h,4);
    box(neon,x,h,z,w+.18,.17,4.18,null,true);
    for(let p=0;p<3;p++)for(let k=1;k<h;k+=1.12){
     if(rnd()<.32)continue;
     box(neon,x+(p-1)*w*.29,k,z+2.02,w*.172,.38,.05,null,true)
    }
   }
   for(const s of [-1,1])for(let j=0;j<7;j++){
    const z=j*5.9-22,x=s*16.2;
    link(rail,[x,0,z],[x,8.2,z],.093);
    box(0x333076,x,8.2,z,.45,1.46,3.53);
    for(let i=-2;i<=2;i++)box(i%2?0xcaffff:0xfd69ff,x-s*.236,8.2,z+i*.61,.097,1.2,.41,null,true);
    box(aqua,x,5,z,.31,6,.31,null,true)
   }
   const x=-6.4,y=6.56,z=-23.8,r=5;
   wheel=new T.Group();wheel.position.set(x,y,z);root.add(wheel);
   const rim=new T.TorusGeometry(r,.073,6,40);
   wheel.add(new T.Mesh(rim,new T.MeshBasicMaterial({color:aqua})));
   const beams=new T.InstancedMesh(pipe,new T.MeshBasicMaterial({color:0x96d5ff}),12);
   const pods=new T.InstancedMesh(orb,flat,12);
   wheel.add(beams,pods);
   for(let i=0;i<12;i++){
    const a=tau*i/12;
    tmp.position.set(cos(a)*r/2,sin(a)*r/2,0);tmp.scale.set(.042,r,.042);
    tmp.rotation.set(0,0,a-pi/2);tmp.updateMatrix();beams.setMatrixAt(i,tmp.matrix);
    tmp.position.multiplyScalar(2);tmp.scale.set(.47,.47,.38);tmp.updateMatrix();
    pods.setMatrixAt(i,tmp.matrix);pods.setColorAt(i,new T.Color(i%2?0xff57cb:aqua))
   }
   for(const s of [-1,1])link(0x78d5ff,[x,y,z],[x+s*2.6,0,z+1],.155,true);
   ball(gold,x,y,z,.74,.74,.74,null,true)
  }
  if(night)city();else if(spring)sakura();else coast();
  for(const {g,mat,parts} of batches.values()){
   const m=new T.InstancedMesh(g,mat,parts.length);
   parts.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color)});
   root.add(m)
  }
  batches.clear();
  const drifting=spring||night?new T.InstancedMesh(rock,new T.MeshBasicMaterial({color:spring?0xff9bc2:0xcaf7ff}),70):null;
  if(drifting){drifting.frustumCulled=false;root.add(drifting)}
  function update(t,cheer=0,aspect=1.6,playing=true){
   sky.uniforms.clock.value=t;
   if(wheel)wheel.rotation.z=t*.14;
   for(const {p,y} of floating){p.position.y=y+.47*sin(.69*t+y);p.rotation.z=.067*sin(.76*t+y)}
   animateFans(t,cheer);
   team.root.visible=playing;
   // Move farther along the sideline on narrow screens to keep the full squad in frame.
   team.root.position.z=Math.max(-13,Math.min(0,25-17.6/aspect));
   if(playing)team.update(t,cheer);
   if(drifting){
    for(let i=0;i<drifting.count;i++){
     const x=sin(i*4.15)*11;
     tmp.position.set(x+sin(t+i),spring?8-(t*.69+i*3.76)%8:3+sin(t*.84+i)*2.37,-16+cos(i*5.92)*8);
     tmp.scale.set(.065,.038,.02);tmp.rotation.set(.4,t+i,t*1.28-i);
     tmp.updateMatrix();drifting.setMatrixAt(i,tmp.matrix)
    }
    drifting.instanceMatrix.needsUpdate=true
   }
  }
  update(0);
  function dispose(){
   const resources=new Set();
   root.traverse(m=>{
    if(!m.isMesh)return;
    if(m.isInstancedMesh)m.dispose();
    resources.add(m.geometry);resources.add(m.material);if(m.material.map)resources.add(m.material.map)
   });
   for(const r of resources)r.dispose();
   root.removeFromParent()
  }
  return {root,update,dispose}
 }
})();
