'use strict';
const $=id=>document.getElementById(id),all=selector=>[...document.querySelectorAll(selector)];
const drawings={
 left:'<path d="M15 5l-7 7 7 7"/>',right:'<path d="M9 5l7 7-7 7"/>',
 play:'<path fill="currentColor" d="M4 3L21 12 4 21Z"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9q3 3 0 6M19 5q6 7 0 14"/>',
 off:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
 pause:'<path stroke-width="4" d="M8 5v14M16 5v14"/>',
 camera:'<path d="M2 8h5l2-3h6l2 3h5v12H2z"/><circle cx="12" cy="13" r="4"/>',
 full:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
 close:'<path d="M5 5l14 14m0-14L5 19"/>',
 help:'<circle cx="12" cy="12" r="9.4"/><path d="M9 9a3 3 0 1 1 4.6 2.5Q12 12 12 14m0 3h.01"/>',
 stats:'<path d="M4 7v13h4V7zM10 3v17h4V3zM16 11v9h4v-9z"/>',
 cup:'<path d="M7 4h10v6q0 5-5 5t-5-5zM7 6H2q0 7 6 7m9-7h5q0 7-6 7M12 15v5m-5 1h10"/>',
 racket:'<ellipse cx="15" cy="9" rx="6" ry="8" transform="rotate(42 15 9)"/><path d="M10 14l-7 7m2-2 3 1m5-15 6 6m-9-3 6 6m-5-3 6-6" stroke-width="1.45"/>',
 ball:'<circle cx="12" cy="12" r="9.6"/><path d="M2.6 13Q13 13 12 2.6M21.5 11Q11 11 12 21.5"/>',
 bolt:'<path fill="currentColor" d="M14 2L4 14h7l-1 8 10-13h-7z"/>',
 sun:'<circle cx="12" cy="12" r="12" fill="#ff8d35" stroke="none"/><circle cx="12" cy="10" r="5" stroke="none" fill="#fff491"/><path stroke="white" stroke-width="1.5" d="M3 15q3-2 6 0t6 0t6 0M6 18q2-1 5 0t6 0"/>',
 bloom:'<circle cx="12" cy="12" r="12" fill="#f677a3" stroke="none"/><path fill="white" stroke="none" d="M12 8C3 0 1 14 8 12C0 18 13 23 12 16C17 23 24 11 16 12C24 6 12 1 12 8"/><circle cx="12" cy="12" r="2" fill="#ff903c" stroke="none"/>',
 night:'<circle cx="12" cy="12" r="12" stroke="none" fill="#7753e6"/><path stroke="none" fill="#8efeff" d="M14 2L5 14h6l-1 8 9-13h-6z"/>'
};
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+drawings[k]+'</svg>';
for(const b of all('[data-icon]'))b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon));
const arenas=[
 ['晴空海岸','焰跃','sun','高弹球会越过对手的舒适击球高度。','#ffdfbc','#ac360b','阿岚'],
 ['花见山庭','风弧','bloom','球在空中拐弯，落地后向边线旋出。','#ffe0ee','#ac2166','千夏'],
 ['极光都会','闪驰','night','落地后球速激增，压缩对手的反应时间。','#e8e2ff','#5628be','凯']
];
const names=['海风初试','林间弧线','夜场追分','浪尖决胜','花雨攻防','极光之巅'];
const difficulties=['休闲','标准','大师'],skins=['青柠','蜜橘','樱桃','冰蓝','月光','鎏金','星云'];
const colors=['#dcff28','#ff762b','#ff79bf','#4cfcff','#fff','#ffc400','#ba99ff'];
const key='spin-club.solo.v1',save={arena:0,level:0,camera:0,skin:0,cleared:[0,0,0],sound:true,auto:true,games:0,wins:0,best:0,training:0,log:[]};
try{Object.assign(save,JSON.parse(localStorage.getItem(key)))}catch{}
function persist(){try{localStorage.setItem(key,JSON.stringify(save))}catch{}}
const stage=new Stage($('court')),panel=$('panel'),touch=matchMedia('(pointer:coarse),(max-width:780px)');
let m=null,time=0,prev=0,accum=0,rec=[],clip=[],replay=null,noticeUntil=0,closeAction,autoSoon=false,runBest=0;
const keys=new Set(),sticks={x:0,z:0},fingers=new Map();
let audio,noise;
function unlock(){
 if(!save.sound||!window.AudioContext)return;
 if(!audio){
  audio=new AudioContext();noise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
  const data=noise.getChannelData(0);for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1
 }
 if(audio.state==='suspended')audio.resume()
}
function fx(type){
 if(!save.sound||!audio)return;
 const now=audio.currentTime;
 const [dur,hz,vol]=({tap:[.059,1020,.055],bounce:[.09,195,.19],hit:[.166,342,.32],power:[.38,480,.4],score:[.86,1350,.12],toss:[.09,490,.08]})[type];
 const g=audio.createGain(),osc=audio.createOscillator(),thwack=audio.createBufferSource(),filter=audio.createBiquadFilter();
 g.connect(audio.destination);g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(vol,now+(type==='score'?.12:.003));g.gain.exponentialRampToValueAtTime(.0001,now+dur);
 thwack.buffer=noise;filter.type='bandpass';filter.frequency.value=hz*2.31;filter.Q.value=.77;
 thwack.connect(filter);filter.connect(g);thwack.start(now);thwack.stop(now+dur);
 if(type!=='score'){
  osc.frequency.setValueAtTime(hz,now);osc.frequency.exponentialRampToValueAtTime(hz*.21,now+dur*.66);osc.connect(g);
  osc.start(now);osc.stop(now+dur)
 }
}
document.addEventListener('pointerdown',e=>{unlock();if(e.target.closest('button')&&!e.target.closest('#shots'))fx('tap')},{capture:true});
function soundUI(){
 $('sound').innerHTML=icon(save.sound?'sound':'off');$('sound').setAttribute('aria-label',save.sound?'关闭音效':'开启音效')
}
function select(i){
 save.arena=(i+3)%3;stage.setArena(save.arena);const a=arenas[save.arena];
 $('arena').innerHTML=icon(a[2])+'<span>'+a[0]+'</span><small style="--tint:'+a[4]+';--text:'+a[5]+'">'+a[1]+'球</small>';
}
function level(i){
 save.level=i;all('#difficulty button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
}
$('prev').onclick=()=>{select(save.arena-1);persist()};
$('next').onclick=()=>{select(save.arena+1);persist()};
all('#difficulty button').forEach((b,i)=>b.onclick=()=>{level(i);persist()});
$('full').onclick=async()=>{
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else await document.documentElement.requestFullscreen()
 }catch{showHelp()}
};
if(!document.fullscreenEnabled)$('full').hidden=true;
$('sound').onclick=()=>{save.sound=!save.sound;soundUI();unlock();fx('tap');persist()};
$('camera').onclick=()=>{
 save.camera=innerWidth/innerHeight>1.23?(save.camera+1)%3:save.camera===2?0:2;
 note(['跟拍视角','标准视角','俯瞰视角'][save.camera]);persist()
};
function clearInput(){
 keys.clear();fingers.clear();resetStick();
 if(m)m.hold=null;
 all('#shots button').forEach(b=>b.classList.remove('active'))
}
function popup(title,tag,html,close=()=>panel.close()){
 clearInput();closeAction=close;
 $('title').textContent=title;$('tag').textContent=tag;$('content').innerHTML=html;
 if(!panel.open)panel.showModal();panel.scrollTop=0
}
function dismiss(){if(panel.open)closeAction()}
$('close').onclick=dismiss;
panel.oncancel=e=>{e.preventDefault();dismiss()};
const button=(id,text,primary=false)=>'<button id="'+id+'" class="'+(primary?'cta':'navy')+'">'+text+'</button>';
const row=(k,v)=>'<div class="row"><span>'+k+'</span><b>'+v+'</b></div>';
const replayToggle=()=>'<div class="row">精彩球自动回放<button class="switch" id="toggle" aria-pressed="'+save.auto+'" aria-label="精彩球自动回放"></button></div>';
function bindToggle(){$('toggle').onclick=()=>{save.auto=!save.auto;$('toggle').setAttribute('aria-pressed',save.auto);persist()}}
function showHelp(){
 const mobile=touch.matches;
 popup('上场指南','SPIN CLUB / PLAYBOOK',
 '<p><strong>发球</strong>　轻按'+(mobile?'「击球」':'空格或 J')+'即可发球。按住蓄力，用'+(mobile?'左侧摇杆':'方向键或 WASD')+'瞄准白圈，指针在绿色区时松手。蓄力过久会出界，两次失误丢分。</p>'+
 '<p><strong>接球</strong>　对方出拍后按住击球键，出现绿色提示就松手。接发球要等落地，回合中可上网截击。休闲自动追球，标准有部分辅助，大师需要手动跑位。</p>'+
 '<p><strong>变换球路</strong>　'+(mobile?'右侧按钮可切削、挑高或使用绝招。':'K 切削低弹，L 挑高，F 释放绝招。')+'回击和得分后补充能量。'+arenas[stage.index][3]+'</p>'+
 '<p><strong>胜负</strong>　快速赛先拿 7 分且领先 2 分获胜，每两分换发。巡回赛先到目标分过关。'+(mobile?'':'按 C 切换视角，Esc 暂停。')+'</p>'+
 replayToggle()+button('got','知道了',true),()=>m?pause():panel.close());
 bindToggle();$('got').onclick=dismiss
}
$('guide').onclick=showHelp;
$('records').onclick=()=>{
 popup('我的战绩','LOCAL / 本机记录',
 row('比赛胜场',save.wins+' / '+save.games)+row('比赛单分最多回击',save.best+' 拍')+row('练习最多连续回击',save.training+' 拍')+
 (save.log.length?'<p>最近的比赛</p>'+save.log.map(r=>row(r.title,r.result)).join(''):'<p>打完第一场比赛，就会在这里留下记录。</p>')+replayToggle());
 bindToggle()
};
$('bag').onclick=()=>{
 const open=Math.max(...save.cleared);
 popup('我的球包','COLLECTION / '+(open+1)+' OF 7','<div class="grid">'+skins.map((name,i)=>
 '<button class="tile" aria-pressed="'+(save.skin===i)+'" '+(i>open?'disabled':'')+'><span style="--ball:'+colors[i]+'" class="orb"></span><span><small>'+(i>open?'通过第 '+i+' 关':i===save.skin?'使用中':'已获得')+'</small>'+name+'</span></button>').join('')+'</div><p>巡回赛每通过一关，就能收集一款新球。球的颜色不会改变手感。</p>');
 all('#content .tile').forEach((b,i)=>b.onclick=()=>{save.skin=i;persist();stage.skin(i);panel.close()})
};
function tour(){
 const done=save.cleared[save.level];
 popup('巡回挑战',difficulties[save.level]+' / '+done+' 关已通过','<div class="grid">'+names.map((n,i)=>{
  const a=arenas[i%3];
  return '<button class="tile" aria-pressed="'+(i===Math.min(done,5))+'" '+(i>done?'disabled':'')+'>'+icon(a[2])+'<span><small>0'+(i+1)+' · '+(i<done?'已通过':i===done?'挑战':'未解锁')+'</small>'+n+'</span></button>'
 }).join('')+'</div><p>点击已开放的关卡直接开赛。前三关依次抢 3、4、4 分，后三关抢 5、6、7 分。</p>');
 all('#content .tile').forEach((b,i)=>b.onclick=()=>start('tour',i))
}
$('tour').onclick=tour;$('quick').onclick=()=>start('quick');$('drill').onclick=()=>start('drill');
function toggleScreen(active){
 $('home').hidden=active;$('game').hidden=!active;$('full').hidden=active||!document.fullscreenEnabled;
 $('bag').hidden=active;$('pause').hidden=$('camera').hidden=!active;
}
function home(){
 panel.close();clearInput();replay=null;m=null;toggleScreen(false);select(save.arena);
 $('skip').hidden=true;stage.history.length=0
}
function start(mode,stageNo=0){
 panel.close();clearInput();toggleScreen(true);
 const arena=mode==='tour'?stageNo%3:save.arena;
 stage.setArena(arena);stage.history.length=0;stage.shake=0;stage.round=-1;
 replay=null;clip=[];rec=[];autoSoon=false;runBest=0;accum=0;
 m=new SoloMatch({mode,stage:stageNo,level:save.level,arena});
 m.event=event;
 $('matchName').textContent=mode==='tour'?('第 '+(stageNo+1)+' 关 · 抢 '+m.target+' 分'):mode==='quick'?difficulties[m.level]+' · 抢七':'自由练习';
 $('opponent').textContent=m.practice?'最佳':arenas[arena][6];
 document.querySelector('.scoreline strong').textContent=m.practice?'连续':'你';
 $('powerName').textContent='ϟ '+arenas[arena][1]+'球';
 $('notice').hidden=true;$('callout').innerHTML='';$('skip').hidden=true;hud()
}
function rematch(){start(m.mode,m.stage)}
function pause(){
 if(!m||m.phase==='end')return;
 if(replay){endReplay();return}
 popup('比赛暂停',arenas[m.arena][0]+' / '+$('matchName').textContent,
 button('resume','继续比赛',true)+(clip.length?button('lastShot','回看上一分'):'')+
 '<div class="pair">'+button('help2','玩法说明')+button('restart','重新开始')+'</div>'+button('quit','回到主场')+replayToggle());
 $('resume').onclick=()=>panel.close();$('quit').onclick=home;$('restart').onclick=rematch;$('help2').onclick=showHelp;
 if($('lastShot'))$('lastShot').onclick=()=>{panel.close();beginReplay(true)};
 bindToggle()
}
$('pause').onclick=pause;
function finish(){
 const win=m.winner===0,tourGame=m.mode==='tour',next=tourGame&&win&&m.stage<5;
 save.games++;if(win)save.wins++;
 const fresh=win&&tourGame&&Math.max(...save.cleared)<=m.stage;
 if(tourGame&&win)save.cleared[m.level]=Math.max(save.cleared[m.level],m.stage+1);
 save.log.unshift({title:difficulties[m.level]+' · '+(tourGame?names[m.stage]:arenas[m.arena][0]),result:(win?'胜  ':'负  ')+m.points.join(' : ')});
 save.log.length=Math.min(5,save.log.length);persist();
 popup(win?tourGame?next?'挑战成功！':'巡回赛冠军！':'拿下比赛！':'再战一场吧',difficulties[m.level]+' / '+(tourGame?names[m.stage]:arenas[m.arena][0]),
 '<div class="big">'+m.points.join(' : ')+'</div>'+row('单分最多回击',runBest+' 拍')+row('释放绝招',m.powers+' 次')+
 (fresh?'<p>球包里多了一款新球「'+skins[m.stage+1]+'」。</p>':'')+
 button('again',next?'挑战下一关':'再来一场',true)+button('back','回到主场'),home);
 $('again').onclick=()=>next?start('tour',m.stage+1):rematch();$('back').onclick=home
}
function note(text,duration=.73){
 $('notice').textContent=text;$('notice').hidden=false;noticeUntil=time+duration
}
function shout(big,small){
 $('callout').innerHTML=big+'<small>'+small+'</small>';
 $('callout').animate([{scale:.8,opacity:0},{scale:1.09,opacity:1},{scale:1,opacity:1}],{duration:305})
}
function event(type,data){
 const b=m.ball;
 if(type==='note')note(data);
 if(type==='ready'){
  rec=[];autoSoon=false;$('callout').innerHTML='';$('notice').hidden=true
 }
 if(type==='toss')fx('toss');
 if(type==='strike'){
  const power=data.kind==='power';
  fx(power?'power':'hit');stage.impact(b.x,b.y,b.z,power,true);
  if(!data.by){
   const text=power?arenas[m.arena][1]+'球！':data.perfect?'完美击球！':data.label;
   note(text+'  ·  '+data.speed+' km/h',.61)
  }else if(power)note('对手绝招 · '+arenas[m.arena][1]+'球');
 }
 if(type==='bounce'){stage.impact(data.x,.028,data.z,data.power,false);fx('bounce')}
 if(type==='fault'){shout('一发失误','还有一次机会');fx('bounce')}
 if(type==='point'){
  fx('score');$('notice').hidden=true;
  const hits=Math.floor(m.rally/2);runBest=Math.max(runBest,hits);
  if(m.practice)save.training=Math.max(save.training,hits);else save.best=Math.max(save.best,hits);
  persist();
  const bad=['出界','双误','触网'].includes(data.reason);
  const last=m.rally-(bad?1:0);
  const first=rec.findIndex(v=>v.shot===last);
  if(last>0&&first>=0){
   clip=rec.slice(Math.max(0,first-5)).filter(v=>v.shot<=last);
   if(clip.length<5)clip=[]
  }else clip=[];
  autoSoon=save.auto&&!m.practice&&clip.length>0&&(data.rally>=8||data.reason==='绝招制胜'||data.ended);
  shout(m.practice?'回击 '+hits+' 拍':data.winner?'对方得分':'得分！',m.practice?'本次最佳 '+runBest+' 拍':data.reason+'　'+m.points.join(' : '))
 }
 if(type==='end')finish()
}
function beginReplay(manual=false){
 autoSoon=false;clearInput();
 replay={manual,t:0,duration:Math.min(4.7,Math.max(1.5,(clip.at(-1).time-clip[0].time)*1.95)),message:$('callout').innerHTML};
 $('skip').hidden=false;$('callout').innerHTML='';$('notice').hidden=true;stage.history.length=0
}
function endReplay(){
 if(!replay)return;
 const {manual,message}=replay;replay=null;$('skip').hidden=true;$('callout').innerHTML=message;
 stage.history.length=0;
 if(manual)pause()
}
$('skip').onclick=endReplay;
function hud(){
 const practice=m.practice,f=m.flight,win=m.window();
 const count=Math.floor(m.rally/2),incoming=m.phase==='live'&&f.by;
 const pow=document.querySelector('[data-shot=power]');
 pow.disabled=m.energy<100;
 $('powerCount').textContent=m.energy>=100?(touch.matches?'就绪':'就绪 F'):m.energy+'%';
 document.querySelector('#power meter').value=m.energy;
 for(const i of [0,1]){
  $('p'+i).textContent=practice?i?Math.max(runBest,count):count:m.points[i];
  $('p'+i).parentNode.classList.toggle('serve',!practice&&m.server===i)
 }
 $('rally').hidden=!replay&&m.rally<2;
 $('rally').textContent=replay?'慢动作回放':'回合  '+m.rally;
 $('meter').hidden=!m.hold||!!replay;
 if(m.hold)$('meter').firstElementChild.style.left=Math.min(100,m.charge/(m.phase==='ready'?1.5:2.3)*100)+'%';
 $('prompt').classList.toggle('ok',!!incoming&&win.ok);
 const key=touch.matches?'击球':'空格';
 let msg='';
 if(m.phase==='ready'){
  msg=m.server?practice?'准备接球':'对手发球':m.hold?(m.charge>1.48?'蓄力过久':'松开发球'):(m.firstFault?'二发 · ':'')+'轻按'+key+'发球'
 }else if(incoming){
  if(m.charge>2.3)msg='蓄力过久';
  else if(m.pending)msg='准备挥拍';
  else if(win.ok)msg=m.hold?'松开！':'击球！';
  else if(m.hold)msg='等绿色提示再松手';
  else msg='按住'+key+'准备接球'
 }
 $('prompt').textContent=replay?'':msg;
 if(noticeUntil<time)$('notice').hidden=true;
 $('touch').hidden=!!replay||m.phase==='point';
 $('keys').hidden=!!replay||m.phase==='point'
}
const mapping={Space:'flat',KeyJ:'flat',KeyK:'cut',KeyL:'lob',KeyF:'power'};
const moves=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD'];
window.addEventListener('keydown',e=>{
 if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||panel.open)return;
 unlock();
 if(replay){if(['Space','Escape','Enter'].includes(e.code)){e.preventDefault();endReplay()}return}
 if(!m)return;
 if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();pause();return}
 if(e.code==='KeyC')$('camera').click();
 if(moves.includes(e.code)){e.preventDefault();keys.add(e.code)}
 if(mapping[e.code]){e.preventDefault();m.down(mapping[e.code])}
});
window.addEventListener('keyup',e=>{
 keys.delete(e.code);
 if(m&&!panel.open&&!replay&&mapping[e.code])m.up(mapping[e.code])
});
const stick=$('stick');
let stickId=null;
function resetStick(){
 stickId=null;sticks.x=sticks.z=0;stick.firstElementChild.style.transform=''
}
function aimStick(e){
 const rect=stick.getBoundingClientRect();
 const x=e.clientX-rect.x-rect.width/2,z=e.clientY-rect.y-rect.height/2;
 const r=Math.max(Math.hypot(x,z),rect.width*.31);
 sticks.x=x/r;sticks.z=z/r;stick.firstElementChild.style.transform='translate('+sticks.x*65+'%,'+sticks.z*65+'%)'
}
stick.onpointerdown=e=>{stickId=e.pointerId;stick.setPointerCapture(stickId);aimStick(e)};
stick.onpointermove=e=>{if(e.pointerId===stickId)aimStick(e)};
stick.onlostpointercapture=e=>{if(e.pointerId===stickId)resetStick()};
for(const b of all('#shots button')){
 const kind=b.dataset.shot;
 b.onpointerdown=e=>{
  if(!m||replay||panel.open)return;
  e.preventDefault();b.setPointerCapture(e.pointerId);fingers.set(e.pointerId,kind);b.classList.add('active');m.down(kind)
 };
 b.onpointerup=e=>{
  if(fingers.get(e.pointerId)===kind){fingers.delete(e.pointerId);m?.up(kind)}
  b.classList.remove('active')
 };
 b.onpointercancel=e=>{if(m?.hold?.kind===kind)m.hold=null;fingers.delete(e.pointerId);b.classList.remove('active')};
}
$('court').onpointerdown=e=>{
 if(!m||panel.open||replay||e.button!==0)return;
 $('court').setPointerCapture(e.pointerId);m.down('flat')
};
$('court').onpointerup=()=>{if(!panel.open&&!replay)m?.up('flat')};
$('court').onpointercancel=()=>{if(m)m.hold=null};
function suspend(){
 if(m&&!panel.open){if(replay)endReplay();if(!panel.open)pause()}
}
window.addEventListener('blur',suspend);document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
window.addEventListener('resize',()=>stage.resize());
function tick(now){
 const dt=Math.min(.09,Math.max(0,(now-prev)/1000));prev=now;
 if(!panel.open&&!document.hidden){
  time+=dt;
  let frame=null;
  if(m){
   if(replay){
    replay.t+=dt;
    frame=clip[Math.min(clip.length-1,Math.floor(replay.t/replay.duration*clip.length))];
    if(replay.t>=replay.duration){endReplay();frame=gameFrame(m)}
   }else{
    const pressed=(a,b)=>Number(keys.has(a)||keys.has(b));
    const x=sticks.x||pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft');
    const z=sticks.z||pressed('KeyS','ArrowDown')-pressed('KeyW','ArrowUp');
    accum+=dt;
    while(accum>=1/120&&m.phase!=='end'){m.step(1/120,x,z);accum-=1/120}
    frame=gameFrame(m);
    if(m.phase==='live'||m.phase==='toss'){
     rec.push(frame);
     if(rec.length>310)rec.shift()
    }
    if(autoSoon&&m.wait<.49)beginReplay()
   }
   hud()
  }
  stage.draw(frame,time,dt,save.camera,!!replay)
 }
 requestAnimationFrame(tick)
}
soundUI();select(save.arena);level(save.level);stage.skin(save.skin);
requestAnimationFrame(tick);
