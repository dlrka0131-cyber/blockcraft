
// ================= 동물과 도깨비 =================
const ents=[];
const MOB={
  sheep:{name:'양',hp:8,w:0.42,h:1.2,speed:1.3,jump:7.2,drops:()=>[[B.WOOL,1+(Math.random()<0.4?1:0)]]},
  pig:{name:'돼지',hp:10,w:0.42,h:0.9,speed:1.3,jump:7.2,drops:()=>[[I.PORK,1+(Math.random()<0.5?1:0)]]},
  chicken:{name:'닭',hp:4,w:0.2,h:0.7,speed:1.1,jump:7.2,drops:()=>[[I.CHICKEN,1],[I.FEATHER,Math.floor(Math.random()*3)]]},
  rabbit:{name:'토끼',hp:3,w:0.2,h:0.5,speed:2.4,jump:6.2,hop:1,drops:()=>[[I.RABBIT,1]]},
  duck:{name:'오리',hp:4,w:0.22,h:0.7,speed:1.1,jump:7.2,swim:1,drops:()=>[[I.FEATHER,1+Math.floor(Math.random()*2)],[I.CHICKEN,Math.random()<0.5?1:0]]},
  dokkaebi:{name:'도깨비',hp:18,w:0.3,h:1.95,speed:3.1,jump:7.6,hostile:true,dmg:3,drops:()=>[[I.CLUB,1],[I.HORN,Math.random()<0.25?1:0]]},
  wisp:{name:'도깨비불',hp:6,w:0.25,h:0.6,speed:3.4,jump:0,hostile:true,fly:1,dmg:2,drops:()=>[[I.WISP,1]]},
};
function buildMob(type){
  const S=1/16,root=new THREE.Group(),mats=[],legs=[],arms=[],wings=[],fires=[];
  const lam=c=>{const m=new THREE.MeshLambertMaterial({color:c});m.userData.base=m.color.clone();mats.push(m);return m;};
  const glow=c=>new THREE.MeshBasicMaterial({color:c});
  const box=(w,h,d,mat,x,y,z,parent)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w*S,h*S,d*S),mat);m.position.set(x*S,y*S,z*S);m.castShadow=true;parent.add(m);return m;};
  const pivot=(x,y,z,parent=root)=>{const g=new THREE.Group();g.position.set(x*S,y*S,z*S);parent.add(g);return g;};
  let head,core=null;
  if(type==='sheep'){
    const wool=lam('#ece8e0'),skin=lam('#d9c3a3'),dark=lam('#3a2a22');
    box(10,9,14,wool,0,13,1,root);
    head=pivot(0,15,-6);box(6,6,7,skin,0,0,-3,head);box(8,3,5,wool,0,3.5,-2,head);
    box(1.2,1.2,0.4,dark,-1.8,0.5,-6.6,head);box(1.2,1.2,0.4,dark,1.8,0.5,-6.6,head);box(2,1,0.4,lam('#c4a080'),0,-1.6,-6.6,head);
    box(2,1.5,1,skin,-3.6,1.2,-3,head);box(2,1.5,1,skin,3.6,1.2,-3,head);
    for(const [x,z] of [[-3,-4],[3,-4],[-3,5],[3,5]]){const l=pivot(x,9,z);box(3,4,3,wool,0,-1,0,l);box(2.6,5,2.6,skin,0,-5.5,0,l);legs.push(l);}
  }else if(type==='pig'){
    const pink=lam('#f2a7a6'),snout=lam('#de8b8f'),dark=lam('#2a1a1a'),white=lam('#ffffff');
    box(10,8,14,pink,0,9,1,root);
    head=pivot(0,10,-6);box(8,8,7,pink,0,0,-3,head);box(4,3,1.2,snout,0,-1,-7,head);
    box(0.8,1,0.3,dark,-0.9,-1,-7.7,head);box(0.8,1,0.3,dark,0.9,-1,-7.7,head);
    box(1.2,1.2,0.4,white,-2.4,1.6,-6.6,head);box(0.6,1.2,0.5,dark,-2.1,1.6,-6.7,head);box(1.2,1.2,0.4,white,2.4,1.6,-6.6,head);box(0.6,1.2,0.5,dark,2.1,1.6,-6.7,head);
    box(2.5,2.5,1,pink,-3,4.5,-3,head);box(2.5,2.5,1,pink,3,4.5,-3,head);
    for(const [x,z] of [[-3,-4],[3,-4],[-3,6],[3,6]]){const l=pivot(x,5,z);box(3.6,5,3.6,pink,0,-2.5,0,l);legs.push(l);}
    box(1,1,2,pink,0,11,8.5,root);
  }else if(type==='chicken'){
    const wh=lam('#f7f4ee'),beak=lam('#e8a23a'),red=lam('#d8352f'),leg=lam('#e0b040'),dark=lam('#1e1e1e');
    box(6,6,8,wh,0,7,0.5,root);box(2,2,2,wh,0,8,5,root);
    head=pivot(0,10,-3);box(4,6,3.5,wh,0,1,-0.5,head);box(4,2,2,beak,0,1.5,-3,head);box(2,2,1,red,0,-0.5,-2.5,head);
    box(0.8,0.8,0.3,dark,-1.5,2.5,-2.3,head);box(0.8,0.8,0.3,dark,1.5,2.5,-2.3,head);box(2,1.5,3,red,0,4.5,-0.5,head);
    for(const x of [-3.4,3.4]){const wg=pivot(x,9,0.5);box(1,4,6,wh,0,-2,0,wg);wings.push(wg);}
    for(const x of [-1.5,1.5]){const l=pivot(x,4,0.5);box(1,4,1,leg,0,-2,0,l);box(3,0.6,3,leg,0,-3.8,-0.6,l);legs.push(l);}
  }else if(type==='rabbit'){
    const fur=lam('#a07a58'),light=lam('#e8dcc8'),dark=lam('#2a1a14'),pink=lam('#e8a0a0');
    box(5,4,7,fur,0,3.5,0.5,root);box(2,2,2,light,0,4.5,4.2,root);
    head=pivot(0,5.5,-3);box(4,4,4,fur,0,1,-1.5,head);box(1.2,1.2,0.3,dark,-1.3,1.6,-3.6,head);box(1.2,1.2,0.3,dark,1.3,1.6,-3.6,head);box(1,0.8,0.3,pink,0,0.4,-3.6,head);
    box(1.2,5,1,fur,-0.9,5.5,-0.8,head);box(1.2,5,1,fur,0.9,5.5,-0.8,head);box(0.6,3.6,0.3,pink,-0.9,5.6,-1.35,head);box(0.6,3.6,0.3,pink,0.9,5.6,-1.35,head);
    for(const [x,z,hh] of [[-1.6,-2,2],[1.6,-2,2],[-1.8,3,2.5],[1.8,3,2.5]]){const l=pivot(x,2,z);box(1.4,hh,2.4,fur,0,-hh/2,-0.4,l);legs.push(l);}
  }else if(type==='duck'){
    const body=lam('#8a6a4a'),wh=lam('#e8e2d4'),green=lam('#1f7a4a'),beak=lam('#f0b030'),leg=lam('#f08a20'),dark=lam('#111111');
    box(6,5,9,body,0,5.5,0.5,root);box(6.2,1.2,9.2,wh,0,3.4,0.5,root);box(2,2,2,body,0,7,5.2,root);
    head=pivot(0,8,-3.5);box(3.6,4.4,3.6,green,0,1.5,-0.5,head);box(3,1.2,2.6,beak,0,0.6,-3,head);box(3.8,0.6,3.8,wh,0,-0.6,-0.5,head);
    box(0.7,0.7,0.3,dark,-1.5,2.3,-2.3,head);box(0.7,0.7,0.3,dark,1.5,2.3,-2.3,head);
    for(const x of [-3.3,3.3]){const wg=pivot(x,7.5,0.5);box(0.8,3.4,6.6,body,0,-1.7,0,wg);wings.push(wg);}
    for(const x of [-1.3,1.3]){const l=pivot(x,3,0.5);box(0.8,3,0.8,leg,0,-1.5,0,l);box(2.4,0.5,2.6,leg,0,-2.9,-0.6,l);legs.push(l);}
  }else if(type==='wisp'){
    core=new THREE.Mesh(new THREE.BoxGeometry(4*S,4*S,4*S),glow('#eafcff'));core.position.y=5*S;root.add(core);
    const blue=new THREE.Mesh(new THREE.BoxGeometry(6*S,6*S,6*S),new THREE.MeshBasicMaterial({color:0x4ab8ff,transparent:true,opacity:0.55}));blue.position.y=5*S;root.add(blue);
    for(let k=0;k<3;k++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:fireTex,color:0x66ccff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.set(0.5,0.7,1);s.position.set((k-1)*0.12,0.45+k*0.06,0);root.add(s);fires.push(s);}
    head=null;
  }else{ // 도깨비
    const skin=lam('#b8433c'),skinD=lam('#93302b'),hair=lam('#1c1716'),horn=lam('#efd98a'),cloth=lam('#e2a133'),stripe=lam('#3a2414'),club=lam('#7a5232'),stud=lam('#c9c3b5');
    const body=pivot(0,0,0);
    box(8,11,5,skin,0,19,0,body);box(8.4,4,5.4,cloth,0,12.5,0,body);
    for(const y of [11.5,13.5])box(8.6,0.8,5.6,stripe,0,y,0,body);
    box(4,2,0.6,skinD,-2,21,-2.6,body);box(4,2,0.6,skinD,2,21,-2.6,body);
    head=pivot(0,25,0);box(9,9,8,skin,0,4.5,0,head);box(10,3,9,hair,0,9,0.5,head);box(10,7,2,hair,0,5,4,head);
    box(2,4,2,horn,0,12.5,-1,head);box(1.2,2,1.2,horn,0,15,-1,head);
    box(2,1.4,0.4,glow('#ffe24a'),-2.2,5.5,-4.1,head);box(2,1.4,0.4,glow('#ffe24a'),2.2,5.5,-4.1,head);
    box(3,1,0.5,hair,-2.2,7,-4.2,head);box(3,1,0.5,hair,2.2,7,-4.2,head);
    box(5,1.2,0.5,lam('#5a1714'),0,2,-4.2,head);box(1,1.6,0.6,horn,-1.8,1.4,-4.4,head);box(1,1.6,0.6,horn,1.8,1.4,-4.4,head);
    for(const x of [-6,6]){const a=pivot(x,23.5,0);box(4,12,4,skin,0,-6,0,a);arms.push(a);}
    const c=pivot(0,-11,-1,arms[1]);box(2.4,2.4,13,club,0,0,-5,c);box(3.6,3.6,6,club,0,0,-10,c);for(const [x,y] of [[2,0],[-2,0],[0,2],[0,-2]])box(1,1,1,stud,x,y,-10,c);
    for(const x of [-2,2]){const l=pivot(x,12,0);box(4,10,4,skinD,0,-5,0,l);box(4.4,2,4.6,hair,0,-11,-0.3,l);legs.push(l);}
  }
  root.traverse(o=>{if(o.isMesh)o.castShadow=type!=='wisp';});
  return {root,mats,legs,arms,wings,head,core,fires};
}
function eCollides(p,w,h){
  for(let x=Math.floor(p.x-w);x<=Math.floor(p.x+w-1e-6);x++)for(let y=Math.floor(p.y);y<=Math.floor(p.y+h-1e-6);y++)for(let z=Math.floor(p.z-w);z<=Math.floor(p.z+w-1e-6);z++)if(solidAt(x,y,z))return true;
  return false;
}
function eMove(e,a,dv){const p=e.pos,old=p[a];p[a]+=dv;if(!eCollides(p,e.w,e.h))return false;
  if(a==='y'){if(dv<0){p.y=Math.floor(p.y)+1;e.onGround=true;}else p.y=Math.floor(p.y+e.h)-e.h-1e-4;}
  else{e.hitWall=true;if(dv>0)p[a]=Math.floor(p[a]+e.w)-e.w-1e-4;else p[a]=Math.floor(p[a]-e.w)+1+e.w+1e-4;}
  if(eCollides(p,e.w,e.h))p[a]=old;e.vel[a]=0;return true;}
function spawnMob(type,x,y,z){
  const d=MOB[type],m=buildMob(type);scene.add(m.root);
  const e={type,...d,...m,pos:new THREE.Vector3(x,y,z),vel:new THREE.Vector3(),yaw:Math.random()*6.28,goalYaw:0,moving:false,aiT:0,hurtT:-1,fleeT:0,atkCd:0,walkT:0,onGround:false,swingT:0,age:0,burnT:0,burnDmgT:0,ltT:0,fireG:null};
  e.goalYaw=e.yaw;ents.push(e);return e;
}
function removeMob(e,puff){const i=ents.indexOf(e);if(i>=0)ents.splice(i,1);scene.remove(e.root);
  e.root.traverse(o=>{if(o.isMesh)o.geometry.dispose();});
  if(puff)puffAt(e.pos.x,e.pos.y+e.h*0.5,e.pos.z,16);}
function killMob(e,byPlayer){
  if(e.dying)return;e.dying=true;
  setTimeout(()=>{removeMob(e,true);if(byPlayer)for(const [id,n] of e.drops())if(n>0)dropItem(id,n,e.pos.x,e.pos.y+0.5,e.pos.z);},180);
}
function topAt(x,z){for(let y=H-1;y>0;y--){const b=getBlock(x,y,z);if(b&&!BL[b].cross&&!BL[b].torch)return [y,b];}return [-1,0];}
function spawnOkLight(x,y,z){return blockLightAt(x+0.5,y+0.5,z+0.5)<0.35;}
function trySpawn(type,minD,maxD,count=1){
  const a=Math.random()*Math.PI*2,d=minD+Math.random()*(maxD-minD);
  const bx=Math.floor(player.pos.x+Math.cos(a)*d),bz=Math.floor(player.pos.z+Math.sin(a)*d);
  let n=0;const M=MOB[type];
  for(let i=0;i<count;i++){
    const x=bx+(i?Math.floor(Math.random()*5)-2:0),z=bz+(i?Math.floor(Math.random()*5)-2:0);
    const ch=getChunk(Math.floor(x/CS),Math.floor(z/CS));if(!ch||!ch.mesh)continue;
    const [y,b]=topAt(x,z);if(y<0)continue;
    if(M.hostile){if(BL[b].fluid||BL[b].leaves||b===B.GLASS||!spawnOkLight(x,y+1,z))continue;}
    else if(M.swim){if(!BL[b].water)continue;}
    else if(b!==B.GRASS&&!(type==='rabbit'&&b===B.SNOW))continue;
    const p=new THREE.Vector3(x+0.5,y+1+(M.fly?1.5:0),z+0.5);if(eCollides(p,M.w,M.h))continue;
    if(M.swim)p.y=y+0.6;
    spawnMob(type,p.x,p.y,p.z);n++;
  }
  return n;
}
// 동굴 안에 도깨비·도깨비불
function trySpawnCave(type){
  const a=Math.random()*Math.PI*2,d=14+Math.random()*20;
  const x=Math.floor(player.pos.x+Math.cos(a)*d),z=Math.floor(player.pos.z+Math.sin(a)*d);
  const ch=getChunk(Math.floor(x/CS),Math.floor(z/CS));if(!ch||!ch.mesh)return 0;
  const y0=Math.floor(player.pos.y)+Math.floor(Math.random()*24)-12;
  for(let y=Math.min(H-3,y0+6);y>Math.max(2,y0-8);y--){
    if(solidAt(x,y-1,z)&&!getBlock(x,y,z)&&!getBlock(x,y+1,z)){
      if(skyAt(x,y,z)>0.05||!spawnOkLight(x,y,z))return 0;
      spawnMob(type,x+0.5,y+(MOB[type].fly?0.8:0),z+0.5);return 1;}
  }
  return 0;
}
let spawnT=0;
const ANIMALS=['sheep','pig','chicken','rabbit'];
function underSky(x,y,z){for(let yy=Math.floor(y);yy<H;yy++){const b=getBlock(Math.floor(x),yy,Math.floor(z));if(b&&!BL[b].fluid)return false;}return true;}
function updateEntities(dt){
  spawnT-=dt;
  if(spawnT<=0){spawnT=1;
    const nA=ents.filter(e=>!e.hostile&&!e.friend).length,nH=ents.filter(e=>e.hostile).length;
    if(nA<16&&Math.random()<0.6)trySpawn(Math.random()<0.12?'duck':ANIMALS[Math.floor(Math.random()*4)],22,56,2+Math.floor(Math.random()*3));
    if(dayF<0.3&&nH<8&&Math.random()<0.5)trySpawn(Math.random()<0.25?'wisp':'dokkaebi',16,38,1);
    const caveH=ents.filter(e=>e.hostile&&e.cave).length;
    if(caveH<6&&Math.random()<0.45){const t=Math.random()<0.3?'wisp':'dokkaebi';if(trySpawnCave(t))ents[ents.length-1].cave=true;}
    for(const e of [...ents]){const dd=Math.hypot(e.pos.x-player.pos.x,e.pos.z-player.pos.z);
      if(!e.friend&&(dd>110||(e.cave&&dd>70)))removeMob(e,false);
      else if(e.type==='wisp'&&dayF>0.55&&underSky(e.pos.x,e.pos.y+0.5,e.pos.z)&&Math.random()<0.3)removeMob(e,true);
      else if(e.type==='dokkaebi'){ // 해가 뜨면 불이 붙음 (비가 오면 괜찮음)
        e.sunlit=dayF>0.55&&rainAmt<0.3&&!BL[getBlock(Math.floor(e.pos.x),Math.floor(e.pos.y+0.5),Math.floor(e.pos.z))].water&&underSky(e.pos.x,e.pos.y+e.h,e.pos.z);
        if(e.sunlit)e.burnT=Math.max(e.burnT,2);
      }}
  }
  for(const e of [...ents])updateMob(e,dt);
}
const fwdE=new THREE.Vector3();
function setOnFire(e,on){
  if(on&&!e.fireG){const g=new THREE.Group();for(let k=0;k<4;k++){const s=new THREE.Sprite(fireMat);const a=k/4*Math.PI*2;s.position.set(Math.cos(a)*e.w*0.9,e.h*(0.25+0.22*(k%2)),Math.sin(a)*e.w*0.9);s.scale.set(e.w*2.2,e.h*0.75,1);g.add(s);}
    const top=new THREE.Sprite(fireMat);top.position.y=e.h*0.75;top.scale.set(e.w*2.4,e.h*0.6,1);g.add(top);e.root.add(g);e.fireG=g;}
  if(!on&&e.fireG){e.root.remove(e.fireG);e.fireG=null;}
}
function updateMob(e,dt){
  const ch=getChunk(Math.floor(e.pos.x/CS),Math.floor(e.pos.z/CS));if(!ch||!ch.mesh){e.root.visible=false;return;}e.root.visible=true;
  if(e.dying){e.root.rotation.z=Math.min(Math.PI/2,(e.root.rotation.z||0)+dt*10);return;}
  e.age+=dt;e.aiT-=dt;e.atkCd-=dt;e.fleeT-=dt;e.hurtT-=dt;e.swingT=Math.max(0,e.swingT-dt*3);
  const inW=BL[getBlock(Math.floor(e.pos.x),Math.floor(e.pos.y+0.3),Math.floor(e.pos.z))].water;
  const inL=BL[getBlock(Math.floor(e.pos.x),Math.floor(e.pos.y+0.3),Math.floor(e.pos.z))].lava;
  if(inL)e.burnT=Math.max(e.burnT,4);
  if(inW||rainAmt>0.5&&e.burnT>0&&!e.sunlit&&underSky(e.pos.x,e.pos.y+e.h,e.pos.z))e.burnT=0;
  // 불 타기
  if(e.burnT>0&&e.hostile&&e.type!=='wisp'){e.burnT-=dt;e.burnDmgT-=dt;if(e.burnDmgT<=0){e.burnDmgT=0.8;e.hp-=e.type==='dokkaebi'?2:1;e.hurtT=0.3;if(e.hp<=0){killMob(e,false);setOnFire(e,false);puffAt(e.pos.x,e.pos.y+1,e.pos.z,14,smokeMat);return;}}setOnFire(e,true);}
  else setOnFire(e,false);
  const dx=player.pos.x-e.pos.x,dz=player.pos.z-e.pos.z,dist=Math.hypot(dx,dz);const dy3=player.pos.y+0.9-(e.pos.y+e.h*0.5);
  let speed=e.speed;
  if(e.fly){ // 도깨비불: 날아다니며 따라옴
    const d3=Math.hypot(dx,dy3,dz);
    let tx=0,ty=Math.sin(e.age*2)*0.6,tz=0;
    if(d3<22&&!dead&&!player.fly&&e.atkCd<=0){tx=dx/d3*speed;ty=dy3/d3*speed;tz=dz/d3*speed;e.yaw=Math.atan2(-dx,-dz);
      if(d3<1.1){e.atkCd=1.6;hurtPlayer(e.dmg,e.pos,'wisp');player.burnT=Math.max(player.burnT,2.5);}}
    else if(e.atkCd>0){tx=-dx/Math.max(1,d3)*speed*0.6;tz=-dz/Math.max(1,d3)*speed*0.6;ty=1;}
    else{if(e.aiT<=0){e.aiT=2+Math.random()*3;e.goalYaw=Math.random()*6.28;}tx=-Math.sin(e.goalYaw)*1.2;tz=-Math.cos(e.goalYaw)*1.2;}
    e.vel.x+=(tx-e.vel.x)*Math.min(1,dt*3);e.vel.y+=(ty-e.vel.y)*Math.min(1,dt*3);e.vel.z+=(tz-e.vel.z)*Math.min(1,dt*3);
    e.onGround=false;eMove(e,'y',e.vel.y*dt);eMove(e,'x',e.vel.x*dt);eMove(e,'z',e.vel.z*dt);
    e.root.position.copy(e.pos);e.core.rotation.y+=dt*3;e.core.rotation.x+=dt*2;e.fires.forEach((s,k)=>{s.scale.y=0.6+Math.sin(e.age*12+k*2)*0.12;});
    return;
  }
  if(e.hostile&&dist<26&&!dead&&!player.fly){
    e.goalYaw=Math.atan2(-dx,-dz);e.moving=dist>1.1;speed=e.speed;
    if(dist<1.7&&Math.abs(player.pos.y-e.pos.y)<1.6&&e.atkCd<=0){e.atkCd=1.1;e.swingT=1;hurtPlayer(e.dmg,e.pos,'dokkaebi');}
  }else if(e.friend&&!e.hostile){
    if(e.sit)e.moving=false;
    else if(dist>26&&!dead){ // 너무 멀어지면 옆으로 옴
      for(let k=0;k<8;k++){const a=Math.random()*6.28;const x=Math.floor(player.pos.x+Math.cos(a)*2)+0.5,z=Math.floor(player.pos.z+Math.sin(a)*2)+0.5;const y=Math.floor(player.pos.y);
        if(solidAt(Math.floor(x),y-1,Math.floor(z))&&!eCollides(new THREE.Vector3(x,y,z),e.w,e.h)){e.pos.set(x,y,z);e.vel.set(0,0,0);puffAt(x,y+0.4,z,6);break;}}
    }
    else if(dist>3.2){e.goalYaw=Math.atan2(-dx,-dz);e.moving=true;speed=e.speed*(dist>8?2.6:1.6);e.aiT=0.8;}
    else if(e.aiT<=0){e.aiT=2+Math.random()*3;e.moving=false;e.goalYaw=Math.atan2(-dx,-dz)+(Math.random()-0.5);if(Math.random()<0.25)heartsAt(e,1);}
  }else if(!e.hostile&&e.fleeT<=0&&dist<9&&dist>1.8&&likes(e,held()?.id)&&!dead){ // 좋아하는 먹이를 들면 다가옴
    e.goalYaw=Math.atan2(-dx,-dz);e.moving=true;speed=e.speed;e.aiT=0.5;
  }else if(e.fleeT>0){
    e.goalYaw=Math.atan2(dx,dz)+Math.sin(e.age*3)*0.4;e.moving=true;speed=e.speed*(e.hop?1.6:3.2);
  }else if(e.aiT<=0){e.aiT=2+Math.random()*5;e.moving=Math.random()<0.55;e.goalYaw=e.yaw+(Math.random()-0.5)*3;}
  let dyw=e.goalYaw-e.yaw;dyw=Math.atan2(Math.sin(dyw),Math.cos(dyw));e.yaw+=dyw*Math.min(1,dt*5);
  fwdE.set(-Math.sin(e.yaw),0,-Math.cos(e.yaw));
  let tvx=0,tvz=0;
  if(e.moving){
    const ax=Math.floor(e.pos.x+fwdE.x*(e.w+0.4)),az=Math.floor(e.pos.z+fwdE.z*(e.w+0.4)),fy=Math.floor(e.pos.y+0.01);
    if(!e.hostile&&e.fleeT<=0&&!(e.friend&&dist>3.2)){ // 동물은 물·용암·낭떠러지를 피함 (오리는 물 좋아함)
      let drop=0;while(drop<4&&!solidAt(ax,fy-1-drop,az))drop++;
      const wet=BL[getBlock(ax,fy,az)].fluid||BL[getBlock(ax,fy-1,az)].fluid;
      if((drop>=3&&!inW)||(wet&&!e.swim)||BL[getBlock(ax,fy,az)].lava||BL[getBlock(ax,fy-1,az)].lava){e.moving=false;e.aiT=0.3;e.goalYaw=e.yaw+Math.PI*(0.5+Math.random());}
    }
    if(e.hostile&&BL[getBlock(ax,fy,az)].lava)e.moving=false;
    if(e.moving){
      if(e.hop){if(e.onGround){e.vel.y=e.jump;e.hopV=1;}if(!e.onGround){tvx=fwdE.x*speed;tvz=fwdE.z*speed;}}
      else{tvx=fwdE.x*speed;tvz=fwdE.z*speed;}
      if(e.onGround&&solidAt(ax,fy,az)&&!solidAt(ax,fy+1,az)&&!solidAt(ax,fy+2,az))e.vel.y=e.jump;
      if(inW&&e.hitWall)e.vel.y=6;
    }
  }
  const acc=e.onGround?10:(e.hop?6:2);
  if(e.hurtT<0.25){e.vel.x+=(tvx-e.vel.x)*Math.min(1,acc*dt);e.vel.z+=(tvz-e.vel.z)*Math.min(1,acc*dt);}
  if(inW){const surf=BL[getBlock(Math.floor(e.pos.x),Math.floor(e.pos.y+0.7),Math.floor(e.pos.z))].water;e.vel.y+=((surf?2.2:0.3)-e.vel.y)*Math.min(1,dt*4);}
  else if(inL){e.vel.y+=(1.2-e.vel.y)*Math.min(1,dt*3);}
  else{e.vel.y-=26*dt;if((e.type==='chicken'||e.type==='duck')&&e.vel.y<-2.5)e.vel.y=-2.5;}
  const steps=Math.max(1,Math.ceil(Math.max(Math.abs(e.vel.x),Math.abs(e.vel.y),Math.abs(e.vel.z))*dt/0.35));e.onGround=false;e.hitWall=false;
  for(let i=0;i<steps;i++){eMove(e,'y',e.vel.y*dt/steps);eMove(e,'x',e.vel.x*dt/steps);eMove(e,'z',e.vel.z*dt/steps);}
  if(e.pos.y<-10){if(e.friend){e.pos.set(player.pos.x,player.pos.y+1,player.pos.z);e.vel.set(0,0,0);}else{removeMob(e,false);return;}}
  // 모습
  const hs=Math.hypot(e.vel.x,e.vel.z);e.walkT+=dt*hs*(e.type==='chicken'||e.type==='duck'?9:e.hostile?3.2:5);
  const sw=Math.sin(e.walkT)*Math.min(1,hs/1.2)*(e.hostile?0.7:0.6);
  e.root.position.copy(e.pos);e.root.rotation.y=e.yaw;if(e.sit){e.root.position.y-=e.h*0.18;}
  if(e.hop){const air=!e.onGround?1:0;e.legs.forEach((l,i)=>l.rotation.x=i<2?-air*0.6:air*0.9);}
  else if(e.sit)e.legs.forEach((l,i)=>l.rotation.x=e.legs.length===4?(i<2?-0.5:1.2):1.1);
  else e.legs.forEach((l,i)=>l.rotation.x=(e.legs.length===4?(i===0||i===3):i===0)?sw:-sw);
  if(e.arms.length){e.arms[0].rotation.x=-sw*0.8;e.arms[1].rotation.x=sw*0.8+e.swingT*1.8+(dist<6?0.5:0.15);}
  e.wings.forEach((w,i)=>w.rotation.z=(i?-1:1)*(e.onGround||inW?0.05:Math.abs(Math.sin(e.age*25))*0.9));
  if(e.head){const look=e.hostile||e.fleeT>0?0:Math.sin(e.age*0.7)*0.4;e.head.rotation.y=look;e.head.rotation.x=e.moving?0:Math.max(0,Math.sin(e.age*0.5))*(e.type==='sheep'?0.7:0.25);}
  e.ltT-=dt;if(e.ltT<=0){e.ltT=0.35;e.lf=lightFactor(e.pos.x,e.pos.y+e.h*0.6,e.pos.z);}
  const red=e.hurtT>0?0.7:e.fireG?0.25:0;for(const m of e.mats){m.emissive.setRGB(red,e.fireG?red*0.4:0,0);m.color.copy(m.userData.base).multiplyScalar(e.lf??1);}
}
// ================= 동물 친구 =================
const LIKES={sheep:[I.WHEAT,I.APPLE],pig:[I.CARROT,I.APPLE],chicken:[I.WHEAT],duck:[I.WHEAT],rabbit:[I.CARROT,B.ROSE,B.DANDELION]};
const NEED={sheep:3,pig:3,chicken:2,duck:2,rabbit:4};
const RIBBON_COLS=[0xe84a6a,0x4a8ae8,0xf0b030,0x8a5ad0,0x3ab070,0xff7a3a];
const likes=(e,id)=>!!LIKES[e.type]?.includes(id);
const hasB=w=>{const c=w.charCodeAt(w.length-1)-0xAC00;return c>=0&&c%28!==0;};
const ga=w=>w+(hasB(w)?'이':'가'),wa=w=>w+(hasB(w)?'과':'와');
const heartTex=(()=>{const c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d');g.fillStyle='#ff4a7a';
  for(const [x,y,w] of [[2,3,4],[10,3,4],[1,4,6],[9,4,6],[1,5,14],[1,6,14],[2,7,12],[3,8,10],[4,9,8],[5,10,6],[6,11,4],[7,12,2]])g.fillRect(x,y,w,1);
  g.fillStyle='#ffb0c8';g.fillRect(3,4,2,2);const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;t.colorSpace=THREE.SRGBColorSpace;return t;})();
const heartMat=new THREE.SpriteMaterial({map:heartTex,transparent:true,depthWrite:false});
const hearts=[];
function heartsAt(e,n){for(let k=0;k<n;k++){const s=new THREE.Sprite(heartMat);s.scale.setScalar(0.28);s.position.set(e.pos.x+(Math.random()-0.5)*e.w*2.5,e.pos.y+e.h+0.1+Math.random()*0.3,e.pos.z+(Math.random()-0.5)*e.w*2.5);
  s.userData={life:1+Math.random()*0.6,vy:0.6+Math.random()*0.5,max:1.6};scene.add(s);hearts.push(s);}}
function updateHearts(dt){for(let i=hearts.length-1;i>=0;i--){const s=hearts[i],u=s.userData;u.life-=dt;s.position.y+=u.vy*dt;s.material.opacity=1;s.scale.setScalar(0.28*Math.min(1,u.life*2));if(u.life<=0){scene.remove(s);hearts.splice(i,1);}}}
function addBow(e){
  if(e.bow)return;const part=e.head||e.root;
  const r0=e.root.position.clone(),y0=e.root.rotation.y;e.root.position.set(0,0,0);e.root.rotation.y=0;e.root.updateMatrixWorld(true);
  const bb=new THREE.Box3().setFromObject(part);const top=new THREE.Vector3((bb.min.x+bb.max.x)/2,bb.max.y,(bb.min.z+bb.max.z)/2);part.worldToLocal(top);
  e.root.position.copy(r0);e.root.rotation.y=y0;
  const m=new THREE.MeshLambertMaterial({color:RIBBON_COLS[e.col??0]});m.userData.base=m.color.clone();e.mats.push(m);
  const g=new THREE.Group(),S=1/16;const bx=(w,h,d,x,y)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w*S,h*S,d*S),m);b.position.set(x*S,y*S,0);g.add(b);return b;};
  bx(1.6,1.6,1.6,0,0);const a=bx(2.6,2.2,1,-1.9,0.3);a.rotation.z=0.35;const b=bx(2.6,2.2,1,1.9,0.3);b.rotation.z=-0.35;
  g.position.copy(top);g.position.y+=0.8*S;part.add(g);e.bow=g;
}
function makeFriend(e,col){e.friend=true;e.sit=false;e.trust=NEED[e.type];e.col=col??Math.floor(Math.random()*RIBBON_COLS.length);e.fleeT=0;addBow(e);}
function interactAnimal(e,hid){
  const nm=MOB[e.type].name;
  if(likes(e,hid)){
    useHeld();e.fleeT=0;e.moving=false;e.aiT=1.5;e.goalYaw=Math.atan2(player.pos.x-e.pos.x,player.pos.z-e.pos.z)+Math.PI;
    noiseSound(0.12,'lowpass',900,0.25,1);setTimeout(()=>noiseSound(0.12,'lowpass',800,0.25,1),160);
    if(e.friend){heartsAt(e,3);showName(ga(nm)+' 맛있게 먹어요');return true;}
    e.trust=(e.trust||0)+1;
    if(e.trust>=NEED[e.type]){makeFriend(e);heartsAt(e,10);showName(wa(nm)+' 친구가 되었어요!');[660,830,990].forEach((f,i)=>setTimeout(()=>blip(f,0.18,'sine',0.07),i*110));}
    else{heartsAt(e,1);showName(`${ga(nm)} 조금 친해졌어요 (${e.trust}/${NEED[e.type]})`);}
    return true;
  }
  if(e.friend){e.sit=!e.sit;e.moving=false;showName(e.sit?`${nm}: 여기서 기다릴게요`:`${nm}: 같이 갈래요!`);blip(e.sit?500:760,0.1,'sine',0.07);heartsAt(e,2);return true;}
  if(hid){showName(`${ga(nm)} 좋아하는 먹이: `+LIKES[e.type].map(nameOf).join(', '));return true;}
  return false;
}
function entityRay(o,d,maxD){
  let best=null,bt=maxD;
  for(const e of ents){if(e.dying)continue;const t=rayBox(o,d,[e.pos.x-e.w,e.pos.y,e.pos.z-e.w],[e.pos.x+e.w,e.pos.y+e.h,e.pos.z+e.w],bt);if(t>=0&&t<bt){bt=t;best=e;}}
  return best?{e:best,t:bt}:null;
}
function hitMob(e,dmg){
  if(e.friend){heartsAt(e,3);blip(880,0.1,'sine',0.06);e.fleeT=0;return;}
  if(!e.hostile){ // 동물은 다치지 않고 놀라서 도망만 감. 양·닭·오리는 가끔 털·깃털을 떨어뜨림
    e.fleeT=4;e.vel.x+=lookDir.x*3;e.vel.z+=lookDir.z*3;e.vel.y=Math.max(e.vel.y,4);
    blip(e.type==='chicken'||e.type==='duck'?900:e.type==='rabbit'?1100:e.type==='pig'?320:480,0.12,'sine',0.08);
    if(e.age-(e.giftAt??-99)>25){const g=e.type==='sheep'?B.WOOL:(e.type==='chicken'||e.type==='duck')?I.FEATHER:0;if(g){e.giftAt=e.age;dropItem(g,1,e.pos.x,e.pos.y+e.h*0.7,e.pos.z);}}
    return;
  }
  e.hp-=dmg;e.hurtT=0.4;e.fleeT=e.hostile?0:5;
  e.vel.x+=lookDir.x*(dmg>6?10:6);e.vel.z+=lookDir.z*(dmg>6?10:6);e.vel.y=e.fly?2:5;
  blip(e.type==='dokkaebi'?140:e.type==='wisp'?520:e.type==='chicken'||e.type==='duck'?700:e.type==='pig'?260:e.type==='rabbit'?900:380,0.18);
  if(e.hp<=0)killMob(e,true);
}

// ================= 체력·숨·불 =================
let hp=save?.hp??20,dead=false,regenT=0,hurtFlash=0,air=15,drownT=0,lavaT=0;
player.burnT=0;let burnDmgT=0;
const heartsEl=document.getElementById('hearts'),hurtEl=document.getElementById('hurt'),deadEl=document.getElementById('dead'),bubblesEl=document.getElementById('bubbles'),burnEl=document.getElementById('burn');
const HEART=['.##...##.','####.####','#########','#########','.#######.','..#####..','...###...','....#....'];
const isH=(x,y)=>y>=0&&y<8&&x>=0&&x<9&&HEART[y][x]==='#';
function heartURL(kind){const c=document.createElement('canvas');c.width=9;c.height=8;const g=c.getContext('2d');
  HEART.forEach((row,y)=>[...row].forEach((ch,x)=>{if(ch!=='#')return;const filled=kind==='full'||(kind==='half'&&x<=4);
    const edge=!isH(x-1,y)||!isH(x+1,y)||!isH(x,y-1)||!isH(x,y+1);
    g.fillStyle=edge?'#1d0b0b':filled?(y<=2&&x>=2&&x<=3?'#ff9a9a':'#e23838'):'#4a2525';g.fillRect(x,y,1,1);}));return c.toDataURL();}
const HURL={full:heartURL('full'),half:heartURL('half'),empty:heartURL('empty')};
for(let i=0;i<10;i++){const h=document.createElement('img');h.className='heart';heartsEl.appendChild(h);}
function drawHearts(){[...heartsEl.children].forEach((h,i)=>{const v=hp-i*2;h.src=v>=2?HURL.full:v===1?HURL.half:HURL.empty;});}
drawHearts();
const BUB=(()=>{const c=document.createElement('canvas');c.width=c.height=8;const g=c.getContext('2d');const p=(x,y,col)=>{g.fillStyle=col;g.fillRect(x,y,1,1);};
  for(let y=0;y<8;y++)for(let x=0;x<8;x++){const d=Math.hypot(x-3.5,y-3.5);if(d<3.6)p(x,y,d>2.6?'#2a6ad0':'#8fd0ff');}p(2,2,'#ffffff');p(3,2,'#ffffff');p(2,3,'#ffffff');return c.toDataURL();})();
for(let i=0;i<10;i++){const b=document.createElement('img');b.src=BUB;bubblesEl.appendChild(b);}
function drawBubbles(){const n=Math.ceil(air/1.5);[...bubblesEl.children].forEach((b,i)=>b.style.visibility=i<n?'visible':'hidden');bubblesEl.style.display=air<15?'flex':'none';}
drawBubbles();
const DEATH={fall:'높은 곳에서 떨어졌어요',dokkaebi:'도깨비에게 당했어요',wisp:'도깨비불에 데었어요',drown:'물에 빠졌어요',lava:'용암에 빠졌어요',fire:'불에 탔어요'};
function hurtPlayer(n,from,cause){
  if(dead||n<=0)return;if(player.fly&&cause!=='lava'&&cause!=='drown')return;if(CREATIVE&&cause!=='fall'&&cause!=='lava'&&cause!=='drown'&&cause!=='fire')return;
  hp=Math.max(0,hp-n);drawHearts();hurtFlash=1;blip(220,0.2);regenT=0;
  if(from){const dx=player.pos.x-from.x,dz=player.pos.z-from.z,d=Math.hypot(dx,dz)||1;player.vel.x+=dx/d*7;player.vel.z+=dz/d*7;player.vel.y=Math.max(player.vel.y,5.5);}
  heartsEl.classList.remove('shake');void heartsEl.offsetWidth;heartsEl.classList.add('shake');
  if(hp<=0){dead=true;document.getElementById('deadmsg').textContent=DEATH[cause]||'조심하세요';if(invOpen)closeInv(false);document.exitPointerLock();deadEl.style.display='flex';menu.style.display='none';}
}
function updateHealth(dt){
  if(!dead&&hp<20){regenT+=dt;if(regenT>4){regenT=0;hp++;drawHearts();}}
  hurtFlash=Math.max(0,hurtFlash-dt*2.5);hurtEl.style.opacity=hurtFlash;
  // 숨
  if(player.headWater&&!dead){air-=dt;if(air<=0){air=0;drownT+=dt;if(drownT>1){drownT=0;hurtPlayer(2,null,'drown');}}}
  else{air=Math.min(15,air+dt*6);drownT=0;}
  drawBubbles();
  // 용암·불
  if(player.inLava&&!dead){player.burnT=6;lavaT-=dt;if(lavaT<=0){lavaT=0.5;hurtPlayer(4,null,'lava');}}else lavaT=0;
  if(player.inWater||rainAmt>0.5&&underSky(player.pos.x,player.pos.y+1.8,player.pos.z))player.burnT=Math.min(player.burnT,0);
  if(player.burnT>0&&!dead){player.burnT-=dt;if(!player.inLava){burnDmgT-=dt;if(burnDmgT<=0){burnDmgT=1;hurtPlayer(1,null,'fire');}}}
  burnEl.style.opacity=player.burnT>0?0.75+Math.sin(performance.now()*0.02)*0.15:0;
}
document.getElementById('respawn').onclick=()=>{
  hp=20;drawHearts();dead=false;air=15;player.burnT=0;deadEl.style.display='none';
  player.pos.copy(spawnPt);player.vel.set(0,0,0);player.airPeak=null;fixSpawnHeight();
  for(const e of [...ents])if(e.hostile&&Math.hypot(e.pos.x-spawnPt.x,e.pos.z-spawnPt.z)<20)removeMob(e,true);
  canvas.requestPointerLock();
};
const spawnPt=new THREE.Vector3();
if(save?.spawn)spawnPt.set(save.spawn[0],save.spawn[1],save.spawn[2]);
if(save?.pets)for(const p of save.pets)if(MOB[p.t]){const e=spawnMob(p.t,p.x,p.y,p.z);makeFriend(e,p.col);e.sit=p.sit;}

// ================= 날씨 =================
const WNAME={clear:'맑음',rain:'비',snow:'눈',storm:'천둥번개'};
let weather=save?.weather||'clear',weatherT=200+Math.random()*300,rainAmt=0,snowAmt=0,flash=0,boltT=6;
function setWeather(w){weather=w;weatherT=200+Math.random()*300;showName('날씨: '+WNAME[w]);dirtySave=true;}
function cycleWeather(){const L=['clear','rain','snow','storm'];setWeather(L[(L.indexOf(weather)+1)%4]);}
const RN=1600,rainGeo=new THREE.BufferGeometry(),rainPos=new Float32Array(RN*6);rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPos,3));
const rainMat=new THREE.LineBasicMaterial({color:0xa8c0e0,transparent:true,opacity:0.5,depthWrite:false});
const rain=new THREE.LineSegments(rainGeo,rainMat);rain.frustumCulled=false;scene.add(rain);
const drop=[];for(let i=0;i<RN;i++)drop.push({x:0,y:-999,z:0,floor:0,sp:0});
const SN=1400,snowGeo=new THREE.BufferGeometry(),snowPos=new Float32Array(SN*3);snowGeo.setAttribute('position',new THREE.BufferAttribute(snowPos,3));
const snowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d');const gr=g.createRadialGradient(8,8,0,8,8,8);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(0.5,'rgba(255,255,255,0.8)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,16,16);return new THREE.CanvasTexture(c);})();
const snowMat=new THREE.PointsMaterial({map:snowTex,size:0.22,transparent:true,depthWrite:false,opacity:0.95});
const snow=new THREE.Points(snowGeo,snowMat);snow.frustumCulled=false;scene.add(snow);
const flake=[];for(let i=0;i<SN;i++)flake.push({x:0,y:-999,z:0,floor:0,ph:Math.random()*6});
function precipFloor(x,z){const [y]=topAt(Math.floor(x),Math.floor(z));return y+1;}
function resetP(p,cam,R,fresh){const a=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*R;p.x=cam.x+Math.cos(a)*r;p.z=cam.z+Math.sin(a)*r;p.y=cam.y+(fresh?Math.random()*30-6:18+Math.random()*8);p.floor=precipFloor(p.x,p.z);}
let boltMesh=null;const boltMat=new THREE.MeshBasicMaterial({color:0xeef4ff});
let rainNode=null,rainGain=null;
function updateWeather(dt){
  weatherT-=dt;if(weatherT<=0){const r=Math.random();setWeather(r<0.55?'clear':r<0.8?'rain':r<0.9?'snow':'storm');}
  const wantR=weather==='rain'||weather==='storm'?(weather==='storm'?1:0.8):0,wantS=weather==='snow'?1:0;
  rainAmt+=(wantR-rainAmt)*Math.min(1,dt*0.4);snowAmt+=(wantS-snowAmt)*Math.min(1,dt*0.4);
  const cam=camera.position;
  // 비
  const nR=Math.floor(RN*Math.min(1,rainAmt*1.1));rain.visible=nR>0;
  for(let i=0;i<RN;i++){const p=drop[i];
    if(i>=nR){rainPos.fill(0,i*6,i*6+6);p.y=-999;continue;}
    if(p.y<p.floor||Math.abs(p.x-cam.x)>26||Math.abs(p.z-cam.z)>26||p.y>cam.y+40){if(p.y<p.floor&&p.y>-500&&Math.random()<0.02)splash(p.x,p.floor,p.z);resetP(p,cam,24,p.y<-500);}
    p.y-=dt*(26+(i%7));
    const o=i*6;rainPos[o]=p.x;rainPos[o+1]=Math.max(p.y,p.floor);rainPos[o+2]=p.z;rainPos[o+3]=p.x+0.05;rainPos[o+4]=Math.max(p.y+0.9,p.floor);rainPos[o+5]=p.z+0.02;}
  rainGeo.attributes.position.needsUpdate=true;rainMat.opacity=0.25+0.35*dayF;
  // 눈
  const nS=Math.floor(SN*snowAmt);snow.visible=nS>0;
  for(let i=0;i<SN;i++){const p=flake[i];
    if(i>=nS){snowPos[i*3+1]=-999;p.y=-999;continue;}
    if(p.y<p.floor||Math.abs(p.x-cam.x)>22||Math.abs(p.z-cam.z)>22||p.y>cam.y+30)resetP(p,cam,20,p.y<-500);
    p.y-=dt*(1.6+(i%5)*0.15);p.ph+=dt;p.x+=Math.sin(p.ph*1.3)*dt*0.4;p.z+=Math.cos(p.ph)*dt*0.3;
    snowPos[i*3]=p.x;snowPos[i*3+1]=p.y;snowPos[i*3+2]=p.z;}
  snowGeo.attributes.position.needsUpdate=true;
  // 번개
  flash=Math.max(0,flash-dt*3);
  if(weather==='storm'&&rainAmt>0.7){boltT-=dt;if(boltT<=0){boltT=5+Math.random()*10;lightning();}}
  if(boltMesh){boltMesh.userData.life-=dt;if(boltMesh.userData.life<=0){scene.remove(boltMesh);boltMesh=null;}}
  document.getElementById('flash').style.opacity=flash*0.35;lightUni.uFlash.value=flash;
  // 빗소리
  if(actxA&&!rainNode){const len=2,buf=actxA.createBuffer(1,actxA.sampleRate*len,actxA.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    rainNode=actxA.createBufferSource();rainNode.buffer=buf;rainNode.loop=true;const f=actxA.createBiquadFilter();f.type='lowpass';f.frequency.value=1400;rainGain=actxA.createGain();rainGain.gain.value=0;rainNode.connect(f);f.connect(rainGain);rainGain.connect(actxA.destination);rainNode.start();}
  if(rainGain){const inside=!underSky(player.pos.x,player.pos.y+1.8,player.pos.z);rainGain.gain.value=rainAmt*(inside?0.035:0.09)*(locked?1:0.3);}
}
function splash(x,y,z){if(parts.length>300)return;const m=new THREE.Mesh(partGeo,rainSplashMat);m.position.set(x,y+0.05,z);m.scale.setScalar(0.6);m.userData={v:new THREE.Vector3((Math.random()-0.5),1.5,(Math.random()-0.5)),life:0.2};scene.add(m);parts.push(m);}
const rainSplashMat=new THREE.MeshBasicMaterial({color:0xbcd0ea});
function lightning(){
  flash=1;const a=Math.random()*Math.PI*2,d=30+Math.random()*60;let x=player.pos.x+Math.cos(a)*d,z=player.pos.z+Math.sin(a)*d;const [gy]=topAt(Math.floor(x),Math.floor(z));
  const g=new THREE.Group();let y=125,px=x,pz=z;while(y>gy+1){const ny=Math.max(gy+1,y-4-Math.random()*6);const nx=px+(Math.random()-0.5)*4,nz=pz+(Math.random()-0.5)*4;
    const len=Math.hypot(nx-px,ny-y,nz-pz);const m=new THREE.Mesh(new THREE.BoxGeometry(0.35,len,0.35),boltMat);m.position.set((px+nx)/2,(y+ny)/2,(pz+nz)/2);m.lookAt(nx,ny,nz);m.rotateX(Math.PI/2);g.add(m);px=nx;pz=nz;y=ny;}
  g.userData.life=0.25;if(boltMesh)scene.remove(boltMesh);boltMesh=g;scene.add(g);
  const delay=Math.min(2.5,d/120);setTimeout(()=>{noiseSound(2.2,'lowpass',180,0.6,1.5);noiseSound(0.4,'lowpass',500,0.35,2);},delay*1000);
}

// ================= 낮과 밤 =================
let dayTime=save?.time??0.3;const DAY_LEN=400;
// 항상 낮: 켜면 아침이 빨리 와서 낮 12시에 멈춤 (세계가 바뀌어도 기억)
let alwaysDay=localStorage.getItem('blockcraft-day')!=='0'; // 처음엔 켜짐
const dayBtn=document.getElementById('daybtn');
const showDay=()=>{dayBtn.querySelector('small').textContent=alwaysDay?'켜짐':'꺼짐';dayBtn.classList.toggle('on',alwaysDay);};showDay();
dayBtn.onclick=()=>{alwaysDay=!alwaysDay;try{localStorage.setItem('blockcraft-day',alwaysDay?'1':'0');}catch(e){}showDay();};
const C=(h)=>new THREE.Color(h);
const dayTop=C('#3f7fe0'),dayHor=C('#a8cdf3'),nightTop=C('#0a1430'),nightHor=C('#1c2c52'),setHor=C('#f19a58'),setTop=C('#4a5f9e'),rainTop=C('#5d6676'),rainHor=C('#8a93a0');
const sunDay=C('#fff1d6'),sunSet=C('#ffa860'),moonCol=C('#9fb4ff');
const tmpA=new THREE.Color(),tmpB=new THREE.Color(),tmpC=new THREE.Color();
const sunDir=new THREE.Vector3();
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
let dayF=1;
function updateSky(){
  const a=(dayTime-0.25)*Math.PI*2;sunDir.set(Math.cos(a),Math.sin(a),0.32).normalize();
  const el=sunDir.y;dayF=smooth(-0.12,0.22,el);const setF=Math.exp(-(el*el)/0.018);
  const wet=Math.max(rainAmt,snowAmt*0.7);
  tmpA.copy(nightTop).lerp(dayTop,dayF).lerp(setTop,setF*0.35*(1-wet));
  tmpB.copy(nightHor).lerp(dayHor,dayF).lerp(setHor,setF*0.55*smooth(-0.2,0.05,el)*(1-wet));
  tmpC.copy(rainTop).multiplyScalar(0.15+0.85*dayF);tmpA.lerp(tmpC,wet*0.85);tmpC.copy(rainHor).multiplyScalar(0.15+0.85*dayF);tmpB.lerp(tmpC,wet*0.85);
  if(flash>0){tmpA.lerp(C('#dfe8ff'),flash*0.6);tmpB.lerp(C('#dfe8ff'),flash*0.6);}
  skyUni.top.value.copy(tmpA);skyUni.horizon.value.copy(tmpB);skyUni.sunDir.value.copy(sunDir);skyUni.cloudy.value=wet;
  skyUni.sunCol.value.copy(sunSet).lerp(sunDay,smooth(0.05,0.4,el)).multiplyScalar(smooth(-0.15,0.05,el));skyUni.night.value=1-dayF;
  if(!player.headWater){scene.fog.color.copy(tmpB);}
  const up=el>-0.05;
  const lightDir=up?sunDir:sunDir.clone().negate();
  sun.color.copy(up?tmpA.copy(sunSet).lerp(sunDay,smooth(0.0,0.35,el)):moonCol);
  sun.intensity=(up?2.3*smooth(-0.05,0.18,el):0.9*smooth(-0.05,0.25,-el))*(1-wet*0.75);
  hemi.intensity=(0.55+1.45*dayF)*(1-wet*0.25)+flash*1.5;hemi.color.copy(skyUni.top.value).lerp(new THREE.Color(1,1,1),0.55);
  const center=new THREE.Vector3(Math.round(player.pos.x),Math.round(player.pos.y),Math.round(player.pos.z));
  sun.position.copy(center).addScaledVector(lightDir,160);sun.target.position.copy(center);
  cloudUni.color.value.setRGB(0.1,0.12,0.18).lerp(new THREE.Color(1,1,1),dayF).lerp(new THREE.Color(1,0.78,0.62),setF*0.4*dayF*(1-wet)).lerp(new THREE.Color(0.5,0.53,0.58).multiplyScalar(0.2+0.8*dayF),wet);
  cloudUni.cover.value=wet;
  const lf=lightFactor(player.pos.x,player.pos.y+1.6,player.pos.z);
  handAmb.intensity=(0.45+0.8*dayF)*Math.max(0.15,lf);handDir.intensity=(0.3+1.4*dayF)*Math.max(0.1,lf*lf);
  for(const m of ME.mats)m.color.copy(m.userData.base).multiplyScalar(lf);
}

// ================= 저장 =================
function doSave(){if(noSave)return;const e={};for(const [k,m] of editsByChunk)e[k]=[...m];
  try{localStorage.setItem(SAVE_KEY,JSON.stringify({seed,flat:FLAT,creative:CREATIVE,rd:RD,time:dayTime,weather,hp,edits:e,
    gotTable:true,inv:inv.map(s=>s?[s.id,s.n]:null),frames:frames.map(f=>({x:f.x,y:f.y,z:f.z,n:f.n,item:f.item,rot:f.rot})),spawn:[spawnPt.x,spawnPt.y,spawnPt.z],pets:ents.filter(e=>e.friend&&!e.dying).map(e=>({t:e.type,x:+e.pos.x.toFixed(2),y:+e.pos.y.toFixed(2),z:+e.pos.z.toFixed(2),sit:!!e.sit,col:e.col})),
    player:{x:player.pos.x,y:player.pos.y,z:player.pos.z,yaw:player.yaw,pitch:player.pitch}}));}catch(err){}}
setInterval(doSave,10000);addEventListener('beforeunload',doSave);
// 실수로 Ctrl+W·탭 닫기를 눌러도 브라우저가 한 번 물어봐요 (새로 만들기·처음부터는 묻지 않음)
addEventListener('beforeunload',e=>{if(noSave||window.__quietLeave)return;e.preventDefault();e.returnValue='';});

// ================= 주 루프 =================
const infoEl=document.getElementById('info'),waterEl=document.getElementById('water');
let fpsN=0,fpsT=0,fps=0,walkT=0;
const eyePos=new THREE.Vector3(),lookDir=new THREE.Vector3(),fwd=new THREE.Vector3(),right=new THREE.Vector3(),wish=new THREE.Vector3();
function physics(dt){
  const p=player;const ch=getChunk(Math.floor(p.pos.x/CS),Math.floor(p.pos.z/CS));if(!ch||ch.dirty&&!ch.mesh)return;
  const fb=BL[getBlock(Math.floor(p.pos.x),Math.floor(p.pos.y+0.3),Math.floor(p.pos.z))],bb=BL[getBlock(Math.floor(p.pos.x),Math.floor(p.pos.y+1.1),Math.floor(p.pos.z))];
  p.inWater=!!(fb.water||bb.water);p.inLava=!!(fb.lava||bb.lava);const fluid=p.inWater||p.inLava;
  fwd.set(-Math.sin(p.yaw),0,-Math.cos(p.yaw));right.set(Math.cos(p.yaw),0,-Math.sin(p.yaw));
  wish.set(0,0,0);if(locked){if(keys.KeyW)wish.add(fwd);if(keys.KeyS)wish.sub(fwd);if(keys.KeyD)wish.add(right);if(keys.KeyA)wish.sub(right);}
  if(wish.lengthSq())wish.normalize();
  p.sprint=sprintTap&&keys.KeyW;
  if(!p.inWater||p.fly)p.swim=false; // 물 밖으로 나오면 수영 꺼짐
  let speed=p.fly?(p.sprint?24:11):p.inLava?1.6:p.inWater?(p.swim?5:p.sprint?4.2:2.8):p.sprint?6.2:4.3;
  const acc=p.fly?8:p.onGround?14:fluid?6:3.2;
  p.vel.x+=(wish.x*speed-p.vel.x)*Math.min(1,acc*dt);p.vel.z+=(wish.z*speed-p.vel.z)*Math.min(1,acc*dt);
  if(p.fly){const vy=(keys.Space?1:0)-(keys.ShiftLeft?1:0);p.vel.y+=(vy*speed-p.vel.y)*Math.min(1,8*dt);}
  else if(fluid){p.vel.y-=(p.inLava?6:9)*dt;p.vel.y*=Math.pow(p.inLava?0.05:0.15,dt);
    if(keys.Space&&locked){p.vel.y=Math.min(p.vel.y+24*dt,3.6);
      // 물가에 닿으면 올라갈 수 있게 밀어 줌
      if(p.hitWall||(!bb.water&&!bb.lava&&wish.lengthSq()>0))p.vel.y=Math.max(p.vel.y,p.inLava?4.5:6.2);}}
  else{p.vel.y-=28*dt;if(p.vel.y<-55)p.vel.y=-55;if(keys.Space&&locked&&p.onGround){p.vel.y=8.6;}}
  const steps=Math.max(1,Math.ceil(Math.max(Math.abs(p.vel.x),Math.abs(p.vel.y),Math.abs(p.vel.z))*dt/0.35));
  const sdt=dt/steps;p.onGround=false;p.hitWall=false;
  for(let i=0;i<steps;i++){moveAxis('y',p.vel.y*sdt);moveAxis('x',p.vel.x*sdt);moveAxis('z',p.vel.z*sdt);}
  if(p.fly&&p.onGround&&!keys.Space){p.fly=false;showName('날기 꺼짐');}
  const hs=Math.hypot(p.vel.x,p.vel.z);
  if(p.onGround&&hs>0.5){walkT+=dt*hs*1.9;}else walkT+=(Math.round(walkT/Math.PI)*Math.PI-walkT)*Math.min(1,dt*8);
  if(p.fly||fluid)p.airPeak=null;
  else if(p.onGround){if(p.airPeak!=null){const fd=p.airPeak-p.pos.y;if(fd>3.5)hurtPlayer(Math.floor(fd-3),null,'fall');}p.airPeak=null;}
  else p.airPeak=Math.max(p.airPeak??p.pos.y,p.pos.y);
  if(p.pos.y<-20){p.pos.y=H;p.vel.set(0,0,0);}
}
// 화면이 끊기면 보이는 거리를 저절로 한 단계 줄임 (아주 멀리→멀리→보통→가깝게, 다시 늘리지는 않음)
// 게임 중일 때만 3초마다 재고, 두 번 연속 30 fps 아래면 줄임. 시작 후 10초·줄인 뒤 5초는 쉬어요.
let arT=0,arN=0,arLow=0,arWait=10;
function autoRD(r){
  if(!locked||invOpen||document.hidden||r>1){arT=0;arN=0;return;}
  if(arWait>0){arWait-=r;return;}
  arT+=r;arN++;if(arT<3)return;
  const f=arN/arT;arT=0;arN=0;
  if(f>=30){arLow=0;return;}
  if(++arLow<2||RD<=4)return;
  RD=[4,6,8].filter(v=>v<RD).pop()??4;arLow=0;arWait=5;
  buildOffsets();applyRD();doSave();
}
let last=performance.now();
function frame(now){
  requestAnimationFrame(frame);
  const rawDt=(now-last)/1000;let dt=Math.max(0,Math.min(0.05,rawDt));last=now;
  fpsN++;fpsT+=dt;if(fpsT>0.5){fps=Math.round(fpsN/fpsT);fpsN=0;fpsT=0;}
  autoRD(rawDt);
  if(alwaysDay){if(Math.abs(dayTime-0.5)>0.004)dayTime=(dayTime+dt*0.12)%1;else dayTime=0.5;}
  else dayTime=(dayTime+dt*timeSpeed/DAY_LEN)%1;
  updateChunks();
  physics(dt);
  updateEntities(dt);updateHearts(dt);updateHealth(dt);updateFluids(dt);updateDrops(dt);
  const sprint=player.sprint&&Math.hypot(player.vel.x,player.vel.z)>4.5;
  camera.fov+=((sprint?84:75)-camera.fov)*Math.min(1,dt*8);camera.updateProjectionMatrix();
  const bobA=Math.sin(walkT)*0.05,bobB=Math.abs(Math.cos(walkT))*0.06;
  const fp=viewMode===0;
  eyePos.set(player.pos.x+(fp?Math.cos(player.yaw)*bobA:0),player.pos.y+EYE+(fp?bobB-0.03:0),player.pos.z-(fp?Math.sin(player.yaw)*bobA:0));
  lookDir.set(-Math.sin(player.yaw)*Math.cos(player.pitch),Math.sin(player.pitch),-Math.cos(player.yaw)*Math.cos(player.pitch));
  placeCamera(eyePos,lookDir);
  const eyeB=BL[getBlock(Math.floor(eyePos.x),Math.floor(eyePos.y),Math.floor(eyePos.z))];
  player.headWater=!!eyeB.water;const camB=BL[getBlock(Math.floor(camera.position.x),Math.floor(camera.position.y),Math.floor(camera.position.z))];
  updateWeather(dt);updateSky();
  const fogBase=RD*16;const wet=Math.max(rainAmt,snowAmt);
  if(camB.water){scene.fog.color.setRGB(0.03,0.13,0.3);scene.fog.near=0.5;scene.fog.far=22;waterEl.style.display='block';waterEl.style.background='rgba(20,70,150,.35)';}
  else if(camB.lava){scene.fog.color.setRGB(0.9,0.3,0.05);scene.fog.near=0.1;scene.fog.far=3;waterEl.style.display='block';waterEl.style.background='rgba(255,90,10,.55)';}
  else{scene.fog.near=fogBase*(0.45-wet*0.3);scene.fog.far=fogBase*(0.95-wet*0.35);waterEl.style.display='none';}
  sky.position.copy(camera.position);
  clouds.position.x=camera.position.x;clouds.position.z=camera.position.z;cloudUni.wind.value+=dt*(1.6+rainAmt*4);cloudUni.camPos.value.copy(camera.position);
  waterTex.offset.x=(now*0.00004)%1;waterTex.offset.y=(now*0.000025)%1;lavaTex.offset.x=(now*0.00002)%1;lavaTex.offset.y=(now*0.000012)%1;
  fireTex.offset.y=Math.floor(now/90)%4*0.25;
  // 손에 든 횃불 빛
  const hid=held()?.id;lightUni.uHand.value+=((hid===B.TORCH||hid===I.LAVA_BUCKET||hid===I.WISP?0.95:0)-lightUni.uHand.value)*Math.min(1,dt*8);lightUni.uHandPos.value.set(player.pos.x,player.pos.y+1.2,player.pos.z);
  // 겨냥
  target=locked?raycast(eyePos,lookDir,6):null;
  if(target){hl.visible=true;const bl=BL[target.b];if(bl.cross||bl.torch){hl.scale.set(0.5,0.75,0.5);hl.position.set(target.x+0.5,target.y+0.38,target.z+0.5);}else{hl.scale.set(1,1,1);hl.position.set(target.x+0.5,target.y+0.5,target.z+0.5);}}else hl.visible=false;
  if(mouseHeld>=0){mouseTimer+=dt;if(mouseTimer>0.25){mouseTimer=0;act(mouseHeld);}}
  updateParts(dt);
  // 손
  swingT=Math.max(0,swingT-dt*5);const sw=Math.sin(swingT*Math.PI);
  if(heldFlat){hand.position.set(0.5+Math.cos(walkT)*0.025-sw*0.12,-0.42+Math.abs(Math.sin(walkT))*0.03-sw*0.1,-0.85+sw*0.1);hand.rotation.set(-0.2-sw*0.9,-0.4+sw*0.3,0.3);hand.scale.setScalar(0.45);}
  else{hand.position.set(0.56+Math.cos(walkT)*0.025-sw*0.12,-0.5+Math.abs(Math.sin(walkT))*0.03-sw*0.12,-0.95+sw*0.1);hand.rotation.set(0.12-sw*0.6,0.72+sw*0.3,0);hand.scale.setScalar(0.42);}
  fpArm.position.set(0.55+Math.cos(walkT)*0.025-sw*0.15,-0.48+Math.abs(Math.sin(walkT))*0.03-sw*0.15,-0.7+sw*0.1);fpArm.rotation.set(0.25-sw*0.8,0.25+sw*0.3,0);
  updateCharacter(dt,Math.hypot(player.vel.x,player.vel.z),sw);
  if(nameT>0){nameT-=dt;if(nameT<=0)bnameEl.style.opacity=0;}
  infoEl.innerHTML=`블록크래프트 · ${fps} fps<br>위치 ${player.pos.x.toFixed(1)}, ${player.pos.y.toFixed(1)}, ${player.pos.z.toFixed(1)}<br>${clock()} · ${WNAME[weather]}${player.fly?' · 나는 중':''}${player.sprint?' · 달리는 중':''}`;
  renderer.clear();renderer.render(scene,camera);renderer.clearDepth();if(locked&&viewMode===0)renderer.render(handScene,handCam);
}
function clock(){const h=Math.floor((dayTime*24+0)%24),m=Math.floor((dayTime*24*60)%60);return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;}
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=handCam.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();handCam.updateProjectionMatrix();});

// ================= 시작 =================
spawn();
{const r=3;for(let i=0;i<2;i++)updateChunks(999,0);
 const pcx=Math.floor(player.pos.x/CS),pcz=Math.floor(player.pos.z/CS);
 for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){const ch=chunks.get(ck(pcx+dx,pcz+dz));if(ch&&neighborsReady(ch))buildChunk(ch);}}
if(!save?.player)fixSpawnHeight();
if(!save?.spawn)spawnPt.copy(player.pos);
for(let i=0;i<8;i++)trySpawn(ANIMALS[i%4],10,40,3);
select(0);refreshInv();bnameEl.style.opacity=0;
document.getElementById('loading').style.display='none';
// 새로 만들기 직후: 시작 화면 건너뛰고 새 세계를 보여 준 뒤 클릭 한 번으로 시작
{const cs=document.getElementById('clickstart');let quick=false;try{quick=sessionStorage.getItem('blockcraft-quick')==='1';sessionStorage.removeItem('blockcraft-quick');}catch(e){}
 if(quick){menu.style.display='none';cs.classList.add('show');
   cs.onclick=()=>{canvas.requestPointerLock();ensureAudio();};
   document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement===canvas)cs.classList.remove('show');});
   addEventListener('keydown',e=>{if(e.key==='Escape'&&cs.classList.contains('show')){cs.classList.remove('show');menu.style.display='flex';}});}}
window.__game={get RD(){return RD;},ents,spawnMob,trySpawn,trySpawnCave,hurtPlayer,setView:v=>viewMode=v,player,getBlock,setBlock,chunks,camera,renderer,setTime:t=>dayTime=t,inv,addItem,dropItem,drops,frames,makeFrame,setWeather,openInv,closeInv,act,select,
  setTarget:t=>target=t,get target(){return target;},craft,RECIPES,autoFill,matchRecipe,get hp(){return hp;},B,I,skyAt,killMob,hitMob,updateDrops,breakAt,fq,get rainAmt(){return rainAmt;},lookDir,eyePos,buildChunk,getChunk,forceLock:v=>locked=v,removeMob,interactAnimal,makeFriend,get weather(){return weather;},get air(){return air;},get dead(){return dead;}};
requestAnimationFrame(frame);
