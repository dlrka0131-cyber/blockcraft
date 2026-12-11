
// ================= 플레이어 =================
const player={pos:new THREE.Vector3(),vel:new THREE.Vector3(),yaw:0,pitch:0,onGround:false,fly:false,inWater:false,inLava:false,headWater:false,hitWall:false};
const PW=0.3,PH=1.8,EYE=1.62;
const solidAt=(x,y,z)=>{const b=getBlock(x,y,z);return b&&BL[b].solid;};
function collides(p){
  for(let x=Math.floor(p.x-PW);x<=Math.floor(p.x+PW-1e-6);x++)
  for(let y=Math.floor(p.y);y<=Math.floor(p.y+PH-1e-6);y++)
  for(let z=Math.floor(p.z-PW);z<=Math.floor(p.z+PW-1e-6);z++)if(solidAt(x,y,z))return true;
  return false;
}
function moveAxis(a,dv){
  const p=player.pos,old=p[a];p[a]+=dv;
  if(!collides(p))return;
  if(a==='y'){if(dv<0){p.y=Math.floor(p.y)+1;player.onGround=true;}else p.y=Math.floor(p.y+PH)-PH-1e-4;}
  else{player.hitWall=true;if(dv>0)p[a]=Math.floor(p[a]+PW)-PW-1e-4;else p[a]=Math.floor(p[a]-PW)+1+PW+1e-4;}
  if(collides(p))p[a]=old;
  player.vel[a]=0;
}
function spawn(){
  if(save?.player){const s=save.player;player.pos.set(s.x,s.y,s.z);player.yaw=s.yaw;player.pitch=s.pitch;return;}
  for(let r=0;r<400;r+=4){for(let a=0;a<8;a++){const x=Math.round(Math.cos(a)*r),z=Math.round(Math.sin(a)*r);const h=column(x,z);if(h>SEA+2&&h<70){player.pos.set(x+0.5,h+1,z+0.5);return;}}}
  player.pos.set(0.5,H-5,0.5);
}
function fixSpawnHeight(){const x=Math.floor(player.pos.x),z=Math.floor(player.pos.z);let y=Math.floor(player.pos.y);
  while(y<H-2&&(solidAt(x,y,z)||solidAt(x,y+1,z)||BL[getBlock(x,y,z)].fluid))y++;player.pos.y=y;}

// ================= 가방 =================
const inv=new Array(36).fill(null); // 0~8: 손에 드는 칸
if(save?.inv)save.inv.forEach((s,i)=>{if(s&&(isBlock(s[0])?BL[s[0]]:ITEM[s[0]]))inv[i]={id:s[0],n:s[1]};});
else if(CREATIVE)START_HOTBAR.forEach((b,i)=>inv[i]={id:b,n:1});
let sel=0;
const held=()=>inv[sel];
function addItem(id,n){
  for(let pass=0;pass<2&&n>0;pass++)for(let i=0;i<36&&n>0;i++){const s=inv[i];
    if(pass===0&&s&&s.id===id&&s.n<maxStack(id)){const k=Math.min(n,maxStack(id)-s.n);s.n+=k;n-=k;}
    if(pass===1&&!s){const k=Math.min(n,maxStack(id));inv[i]={id,n:k};n-=k;}}
  refreshInv();return n;
}
function countItem(id){let c=0;for(const s of inv)if(s&&s.id===id)c+=s.n;return c;}
function takeItem(id,n){for(let i=35;i>=0&&n>0;i--){const s=inv[i];if(s&&s.id===id){const k=Math.min(n,s.n);s.n-=k;n-=k;if(!s.n)inv[i]=null;}}refreshInv();}
function useHeld(n=1){if(CREATIVE)return;const s=inv[sel];if(!s)return;s.n-=n;if(s.n<=0)inv[sel]=null;refreshInv();}
function replaceHeld(id){const s=inv[sel];if(!CREATIVE&&s&&s.n>1){s.n--;const left=addItem(id,1);if(left)dropItem(id,1,eyePos.x,eyePos.y-0.3,eyePos.z,lookDir.clone().multiplyScalar(4));}else inv[sel]={id,n:1};refreshInv();}

// 핫바
const hotbarEl=document.getElementById('hotbar');const slots=[];
for(let i=0;i<9;i++){const s=document.createElement('div');s.className='slot';const cv=document.createElement('canvas');cv.width=cv.height=64;s.appendChild(cv);const n=document.createElement('span');n.textContent=i+1;s.appendChild(n);const c=document.createElement('b');s.appendChild(c);hotbarEl.appendChild(s);slots.push(s);}
function drawSlot(el,s){const cv=el.querySelector('canvas');drawIconTo(cv,s?s.id:0);el.querySelector('b').textContent=s&&s.n>1?s.n:'';}
function refreshInv(){slots.forEach((el,i)=>drawSlot(el,inv[i]));if(invOpen)drawInvUI();updateHand();}
const bnameEl=document.getElementById('bname');let nameT=0;
function showName(t){bnameEl.textContent=t;bnameEl.style.opacity=1;nameT=1.6;}
function select(i){sel=i;slots.forEach((s,k)=>s.classList.toggle('on',k===i));const h=held();showName(h?nameOf(h.id):'빈손');updateHand();}

// ================= 만들기 =================
const PL=[B.PLANKS,B.BIRCH_PLANKS];
const RECIPES=[
  {out:[B.PLANKS,4],pat:['L'],key:{L:B.LOG}},
  {out:[B.BIRCH_PLANKS,4],pat:['L'],key:{L:B.BIRCH}},
  {out:[I.STICK,4],pat:['P','P'],key:{P:PL}},
  {out:[B.TABLE,1],pat:['PP','PP'],key:{P:PL}},
  {out:[B.TORCH,4],pat:['C','S'],key:{C:I.COAL,S:I.STICK}},
  {out:[I.FRAME,1],pat:['SSS','SPS','SSS'],key:{S:I.STICK,P:PL},big:1},
  {out:[I.BUCKET,1],pat:['I I',' I '],key:{I:I.IRON},big:1},
  {out:[B.STONE_BRICK,4],pat:['SS','SS'],key:{S:B.STONE}},
  {out:[B.SANDSTONE,1],pat:['SS','SS'],key:{S:B.SAND}},
  {out:[B.GLASS,2],pat:['S','C'],key:{S:B.SAND,C:I.COAL}},
  {out:[B.BRICK,4],pat:['DG','GD'],key:{D:B.DIRT,G:B.GRAVEL}},
  {out:[B.MOSSY,2],pat:['CL'],key:{C:B.COBBLE,L:[B.LEAVES,B.BIRCH_LEAVES]}},
  {out:[B.BOOKSHELF,1],pat:['PPP','SSS','PPP'],key:{P:PL,S:I.STICK},big:1},
  {out:[B.WOOL,1],pat:['FF','FF'],key:{F:I.FEATHER}},
  {out:[B.STONE,1],pat:['CC','CC'],key:{C:B.COBBLE}},
  {out:[B.IRON_BLOCK,1],pat:['III','III','III'],key:{I:I.IRON},big:1},
  {out:[B.GOLD_BLOCK,1],pat:['III','III','III'],key:{I:I.GOLD},big:1},
  {out:[B.GEM_BLOCK,1],pat:['III','III','III'],key:{I:I.GEM},big:1},
  {out:[I.IRON,9],pat:['B'],key:{B:B.IRON_BLOCK}},
  {out:[I.GOLD,9],pat:['B'],key:{B:B.GOLD_BLOCK}},
  {out:[I.GEM,9],pat:['B'],key:{B:B.GEM_BLOCK}},
];
const keyOk=(k,id)=>Array.isArray(k)?k.includes(id):k===id;
function matchRecipe(grid,size){
  let minX=9,minY=9,maxX=-1,maxY=-1;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(grid[y*size+x]){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
  if(maxX<0)return null;const w=maxX-minX+1,h=maxY-minY+1;
  for(const r of RECIPES){if(r.pat.length!==h||r.pat[0].length!==w)continue;let ok=true;
    for(let y=0;y<h&&ok;y++)for(let x=0;x<w&&ok;x++){const ch=r.pat[y][x],s=grid[(y+minY)*size+x+minX];
      if(ch===' '){if(s)ok=false;}else if(!s||!keyOk(r.key[ch],s.id))ok=false;}
    if(ok)return r;}
  return null;
}

// ================= 가방 화면 =================
const invEl=document.getElementById('inv'),craftEl=document.getElementById('craft'),resultEl=document.getElementById('result'),mainEl=document.getElementById('main'),hbarEl=document.getElementById('hbar'),recEl=document.getElementById('recipes'),palEl=document.getElementById('palette'),curEl=document.getElementById('cursor'),tipEl=document.getElementById('tip');
document.getElementById('palwrap').style.display=CREATIVE?'block':'none';
let invOpen=false,craftSize=2;const craft=new Array(9).fill(null);let cursor=null;
function mkSlot(parent){const s=document.createElement('div');s.className='slot';const cv=document.createElement('canvas');cv.width=cv.height=64;s.appendChild(cv);const b=document.createElement('b');s.appendChild(b);parent.appendChild(s);return s;}
const mainSlots=[],hbSlots=[];for(let i=9;i<36;i++)mainSlots.push(mkSlot(mainEl));for(let i=0;i<9;i++)hbSlots.push(mkSlot(hbarEl));
let craftSlots=[];
function setupCraft(size){craftSize=size;craftEl.innerHTML='';craftEl.style.gridTemplateColumns=`repeat(${size},56px)`;craftSlots=[];for(let i=0;i<size*size;i++)craftSlots.push(mkSlot(craftEl));
  craftSlots.forEach((el,i)=>bindSlot(el,()=>craft[i],v=>craft[i]=v));}
resultEl.innerHTML='<canvas width="64" height="64"></canvas><b></b>';
// 칸 누르기 (왼쪽: 집기/놓기, 오른쪽: 반 집기/하나 놓기, Shift: 옮기기)
function bindSlot(el,get,set,idx){
  el.onmousedown=e=>{e.preventDefault();let s=get();
    if(e.shiftKey&&s&&idx!==undefined){const target=idx<9?[9,36]:[0,9];let n=s.n;
      for(let pass=0;pass<2&&n>0;pass++)for(let i=target[0];i<target[1]&&n>0;i++){const t=inv[i];
        if(pass===0&&t&&t.id===s.id&&t.n<maxStack(s.id)){const k=Math.min(n,maxStack(s.id)-t.n);t.n+=k;n-=k;}
        if(pass===1&&!t){inv[i]={id:s.id,n};n=0;}}
      set(n?{id:s.id,n}:null);}
    else if(e.shiftKey&&s){const left=addItem(s.id,s.n);set(left?{id:s.id,n:left}:null);}
    else if(e.button===2){
      if(!cursor&&s){const k=Math.ceil(s.n/2);cursor={id:s.id,n:k};s.n-=k;if(!s.n)set(null);}
      else if(cursor&&(!s||(s.id===cursor.id&&s.n<maxStack(s.id)))){if(!s)set({id:cursor.id,n:1});else s.n++;cursor.n--;if(!cursor.n)cursor=null;}
    }else{
      if(cursor&&s&&s.id===cursor.id){const k=Math.min(cursor.n,maxStack(s.id)-s.n);s.n+=k;cursor.n-=k;if(!cursor.n)cursor=null;}
      else{set(cursor);cursor=s;}
    }
    clickSound();refreshInv();};
  el.onmouseenter=()=>{const s=get();if(s){tipEl.textContent=nameOf(s.id);tipEl.style.display='block';}};
  el.onmouseleave=()=>{tipEl.style.display='none';};
}
mainSlots.forEach((el,k)=>bindSlot(el,()=>inv[k+9],v=>inv[k+9]=v,k+9));
hbSlots.forEach((el,k)=>bindSlot(el,()=>inv[k],v=>inv[k]=v,k));
resultEl.onmousedown=e=>{e.preventDefault();const r=matchRecipe(craft,craftSize);if(!r)return;
  const doOne=()=>{for(let i=0;i<craftSize*craftSize;i++)if(craft[i]){craft[i].n--;if(!craft[i].n)craft[i]=null;}};
  if(e.shiftKey){let guard=64;while(guard--&&matchRecipe(craft,craftSize)===r){const left=addItem(r.out[0],r.out[1]);doOne();if(left){dropItem(r.out[0],left,player.pos.x,player.pos.y+1,player.pos.z);break;}}}
  else{if(cursor&&(cursor.id!==r.out[0]||cursor.n+r.out[1]>maxStack(r.out[0])))return;
    if(cursor)cursor.n+=r.out[1];else cursor={id:r.out[0],n:r.out[1]};doOne();}
  blip(880,0.08);refreshInv();};
// 만드는 법 목록: 누르면 재료를 자동으로 칸에 놓음
function returnCraft(){for(let i=0;i<9;i++)if(craft[i]){const left=addItem(craft[i].id,craft[i].n);if(left)dropItem(craft[i].id,left,player.pos.x,player.pos.y+1,player.pos.z);craft[i]=null;}}
function canMake(r){const need=new Map();for(const row of r.pat)for(const ch of row)if(ch!==' ')need.set(ch,(need.get(ch)||0)+1);
  for(const [ch,n] of need){const k=r.key[ch];const ids=Array.isArray(k)?k:[k];let have=0;for(const id of ids)have+=countItem(id)+craft.reduce((a,s)=>a+(s&&s.id===id?s.n:0),0);if(have<n)return false;}return true;}
function autoFill(r){if(r.big&&craftSize<3){showName('제작대에서 만들 수 있어요');return;}
  if(!canMake(r)){blip(160,0.12);return;}
  returnCraft();
  r.pat.forEach((row,y)=>[...row].forEach((ch,x)=>{if(ch===' ')return;const k=r.key[ch];const ids=Array.isArray(k)?k:[k];const id=ids.find(i=>countItem(i)>0);takeItem(id,1);craft[y*craftSize+x]={id,n:1};}));
  clickSound();refreshInv();}
function drawRecipes(){recEl.innerHTML='<h3>만드는 법</h3>';
  for(const r of RECIPES){const d=document.createElement('div');const ok=canMake(r)&&(!r.big||craftSize>=3);d.className='r'+(ok?'':' no');
    const cv=document.createElement('canvas');cv.width=cv.height=64;drawIconTo(cv,r.out[0]);d.appendChild(cv);
    const ings=new Map();for(const row of r.pat)for(const ch of row)if(ch!==' ')ings.set(ch,(ings.get(ch)||0)+1);
    const txt=[...ings].map(([ch,n])=>{const k=r.key[ch];return nameOf(Array.isArray(k)?k[0]:k)+' '+n;}).join(', ');
    const t=document.createElement('div');t.innerHTML=`${nameOf(r.out[0])}${r.out[1]>1?' ×'+r.out[1]:''}<small>${txt}${r.big?' · 제작대':''}</small>`;d.appendChild(t);
    d.onclick=()=>autoFill(r);recEl.appendChild(d);}}
if(CREATIVE)for(const id of ALL_IDS){const el=mkSlot(palEl);drawIconTo(el.querySelector('canvas'),id);
  el.onmousedown=e=>{e.preventDefault();cursor={id,n:e.button===2?1:maxStack(id)};clickSound();refreshInv();};
  el.onmouseenter=()=>{tipEl.textContent=nameOf(id);tipEl.style.display='block';};el.onmouseleave=()=>{tipEl.style.display='none';};}
function drawInvUI(){
  mainSlots.forEach((el,k)=>drawSlot(el,inv[k+9]));hbSlots.forEach((el,k)=>drawSlot(el,inv[k]));craftSlots.forEach((el,i)=>drawSlot(el,craft[i]));
  const r=matchRecipe(craft,craftSize);drawSlot(resultEl,r?{id:r.out[0],n:r.out[1]}:null);
  curEl.style.display=cursor?'block':'none';if(cursor)drawSlot(curEl,cursor);
  drawRecipes();
}
function openInv(size){if(invOpen||dead)return;invOpen=true;setupCraft(size);document.getElementById('invtitle').textContent=size===3?'제작대':'가방';invEl.style.display='flex';menu.style.display='none';document.exitPointerLock();refreshInv();fitInv();}
function fitInv(){const p=document.getElementById('invp');p.style.transform='';const k=Math.min(1,innerHeight*0.96/p.offsetHeight,innerWidth*0.98/p.offsetWidth);p.style.transform=`scale(${k})`;}
addEventListener('resize',()=>{if(invOpen)fitInv();});
function closeInv(relock){if(!invOpen)return;invOpen=false;returnCraft();if(cursor){const left=addItem(cursor.id,cursor.n);if(left)dropItem(cursor.id,left,player.pos.x,player.pos.y+1,player.pos.z);cursor=null;}
  invEl.style.display='none';curEl.style.display='none';tipEl.style.display='none';refreshInv();if(relock)canvas.requestPointerLock();else menu.style.display='flex';}
addEventListener('mousemove',e=>{curEl.style.left=(e.clientX-28)+'px';curEl.style.top=(e.clientY-28)+'px';tipEl.style.left=(e.clientX+16)+'px';tipEl.style.top=(e.clientY+12)+'px';});
invEl.addEventListener('mousedown',e=>{if(e.target===invEl&&cursor){dropItem(cursor.id,cursor.n,eyePos.x,eyePos.y-0.3,eyePos.z,lookDir.clone().multiplyScalar(5));cursor=null;refreshInv();}});

// ================= 입력 =================
const keys={};let locked=false,timeSpeed=1;let lastSpace=0,lastW=0,sprintTap=false;
addEventListener('keydown',e=>{
  if(e.code==='KeyE'&&!e.repeat){if(invOpen){closeInv(true);return;}if(locked){openInv(2);return;}}
  if(e.code==='Escape'&&invOpen){closeInv(false);return;}
  if(invOpen){if(e.code.startsWith('Digit')){/* 가방에서 숫자: 무시 */}return;}
  keys[e.code]=true;
  if(e.code.startsWith('Digit')){const n=+e.code.slice(5);if(n>=1&&n<=9)select(n-1);}
  if(e.code==='Space'&&locked&&!e.repeat){const now=performance.now();if(now-lastSpace<300){player.fly=!player.fly;player.vel.y=0;showName(player.fly?'날기 켜짐':'날기 꺼짐');lastSpace=0;}else lastSpace=now;}
  if(e.code==='KeyW'&&!e.repeat){const now=performance.now();if(now-lastW<300)sprintTap=true;lastW=now;}
  if(e.code==='KeyT')timeSpeed=40;
  if(e.code==='KeyR'&&locked&&!e.repeat)cycleWeather();
  if(e.code==='KeyQ'&&locked&&!e.repeat){const s=held();if(s){dropItem(s.id,1,eyePos.x,eyePos.y-0.3,eyePos.z,lookDir.clone().multiplyScalar(5).add(new THREE.Vector3(0,1.5,0)),1.2);s.n--;if(!s.n)inv[sel]=null;refreshInv();}}
  if(e.code==='F5'&&locked){e.preventDefault();viewMode=(viewMode+1)%3;showName(['1인칭','3인칭 (뒤에서)','3인칭 (앞에서)'][viewMode]);}
  if(['Space','ControlLeft','KeyW','KeyS','KeyQ'].includes(e.code)&&locked)e.preventDefault();
});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='KeyT')timeSpeed=1;if(e.code==='KeyW')sprintTap=false;});
addEventListener('mousemove',e=>{if(!locked)return;player.yaw-=e.movementX*0.0022;player.pitch=Math.max(-1.55,Math.min(1.55,player.pitch-e.movementY*0.0022));});
addEventListener('wheel',e=>{if(locked)select((sel+(e.deltaY>0?1:8))%9);});
addEventListener('contextmenu',e=>e.preventDefault());
let mouseHeld=-1,mouseTimer=0;
addEventListener('mousedown',e=>{if(!locked)return;mouseHeld=e.button;mouseTimer=0;act(e.button);});
addEventListener('mouseup',()=>{mouseHeld=-1;});
const menu=document.getElementById('menu');
document.getElementById('play').onclick=()=>{canvas.requestPointerLock();ensureAudio();};
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===canvas;menu.style.display=locked||dead||invOpen?'none':'flex';if(!locked){document.getElementById('play').textContent='계속하기';doSave();mouseHeld=-1;for(const k in keys)keys[k]=false;}});
document.querySelectorAll('[data-rd]').forEach(b=>{b.onclick=()=>{RD=+b.dataset.rd;buildOffsets();applyRD();doSave();};});
function applyRD(){document.querySelectorAll('[data-rd]').forEach(b=>b.classList.toggle('on',+b.dataset.rd===RD));cloudUni.fadeR.value=Math.max(220,RD*16*1.6);}
applyRD();
let newCreative=CREATIVE;const modeBtn=document.getElementById('modebtn');
const showMode=()=>modeBtn.textContent=newCreative?'자유 모드':'모험 모드';showMode();
modeBtn.onclick=()=>{newCreative=!newCreative;showMode();};
function newWorld(flat){if(confirm(`지금 세계를 지우고 새 ${flat?'평지':'자연'} 세계를 ${newCreative?'자유':'모험'} 모드로 만들까요?`)){localStorage.setItem(SAVE_KEY,JSON.stringify({flat,creative:newCreative,rd:RD}));noSave=true;location.reload();}}
document.getElementById('newworld').onclick=()=>newWorld(false);
document.getElementById('newflat').onclick=()=>newWorld(true);
document.querySelector('#panel .sub').textContent=(FLAT?'끝없이 펼쳐진 평평한 세상':'끝없이 펼쳐진 네모난 세상')+' · '+(CREATIVE?'자유 모드':'모험 모드');

// ================= 소리 =================
let actxA=null;
function ensureAudio(){if(!actxA)try{actxA=new AudioContext();}catch(e){}}
function noiseSound(len,type,freq,vol,curve=3){if(!actxA)return;const t=actxA.currentTime;const buf=actxA.createBuffer(1,Math.floor(actxA.sampleRate*len),actxA.sampleRate);const d=buf.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,curve);
  const src=actxA.createBufferSource();src.buffer=buf;const f=actxA.createBiquadFilter();f.type=type;f.frequency.value=freq;const gn=actxA.createGain();gn.gain.setValueAtTime(vol,t);
  src.connect(f);f.connect(gn);gn.connect(actxA.destination);src.start();}
function sound(kind){noiseSound(0.12,kind==='glass'?'highpass':'lowpass',{stone:900,wood:600,grass:1600,glass:3000,soft:1200}[kind]||900,0.35,kind==='glass'?1:3);}
const soundOf=b=>[B.STONE,B.COBBLE,B.BRICK,B.COAL,B.IRON_ORE,B.GOLD_ORE,B.GEM_ORE,B.STONE_BRICK,B.MOSSY,B.SANDSTONE,B.OBSIDIAN,B.BEDROCK,B.IRON_BLOCK,B.GOLD_BLOCK,B.GEM_BLOCK].includes(b)?'stone':[B.LOG,B.PLANKS,B.BIRCH,B.BIRCH_PLANKS,B.BOOKSHELF,B.TABLE,B.PUMPKIN,B.TORCH].includes(b)?'wood':[B.GLASS,B.ICE].includes(b)?'glass':[B.SAND,B.GRAVEL,B.SNOW,B.WOOL].includes(b)?'soft':'grass';
function blip(f,len=0.15,type='square',vol=0.08){if(!actxA)return;const t=actxA.currentTime,o=actxA.createOscillator(),g=actxA.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*0.55,t+len);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+len);o.connect(g);g.connect(actxA.destination);o.start();o.stop(t+len);}
const clickSound=()=>blip(1200,0.04,'square',0.03);
const popSound=()=>blip(900+Math.random()*500,0.07,'sine',0.12);

// ================= 겨냥 =================
function raycast(o,dir,maxD,fluids){
  let x=Math.floor(o.x),y=Math.floor(o.y),z=Math.floor(o.z);
  const sx=Math.sign(dir.x),sy=Math.sign(dir.y),sz=Math.sign(dir.z);
  const tdx=sx?Math.abs(1/dir.x):Infinity,tdy=sy?Math.abs(1/dir.y):Infinity,tdz=sz?Math.abs(1/dir.z):Infinity;
  let tx=sx>0?(x+1-o.x)*tdx:sx<0?(o.x-x)*tdx:Infinity,ty=sy>0?(y+1-o.y)*tdy:sy<0?(o.y-y)*tdy:Infinity,tz=sz>0?(z+1-o.z)*tdz:sz<0?(o.z-z)*tdz:Infinity;
  let face=[0,0,0],t=0;
  while(t<=maxD){const b=getBlock(x,y,z);
    if(b&&(!BL[b].fluid||(fluids&&BL[b].lvl>=8)))return{x,y,z,b,face,t};
    if(tx<ty&&tx<tz){x+=sx;t=tx;tx+=tdx;face=[-sx,0,0];}else if(ty<tz){y+=sy;t=ty;ty+=tdy;face=[0,-sy,0];}else{z+=sz;t=tz;tz+=tdz;face=[0,0,-sz];}}
  return null;
}
function rayBox(o,d,mn,mx,maxD){let t0=0,t1=maxD;const oo=[o.x,o.y,o.z],dd=[d.x,d.y,d.z];
  for(let k=0;k<3;k++){if(Math.abs(dd[k])<1e-9){if(oo[k]<mn[k]||oo[k]>mx[k])return -1;continue;}
    let a=(mn[k]-oo[k])/dd[k],b=(mx[k]-oo[k])/dd[k];if(a>b)[a,b]=[b,a];t0=Math.max(t0,a);t1=Math.min(t1,b);if(t0>t1)return -1;}return t0;}
const hl=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.004,1.004,1.004)),new THREE.LineBasicMaterial({color:0x000000,transparent:true,opacity:0.55}));
scene.add(hl);let target=null;

// ================= 떨어진 아이템 =================
const drops=[];
const blockGeoCache={};
function blockGeo(id){if(blockGeoCache[id])return blockGeoCache[id];const bl=BL[id];const P=[],N=[],U=[],I2=[];
  for(const f of FACES){const t=f.d[1]===1?bl.t[0]:f.d[1]===-1?bl.t[2]:bl.t[1];const n0=P.length/3;
    for(const c of f.c){P.push(c[0]-0.5,c[1]-0.5,c[2]-0.5);N.push(...f.d);U.push(...tileUV(t,c[3],c[4]));}I2.push(n0,n0+1,n0+2,n0+2,n0+1,n0+3);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I2);
  return blockGeoCache[id]=g;}
const planeGeo=new THREE.PlaneGeometry(1,1);
const itemMatCache={};
function itemMat(id){return itemMatCache[id]||(itemMatCache[id]=new THREE.MeshLambertMaterial({map:itemTex(id),alphaTest:0.5,side:THREE.DoubleSide}));}
const blockItemMat=new THREE.MeshLambertMaterial({map:atlas,alphaTest:0.5});
function itemMesh(id){const flat=flatItem(id)||BL[id]?.fluid;const m=flat?new THREE.Mesh(planeGeo,itemMat(id)):new THREE.Mesh(blockGeo(id),blockItemMat);m.userData.flat=flat;m.castShadow=true;return m;}
function dropItem(id,n,x,y,z,vel,delay=0.5){
  const m=itemMesh(id);const g=new THREE.Group();g.add(m);const s=m.userData.flat?0.42:0.26;m.scale.setScalar(s);
  if(!m.userData.flat&&n>1){const m2=itemMesh(id);m2.scale.setScalar(s);m2.position.set(0.08,0.06,-0.06);g.add(m2);}
  g.position.set(x,y,z);scene.add(g);
  drops.push({id,n,g,pos:g.position,vel:vel?vel.clone():new THREE.Vector3((Math.random()-0.5)*2.5,3.2,(Math.random()-0.5)*2.5),age:0,delay,spin:Math.random()*6,ltT:0});
  if(drops.length>220){const d=drops.shift();scene.remove(d.g);}
}
function updateDrops(dt){
  for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.age+=dt;d.spin+=dt*1.6;
    const toP=new THREE.Vector3(player.pos.x-d.pos.x,player.pos.y+0.8-d.pos.y,player.pos.z-d.pos.z);const dist=toP.length();
    if(d.age>d.delay&&dist<2.2&&!dead){d.vel.addScaledVector(toP.normalize(),dt*40);d.vel.multiplyScalar(Math.pow(0.02,dt));
      if(dist<0.7){const left=addItem(d.id,d.n);if(left<d.n)popSound();if(!left){scene.remove(d.g);drops.splice(i,1);continue;}d.n=left;}}
    else d.vel.y-=18*dt;
    if(BL[getBlock(Math.floor(d.pos.x),Math.floor(d.pos.y),Math.floor(d.pos.z))].water){d.vel.y+=24*dt;d.vel.multiplyScalar(Math.pow(0.2,dt));}
    d.pos.addScaledVector(d.vel,dt);
    const bx=Math.floor(d.pos.x),by=Math.floor(d.pos.y-0.12),bz=Math.floor(d.pos.z);
    if(solidAt(bx,by,bz)){d.pos.y=by+1.12;d.vel.y=0;d.vel.x*=Math.pow(0.02,dt);d.vel.z*=Math.pow(0.02,dt);}
    if(solidAt(Math.floor(d.pos.x),Math.floor(d.pos.y),Math.floor(d.pos.z)))d.pos.y+=dt*4;
    d.g.children.forEach(c=>{c.position.y=Math.sin(d.age*2.5)*0.06+0.05;c.rotation.y=d.spin;});
    if(BL[getBlock(Math.floor(d.pos.x),Math.floor(d.pos.y),Math.floor(d.pos.z))].lava&&d.age>0.3){puffAt(d.pos.x,d.pos.y,d.pos.z,5);scene.remove(d.g);drops.splice(i,1);continue;}
    if(d.age>300||d.pos.y<-10){scene.remove(d.g);drops.splice(i,1);}
  }
}

// ================= 액자 =================
const frames=[];
const frameWood=new THREE.MeshLambertMaterial({color:0x8a5a30}),frameBack=new THREE.MeshLambertMaterial({color:0xd6c096});
function makeFrame(x,y,z,n,item,rot=0){
  const g=new THREE.Group();const th=0.06,S=0.8;
  const bar=(w,h,px,py)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,th),frameWood);m.position.set(px,py,0);m.castShadow=true;g.add(m);};
  bar(S,0.1,0,S/2-0.05);bar(S,0.1,0,-S/2+0.05);bar(0.1,S-0.2,S/2-0.05,0);bar(0.1,S-0.2,-S/2+0.05,0);
  const back=new THREE.Mesh(new THREE.BoxGeometry(S-0.2,S-0.2,th*0.5),frameBack);back.position.z=-th*0.25;g.add(back);
  const c=new THREE.Vector3(x+0.5,y+0.5,z+0.5).addScaledVector(new THREE.Vector3(...n),-0.465);
  g.position.copy(c);g.lookAt(c.clone().add(new THREE.Vector3(...n)));
  if(n[1]!==0){g.rotation.z=0;}
  scene.add(g);
  const f={x,y,z,n,item,rot,g,show:null};frames.push(f);setFrameItem(f,item);return f;
}
function setFrameItem(f,item){
  if(f.show){f.g.remove(f.show);f.show=null;}f.item=item;
  if(item){const m=new THREE.Mesh(planeGeo,new THREE.MeshLambertMaterial({map:iconTex(item),transparent:true,alphaTest:0.3}));m.scale.setScalar(0.62);m.position.z=0.045;m.rotation.z=-f.rot*Math.PI/4;f.g.add(m);f.show=m;}
  dirtySave=true;
}
function frameBox(f){const c=f.g.position,n=f.n;const e=[n[0]?0.05:0.4,n[1]?0.05:0.4,n[2]?0.05:0.4];return [[c.x-e[0],c.y-e[1],c.z-e[2]],[c.x+e[0],c.y+e[1],c.z+e[2]]];}
function frameRay(o,d,maxD){let best=null,bt=maxD;for(const f of frames){const [mn,mx]=frameBox(f);const t=rayBox(o,d,mn,mx,bt);if(t>=0&&t<bt){bt=t;best=f;}}return best?{f:best,t:bt}:null;}
function removeFrame(f,drop){const i=frames.indexOf(f);if(i>=0)frames.splice(i,1);scene.remove(f.g);
  if(drop){const c=f.g.position;if(f.item)dropItem(f.item,1,c.x,c.y,c.z);dropItem(I.FRAME,1,c.x,c.y,c.z);}dirtySave=true;}
if(save?.frames)for(const s of save.frames)makeFrame(s.x,s.y,s.z,s.n,s.item,s.rot||0);

// ================= 부수기·놓기·쓰기 =================
let lastHit=0;
function breakAt(x,y,z,b){
  setBlock(x,y,z,0);burst(x,y,z,b);sound(soundOf(b));
  if(!CREATIVE)for(const [id,n] of dropsOf(b))dropItem(id,n,x+0.5,y+0.4,z+0.5);
  // 붙어 있던 것들 떨어짐 (풀, 횃불, 액자)
  const above=getBlock(x,y+1,z);if(above&&(BL[above].cross||above===B.TORCH)){setBlock(x,y+1,z,0);if(!CREATIVE)for(const [id,n] of dropsOf(above))dropItem(id,n,x+0.5,y+1.3,z+0.5);}
  for(const [a,e,tid] of [[1,0,B.TORCH_W],[-1,0,B.TORCH_E],[0,1,B.TORCH_N],[0,-1,B.TORCH_S]])if(getBlock(x+a,y,z+e)===tid){setBlock(x+a,y,z+e,0);if(!CREATIVE)dropItem(B.TORCH,1,x+a+0.5,y+0.5,z+e+0.5);}
  for(const f of [...frames])if(f.x-f.n[0]===x&&f.y-f.n[1]===y&&f.z-f.n[2]===z)removeFrame(f,!CREATIVE);
}
function act(btn){
  const h=held();const hid=h?h.id:0;
  const eh=entityRay(eyePos,lookDir,4);const fh=frameRay(eyePos,lookDir,6);
  const tb=target?target.t:99,te=eh?eh.t:99,tf=fh?fh.t:99;
  if(btn===0){
    if(eh&&te<=tb&&te<=tf){hitMob(eh.e,ITEM[hid]?.dmg||4);swing();return;}
    if(fh&&tf<=tb){if(fh.f.item){const c=fh.f.g.position;dropItem(fh.f.item,1,c.x,c.y,c.z);setFrameItem(fh.f,null);}else removeFrame(fh.f,!CREATIVE);sound('wood');swing();return;}
    if(!target)return;const b=target.b;if(BL[b].unbreak&&!CREATIVE)return;
    breakAt(target.x,target.y,target.z,b);swing();
    return;
  }
  if(btn!==2)return;
  // 액자에 걸기 / 돌리기
  if(fh&&tf<=tb){const f=fh.f;if(!f.item&&h){setFrameItem(f,hid);useHeld();}else if(f.item){f.rot=(f.rot+1)%8;setFrameItem(f,f.item);}sound('wood');swing();return;}
  // 제작대 열기
  if(target&&target.b===B.TABLE&&!keys.ShiftLeft){openInv(3);return;}
  // 먹기
  if(ITEM[hid]?.food){if(hp<20){hp=Math.min(20,hp+ITEM[hid].food);drawHearts();useHeld();noiseSound(0.15,'lowpass',700,0.3,1);setTimeout(()=>noiseSound(0.15,'lowpass',600,0.3,1),180);showName(nameOf(hid)+' 냠냠');swing();}else showName('배가 불러요');return;}
  // 양동이
  if(hid===I.BUCKET){const t=raycast(eyePos,lookDir,6,true);if(t&&BL[t.b].fluid&&BL[t.b].lvl>=8){setBlock(t.x,t.y,t.z,0);replaceHeld(BL[t.b].water?I.WATER_BUCKET:I.LAVA_BUCKET);noiseSound(0.3,'lowpass',500,0.3,1);swing();}return;}
  if(hid===I.WATER_BUCKET||hid===I.LAVA_BUCKET){if(!target)return;const t=placeSpot();if(!t)return;
    setBlock(t[0],t[1],t[2],hid===I.WATER_BUCKET?B.WATER:B.LAVA);if(!CREATIVE)inv[sel]={id:I.BUCKET,n:1};refreshInv();noiseSound(0.3,'lowpass',400,0.3,1);swing();return;}
  // 액자 걸기
  if(hid===I.FRAME){if(!target||BL[target.b].cross||BL[target.b].torch)return;const n=target.face;const x=target.x+n[0],y=target.y+n[1],z=target.z+n[2];
    if(getBlock(x,y,z)&&!BL[getBlock(x,y,z)].cross)return;if(frames.some(f=>f.x===x&&f.y===y&&f.z===z&&f.n.join()===n.join()))return;
    makeFrame(x,y,z,[...n],null);useHeld();sound('wood');swing();return;}
  if(!target||!h||!isBlock(hid))return;
  const t=placeSpot();if(!t)return;let id=hid;
  if(id===B.TORCH){const f=target.face;if(f[1]===-1)return;if(f[1]===0){id=f[0]===-1?B.TORCH_E:f[0]===1?B.TORCH_W:f[2]===-1?B.TORCH_S:B.TORCH_N;}
    const sup=getBlock(t[0]-f[0],t[1]-f[1],t[2]-f[2]);if(!BL[sup].solid||BL[sup].torch)return;}
  setBlock(t[0],t[1],t[2],id);sound(soundOf(id));swing();useHeld();
}
function placeSpot(){
  let px,py,pz;
  if(BL[target.b].cross){px=target.x;py=target.y;pz=target.z;}
  else{px=target.x+target.face[0];py=target.y+target.face[1];pz=target.z+target.face[2];}
  const cur=getBlock(px,py,pz);if(cur&&!BL[cur].fluid&&!BL[cur].cross)return null;
  const p=player.pos;
  if(px+1>p.x-PW&&px<p.x+PW&&py+1>p.y&&py<p.y+PH&&pz+1>p.z-PW&&pz<p.z+PW)return null;
  for(const e of ents)if(px+1>e.pos.x-e.w&&px<e.pos.x+e.w&&py+1>e.pos.y&&py<e.pos.y+e.h&&pz+1>e.pos.z-e.w&&pz<e.pos.z+e.w)return null;
  if(frames.some(f=>f.x===px&&f.y===py&&f.z===pz))return null;
  return [px,py,pz];
}

// 부서지는 조각·연기
const parts=[];const partGeo=new THREE.BoxGeometry(0.11,0.11,0.11);const colorCache={};
function burst(x,y,z,b){const t=BL[b].t[1];const mat=colorCache[t]||(colorCache[t]=new THREE.MeshLambertMaterial({color:tileColor(t)}));
  for(let i=0;i<14;i++){const m=new THREE.Mesh(partGeo,mat);m.position.set(x+0.2+Math.random()*0.6,y+0.2+Math.random()*0.6,z+0.2+Math.random()*0.6);
    m.userData={v:new THREE.Vector3((Math.random()-0.5)*3,Math.random()*3+1,(Math.random()-0.5)*3),life:0.6+Math.random()*0.6};m.castShadow=true;scene.add(m);parts.push(m);}}
const puffMat=new THREE.MeshLambertMaterial({color:0xdddddd}),smokeMat=new THREE.MeshLambertMaterial({color:0x555555});
function puffAt(x,y,z,n=10,mat=puffMat,up=1){for(let k=0;k<n;k++){const m=new THREE.Mesh(partGeo,mat);m.position.set(x+(Math.random()-0.5)*0.6,y+(Math.random()-0.5)*0.6,z+(Math.random()-0.5)*0.6);m.scale.setScalar(1.6);
  m.userData={v:new THREE.Vector3((Math.random()-0.5)*1.5,(Math.random()*2+0.5)*up,(Math.random()-0.5)*1.5),life:0.5+Math.random()*0.5,float:1};scene.add(m);parts.push(m);}}
function updateParts(dt){for(let i=parts.length-1;i>=0;i--){const m=parts[i],u=m.userData;u.life-=dt;if(!u.float)u.v.y-=18*dt;m.position.addScaledVector(u.v,dt);
  if(!u.float&&solidAt(Math.floor(m.position.x),Math.floor(m.position.y-0.05),Math.floor(m.position.z))){m.position.y=Math.floor(m.position.y-0.05)+1.055;u.v.set(u.v.x*0.6,0,u.v.z*0.6);}
  m.scale.setScalar(Math.min(u.float?1.6:1,u.life*3));if(u.life<=0){scene.remove(m);parts.splice(i,1);}}}

// ================= 손에 든 것 =================
const handScene=new THREE.Scene();const handCam=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,0.01,10);
const handAmb=new THREE.HemisphereLight(0xffffff,0x555555,1.2);handScene.add(handAmb);
const handDir=new THREE.DirectionalLight(0xffffff,1.6);handDir.position.set(-1,2,1.5);handScene.add(handDir);
const handMat=new THREE.MeshLambertMaterial({map:atlas,alphaTest:0.5,side:THREE.DoubleSide});
const hand=new THREE.Mesh(new THREE.BufferGeometry(),handMat);handScene.add(hand);
const armMat=new THREE.MeshLambertMaterial({color:0xe8b48c}),sleeveMat=new THREE.MeshLambertMaterial({color:0x2f8f83});
const fpArm=new THREE.Group();{const a=new THREE.Mesh(new THREE.BoxGeometry(0.22,0.22,0.7),sleeveMat);a.position.z=0.2;fpArm.add(a);const h2=new THREE.Mesh(new THREE.BoxGeometry(0.2,0.2,0.22),armMat);h2.position.z=-0.25;fpArm.add(h2);}
handScene.add(fpArm);
let heldFlat=false;
function updateHand(){const h=held();const id=h?h.id:0;
  hand.visible=!!id;fpArm.visible=!id;
  if(id){heldFlat=flatItem(id)||!!BL[id]?.fluid;if(heldFlat){hand.geometry=planeGeo;hand.material=itemMat(id);}else{hand.geometry=blockGeo(id);hand.material=handMat;}}
  if(ME.held){ME.held.visible=!!id;if(id){ME.held.geometry=hand.geometry;ME.held.material=hand.material;ME.held.scale.setScalar(heldFlat?0.5:0.28);ME.held.rotation.set(heldFlat?-0.6:0,heldFlat?Math.PI/2:0,heldFlat?Math.PI/4:0);}}
}
let swingT=0;function swing(){swingT=1;}

// ================= 캐릭터 (탐험가 '모루') =================
let viewMode=0;
const ME={};
{
  const S=0.9/16;
  const lam=c=>new THREE.MeshLambertMaterial({color:c});
  const pixTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g);const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshLambertMaterial({map:t});};
  const box=(w,h,d,mat,x,y,z,parent)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w*S,h*S,d*S),mat);m.position.set(x*S,y*S,z*S);m.castShadow=true;parent.add(m);return m;};
  const skin='#e8b48c',hair='#5a3a22',coat='#2f8f83',coatD='#24706a',pants='#33415e',boot='#6b4428',scarf='#e8a23a';
  const g=new THREE.Group();
  const face=pixTex(8,8,c=>{c.fillStyle=skin;c.fillRect(0,0,8,8);c.fillStyle=hair;c.fillRect(0,0,8,2);c.fillRect(0,2,1,2);c.fillRect(7,2,1,2);c.fillRect(5,2,2,1);
    c.fillStyle='#fff';c.fillRect(1,4,2,1);c.fillRect(5,4,2,1);c.fillStyle='#2b4a7a';c.fillRect(2,4,1,1);c.fillRect(5,4,1,1);
    c.fillStyle='#c98a68';c.fillRect(3,5,2,1);c.fillStyle='#8a4a3a';c.fillRect(3,6,2,1);c.fillStyle='#f0a0a0';c.fillRect(1,5,1,1);c.fillRect(6,5,1,1);});
  const side=pixTex(8,8,c=>{c.fillStyle=skin;c.fillRect(0,0,8,8);c.fillStyle=hair;c.fillRect(0,0,8,3);c.fillRect(0,3,5,2);c.fillRect(0,5,3,1);});
  const sideL=pixTex(8,8,c=>{c.fillStyle=skin;c.fillRect(0,0,8,8);c.fillStyle=hair;c.fillRect(0,0,8,3);c.fillRect(3,3,5,2);c.fillRect(5,5,3,1);});
  const back=pixTex(8,8,c=>{c.fillStyle=hair;c.fillRect(0,0,8,7);c.fillStyle='#4a2f1b';c.fillRect(1,2,1,4);c.fillRect(5,1,1,5);});
  const top=lam(hair),hm=lam(skin);
  ME.headPivot=new THREE.Group();ME.headPivot.position.y=24*S;g.add(ME.headPivot);
  const head=new THREE.Mesh(new THREE.BoxGeometry(8*S,8*S,8*S),[side,sideL,top,hm,back,face]);head.position.y=4*S;head.castShadow=true;ME.headPivot.add(head);
  box(8,12,4,lam(coat),0,18,0,g);
  box(8.6,2.4,4.6,lam(scarf),0,23,0,g);
  box(2.6,5,1,lam(scarf),2,19.5,-2.3,g);
  box(8.2,1,4.2,lam('#5b3a24'),0,13,0,g);
  box(2,1.4,4.4,lam('#d9b25a'),0,13,0,g);
  box(6,7,2.4,lam('#a8663a'),0,18,3.2,g);box(6.2,2,2.6,lam('#8c5230'),0,20.6,3.2,g);
  const limb=(x,y,parts)=>{const p=new THREE.Group();p.position.set(x*S,y*S,0);g.add(p);for(const [h,c,yy] of parts)box(4,h,4,lam(c),0,yy,0,p);return p;};
  ME.armR=limb(6,22,[[8,coat,-4],[1,coatD,-8.5],[3,skin,-10.5]]);
  ME.armL=limb(-6,22,[[8,coat,-4],[1,coatD,-8.5],[3,skin,-10.5]]);
  ME.legR=limb(2,12,[[8,pants,-4],[4,boot,-10]]);
  ME.legL=limb(-2,12,[[8,pants,-4],[4,boot,-10]]);
  ME.held=new THREE.Mesh(planeGeo,handMat);ME.held.scale.setScalar(0.28);ME.held.position.set(0,-11*S,-2.5*S);ME.held.castShadow=true;ME.armR.add(ME.held);
  g.visible=false;scene.add(g);ME.root=g;ME.bodyYaw=0;
  ME.mats=[];g.traverse(o=>{if(o.isMesh&&o!==ME.held){const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms)if(!ME.mats.includes(m)){m.userData.base=m.color.clone();ME.mats.push(m);}}});
}
const camRay=new THREE.Vector3();
function placeCamera(eye,dir){
  if(viewMode===0){camera.position.copy(eye);camera.rotation.set(player.pitch,player.yaw,0,'YXZ');return;}
  const sign=viewMode===1?-1:1;let d=4;
  for(let t=0.2;t<=4;t+=0.1){camRay.copy(eye).addScaledVector(dir,sign*t);const b=getBlock(Math.floor(camRay.x),Math.floor(camRay.y),Math.floor(camRay.z));if(b&&(BL[b].opaque||BL[b].leaves||BL[b].glass)){d=Math.max(0.3,t-0.3);break;}}
  camera.position.copy(eye).addScaledVector(dir,sign*d);
  if(viewMode===1)camera.rotation.set(player.pitch,player.yaw,0,'YXZ');else camera.lookAt(eye);
}
function updateCharacter(dt,hs,sw){
  const r=ME.root;r.visible=viewMode!==0;if(!r.visible)return;
  r.position.copy(player.pos);
  let diff=player.yaw-ME.bodyYaw;diff=Math.atan2(Math.sin(diff),Math.cos(diff));
  if(hs>0.5)ME.bodyYaw+=diff*Math.min(1,dt*10);else if(Math.abs(diff)>0.8)ME.bodyYaw+=(diff-Math.sign(diff)*0.8);
  r.rotation.y=ME.bodyYaw;
  let hd=player.yaw-ME.bodyYaw;hd=Math.atan2(Math.sin(hd),Math.cos(hd));
  ME.headPivot.rotation.set(player.pitch,hd,0,'YXZ');
  const amp=player.fly?0.15:Math.min(1,hs/4.3)*(player.onGround?0.9:0.35);
  const s=Math.sin(walkT)*amp;
  ME.legR.rotation.x=s;ME.legL.rotation.x=-s;ME.armL.rotation.x=-s*0.9;
  ME.armR.rotation.x=s*0.9+sw*1.4+0.25;ME.armR.rotation.z=sw*0.2;
}
