/* Original Spin Club athletes. Model space faces +Z. */
(()=>{
'use strict';
const T=THREE, V=(...v)=>new T.Vector3(...v),pi=Math.PI,{sin,cos}=Math;
const axis=V(0,1,0), ball=new T.SphereGeometry(1,15,10),tube=new T.CylinderGeometry(1,1,1,12),detail=new T.SphereGeometry(1,10,7);
// A soft two-step key with a narrow edge highlight keeps the kit readable in every venue.
const paint=new T.MeshLambertMaterial({vertexColors:true});
paint.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
  float field=dot(normal,normalize(vec3(-.35,.65,.59)));
  float key=smoothstep(.15,.29,field);
  vec3 shades=mix(vec3(.64,.52,.62),vec3(1.04,1.04,1.0),key);
  float edge=1.-smoothstep(.03,.28,normal.z);
  float gloss=smoothstep(.86,.93,field);
  outgoingLight=mix(outgoingLight,diffuseColor.rgb*shades,.73);
  outgoingLight+=gloss*vec3(.044,.029,.012)+edge*vec3(.067,.046,.026);
  #include <opaque_fragment>
 `)
};
const contour=new T.MeshBasicMaterial({side:T.BackSide,color:0x37203e});
const chestnut=new T.MeshBasicMaterial({side:T.BackSide,color:0x76282a});
function stroke(m,width,mat=contour){
 const g=new T.BufferGeometry(),a=m.geometry.attributes.position.clone(),n=m.geometry.attributes.normal;
 g.setIndex(m.geometry.index);g.setAttribute('position',a);
 for(let i=0;i<a.count;i++)a.setXYZ(i,a.getX(i)+n.getX(i)*width,a.getY(i)+n.getY(i)*width,a.getZ(i)+n.getZ(i)*width);
 place(m,new T.Mesh(g,mat))
}
const white=0xfff9ec,lemon=0xffdf33,navy=0x152243;
function place(p,m,x=0,y=0,z=0){m.position.set(x,y,z);p.add(m);return m}
const group=(p,...xyz)=>place(p,new T.Group(),...xyz);
function bit(p,c,g,x,y,z,w=1,h=w,d=w){
 const m=place(p,new T.Mesh(g,paint),x,y,z);
 m.tint=new T.Color(c);m.scale.set(w,h,d);return m
}
const egg=(p,c,...v)=>bit(p,c,v[3]<.19?detail:ball,...v);
function link(p,c,a,b,r){
 const delta=V(...b).sub(V(...a)),mid=delta.clone().multiplyScalar(.5).add(V(...a));
 const m=bit(p,c,tube,...mid.toArray(),r,delta.length(),r);
 m.quaternion.setFromUnitVectors(axis,delta.normalize());return m
}
// Bake rigid parts of each joint into a single indexed mesh.
function bake(p,edge=0,ink=contour){
 const points=[],normals=[],colors=[],idx=[],v=V(),mat=new T.Matrix3();
 for(const m of p.children){
  m.updateMatrix();mat.getNormalMatrix(m.matrix);
  const {attributes:a,index}=m.geometry,offset=points.length/3;
  for(let i=0;i<a.position.count;i++){
   v.fromBufferAttribute(a.position,i).applyMatrix4(m.matrix).toArray(points,points.length);
   v.fromBufferAttribute(a.normal,i).applyMatrix3(mat).normalize().toArray(normals,normals.length);
   m.tint.toArray(colors,colors.length)
  }
  if(index)for(const i of index.array)idx.push(i+offset);
  else for(let i=0;i<a.position.count;i++)idx.push(i+offset)
 }
 p.clear();const g=new T.BufferGeometry();
 for(const [k,a] of [['position',points],['normal',normals],['color',colors]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));
 g.setIndex(idx);
 const mesh=place(p,new T.Mesh(g,paint));mesh.castShadow=true;mesh.receiveShadow=true;
 if(edge)stroke(mesh,edge,ink)
}
function texture(draw){
 const can=document.createElement('canvas');can.width=can.height=768;
 const c=can.getContext('2d');c.scale(2,2);draw(c);
 const t=new T.CanvasTexture(can);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
function expression(boy,blink){
 return texture(c=>{
  const skin=c.createLinearGradient(0,94,0,361);
  skin.addColorStop(0,boy?'#cc724b':'#ef916b');
  skin.addColorStop(.24,boy?'#ffbf88':'#ffce9f');
  skin.addColorStop(.46,boy?'#ffca92':'#ffe3c1');
  skin.addColorStop(.91,boy?'#ffaf71':'#ffcca0');
  skin.addColorStop(1,boy?'#e59161':'#fba27f');
  c.fillStyle=skin;c.fillRect(0,0,384,384);
  const tint=c.createRadialGradient(192,210,116,192,200,201);
  tint.addColorStop(0,'#ff764600');tint.addColorStop(.74,'#e4612e1c');tint.addColorStop(1,'#d04c2a81');
  c.fillStyle=tint;c.fillRect(0,0,384,384);
  function oval(x,y,w,h,color){
   c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,2*pi);c.fill()
  }
  function line(x,y,u,v,m,n,color,w){
   c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,v,m,n);c.stroke()
  }
  for(const s of [-1,1]){
   c.save();c.translate(192,219);c.scale(s*1.048,1.061);
   c.save();c.translate(99,41);c.scale(1,.62);
   const blush=c.createRadialGradient(0,0,3,0,0,48);
   blush.addColorStop(0,'#ff6c68b8');blush.addColorStop(1,'#ff635b00');oval(0,0,48,48,blush);c.restore();
   oval(116,33,3.6,2.3,'#fff2cf');
   oval(108,31,1.8,1.6,'#fff2cf');
   for(const j of [0,1,2])line(87+10*j,41,90+10*j,36,92+10*j,32,'#ec746a',2.6);
   line(38,boy?-40:-52,70,-75,97,-60,boy?'#302348':'#a74123',7.5);
   if(blink)line(40,5,67,-19,96,1,'#3b1823',8);
   else{
    oval(67,-1,32,39,'#fffaf0');
    oval(64,-2,26,39,'#301725');
    const iris=c.createLinearGradient(0,-32,0,37);
    iris.addColorStop(.23,'#161127');iris.addColorStop(.61,boy?'#5637af':'#106173');iris.addColorStop(1,boy?'#cfa1ff':'#5dffe2');
    oval(64,-1,22.8,34,iris);oval(63,-4,15,25,'#16172b');
    c.fillStyle='#301725';c.fill(new Path2D(boy?'M33 -5 C32 -41 66 -48 99 -39 L99 0 C91 -37 49 -38 33 -5':'M33 -5 C32 -43 61 -57 91 -37 L107 -43 L99 -29 L109 -31 L99 -20 L99 0 C92 -39 46 -42 33 -5'));
    oval(53,-20,10,12,'white');oval(71,-23,4,4,'#fffbee');c.fillStyle='#fffdf3';c.fill(new Path2D('M75 2L78 9L85 12L78 14L75 22L72 14L65 12L72 9Z'));
    line(47,26,58,36,70,32,boy?'#dbb9ff':'#80ffe1',2);
    oval(53,20,3.6,3.2,'#fff0a6')
   }
   c.restore()
  }
  oval(192,252,4.7,3,'#ea9574');oval(190,249,2.9,1.8,'#fff6ce');
  if(boy)line(170,278,192,289,216,271,'#752e29',5.4);
  else{
   c.fillStyle='#77263a';c.fill(new Path2D('M160 268 Q192 275 224 266 C218 309 169 309 160 268'));
   c.fillStyle='#ff8280';c.fill(new Path2D('M172 287 Q192 275 212 287 Q192 304 172 287'));
   line(169,272,194,276,214,271,'#fff',3.5)
  }
 })
}
// Rounded, tapered locks with their own modeled highlight ridges.
function lock(p,c,path,width,depth=1){
 const curve=new T.CatmullRomCurve3(path.map(v=>V(...v)));
 const g=new T.TubeGeometry(curve,12,1,9,false),a=g.attributes.position;
 for(let i=0;i<=12;i++){
  const t=i/12,center=curve.getPointAt(t),r=.004+width*(1-t)**.55*(.73+.55*sin(t*pi));
  for(let j=0;j<10;j++){
   const k=i*10+j,v=V().fromBufferAttribute(a,k).sub(center).multiplyScalar(r);
   a.setXYZ(k,center.x+v.x,center.y+v.y,center.z+v.z*depth)
  }
 }
 g.computeVertexNormals();bit(p,c,g,0,0,0)
}
function portrait(head,boy,skin,teal){
 const hair=boy?0x302278:0xd44914,mid=boy?0x4332ae:0xfc671c,light=boy?0x7356fb:0xff9730;
 const cap=group(head),bows=[];
 egg(cap,hair,0,.057,-.08,.457,.406,.406);
 egg(cap,mid,0,.219,.019,.403,.24,.342);
 for(let i=-3;i<=3;i++){
  const a=i*.392,x=sin(a)*.42,z=-cos(a)*.405-.056;
  lock(cap,i%2?mid:hair,[[x*.42,.408,z*.46],[x*.94,.201,z*.95],[x+.023,-.047,z],[x*1.05-.018,-.25+Math.abs(i)*.02,z*.96]],.115,.78);
  lock(cap,light,[[x*.79,.292,z*.85-.028],[x*.93,.16,z-.052],[x+.048,-.028,z-.058]],.028,.57)
 }
 for(const s of [-1,1]){
  egg(cap,skin,s*.382,-.073,.034,.076,.093,.071);
  egg(cap,0xe98662,s*.408,-.067,.094,.035,.048,.015);
  if(!boy)egg(cap,lemon,s*.421,-.133,.112,.028);
  lock(cap,hair,[[s*.222,.332,.229],[s*.344,.156,.228],[s*.364,-.056,.203],[s*.332,-.194,.205]],.074,.91);
  if(boy){
   for(let j=0;j<3;j++)lock(cap,j%2?light:mid,[[s*.22,.328-j*.123,.066],[s*.374,.336-j*.131,.025],[s*(.467+j*.041),.409-j*.184,-.086]],.094)
  }else{
   const bun=group(head,s*.433,.352,-.123);bows.push(bun);
   egg(bun,navy,-s*.057,-.09,0,.167,.146,.174);
   egg(bun,teal,0,-.071,0,.174,.117,.202);
   egg(bun,hair,s*.018,.044,0,.193,.194,.19);
   for(let j=-2;j<3;j++){
    const a=j*.52;
    for(const dir of [-1,1]){
     const coil=egg(bun,j===1?light:mid,s*.019,.057+sin(a)*.129,dir*cos(a)*.124,.184,.07,.07);
     coil.rotation.z=s*.38;coil.rotation.x=-dir*a
    }
   }
   for(const z of [-.179,.179]){
    egg(bun,teal,s*.096,-.104,z,.085,.043,.028).rotation.z=.53*s;
    egg(bun,teal,-s*.04,-.108,z,.081,.046,.03).rotation.z=-.44*s;
    egg(bun,lemon,s*.036,-.117,1.13*z,.046);
    egg(bun,white,s*.026,-.101,1.35*z,.011)
   }
   egg(bun,0xffc468,s*.041,.139,.148,.047,.015,.024).rotation.z=.26*s;
   lock(bun,teal,[[s*.062,-.119,.148],[s*.131,-.202,.021],[s*.205,-.417,-.122],[s*.141,-.52,-.264]],.055,.74);
   lock(bun,lemon,[[s*.063,-.124,.144],[s*.162,-.146,.048],[s*.253,-.23,-.043]],.039,.7);
   lock(bun,0xffda79,[[-s*.035,.198,.109],[s*.026,.194,.148],[s*.083,.166,.157]],.025,.86);
   bake(bun,.006,chestnut)
  }
 }
 for(let j=-2;j<3;j++){
  const s=j*.111;
  lock(cap,j===1?light:mid,[[s*.63-.077,.384,.068],[s,.311,.259],[s+.043,.232,.352-.022*j*j],[s+.105,.122+.024*Math.abs(j),.351-.021*j*j]],.104,.63);
  lock(cap,j===1?0xffcb64:light,[[s-.04,.386,.222-.019*j*j],[s-.008,.359,.284-.02*j*j],[s+.033,.286,.351-.021*j*j]],.031,.87)
 }
 for(const s of [-1,1]){
  lock(cap,mid,[[s*.33,.229,.234],[s*.376,.098,.24],[s*.361,-.035,.215],[s*.406,-.158,.21]],.045,.86);
  lock(cap,light,[[s*.34,.13,.268],[s*.368,.089,.281],[s*.377,.028,.257]],.021,.71)
 }
 lock(cap,mid,[[-.115,.372,.01],[-.016,.458,.005],[.099,.502,.048],[.151,.482,.073]],.039);
 const band=bit(cap,white,new T.CylinderGeometry(.445,.465,.11,48,1,true),0,.192,.011,1,1,.96);band.rotation.x=.055;
 bit(cap,teal,new T.CylinderGeometry(.462,.465,.021,48,1,true),0,.14,.011,1,1,.96).rotation.x=.055;
 egg(cap,teal,0,.137,.327,.425,.033,.251);
 egg(cap,white,0,.157,.321,.424,.029,.252);
 for(let i=-1;i<=1;i++)egg(cap,i?teal:lemon,i*.041,.193,.448,.014,.032,.007).rotation.z=-.45;
 bake(cap,.006,boy?contour:chestnut);
 const faceGeo=new T.SphereGeometry(1,48,32),a=faceGeo.attributes.position,uv=faceGeo.attributes.uv;
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),y=a.getY(i);
  uv.setXY(i,.5+x*.5,.5+y*.5);
  a.setX(i,x*(1-Math.pow(Math.min(0,y+.36),2)*.24))
 }
 const eyes=[expression(boy,false),expression(boy,true)];
 const face=place(head,new T.Mesh(faceGeo,new T.MeshBasicMaterial({map:eyes[0]})));
 face.scale.set(.417,.373,.381);face.castShadow=true;stroke(face,.021,chestnut);
 return (time,run)=>{
  face.material.map=eyes[(time+1.23)%3.32<.11?1:0];
  bows.forEach((m,i)=>{m.rotation.x=.093*sin(time*4+i)+run*.4;m.rotation.z=(i?1:-1)*(.11+.12*sin(time*3+i))})
 }
}
function outfit(body,boy,ink,teal){
 const kit=texture(c=>{
  c.fillStyle=ink;c.fillRect(0,0,384,384);
  c.fillStyle=teal;
  for(const x of [0,192,384]){
   c.beginPath();c.moveTo(x-110,106);c.lineTo(x,298);c.lineTo(x+110,106);c.lineTo(x,379);c.fill();
   c.fillStyle='#fff9ea';c.fillRect(x-95,340,190,16);
   c.fillStyle='#ffdf33';c.fillRect(x-95,360,190,10);
   c.fillStyle=teal
  }
  c.fillStyle='#fff9ea';c.fillRect(0,12,384,13);
  c.fillStyle='#ffdf33';c.fillRect(0,30,384,7);
  for(const side of [-1,1]){
   c.fillStyle='#fff9ea';c.fillRect(192+side*92-5,0,10,384);
   c.fillStyle='#ffdf33';c.fillRect(192+side*77-2,0,4,384)
  }
  c.textAlign='center';c.fillStyle='white';c.strokeStyle=ink;c.lineWidth=9;
  c.font='900 103px Arial';c.strokeText(boy?'13':'08',192,242,105);c.fillText(boy?'13':'08',192,242,105);
  c.font='900 24px Arial';c.fillText('SPIN',192,118,70);
  c.fillStyle='#ffdf33';c.fill(new Path2D('M21 98 L51 98 L43 161 L58 156 L22 250 L29 187 L13 189Z'));
  c.fillStyle='#fff9ea';c.fill(new Path2D('M351 91 L383 163 L383 207 L336 97Z'))
 });
 const rings=[[.737,.169,.137],[.84,.14,.122],[1.03,.195,.143],[1.12,.19,.14],[1.18,.115,.093]],N=40;
 const g=new T.BufferGeometry(),pos=[],uv=[],idx=[];
 for(let j=0;j<rings.length;j++){
  const [y,w,d]=rings[j];
  for(let i=0;i<=N;i++){
   const angle=-2*pi*i/N,k=j*(N+1)+i;
   pos.push(sin(angle)*w,y,cos(angle)*d);uv.push(1-i/N,(y-.737)/.443);
   if(j&&i)idx.push(k-N-2,k-1,k,k-N-2,k,k-N-1)
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const jersey=place(body,new T.Mesh(g,new T.MeshLambertMaterial({map:kit})));jersey.castShadow=true;stroke(jersey,.009);
 const lower=group(body,0,.76,0);
 if(boy){
  egg(lower,navy,0,-.054,0,.193,.13,.154);
  for(const s of [-1,1]){
   bit(lower,navy,tube,s*.116,-.129,0,.118,.178,.147);
   bit(lower,teal,tube,s*.116,-.193,0,.119,.033,.148)
  }
 }else{
  for(const [h1,h2,w1,w2,c] of [[0,-.19,.166,.274,white],[-.19,-.213,.274,.28,navy],[-.213,-.231,.28,.285,lemon]]){
   const skirt=new T.CylinderGeometry(w1,w2,h1-h2,48,1,false),a=skirt.attributes.position;
   for(let i=0;i<a.count;i++){
    const angle=Math.atan2(a.getX(i),a.getZ(i)),k=1+.049*cos(angle*16);
    a.setXYZ(i,a.getX(i)*k,a.getY(i),a.getZ(i)*k)
   }
   skirt.computeVertexNormals();bit(lower,c,skirt,0,(h1+h2)*.5,0,1,1,.866)
  }
 }
 bit(lower,navy,tube,0,-.011,0,.198,.05,.169);bake(lower,.0065);return lower
}
function makeRacket(root,accent){
 const p=group(root);
 const length=.533;
 link(p,navy,[0,-.131,0],[0,.205,0],.03);
 for(let i=0;i<8;i++)bit(p,i===0?lemon:white,tube,0,-.11+i*.027,0,.034,.023,.034);
 for(const s of [-1,1])link(p,accent,[0,.116,0],[s*.128,.359,0],.018);
 bit(p,navy,new T.TorusGeometry(1,.116,7,42),0,length,0,.19,.232,.232);
 for(const s of [-1,1]){
  bit(p,accent,new T.TorusGeometry(1,.072,7,42),0,length,.018*s,.19,.232,.207);
  bit(p,white,new T.TorusGeometry(1,.028,7,42),0,length,.019*s,.18,.22,.20)
 }
 for(let i=-6;i<=6;i++){
  const u=i/7,f=Math.sqrt(1-u*u);
  link(p,white,[-.175*f,length+u*.22,0],[.175*f,length+u*.22,0],.0027);
  link(p,white,[u*.175,length-.22*f,0],[u*.175,length+.22*f,0],.0027)
 }
 for(const s of [-1,1])egg(p,lemon,s*.19,length,0,.028,.068,.027);
 bake(p);return p
}
function player(boy){
 const root=new T.Group(),body=group(root),head=group(body,0,1.548,0);
 const accent=boy?0xff5e54:0x05d6cd,ink=boy?0x3923a9:0x00667a,skin=boy?0xf4a471:0xffc391;
 const animateFace=portrait(head,boy,skin,accent);
 const lower=outfit(body,boy,boy?'#3923a9':'#00667a',boy?'#ff5e54':'#05d6cd');
 const racket=makeRacket(root,accent),limbs=[];
 for(const s of [-1,1]){
  const leg=group(root),shin=group(root),foot=group(root),arm=group(root),wrist=group(root),hand=group(root);
  bit(leg,skin,new T.CylinderGeometry(.067,.082,1,12),0,.5,0);
  bit(shin,skin,tube,0,.5,0,.065,1,.065);
  bit(shin,white,tube,0,.639,0,.071,.745,.071);
  for(const [h,c] of [[.292,ink],[.395,accent]])bit(shin,c,tube,0,h,0,.072,.065,.072);
  egg(foot,navy,0,.04,.056,.104,.043,.167);
  egg(foot,white,0,.075,.056,.109,.059,.175);
  egg(foot,ink,0,.105,.037,.102,.069,.144);
  egg(foot,white,0,.099,.128,.098,.047,.104);
  for(let i=0;i<3;i++)egg(foot,white,0,.169-i*.009,.066+i*.029,.069,.01,.012);
  egg(foot,accent,0,.086,-.083,.094,.061,.042);
  for(let i=0;i<2;i++)egg(foot,i?lemon:accent,s*.098,.106,.02+i*.047,.011,.049,.016).rotation.x=.52;
  egg(foot,white,0,.127,-.106,.084,.032,.041);
  egg(foot,lemon,0,.082,-.128,.029,.029,.016);
  egg(foot,accent,0,.134,.188,.042,.012,.023);
  bit(arm,skin,tube,0,.5,0,.059,1,.059);
  bit(arm,white,tube,0,.24,0,.079,.52,.079);
  bit(arm,ink,tube,0,.499,0,.08,.107,.08);
  bit(arm,accent,tube,0,.436,0,.08,.052,.08);
  bit(wrist,skin,tube,0,.5,0,.052,1,.052);
  bit(wrist,accent,tube,0,.753,0,.068,.338,.068);
  bit(wrist,white,tube,0,.774,0,.069,.108,.069);
  egg(hand,skin,0,0,0,.074,.081,.073);
  egg(hand,skin,-s*.054,.027,.011,.035,.044,.054);
  for(const m of [leg,shin,foot,arm,wrist,hand])bake(m,m===foot?.007:m===leg||m===shin?.0045:0);
  const knee=egg(root,skin,0,0,0,.067),elbow=egg(root,skin,0,0,0,.057);
  const shoulder=egg(root,white,0,0,0,.089);
  for(const m of [knee,elbow,shoulder]){m.material=new T.MeshLambertMaterial({color:m.tint});m.material.onBeforeCompile=paint.onBeforeCompile;m.castShadow=true}
  limbs.push({s,leg,shin,foot,arm,wrist,hand,knee,elbow,shoulder})
 }
 const delta=V(),up=V();
 function bone(m,a,b){
  delta.subVectors(b,a);m.position.copy(a);m.scale.y=delta.length();
  m.quaternion.setFromUnitVectors(axis,delta.normalize())
 }
 function pose({time:t=0,run=0,side=1,swing=-1,serve=false,charge=0,win=false,home=false,move=0,hit=null}={}){
  side=side<0?-1:1;
  const phase=t*15,breath=sin(t*3.48),wind=swing>=0?sin(swing*pi):charge;
  const hop=win?Math.max(0,sin(t*8))*.225:serve&&swing>=0?.37*wind:0;
  const base=hop+.012*breath+.054*run*Math.abs(sin(phase))-(home||win?0:.061)-charge*.058;
  const turn=swing<0?-.31*charge:(swing-.44)*1.51*Math.min(1,(1-swing)*3);
  body.position.set(0,base,0);
  body.rotation.set(home?-.024:.09*run+.051*charge,home?-.085:side*turn,-.066*move-.057*run*sin(phase),'YXZ');
  head.rotation.set(.006*breath-.055*run,home?.213+.09*sin(t*1.38):-.42*body.rotation.y,home?.093+.023*breath:.04*sin(phase)*run);
  lower.rotation.set(-.089*run,.096*sin(phase)*run,.087*run*sin(phase));animateFace(t,run);
  body.updateMatrix();
  const right=home||win?1:side;
  for(const {s,leg,shin,foot,arm,wrist,hand,knee,elbow,shoulder} of limbs){
   const step=run*sin(phase)*s;
   foot.position.set(s*(home?.166:.228)+step*move*.205,hop+run*Math.max(0,cos(phase)*s)*.162,home?-.066*s:step*.158-.029*s);
   foot.rotation.set(.23*Math.max(0,cos(phase)*s)*run,s*.222,0);
   const hip=V(s*.119,.688,0).applyMatrix4(body.matrix),ankle=foot.position.clone().add(V(0,.116,0));
   knee.position.lerpVectors(hip,ankle,.51);knee.position.z+=.063+.27*Math.sqrt(Math.max(0,.59-hip.distanceTo(ankle)));knee.position.x+=s*.019;
   bone(leg,hip,knee.position);bone(shin,knee.position,ankle);
   shoulder.position.set(s*.187,1.067,0).applyMatrix4(body.matrix);
   const h=hand.position;
   if(s===right){
    const intro=swing>=0&&(swing<.44),pre=charge*.87;
    let az=.92-pre*.72,el=.44+pre*.48,x=.372,y=.902+base,z=.251-.43*pre;
    if(home){az=.361+.038*breath;el=.08;x=.443;y=1.037+base;z=.222}
    else if(win){az=.52;el=.24;x=.432;y=1.398+base;z=.116}
    else if(swing>=0){
     const q=intro?(swing-.44)/.44:(swing-.44)/.56;
     if(serve){
      x=.493+.06*q-.13*q*q;y=2.05-.81*q*q;z=.266+.155*q;az=.366+.67*q;el=.567+1.03*q
     }else{
      x=.534-.21*q*q;y=1.08+.23*q-.039*q*q;z=.287+.238*q-.182*q*q;az=1.444-.72*q*q;el=.176+q*1.95;
      if(hit){
       const k=(1-q*q)**2;
       x+=Math.max(-.22,Math.min(.22,s*hit.x-1.05))*k;
       y+=Math.max(-.44,Math.min(.36,hit.y-1.15))*.6*k;
       z+=Math.max(-.17,Math.min(.26,hit.z-.38))*.56*k;
       az-=Math.max(-.88,Math.min(.72,hit.y-1.15))*.84*k;
       el+=Math.max(-.6,Math.min(.8,hit.z-.38))*.62*k
      }
     }
    }
    if(swing>.73){
     const u=(swing-.73)/.27,k=u*u*(3-2*u);
     x+=(.372-x)*k;y+=(.902+base-y)*k;z+=(.251-z)*k;
     az+=(.92-az)*k;el+=(.44-el)*k
    }
    h.set(s*x,y,z);
    racket.position.copy(h);
    up.set(s*sin(az)*cos(el),cos(az),sin(az)*sin(el));
    racket.quaternion.setFromUnitVectors(axis,up.normalize());
    if(home)racket.rotateY(.105);
    else if(swing>=0)racket.rotateY(-s*el*.25*wind);
   }else if(home)h.set(-.214,.831+base,.094);
   else if(win)h.set(s*.324,1.48+base,.15);
   else if(serve)h.set(s*.47,1.01+base+.53*wind,.14+.1*wind);
   else h.set(s*(.29+.123*wind),.804+base+.128*run+.128*wind,.236-.17*step);
   const e=elbow.position.lerpVectors(shoulder.position,h,.5);
   const bend=Math.sqrt(Math.max(0,.058-shoulder.position.distanceToSquared(h)*.25));
   e.x+=s*bend*(home?1.07:.54);e.z-=bend*.69;e.y-=bend*.65;
   bone(arm,shoulder.position,e);bone(wrist,e,h)
  }
 }
 pose();return {root,pose}
}
window.createAthlete=player;
})();
