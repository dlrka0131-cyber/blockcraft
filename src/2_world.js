
// ================= 렌더러 =================
const canvas=document.getElementById('game');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
renderer.autoClear=false;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,0.08,1200);
scene.fog=new THREE.Fog(0xa9cdf5,RD*16*0.5,RD*16*0.92);

const hemi=new THREE.HemisphereLight(0xbcd7ff,0x8a7a62,0.9);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff3dd,2.6);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
const SC=72;Object.assign(sun.shadow.camera,{left:-SC,right:SC,top:SC,bottom:-SC,near:1,far:400});
sun.shadow.bias=-0.0004;sun.shadow.normalBias=0.06;
scene.add(sun);scene.add(sun.target);

// 블록 빛: 하늘빛(동굴은 어두움) + 횃불빛 + 손에 든 횃불
const lightUni={uHandPos:{value:new THREE.Vector3()},uHand:{value:0},uFlash:{value:0}};
const solidMat=new THREE.MeshLambertMaterial({map:atlas,vertexColors:true,alphaTest:0.5});
solidMat.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,lightUni);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 lt;varying vec2 vLt;varying vec3 vWP;')
    .replace('#include <begin_vertex>','#include <begin_vertex>\nvLt=lt;vWP=(modelMatrix*vec4(transformed,1.0)).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vLt;varying vec3 vWP;uniform vec3 uHandPos;uniform float uHand;uniform float uFlash;')
    .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
      float sk=vLt.x;
      reflectedLight.directDiffuse*=sk*sk;
      reflectedLight.indirectDiffuse*=mix(0.05,1.0,sk)*(1.0+uFlash*2.5*sk);
      float hd=length(vWP-uHandPos);float hl=uHand*0.72*clamp(1.0-hd/10.0,0.0,1.0);
      float bl=max(vLt.y,hl);
      reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.0,0.78,0.5)*bl*bl*1.25;`);
};
const depthMat=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:atlas,alphaTest:0.5});
const waterMat=new THREE.MeshPhongMaterial({map:waterTex,color:0xffffff,transparent:true,opacity:0.78,shininess:90,specular:0x99aabb,side:THREE.DoubleSide,depthWrite:false});
const lavaMat=new THREE.MeshBasicMaterial({map:lavaTex,color:0xffffff,side:THREE.DoubleSide});

// ---- 하늘 ----
const skyUni={top:{value:new THREE.Color()},horizon:{value:new THREE.Color()},sunDir:{value:new THREE.Vector3()},sunCol:{value:new THREE.Color()},night:{value:0},cloudy:{value:0}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(900,32,16),new THREE.ShaderMaterial({uniforms:skyUni,side:THREE.BackSide,depthWrite:false,toneMapped:false,
  vertexShader:`varying vec3 vDir;void main(){vDir=normalize(position);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}`,
  fragmentShader:`uniform vec3 top,horizon,sunDir,sunCol;uniform float night,cloudy;varying vec3 vDir;
  float hash(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,45.164)))*43758.5453);}
  void main(){vec3 d=normalize(vDir);float h=d.y;
    vec3 col=mix(horizon,top,pow(clamp(h,0.,1.),0.55));
    if(h<0.)col=mix(horizon,horizon*0.55,clamp(-h*4.,0.,1.));
    float s=max(dot(d,sunDir),0.);float vis=1.-cloudy*0.9;
    col+=sunCol*(pow(s,6.)*0.25+pow(s,48.)*0.45)*vis;
    vec3 up=abs(sunDir.y)<0.99?vec3(0,1,0):vec3(1,0,0);vec3 sx=normalize(cross(up,sunDir)),sy=cross(sunDir,sx);
    vec2 q=vec2(dot(d,sx),dot(d,sy));
    if(dot(d,sunDir)>0.&&max(abs(q.x),abs(q.y))<0.045)col=mix(col,vec3(1.,0.97,0.86)*1.4,0.95*vis);
    vec2 m=vec2(dot(d,-sx),dot(d,sy));
    if(dot(d,-sunDir)>0.&&max(abs(m.x),abs(m.y))<0.032){float sh=step(0.012,abs(m.x+0.01))*step(0.01,abs(m.y-0.008));col=mix(col,vec3(0.86,0.9,1.)*(0.75+0.25*sh),0.95*vis);}
    if(h>0.){vec3 p=floor(d*260.);float st=hash(p);if(st>0.9975)col+=vec3(0.9,0.95,1.)*night*vis*(st-0.9975)/0.0025*smoothstep(0.,0.25,h);}
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }`}));
sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);

// ---- 구름 ----
const cc=document.createElement('canvas');cc.width=cc.height=128;const cx2=cc.getContext('2d');const cimg=cx2.createImageData(128,128);
{const cn=makeNoise(seed+99);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const ang=x/128*Math.PI*2,ang2=y/128*Math.PI*2;
  const v=cn(Math.cos(ang)*3+Math.sin(ang2)*0.3,Math.sin(ang)*3)+0.6*cn(Math.cos(ang2)*3+10,Math.sin(ang2)*3+Math.cos(ang)*0.4);
  const i=(y*128+x)*4;cimg.data[i]=cimg.data[i+1]=cimg.data[i+2]=255;cimg.data[i+3]=cl(128+v*160);}}
cx2.putImageData(cimg,0,0);
const cloudTex=new THREE.CanvasTexture(cc);cloudTex.wrapS=cloudTex.wrapT=THREE.RepeatWrapping;cloudTex.magFilter=THREE.NearestFilter;cloudTex.minFilter=THREE.NearestFilter;cloudTex.generateMipmaps=false;
const cloudUni={map:{value:cloudTex},wind:{value:0},color:{value:new THREE.Color(1,1,1)},camPos:{value:new THREE.Vector3()},fadeR:{value:300},cover:{value:0}};
const clouds=new THREE.Mesh(new THREE.PlaneGeometry(1400,1400),new THREE.ShaderMaterial({uniforms:cloudUni,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,
  vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform sampler2D map;uniform float wind,fadeR,cover;uniform vec3 color,camPos;varying vec3 vW;
  void main(){vec2 uv=vec2(vW.x+wind,vW.z)/1536.;float a=texture2D(map,uv).a;if(a<0.73-cover*0.6)discard;
    float d=length(vW.xz-camPos.xz);float f=1.-smoothstep(fadeR*0.35,fadeR,d);
    gl_FragColor=vec4(color*(1.-cover*0.25*step(a,0.6)),(0.82+cover*0.15)*f);
    #include <colorspace_fragment>
  }`}));
clouds.rotation.x=-Math.PI/2;clouds.position.y=128;clouds.renderOrder=-5;scene.add(clouds);

// ================= 지형 생성 =================
function column(x,z){
  if(FLAT)return FLAT_H;
  const c=fbm(nA,x*0.0022,z*0.0022,4);
  const m=ridged(nB,x*0.0055,z*0.0055,4);
  const d=fbm(nC,x*0.025,z*0.025,3);
  const mount=Math.max(0,c+0.15);
  let h=SEA+5+c*16+mount*mount*Math.pow(m,2.2)*95+d*3;
  h=Math.max(4,Math.min(H-12,Math.floor(h)));
  return h;
}
const forestAt=(x,z)=>fbm(nD,x*0.006,z*0.006,2);
const tempAt=(x,z)=>nE(x*0.003,z*0.003);
const CSEED=seed&0xffff;
// 동굴: 두 잡음이 동시에 0 근처인 곳은 굴, 깊은 곳에는 넓은 동굴
function caveAt(x,y,z,h){
  if(FLAT||y<3)return false;
  if(h<=SEA+1&&y>h-5)return false; // 바다·모래밭 바닥은 막아 둠
  if(y>h)return false;
  const sx=x*0.042,sy=y*0.075,sz=z*0.042;
  const a=vnoise3(sx,sy,sz,CSEED);
  if(Math.abs(a)<0.085){const b=vnoise3(sx+31.7,sy+11.3,sz-7.1,CSEED+7);if(Math.abs(b)<0.085)return true;}
  if(y<30){const c=vnoise3(x*0.022,y*0.05,z*0.022,CSEED+13);if(c>0.5-(30-y)*0.004)return true;}
  return false;
}

const chunks=new Map();
const ck=(cx,cz)=>cx+','+cz;
let editsByChunk=new Map();
if(save?.edits)for(const k in save.edits)editsByChunk.set(k,new Map(save.edits[k]));

function computeTops(ch){const d=ch.data;for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){let y=ch.maxY;for(;y>=0;y--){if(BL[d[(y*CS+z)*CS+x]].opaque)break;}ch.top[z*CS+x]=y;}}
function generateChunk(cx,cz){
  const data=new Uint8Array(CS*CS*H);
  const x0=cx*CS,z0=cz*CS;let maxY=SEA+1;
  const idx=(x,y,z)=>(y*CS+z)*CS+x;
  for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){
    const wx=x0+x,wz=z0+z,h=column(wx,wz);
    const slope=FLAT?0:Math.max(Math.abs(column(wx+1,wz)-h),Math.abs(column(wx,wz+1)-h));
    const beach=h<=SEA+1, snowy=!FLAT&&h>78+nC(wx*0.05,wz*0.05)*4, rocky=slope>=3&&h>SEA+3;
    const dirtDepth=3+((hash2(wx,wz,7)*2)|0);
    for(let y=0;y<=h;y++){
      let b=B.STONE;
      if(y===0){data[idx(x,y,z)]=B.BEDROCK;continue;}
      if(y<=2&&hash3(wx,y,wz,5)<0.5)b=B.BEDROCK;
      else if(y===h){b=beach?(h<SEA-2&&nC(wx*0.08,wz*0.08)>0.2?B.GRAVEL:B.SAND):rocky?B.STONE:snowy?B.SNOW:B.GRASS;}
      else if(y>h-dirtDepth){b=beach?(y<h-1?B.SANDSTONE:B.SAND):rocky?B.STONE:B.DIRT;}
      if(b===B.STONE){
        const r=hash3(wx,y,wz,11),cl3=hash3(wx>>1,y>>1,wz>>1,17);
        if(cl3<0.025&&r<0.7&&y<h-2)b=B.COAL;
        else if(y<52&&cl3>0.965&&r<0.6)b=B.IRON_ORE;
        else if(y<26&&cl3<0.034&&cl3>0.025&&r<0.55)b=B.GOLD_ORE;
        else if(y<16&&hash3(wx,y,wz,23)<0.0035)b=B.GEM_ORE;
        else if(y<h-8&&hash3(wx>>2,y>>2,wz>>2,29)<0.012)b=B.GRAVEL;
      }
      if(b!==B.BEDROCK&&caveAt(wx,y,wz,h))b=y<=7?B.LAVA:B.AIR;
      data[idx(x,y,z)]=b;
    }
    for(let y=h+1;y<=SEA;y++)data[idx(x,y,z)]=B.WATER;
    if(h>maxY)maxY=h;
    const surf=data[idx(x,h,z)];
    if(!FLAT&&h>SEA+1&&!rocky&&!snowy&&h+1<H&&surf===B.GRASS){
      const r=hash2(wx,wz,21);const fo=forestAt(wx,wz);
      if(r<0.16+fo*0.1)data[idx(x,h+1,z)]=fo>0.2&&r<0.05?B.FERN:B.TALLGRASS;
      else if(r<0.175)data[idx(x,h+1,z)]=hash2(wx,wz,22)<0.5?B.ROSE:B.DANDELION;
      else if(r<0.181&&fo<0.15)data[idx(x,h+1,z)]=hash2(wx,wz,24)<0.5?B.CARROT_PLANT:B.WHEAT_PLANT;
      else if(r>0.9985&&fo<0.1)data[idx(x,h+1,z)]=B.PUMPKIN;
    }else if(FLAT&&h+1<H){const r=hash2(wx,wz,21);if(r<0.012){const q=hash2(wx,wz,22);data[idx(x,h+1,z)]=q<0.3?B.ROSE:q<0.55?B.DANDELION:q<0.8?B.CARROT_PLANT:B.WHEAT_PLANT;}}
  }
  // 나무 (경계 넘어가는 것도 포함)
  if(!FLAT)for(let tz=z0-3;tz<z0+CS+3;tz++)for(let tx=x0-3;tx<x0+CS+3;tx++){
    const fo=forestAt(tx,tz);const dens=fo>0.15?0.035:fo>-0.1?0.008:0.0015;
    if(hash2(tx,tz,31)>=dens)continue;
    const h=column(tx,tz);if(h<=SEA+1||h>76)continue;
    const slope=Math.max(Math.abs(column(tx+1,tz)-h),Math.abs(column(tx,tz+1)-h));if(slope>=3)continue;
    if(caveAt(tx,h,tz,h)||caveAt(tx,h-1,tz,h))continue;
    const birch=tempAt(tx,tz)>0.25||hash2(tx,tz,33)<0.15;
    const th=4+((hash2(tx,tz,32)*3)|0)+(birch?1:0);
    const log=birch?B.BIRCH:B.LOG, lf=birch?B.BIRCH_LEAVES:B.LEAVES;
    const put=(x,y,z,b,soft)=>{const lx=x-x0,lz=z-z0;if(lx<0||lx>=CS||lz<0||lz>=CS||y<0||y>=H)return;const i=idx(lx,y,lz);const cur=data[i];if(soft&&cur&&!BL[cur].cross)return;data[i]=b;if(y>maxY)maxY=y;};
    const top=h+th;
    for(let y=top-3;y<=top+1;y++){
      const r=y>=top?1:2;
      for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){
        if(Math.abs(dx)===r&&Math.abs(dz)===r&&(y>=top||hash2(tx+dx,tz+dz,y)<0.5))continue;
        put(tx+dx,y,tz+dz,lf,true);
      }
    }
    for(let y=h+1;y<top;y++)put(tx,y,tz,log,false);
    put(tx,h,tz,B.DIRT,false);
  }
  const ch={cx,cz,data,maxY:Math.min(H-1,maxY+1),dirty:true,mesh:null,wmesh:null,lmesh:null,top:new Int16Array(CS*CS),emit:new Set()};
  const ed=editsByChunk.get(ck(cx,cz));
  if(ed)for(const [i,b] of ed){data[i]=b;const y=Math.floor(i/(CS*CS));if(b&&y+1>ch.maxY)ch.maxY=Math.min(H-1,y+1);}
  for(let i=0;i<data.length;i++)if(BL[data[i]].light)ch.emit.add(i);
  computeTops(ch);
  chunks.set(ck(cx,cz),ch);
  return ch;
}

let lastCh=null;
function getChunk(cx,cz){if(lastCh&&lastCh.cx===cx&&lastCh.cz===cz)return lastCh;const c=chunks.get(ck(cx,cz));if(c)lastCh=c;return c;}
function getBlock(x,y,z){
  if(y<0)return B.BEDROCK;if(y>=H)return 0;
  const cx=Math.floor(x/CS),cz=Math.floor(z/CS);const c=getChunk(cx,cz);if(!c)return 0;
  return c.data[(y*CS+(z-cz*CS))*CS+(x-cx*CS)];
}
function topOf(x,z){const cx=Math.floor(x/CS),cz=Math.floor(z/CS);const c=getChunk(cx,cz);if(!c)return -1;return c.top[(z-cz*CS)*CS+(x-cx*CS)];}

// ================= 빛 =================
// 하늘빛: 위가 뚫린 기둥에서 몇 칸 떨어졌는지로 정함
function skyFromTops(topF,x,y,z){
  if(y>topF(x,z))return 1;
  for(let r=1;r<=4;r++){
    for(let k=-r;k<=r;k++){if(y>topF(x+k,z-r)||y>topF(x+k,z+r)||y>topF(x-r,z+k)||y>topF(x+r,z+k))return 1-r*0.22;}
  }
  return 0;
}
function skyAt(x,y,z){return skyFromTops(topOf,x,y,z);}
// 횃불빛 (벽은 통과하지 못함)
const LR=15, LW=CS+LR*2;
const lightBuf=new Uint8Array(LW*LW*H);
function computeBlockLight(ch){
  const x0=ch.cx*CS-LR,z0=ch.cz*CS-LR;const em=[];
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const c=getChunk(ch.cx+dx,ch.cz+dz);if(!c||!c.emit.size)continue;
    for(const i of c.emit){const lx=i%CS,lz=Math.floor(i/CS)%CS,y=Math.floor(i/(CS*CS));const rx=(c.cx*CS+lx)-x0,rz=(c.cz*CS+lz)-z0;
      if(rx<0||rx>=LW||rz<0||rz>=LW)continue;em.push([rx,y,rz,BL[c.data[i]].light]);}}
  if(!em.length)return false;
  lightBuf.fill(0);
  const ref=[];for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)ref.push(getChunk(ch.cx+dx,ch.cz+dz));
  const bAt=(rx,y,rz)=>{const wx=rx+CS-LR,wz=rz+CS-LR;const ix=Math.floor(wx/CS),iz=Math.floor(wz/CS);const c=ref[iz*3+ix];if(!c)return B.STONE;return c.data[(y*CS+(wz-iz*CS))*CS+(wx-ix*CS)];};
  const buckets=[];for(let l=0;l<=15;l++)buckets.push([]);
  for(const [rx,y,rz,l] of em){const k=(y*LW+rz)*LW+rx;if(lightBuf[k]<l){lightBuf[k]=l;buckets[l].push(k);}}
  for(let l=15;l>1;l--){const q=buckets[l];for(let n=0;n<q.length;n++){const k=q[n];if(lightBuf[k]!==l)continue;
    const rx=k%LW,rz=Math.floor(k/LW)%LW,y=Math.floor(k/(LW*LW));
    const tryN=(ax,ay,az)=>{if(ax<0||ax>=LW||az<0||az>=LW||ay<0||ay>=H)return;const kk=(ay*LW+az)*LW+ax;if(lightBuf[kk]>=l-1)return;if(BL[bAt(ax,ay,az)].opaque)return;lightBuf[kk]=l-1;buckets[l-1].push(kk);};
    tryN(rx+1,y,rz);tryN(rx-1,y,rz);tryN(rx,y+1,rz);tryN(rx,y-1,rz);tryN(rx,y,rz+1);tryN(rx,y,rz-1);}}
  return true;
}
function blockLightAt(x,y,z){ // 몹·아이템용 대충 계산
  const cx=Math.floor(x/CS),cz=Math.floor(z/CS);let best=0;
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const c=getChunk(cx+dx,cz+dz);if(!c||!c.emit.size)continue;
    for(const i of c.emit){const lx=i%CS,lz=Math.floor(i/CS)%CS,ly=Math.floor(i/(CS*CS));const d=Math.abs(c.cx*CS+lx+0.5-x)+Math.abs(ly+0.5-y)+Math.abs(c.cz*CS+lz+0.5-z);
      const v=(BL[c.data[i]].light-d)/14;if(v>best)best=v;}}
  return Math.min(1,best);
}
function lightFactor(x,y,z){const s=skyAt(Math.floor(x),Math.floor(y),Math.floor(z));const b=blockLightAt(x,y,z);return Math.max(0.1+0.9*s,b*b*1.1);}

// ================= 메시 만들기 =================
const FACES=[
 {d:[-1,0,0],c:[[0,1,0,0,1],[0,0,0,0,0],[0,1,1,1,1],[0,0,1,1,0]]},
 {d:[1,0,0],c:[[1,1,1,0,1],[1,0,1,0,0],[1,1,0,1,1],[1,0,0,1,0]]},
 {d:[0,-1,0],c:[[1,0,1,1,0],[0,0,1,0,0],[1,0,0,1,1],[0,0,0,0,1]]},
 {d:[0,1,0],c:[[0,1,1,1,1],[1,1,1,0,1],[0,1,0,1,0],[1,1,0,0,0]]},
 {d:[0,0,-1],c:[[1,0,0,0,0],[0,0,0,1,0],[1,1,0,0,1],[0,1,0,1,1]]},
 {d:[0,0,1],c:[[0,0,1,0,0],[1,0,1,1,0],[0,1,1,0,1],[1,1,1,1,1]]},
];
const AOV=[0.42,0.62,0.8,1.0];
const EPS=0.5/(NT*16), EPSV=0.5/16;
function tileUV(t,u,v){return [(t*16)/(NT*16)+EPS+u*(16/(NT*16)-2*EPS), EPSV+v*(1-2*EPSV)];}
function tileUVraw(t,u,v){return [(t*16+u*16)/(NT*16), v];}
function visible(b,n){
  if(n===0)return true;const nb=BL[n];
  if(nb.opaque)return false;
  const bb=BL[b];
  if(bb.glass)return !nb.glass;
  return true;
}
const occ=b=>b&&(BL[b].opaque||BL[b].leaves)?1:0;
function tintAt(x,z){const t=nE(x*0.012,z*0.012)*0.5+0.5;const f=forestAt(x,z);return [0.9+t*0.16-f*0.05,1.0+f*0.03,0.86-t*0.08];}
function fluidTop(get,x,y,z,b){const bl=BL[b];const up=get(x,y+1,z);if(BL[up].fluid===bl.fluid)return 1;return bl.lvl>=8?0.875:Math.max(0.12,bl.lvl/8*0.82);}

function buildChunk(ch){
  const x0=ch.cx*CS,z0=ch.cz*CS,d=ch.data;
  const get=(x,y,z)=>{if(y<0)return B.BEDROCK;if(y>=H)return 0;if(x>=0&&x<CS&&z>=0&&z<CS)return d[(y*CS+z)*CS+x];return getBlock(x0+x,y,z0+z);};
  // 둘레 4칸까지 꼭대기 높이 모아 두기
  const TR=4,TW=CS+TR*2;const tops=new Int16Array(TW*TW);
  for(let z=0;z<TW;z++)for(let x=0;x<TW;x++){const wx=x0+x-TR,wz=z0+z-TR;tops[z*TW+x]=(x>=TR&&x<TR+CS&&z>=TR&&z<TR+CS)?ch.top[(z-TR)*CS+(x-TR)]:topOf(wx,wz);}
  const topF=(x,z)=>{const ix=x+TR,iz=z+TR;if(ix<0||iz<0||ix>=TW||iz>=TW)return topOf(x0+x,z0+z);return tops[iz*TW+ix];};
  const skyCache=new Map();
  const skyL=(x,y,z)=>{const k=(y*40+z+12)*40+x+12;let v=skyCache.get(k);if(v===undefined){v=skyFromTops(topF,x,y,z);skyCache.set(k,v);}return v;};
  const hasBL=computeBlockLight(ch);
  const blk=(x,y,z)=>{if(!hasBL||y<0||y>=H)return 0;return lightBuf[(y*LW+z+LR)*LW+x+LR]/14;};
  const P=[],N=[],U=[],C=[],L=[],I=[];const WP=[],WN=[],WU=[],WI=[];const LP=[],LN=[],LU=[],LI=[];
  const quad=(n0,flip)=>{if(flip)I.push(n0,n0+1,n0+3,n0,n0+3,n0+2);else I.push(n0,n0+1,n0+2,n0+2,n0+1,n0+3);};
  for(let y=0;y<=ch.maxY;y++)for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){
    const b=d[(y*CS+z)*CS+x];if(!b)continue;const bl=BL[b];
    if(bl.cross){
      const wx=x0+x,wz=z0+z;const ox=(hash2(wx,wz,51)-0.5)*0.3,oz=(hash2(wx,wz,52)-0.5)*0.3;
      const tn=bl.tint?tintAt(wx,wz):[1,1,1];const t=bl.t[0];const s=0.15,e=0.85,hh=b===B.TALLGRASS||b===B.FERN?0.9+hash2(wx,wz,53)*0.25:1;
      const sl=skyL(x,y,z),bk=blk(x,y,z);
      const quads=[[[s,s],[e,e]],[[s,e],[e,s]]];
      for(const [a,bq] of quads)for(const flip of [0,1]){
        const n0=P.length/3;
        const pts=flip?[[bq,0,1],[a,0,0],[bq,hh,1],[a,hh,0]]:[[a,0,0],[bq,0,1],[a,hh,0],[bq,hh,1]];
        for(const [pp,py,u] of pts){P.push(x+pp[0]+ox,y+py,z+pp[1]+oz);N.push(0,1,0);U.push(...tileUV(t,flip?1-u:u,py>0?1:0));C.push(tn[0],tn[1],tn[2]);L.push(sl,bk);}
        I.push(n0,n0+1,n0+2,n0+2,n0+1,n0+3);
      }
      continue;
    }
    if(bl.torch){
      // 막대 모양 (벽에 붙은 것은 기울어짐)
      const w=bl.wall;const bx=0.5+(w?w[0]*0.36:0),bz=0.5+(w?w[1]*0.36:0),by=w?0.2:0;const lean=w?[-w[0]*0.26,-w[1]*0.26]:[0,0];
      const hw=1/16,ht=10/16,t=bl.t[0];
      const pt=(lx,ly,lz)=>[x+bx+lx+lean[0]*ly/ht,y+by+ly,z+bz+lz+lean[1]*ly/ht];
      for(const f of FACES){const [fx,fy,fz]=f.d;if(fy===-1)continue;const n0=P.length/3;
        for(const c of f.c){const lx=(c[0]?1:-1)*hw,ly=c[1]?ht:0,lz=(c[2]?1:-1)*hw;P.push(...pt(lx,ly,lz));N.push(fx,fy,fz);
          let u,v;if(fy===1){u=7/16+c[0]*2/16;v=9/16+c[2]*1/16;}else{u=7/16+c[3]*2/16;v=c[4]*ht;}U.push(...tileUVraw(t,u,v));C.push(1,1,1);L.push(1,1);}
        I.push(n0,n0+1,n0+2,n0+2,n0+1,n0+3);}
      continue;
    }
    if(bl.fluid){
      const top=fluidTop(get,x,y,z,b);
      for(const f of FACES){const [dx,dy,dz]=f.d;const n=get(x+dx,y+dy,z+dz);const nb=BL[n];
        if(nb.opaque)continue;let bot=0;
        if(nb.fluid===bl.fluid){if(dy!==0)continue;const nt=fluidTop(get,x+dx,y,z+dz,n);if(nt>=top-0.01)continue;bot=nt;}
        const isW=bl.fluid===1;const PP=isW?WP:LP,NN=isW?WN:LN,UU=isW?WU:LU,II=isW?WI:LI;const n0=PP.length/3;
        for(const [cx,cy,cz] of f.c){const py=y+(cy?top:bot);PP.push(x+cx,py,z+cz);NN.push(dx,dy,dz);
          const wxp=x0+x+cx,wzp=z0+z+cz;if(dy)UU.push(wxp,wzp);else if(dx)UU.push(wzp,py);else UU.push(wxp,py);}
        II.push(n0,n0+1,n0+2,n0+2,n0+1,n0+3);}
      continue;
    }
    for(const f of FACES){
      const [dx,dy,dz]=f.d;const n=get(x+dx,y+dy,z+dz);
      if(!visible(b,n))continue;
      const t=dy===1?bl.t[0]:dy===-1?bl.t[2]:bl.t[1];
      const tint=(bl.tint||(bl.tintTop&&dy===1))?tintAt(x0+x,z0+z):null;
      const ao=[],lb=[];
      const ax=dx!==0?[1,2]:dy!==0?[0,2]:[0,1];
      const bx=x+dx,by=y+dy,bz=z+dz;
      const sl=skyL(bx,by,bz),lc=blk(bx,by,bz);
      for(const corner of f.c){
        const o1=[0,0,0],o2=[0,0,0];o1[ax[0]]=corner[ax[0]]?1:-1;o2[ax[1]]=corner[ax[1]]?1:-1;
        const b1=get(bx+o1[0],by+o1[1],bz+o1[2]),b2=get(bx+o2[0],by+o2[1],bz+o2[2]),b3=get(bx+o1[0]+o2[0],by+o1[1]+o2[1],bz+o1[2]+o2[2]);
        const s1=occ(b1),s2=occ(b2),cr=occ(b3);
        ao.push(s1&&s2?0:3-(s1+s2+cr));
        if(hasBL){let s=lc,nn=1;if(!BL[b1].opaque){s+=blk(bx+o1[0],by+o1[1],bz+o1[2]);nn++;}if(!BL[b2].opaque){s+=blk(bx+o2[0],by+o2[1],bz+o2[2]);nn++;}if(!(s1&&s2)&&!BL[b3].opaque){s+=blk(bx+o1[0]+o2[0],by+o1[1]+o2[1],bz+o1[2]+o2[2]);nn++;}lb.push(s/nn);}else lb.push(0);
      }
      const n0=P.length/3;
      f.c.forEach((cr,k)=>{P.push(x+cr[0],y+cr[1],z+cr[2]);N.push(dx,dy,dz);U.push(...tileUV(t,cr[3],cr[4]));const a=AOV[ao[k]];
        if(tint)C.push(a*tint[0],a*tint[1],a*tint[2]);else C.push(a,a,a);L.push(sl,lb[k]);});
      quad(n0,ao[0]+ao[3]>ao[1]+ao[2]);
    }
  }
  const mk=(pos,nor,uv,col,ind,lt)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));if(col)g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));if(lt)g.setAttribute('lt',new THREE.Float32BufferAttribute(lt,2));g.setIndex(ind);g.computeBoundingSphere();return g;};
  for(const k of ['mesh','wmesh','lmesh'])if(ch[k]){scene.remove(ch[k]);ch[k].geometry.dispose();ch[k]=null;}
  if(I.length){const m=new THREE.Mesh(mk(P,N,U,C,I,L),solidMat);m.position.set(x0,0,z0);m.castShadow=m.receiveShadow=true;m.customDepthMaterial=depthMat;scene.add(m);ch.mesh=m;}
  if(WI.length){const m=new THREE.Mesh(mk(WP,WN,WU,null,WI),waterMat);m.position.set(x0,0,z0);m.receiveShadow=true;scene.add(m);ch.wmesh=m;}
  if(LI.length){const m=new THREE.Mesh(mk(LP,LN,LU,null,LI),lavaMat);m.position.set(x0,0,z0);scene.add(m);ch.lmesh=m;}
  ch.dirty=false;
}

function neighborsReady(ch){for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)if(!chunks.has(ck(ch.cx+dx,ch.cz+dz)))return false;return true;}
let OFFS=[];
function buildOffsets(){OFFS=[];const r=RD+2;for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++)OFFS.push([dx,dz,dx*dx+dz*dz]);OFFS.sort((a,b)=>a[2]-b[2]);}
buildOffsets();
function unloadChunk(k,ch){for(const m of ['mesh','wmesh','lmesh'])if(ch[m]){scene.remove(ch[m]);ch[m].geometry.dispose();}chunks.delete(k);if(lastCh===ch)lastCh=null;}
let unloadTimer=0;
function updateChunks(genBudget=3,meshBudget=2){
  const pcx=Math.floor(player.pos.x/CS),pcz=Math.floor(player.pos.z/CS);
  const gR=(RD+1.5)**2,mR=(RD+0.5)**2;let g=0,m=0;
  for(const [dx,dz,dd] of OFFS){if(dd>gR)break;const k=ck(pcx+dx,pcz+dz);if(!chunks.has(k)){generateChunk(pcx+dx,pcz+dz);if(++g>=genBudget)break;}}
  const t0=performance.now();
  for(const [dx,dz,dd] of OFFS){if(dd>mR)break;const ch=chunks.get(ck(pcx+dx,pcz+dz));if(ch&&ch.dirty&&neighborsReady(ch)){buildChunk(ch);if(++m>=meshBudget||performance.now()-t0>10)break;}}
  if(++unloadTimer>60){unloadTimer=0;const uR=(RD+3)**2;for(const [k,ch] of chunks){const dx=ch.cx-pcx,dz=ch.cz-pcz;if(dx*dx+dz*dz>uR)unloadChunk(k,ch);}}
}

// 블록 바꾸기 (defer면 모아 두었다가 한꺼번에 다시 그림)
const pendingRebuild=new Set();
function setBlock(x,y,z,b,defer){
  if(y<0||y>=H)return;const cx=Math.floor(x/CS),cz=Math.floor(z/CS);const ch=getChunk(cx,cz);if(!ch)return;
  const lx=x-cx*CS,lz=z-cz*CS,i=(y*CS+lz)*CS+lx;const old=ch.data[i];if(old===b)return;ch.data[i]=b;if(b&&y+1>ch.maxY)ch.maxY=Math.min(H-1,y+1);
  const k=ck(cx,cz);if(!editsByChunk.has(k))editsByChunk.set(k,new Map());editsByChunk.get(k).set(i,b);
  if(BL[b].light)ch.emit.add(i);else ch.emit.delete(i);
  // 꼭대기 높이 다시 계산
  const ti=lz*CS+lx;if(BL[b].opaque){if(y>ch.top[ti])ch.top[ti]=y;}else if(y===ch.top[ti]){let yy=y-1;while(yy>=0&&!BL[ch.data[(yy*CS+lz)*CS+lx]].opaque)yy--;ch.top[ti]=yy;}
  const lightChange=BL[b].light||BL[old].light||BL[b].opaque!==BL[old].opaque;
  const near=new Set([ch]);
  const nx=lx<=4?-1:lx>=CS-5?1:0,nz=lz<=4?-1:lz>=CS-5?1:0;
  const add=(a,c)=>{const n=getChunk(cx+a,cz+c);if(n)near.add(n);};
  if(nx)add(nx,0);if(nz)add(0,nz);if(nx&&nz)add(nx,nz);
  if(lightChange)for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const n=getChunk(cx+a,cz+c);if(!n)continue;if(n.emit.size||BL[b].light||BL[old].light||a===0&&c===0)near.add(n);
    else for(let a2=-1;a2<=1;a2++)for(let c2=-1;c2<=1;c2++){const m=getChunk(cx+a+a2,cz+c+c2);if(m&&m.emit.size){near.add(n);}}}
  for(const n of near){if(defer)pendingRebuild.add(n);else if(n.mesh||n===ch||!n.dirty)buildChunk(n);}
  dirtySave=true;
  if(!defer)fluidNear(x,y,z);
}
function flushRebuild(){for(const n of pendingRebuild)buildChunk(n);pendingRebuild.clear();}

// ================= 물·용암 흐름 =================
const fq=[];const fqSet=new Set();
function fluidSched(x,y,z){const k=x+','+y+','+z;if(fqSet.has(k))return;fqSet.add(k);fq.push([x,y,z]);}
function fluidNear(x,y,z){fluidSched(x,y,z);fluidSched(x+1,y,z);fluidSched(x-1,y,z);fluidSched(x,y+1,z);fluidSched(x,y-1,z);fluidSched(x,y,z+1);fluidSched(x,y,z-1);}
const passable=b=>b===0||BL[b].cross;
function fluidUpdate(x,y,z,tick){
  const b=getBlock(x,y,z);const bl=BL[b];
  if(!getChunk(Math.floor(x/CS),Math.floor(z/CS)))return;
  const nearLava=bl.lava||[[1,0,0],[-1,0,0],[0,1,0],[0,0,1],[0,0,-1]].some(([a,c,e])=>BL[getBlock(x+a,y+c,z+e)].lava);
  if(nearLava&&!bl.water&&tick%3!==0){fluidSched(x,y,z);return;}
  // 용암이 물을 만나면 굳음
  if(bl.lava){for(const [a,c,e] of [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0]])if(BL[getBlock(x+a,y+c,z+e)].water){setBlock(x,y,z,bl.lvl>=8?B.OBSIDIAN:B.COBBLE,true);hiss(x,y,z);fluidNear2(x,y,z);return;}}
  if(bl.fluid&&bl.lvl>=8){spreadFrom(x,y,z,bl.fluid,8);return;}
  if(!(passable(b)||bl.fluid))return;
  // 흐르는 칸 또는 빈칸: 주변에서 들어올 세기 계산
  let best=0,kind=0;
  for(const k of [1,2]){
    const step=k===1?1:2;
    let v=0;const up=BL[getBlock(x,y+1,z)];if(up.fluid===k)v=7;
    for(const [a,e] of [[1,0],[-1,0],[0,1],[0,-1]]){const nb=BL[getBlock(x+a,y,z+e)];if(nb.fluid!==k)continue;
      const below=getBlock(x+a,y-1,z+e);if(nb.lvl<8&&(passable(below)||BL[below].fluid===k))continue;
      v=Math.max(v,nb.lvl-step);}
    if(v>best){best=v;kind=k;}
  }
  if(best<=0){if(bl.fluid){setBlock(x,y,z,0,true);fluidNear2(x,y,z);}return;}
  const nid=fluidId(kind,best);
  if(nid!==b){if(BL[b].cross){/* 물에 풀이 쓸려감 */}setBlock(x,y,z,nid,true);fluidNear2(x,y,z);}
  spreadFrom(x,y,z,kind,best);
}
function spreadFrom(x,y,z,kind,l){
  const below=getBlock(x,y-1,z);
  if(passable(below)){fluidSched(x,y-1,z);return;}
  if(BL[below].fluid===kind&&l<8)return;
  for(const [a,e] of [[1,0],[-1,0],[0,1],[0,-1]]){const nb=getBlock(x+a,y,z+e);if(passable(nb)||(BL[nb].fluid===kind&&BL[nb].lvl<l-1)||(BL[nb].fluid&&BL[nb].fluid!==kind))fluidSched(x+a,y,z+e);}
}
function fluidNear2(x,y,z){for(const [a,c,e] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]])fluidSched(x+a,y+c,z+e);}
let fluidT=0,fluidTick=0;
function updateFluids(dt){
  fluidT+=dt;if(fluidT<0.3)return;fluidT=0;fluidTick++;
  const n=Math.min(fq.length,400);const batch=fq.splice(0,n);for(const [x,y,z] of batch)fqSet.delete(x+','+y+','+z);
  for(const [x,y,z] of batch)fluidUpdate(x,y,z,fluidTick);
  flushRebuild();
}
function hiss(x,y,z){if(!actxA)return;const d=Math.hypot(x-player.pos.x,y-player.pos.y,z-player.pos.z);if(d>20)return;noiseSound(0.35,'highpass',2400,0.18*(1-d/20));puffAt(x+0.5,y+0.9,z+0.5,6);}
