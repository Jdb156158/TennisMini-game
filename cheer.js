/* The two courtside captains. All positions are in metres, facing +Z. */
(()=>{
'use strict';
const T=THREE,{sin,cos,PI}=Math,tau=PI*2;
const snow=0xfffdf2,gold=0xffcc17,ink=0x302046;
function child(parent,node,x=0,y=0,z=0){
 node.position.set(x,y,z);parent.add(node);return node
}
function group(p,...xyz){return child(p,new T.Group(),...xyz)}
function portrait(bunny){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
 const c=canvas.getContext('2d');c.scale(2,2);c.translate(128,128);
 function oval(color,x,y,w,h,rot=0){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,rot,0,tau);c.fill()
 }
 function shape(color,d){c.fillStyle=color;c.fill(new Path2D(d))}
 const base=c.createRadialGradient(-19,-49,20,0,0,139);
 base.addColorStop(0,bunny?'#fffef8':'#ffe169');base.addColorStop(.75,bunny?'#fff9e9':'#ffac2e');
 base.addColorStop(1,bunny?'#f9b9c3':'#ed6220');c.fillStyle=base;c.fillRect(-128,-128,256,256);
 const dark='#371939';
 if(!bunny){
  oval('#fff3bd',0,97,98,70);
  for(let j=-1;j<=1;j++)oval('#752d16',j*27,-109,11,j?32:49,-j*.18)
 }
 for(const s of [-1,1]){
  c.save();c.scale(s,1);
  if(!bunny){
   shape('#672327','M128 -32 L96 -20 Q88 -12 133 -9ZM134 4L99 16 Q92 24 131 27Z');
   oval('#fff4cd',14,41,24,18);
  }
  oval('#ff8d94',76,42,21,12);
  oval('#ffd2bd',69,39,4,2.5);
  oval(dark,48,5,27,35,.09);
  const iris=c.createLinearGradient(0,-15,0,39);
  iris.addColorStop(0,'#180f29');iris.addColorStop(.63,bunny?'#832865':'#a74217');iris.addColorStop(1,bunny?'#fb83d2':'#ffd439');
  oval(iris,48,5,23,31,.08);
  oval('#17122d',48,1,19,22);oval('white',40,-10,10,12);
  oval('#fffabe',60,-2,4,4);
  shape('white','M53 11L56 18L63 21L56 24L53 30L50 24L43 21L50 18Z');
  if(bunny)shape(dark,'M68 2Q80 -15 81 -22L70 -17L74 -29L56 -22Z');
  else oval('#733122',51,-40,15,4,.12);
  c.restore()
 }
 shape(dark,'M-25 41 Q0 50 25 41C25 88 -25 88 -25 41');
 shape('#ff7090','M-17 61 Q0 46 17 61Q0 83 -17 61');
 oval(bunny?'#d7526e':'#481928',0,32,9,6);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const geo=new T.SphereGeometry(1,36,24),pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++)geo.attributes.uv.setXY(i,.5+.5*pos.getX(i),.5+.5*pos.getY(i));
 const head=new T.Mesh(geo,new T.MeshBasicMaterial({map}));
 head.scale.set(.606,.498,.485);return head
}
// A small per-joint geometry batch keeps all ribbons, stripes and seams in one draw.
function batch(p,mat){
 const pos=[],norm=[],rgb=[],ids=[],m=new T.Matrix4(),v=new T.Vector3(),n=new T.Matrix3(),q=new T.Quaternion();
 function add(g,color,x,y,z,w,h,d,rot=0){
  q.setFromEuler(new T.Euler(0,0,rot));
  m.compose(new T.Vector3(x,y,z),q,new T.Vector3(w,h,d));n.getNormalMatrix(m);
  const a=g.attributes,c=new T.Color(color),base=pos.length/3;
  for(let i=0;i<a.position.count;i++){
   v.fromBufferAttribute(a.position,i).applyMatrix4(m).toArray(pos,pos.length);
   v.fromBufferAttribute(a.normal,i).applyMatrix3(n).normalize().toArray(norm,norm.length);
   if(a.color)rgb.push(a.color.getX(i),a.color.getY(i),a.color.getZ(i));else rgb.push(c.r,c.g,c.b)
  }
  if(g.index)for(const i of g.index.array)ids.push(base+i);
  else for(let i=0;i<a.position.count;i++)ids.push(base+i)
 }
 function end(){
  const g=new T.BufferGeometry();
  for(const [key,data] of [['position',pos],['normal',norm],['color',rgb]])g.setAttribute(key,new T.Float32BufferAttribute(data,3));
  g.setIndex(ids);
  const mesh=child(p,new T.Mesh(g,mat));mesh.castShadow=true;return mesh
 }
 return {add,end}
}
const orb=new T.SphereGeometry(1,12,8),tiny=new T.SphereGeometry(1,8,5),tube=new T.CylinderGeometry(1,1,1,18);
const skirt=new T.CylinderGeometry(.7,1,1,24);
const star=new T.Shape();
for(let i=0;i<10;i++){
 const a=tau*i/10,r=i%2?.49:1;
 if(i===0)star.moveTo(0,1);else star.lineTo(sin(a)*r,cos(a)*r)
}
star.closePath();
const badge=new T.ShapeGeometry(star);
// Cut and fold streamers in alternating rows around a woolly core.
function pom(parent,mat,palette){
 const p=group(parent),b=batch(p,mat);
 b.add(orb,palette[0],0,0,0,.182,.182,.175);
 const ribbon=new T.BufferGeometry(),pos=[],ids=[],colors=[];
 for(let j=0;j<61;j++){
  const a=2.39996*j,z=j/30-1,r=Math.sqrt(1-z*z),color=new T.Color(palette[j%palette.length]);
  const base=pos.length/3;
  for(let i=0;i<4;i++){
   const d=[.105,.189,.24,.297+.035*sin(j*8)][i],w=[.039,.052,.04,.027][i];
   for(const s of [-1,1]){
    const k=s*w+sin(i*2+j)*.041;
    pos.push(d*r*cos(a)-k*sin(a),d*r*sin(a)+k*cos(a),d*z+.021*s*sin(i+j));
    const shine=[.79,1,.83,1][i];colors.push(color.r*shine,color.g*shine,color.b*shine)
   }
   if(i){
    const k=base+2*i;
    ids.push(k-2,k-1,k,k-1,k+1,k)
   }
  }
 }
 ribbon.setIndex(ids);ribbon.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 ribbon.setAttribute('color',new T.Float32BufferAttribute(colors,3));ribbon.computeVertexNormals();
 b.add(ribbon,snow,0,0,0,1,1,1);b.end();
 return p
}
function mascot(root,bunny,index,material,ribbons,shadowMat){
 const team=bunny?0xf62279:0x763bde,deep=bunny?0xb01452:0x3e2187;
 const highlight=bunny?0xff739b:0xb68fff,fur=bunny?snow:0xffa32b;
 const side=bunny?1:-1;
 const base=group(root,side*7.38,0,-1.45);base.rotation.y=-.276*side;
 const shade=child(base,new T.Mesh(new T.CircleGeometry(1,24),shadowMat),0,.012,0);shade.rotation.x=-PI/2;
 const body=group(base),head=group(body,0,1.485,0);
 child(head,portrait(bunny));
 const hat=batch(head,material),kit=batch(body,material);
 for(const s of [-1,1]){
  if(bunny){
   hat.add(orb,snow,s*.24,.529,-.08,.152,.448,.14,-s*.22);
   hat.add(orb,0xff8eac,s*.26,.568,.022,.082,.309,.066,-s*.22);
   hat.add(orb,team,.27+s*.152,.389,.252,.178,.13,.07,s*.24)
  }else{
   hat.add(orb,0xb7491c,s*.433,.354,-.076,.177,.166,.13);
   hat.add(orb,0xffbe39,s*.43,.36,-.042,.154,.15,.121);
   hat.add(orb,0x8e3224,s*.44,.364,.022,.102,.094,.074)
  }
  kit.add(tube,fur,s*.143,.276,.014,.098,.39,.093);
  kit.add(tube,snow,s*.146,.228,.027,.106,.185,.104);
  kit.add(tube,team,s*.146,.279,.026,.109,.041,.105);
  kit.add(orb,ink,s*.165,.062,.092,.162,.056,.23);
  kit.add(orb,snow,s*.165,.099,.092,.164,.068,.231);
  kit.add(orb,team,s*.165,.151,.072,.153,.102,.214);
  kit.add(tiny,gold,s*.165,.179,.24,.093,.026,.05);
 }
 if(bunny){
  for(let j=0;j<5;j++)hat.add(tiny,0xfff3c8,.274+sin(tau*j/5)*.072,.38+cos(tau*j/5)*.072,.361,.057,.058,.037);
  hat.add(tiny,gold,.274,.38,.404,.056,.056,.034)
 }else{
  hat.add(tube,team,0,.259,0,.562,.105,.452);
  hat.add(tube,gold,0,.294,0,.568,.025,.456);
  hat.add(orb,deep,0,.262,.445,.112,.112,.026);
  hat.add(badge,gold,0,.262,.475,.097,.097,1)
 }
 hat.end();
 kit.add(orb,team,0,.778,0,.354,.393,.31);
 kit.add(skirt,deep,0,.478,0,.403,.236,.354);
 kit.add(skirt,snow,0,.519,0,.405,.235,.365);
 kit.add(skirt,team,0,.546,0,.412,.212,.373);
 kit.add(tube,gold,0,.628,0,.336,.06,.304);
 kit.add(badge,ink,0,.843,.306,.236,.236,1);
 kit.add(badge,snow,0,.843,.314,.213,.213,1);
 kit.add(badge,gold,0,.843,.321,.168,.168,1);
 kit.end();
 const arms=[];
 for(const s of [-1,1]){
  const arm=group(body,.265*s,.868,0),sleeve=batch(arm,material);
  sleeve.add(orb,fur,s*.259,0,0,.276,.094,.103);
  sleeve.add(orb,highlight,s*.069,0,0,.164,.147,.14);
  sleeve.add(tiny,snow,s*.395,0,0,.082,.119,.11);
  sleeve.add(orb,fur,s*.488,0,0,.115,.132,.127);sleeve.end();
  const bright=[0xff5d17,0xec287d,0x21e6ff][index];
  const puff=pom(arm,ribbons,[team,snow,bright,gold,highlight,snow,team]);
  puff.position.set(s*.48,0,.146);
  arms.push({s,arm,puff})
 }
 let energy=0;
 return (t,cheer)=>{
  energy+=(cheer-energy)*.18;
  const beat=t*4.13+side*.73,step=sin(beat),jump=Math.max(0,sin(t*8.26));
  body.position.y=.021+.078*Math.abs(step)+energy*.335*jump;
  body.rotation.z=.033*step;
  head.rotation.set(-.105+.038*sin(beat*2),.095*sin(beat*.48),-.119*step);
  shade.scale.set(.492-energy*jump*.1,.24,1);
  for(const {s,arm,puff} of arms){
   arm.rotation.z=s*(.274+.56*step*s*(1-energy)+energy*(.53+.15*jump));
   arm.scale.x=1+.225*Math.max(0,arm.rotation.z*s);
   puff.scale.set(1.1/arm.scale.x,1.1,1.1);
   puff.rotation.z=s*(.45*sin(beat*2)+t*1.4);puff.rotation.x=.62*sin(beat*1.6+s)
  }
 }
}
window.createCheerTeam=index=>{
 const root=new T.Group(),mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const ribbons=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const shadow=new T.MeshBasicMaterial({color:0x12103a,transparent:true,opacity:.31,depthWrite:false});
 const left=mascot(root,false,index,mat,ribbons,shadow),right=mascot(root,true,index,mat,ribbons,shadow);
 const update=(t,cheer=0)=>{left(t,cheer);right(t,cheer)};
 update(0);return {root,update}
}
})();
