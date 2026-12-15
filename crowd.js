// Stand occupants share meshes and two painted atlases. Their arms pivot independently.
'use strict';
(()=>{
 const T=THREE,{sin,cos,PI}=Math;
 const ink='#201942',white='#fffdf2',pink='#ff6582';
 const cast=[
  ['bunny','#fff9ef'],['tiger','#ffad25'],['panda','#fffaf5'],['chick','#ffe02c'],
  ['koala','#7bccff'],['cat','#ff98bd'],['pup','#e8a46a'],['bear','#b69eff'],
  ['penguin','#36c4f9'],['fox','#ff8137'],['bunny','#ffaaad'],['cat','#24e6db'],
  ['tiger','#ffd74c'],['panda','#fff8e2'],['bear','#ffaf70'],['chick','#ffcc29']
 ];
 const shirts=['#ed3965','#167fe3','#9339cc','#008a91','#f84828','#6e48ea'];
 function atlas(draw){
  const c=document.createElement('canvas');c.width=c.height=1024;
  const ctx=c.getContext('2d');
  ctx.lineCap=ctx.lineJoin='round';
  function path(d,fill,stroke,w=0){
   const a=typeof d==='string'?new Path2D(d):d;
   if(fill){ctx.fillStyle=fill;ctx.fill(a)}
   if(w){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke(a)}
  }
  function oval(x,y,w,h,color,ang=0){
   const a=new Path2D();a.ellipse(x,y,w,h,ang,0,2*PI);path(a,color)
  }
  for(let i=0;i<16;i++){
   ctx.save();ctx.translate(i%4*256+128,Math.floor(i/4)*256+128);
   ctx.beginPath();ctx.rect(-128,-128,256,256);ctx.clip();
   draw(i,ctx,path,oval);ctx.restore()
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
 }
 function face(i,c,path,oval){
  const [kind,fur]=cast[i],bird=kind==='chick'||kind==='penguin';
  c.fillStyle=fur;c.fillRect(-128,-128,256,256);
  if(kind==='cat'||kind==='tiger'){
   for(let j=-1;j<=1;j++)oval(j*34,-99,10,j?37:53,kind==='cat'?'#c6347255':'#76351b',-j*.26)
  }
  if(kind==='penguin'||kind==='fox'){
   for(const s of [-1,1])oval(40*s,39,67,102,white,-s*.31)
  }
  if(kind==='pup')oval(-49,-18,52,72,'#96433a',-.35);
  if(kind==='tiger'||kind==='bear'||kind==='pup'||kind==='cat')oval(0,57,56,50,'#fff2d7');
  if(i%4===0||i===13){
   path('M-122 -93 Q0 -115 122 -93L125 -61 Q0 -81 -125 -61Z',i===8?'#ff593e':'#f83f78');
   path('M-118 -75Q0 -93 118 -75',null,white,6);
   oval(0,-88,21,22,white);oval(0,-88,13,14,'#ffb221')
  }
  for(const s of [-1,1]){
   c.save();c.scale(s,1);
   if(kind==='panda')oval(51,0,36,47,'#352641',-.54);
   oval(76,36,21,11,pink);
   oval(70,32,5,3,'#ffdee4');
   if(i===12||i===7||(i===5&&s===1)){
    path('M27 3Q47 -32 68 2',null,ink,11)
   }else{
    if(kind!=='panda')oval(48,-6,28,37,white);
    oval(46,-7,23,34,ink);
    oval(47,8,18,13,i%2?'#763593':'#095790');
    oval(46,-8,18,24,'#211334');
    oval(39,-19,10,12,'white');oval(55,3,5,6,'white')
   }
   if(kind==='tiger')for(const j of [0,1])oval(117,24*j-20,18,6,'#80301c',-.19+j*.32);
   c.restore()
  }
  if(bird){
   oval(0,34,30,25,'#b03927');oval(0,40,23,14,'#ff7860');oval(0,23,34,14,'#ff8419');oval(-9,19,10,3,'#ffe17a')
  }else{
   path('M-24 38Q0 44 24 38C24 86 -22 86 -24 38',ink);
   oval(0,60,14,9,'#ff7a88');
   oval(0,24,kind==='koala'?15:11,kind==='koala'?18:8,ink);oval(-3,21,4,2,'white')
  }
 }
 function gear(i,c,path,oval){
  const color=['#ff2270','#1979ff','#00cbbe','#ff9f00','#146aff','#ff4160','#ff3925','#842ef4'][i%8];
  if(i>=8){
   const a=i%2?-.11:.11;c.rotate(a);
   const bar=new Path2D();bar.roundRect(-22,-104,44,210,22);
   path(bar,['#21d7fc','#ff5486','#ffd517','#7bff66'][i%4],ink,6);
   path('M-10 52V-84',null,'#ffffffaf',8);path('M-20 52H20M-20 64H20',null,white,9);return
  }
  path('M0 105V-10',null,ink,22);path('M0 105V-10',null,white,12);
  if(i===3||i===5||i===7){
   const board=new Path2D();board.roundRect(-112,-106,224,132,17);
   path(board,color,ink,12);path(board,null,'white',6);
   const label=i===5?'加油':'GO!';
   c.font=i===5?'1000 88px PingFang SC,sans-serif':'italic 1000 96px Arial Black,sans-serif';
   c.textAlign='center';c.textBaseline='middle';
   c.lineWidth=14;c.strokeStyle=ink;c.strokeText(label,0,-31,204);
   c.fillStyle=white;c.fillText(label,0,-31,204)
  }else if(i===1){
   const foam='M-52 83L-73 30L-90 -5Q-103 -57 -56 -27L-47 -18V-95Q-27 -127 -9 -95V-35L10 -44L34 -32L51 -35L70 -21L74 19L53 83Z';
   path(foam,color,ink,15);path(foam,null,white,7);
   path('M-13 5L5 -6V51M-14 51H25',null,white,15)
  }else if(i===0||i===6){
   const heart='M0 62 Q-150 -36 -74 -94Q-33 -114 0 -74Q33 -114 74 -94Q150 -36 0 62Z';
   path(heart,color,ink,14);path(heart,null,white,8);
   path('M-68 -44Q-71 -70 -44 -72',null,'#fff7fc',12)
  }else{
   const a=new Path2D(),n=i===2?12:5;
   for(let j=0;j<2*n;j++){
    const r=j%2?(n===5?52:68):96,k=j*PI/n;
    a.lineTo(sin(k)*r,-17-cos(k)*r)
   }
   a.closePath();path(a,i===2?color:'#ffce17',ink,13);path(a,null,white,7);
   path('M0 -77L-9 -31L-51 -18L-8 -8L0 41L11 -8L52 -18L9 -32Z',white)
  }
 }
 function pictures(geometry,tex,ids){
  geometry.setAttribute('tile',new T.InstancedBufferAttribute(new Float32Array(ids.flatMap(n=>[n%4,3-Math.floor(n/4)])),2));
  const mat=new T.MeshBasicMaterial({map:tex,alphaTest:.43,vertexColors:!!geometry.attributes.color});
  mat.onBeforeCompile=s=>{
   s.vertexShader='attribute vec2 tile;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=(clamp(vMapUv,.015,.985)+tile)*.25;')
  };
  return mat
 }
 // Project a painted expression over the cheeks, with a soft rim and chin shadow.
 function shade(geo,head=false){
  const {position:p,uv}=geo.attributes,colors=[];
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   if(head)uv.setXY(i,z>-.25?.5+x*.5:.015,z>-.25?.5+y*.5:.015);
   const key=.77+.11*y+.18*z-.08*x;
   colors.push(key,key*.99,key+.04-.08*y)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));return geo
 }
 window.createCrowd=(root,seats)=>{
  const parts=[],paws=[],faceIDs=[],propIDs=[];
  const temp=new T.Object3D(),world=new T.Matrix4(),joint=new T.Matrix4();
  function local(x,y,z,w,h,d,tilt=0){
   temp.position.set(x,y,z);temp.rotation.set(0,0,tilt);temp.scale.set(w,h,d);temp.updateMatrix();
   return temp.matrix.clone()
  }
  seats.forEach((seat,i)=>{
   const {id,row}=seat,[type,fur]=cast[id],cloth=shirts[(i+id+row)%6];
   const ear=type==='panda'||type==='pup'?'#37294a':fur;
   const part=(color,...args)=>parts.push({color,mat:local(...args)});
   seat.first=parts.length;
   part(cloth,0,.34,0,.36,.32,.285);
   part('#fff9df',0,.41,.21,.22,.084,.088);
   for(const s of [-1,1]){
    if(type==='chick'||type==='penguin'){
     part('#ff9428',s*.059,1.29,0,.05,.14,.067,-s*.46)
    }else{
     const long=type==='bunny',flop=type==='pup',pointed=['cat','fox','tiger'].includes(type);
     const x=(long?.24:flop?.439:.341)*s,y=flop?.911:long?1.247:1.134;
     const w=long?.105:flop?.103:.151,h=long?.257:flop?.273:pointed?.184:.149;
     part(ear,x,y,-.042,w,h,.118,-s*.32);
     part(type==='koala'?white:'#ff7887',x,y,.047,w*.64,h*.7,.053,-s*.32)
    }
    part(white,.19*s,.14,.18,.13,.092,.135);
    const sign=seat.gear>=0&&s===seat.hand;
    paws.push({s,sign,color:fur,mat:local(0,.015,.026,.108,.131,.094)});
    if(sign)propIDs.push(seat.gear)
   }
   seat.end=parts.length;
   seat.head=local(0,.825,0,.49,.442,.406);
   faceIDs.push(id)
  });
  function instances(name,g,mat,records){
   const batch=new T.InstancedMesh(g,mat,records.length);
   batch.name=name;batch.frustumCulled=false;
   batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
   if(records[0].color)records.forEach((part,i)=>batch.setColorAt(i,new T.Color(part.color)));
   root.add(batch);return batch
  }
  const geo=shade(new T.SphereGeometry(1,16,10),true);
  const heads=instances('Fans · faces',geo,pictures(geo,atlas(face),faceIDs),seats);
  const solid=new T.MeshBasicMaterial({vertexColors:true});
  const small=shade(new T.SphereGeometry(1,7,5));
  const bodies=instances('Fans · uniforms',small,solid,parts);
  const arms=instances('Fans · paws',small,solid,paws);
  const sleeves=instances('Fans · sleeves',small,solid,paws);
  const board=new T.PlaneGeometry(.88,.88).translate(0,.31,0);
  const signs=instances('Fans · cheers',board,pictures(board,atlas(gear),propIDs),propIDs);
  const tmp=new T.Matrix4(),axis=new T.Vector3(0,1,0),direction=new T.Vector3();
  return (t,cheer)=>{
   let g=0;
   seats.forEach(({pos,yaw,phase,first,end,head,row},i)=>{
    const wave=sin(t*4.3+phase),jump=Math.max(0,sin(t*7.6+row*.68+pos[2]*.26));
    const h=.04*wave+.225*jump*cheer,scale=.94+.054*sin(phase);
    temp.position.set(pos[0],pos[1]+h,pos[2]);
    temp.scale.setScalar(scale);
    temp.rotation.set(-.095,yaw+.055*sin(t*2+phase),.045*sin(t*3+phase),'YXZ');
    temp.updateMatrix();world.copy(temp.matrix);
    heads.setMatrixAt(i,tmp.multiplyMatrices(world,head));
    for(let j=first;j<end;j++)bodies.setMatrixAt(j,tmp.multiplyMatrices(world,parts[j].mat));
    for(let j=2*i;j<2*i+2;j++){
     const {s,sign,mat}=paws[j],lift=(.5+.5*sin(t*4.5+phase+s))*(.11+.14*cheer);
     const x=s*(sign?.428:.32),y=.392+lift+(sign?.104+row*.107:0);
     const dx=x-.27*s,dy=y-.345;
     temp.position.set(x-dx*.5,y-dy*.5,.212);
     temp.scale.set(.085,Math.hypot(dx,dy,.18)*.57,.085);
     temp.quaternion.setFromUnitVectors(axis,direction.set(dx,dy,.18).normalize());
     temp.updateMatrix();sleeves.setMatrixAt(j,tmp.multiplyMatrices(world,temp.matrix));
     temp.position.set(x,y,.302);
     temp.rotation.set(0,0,-s*(.28+(.19+.155*cheer)*wave));temp.scale.setScalar(1);
     temp.updateMatrix();joint.multiplyMatrices(world,temp.matrix);
     arms.setMatrixAt(j,tmp.multiplyMatrices(joint,mat));
     if(sign){
      temp.rotation.set(0,-yaw*.51,-s*(.22+(.145+.132*cheer)*wave),'YXZ');
      temp.scale.setScalar(row===2?1.23:1);
      temp.updateMatrix();signs.setMatrixAt(g++,tmp.multiplyMatrices(world,temp.matrix))
     }
    }
   });
   for(const batch of [heads,bodies,arms,sleeves,signs])batch.instanceMatrix.needsUpdate=true
  }
 };
})();
