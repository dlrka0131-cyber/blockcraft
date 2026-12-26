import * as THREE from 'three';

// ================= 기본 설정 =================
const CS = 16, H = 112, SEA = 34;
const SAVE_KEY = 'blockland-save-v1';
let save = null;
try { save = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) {}
const seed = save?.seed ?? Math.floor(Math.random() * 1e9);
let RD = save?.rd ?? 8;
const FLAT = save ? !!save.flat : true, FLAT_H = SEA+6; // 처음 시작하면 평지 세계
const CREATIVE = !!save?.creative;
let dirtySave=false,noSave=false;

function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
function hash2(x,z,s){let h=(Math.imul(x,374761393)+Math.imul(z,668265263)+Math.imul(s,1442695041))|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296;}
function hash3(x,y,z,s){let h=(Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1103515245)+Math.imul(s,1442695041))|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296;}
function vnoise3(x,y,z,s){
  const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z),fx=x-ix,fy=y-iy,fz=z-iz;
  const u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),w=fz*fz*(3-2*fz);
  const h=(a,b,c)=>hash3(ix+a,iy+b,iz+c,s);
  const x00=h(0,0,0)+(h(1,0,0)-h(0,0,0))*u, x10=h(0,1,0)+(h(1,1,0)-h(0,1,0))*u;
  const x01=h(0,0,1)+(h(1,0,1)-h(0,0,1))*u, x11=h(0,1,1)+(h(1,1,1)-h(0,1,1))*u;
  const y0=x00+(x10-x00)*v, y1=x01+(x11-x01)*v;
  return (y0+(y1-y0)*w)*2-1;
}
function makeNoise(sd){
  const rnd = mulberry32(sd); const p = new Uint8Array(512); const perm=[...Array(256).keys()];
  for(let i=255;i>0;i--){const j=Math.floor(rnd()*(i+1));[perm[i],perm[j]]=[perm[j],perm[i]];}
  for(let i=0;i<512;i++)p[i]=perm[i&255];
  const G=[[1,1],[-1,1],[1,-1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]];
  const F2=0.5*(Math.sqrt(3)-1), G2=(3-Math.sqrt(3))/6;
  return (xin,yin)=>{
    const s=(xin+yin)*F2, i=Math.floor(xin+s), j=Math.floor(yin+s), t=(i+j)*G2;
    const x0=xin-(i-t), y0=yin-(j-t); const i1=x0>y0?1:0, j1=x0>y0?0:1;
    const x1=x0-i1+G2, y1=y0-j1+G2, x2=x0-1+2*G2, y2=y0-1+2*G2; const ii=i&255, jj=j&255;
    let n=0, t0=0.5-x0*x0-y0*y0, t1=0.5-x1*x1-y1*y1, t2=0.5-x2*x2-y2*y2;
    if(t0>0){const g=G[p[ii+p[jj]]&7];t0*=t0;n+=t0*t0*(g[0]*x0+g[1]*y0);}
    if(t1>0){const g=G[p[ii+i1+p[jj+j1]]&7];t1*=t1;n+=t1*t1*(g[0]*x1+g[1]*y1);}
    if(t2>0){const g=G[p[ii+1+p[jj+1]]&7];t2*=t2;n+=t2*t2*(g[0]*x2+g[1]*y2);}
    return 70*n;
  };
}
const nA=makeNoise(seed), nB=makeNoise(seed+1), nC=makeNoise(seed+2), nD=makeNoise(seed+3), nE=makeNoise(seed+4);
const fbm=(n,x,z,o)=>{let a=1,f=1,s=0,m=0;for(let i=0;i<o;i++){s+=a*n(x*f,z*f);m+=a;a*=0.5;f*=2;}return s/m;};
const ridged=(n,x,z,o)=>{let a=1,f=1,s=0,m=0;for(let i=0;i<o;i++){s+=a*(1-Math.abs(n(x*f,z*f)));m+=a;a*=0.5;f*=2;}return s/m;};

// ================= 블록 =================
const TN=['grass_top','grass_side','dirt','stone','sand','log_side','log_top','leaves','planks','glass','cobble','snow','snow_side','brick','tallgrass','rose','dandelion','coal','gravel','birch_side','birch_top','birch_leaves','fern',
  'bedrock','iron_ore','gold_ore','gem_ore','sandstone_top','sandstone_side','stonebrick','mossy','birch_planks','wool','bookshelf','table_top','table_side','obsidian','ice','lava','torch','pumpkin_side','pumpkin_top','iron_block','gold_block','gem_block','water','carrot_plant','wheat_plant'];
const T={}; TN.forEach((n,i)=>T[n]=i);
const NT=64;
const B={AIR:0,GRASS:1,DIRT:2,STONE:3,SAND:4,WATER:5,LOG:6,LEAVES:7,PLANKS:8,GLASS:9,COBBLE:10,SNOW:11,BRICK:12,TALLGRASS:13,ROSE:14,DANDELION:15,COAL:16,GRAVEL:17,BIRCH:18,BIRCH_LEAVES:19,FERN:20,
  BEDROCK:21,IRON_ORE:22,GOLD_ORE:23,GEM_ORE:24,SANDSTONE:25,STONE_BRICK:26,MOSSY:27,BIRCH_PLANKS:28,WOOL:29,BOOKSHELF:30,TABLE:31,OBSIDIAN:32,ICE:33,LAVA:34,TORCH:35,TORCH_E:36,TORCH_W:37,TORCH_S:38,TORCH_N:39,
  PUMPKIN:40,IRON_BLOCK:41,GOLD_BLOCK:42,GEM_BLOCK:43,CARROT_PLANT:44,WHEAT_PLANT:45};
const WFLOW=50, LFLOW=60; // 흐르는 물 50~56(세기 1~7), 흐르는 용암 60~66
// 아이템 (블록이 아닌 것)
const I={STICK:200,COAL:201,IRON:202,GOLD:203,GEM:204,BUCKET:205,WATER_BUCKET:206,LAVA_BUCKET:207,CLUB:208,PORK:209,CHICKEN:210,FEATHER:211,RABBIT:212,APPLE:213,FRAME:214,HORN:215,WISP:216,CARROT:217,WHEAT:218,BREAD:219};
const BL=[];
const def=(id,o)=>{BL[id]=Object.assign({solid:1,opaque:1,cross:0,water:0,lava:0,fluid:0,lvl:0,tint:0,leaves:0,glass:0,torch:0,light:0},o);};
def(0,{name:'공기',solid:0,opaque:0});
def(B.GRASS,{name:'잔디 블록',t:[T.grass_top,T.grass_side,T.dirt],tintTop:1});
def(B.DIRT,{name:'흙',t:[T.dirt,T.dirt,T.dirt]});
def(B.STONE,{name:'돌',t:[T.stone,T.stone,T.stone]});
def(B.SAND,{name:'모래',t:[T.sand,T.sand,T.sand]});
def(B.WATER,{name:'물',solid:0,opaque:0,water:1,fluid:1,lvl:8,t:[T.water,T.water,T.water]});
def(B.LOG,{name:'참나무 원목',t:[T.log_top,T.log_side,T.log_top]});
def(B.LEAVES,{name:'참나무 잎',t:[T.leaves,T.leaves,T.leaves],opaque:0,leaves:1,tint:1});
def(B.PLANKS,{name:'나무 판자',t:[T.planks,T.planks,T.planks]});
def(B.GLASS,{name:'유리',t:[T.glass,T.glass,T.glass],opaque:0,glass:1});
def(B.COBBLE,{name:'조약돌',t:[T.cobble,T.cobble,T.cobble]});
def(B.SNOW,{name:'눈 덮인 흙',t:[T.snow,T.snow_side,T.dirt]});
def(B.BRICK,{name:'벽돌',t:[T.brick,T.brick,T.brick]});
def(B.TALLGRASS,{name:'풀',t:[T.tallgrass,T.tallgrass,T.tallgrass],solid:0,opaque:0,cross:1,tint:1});
def(B.ROSE,{name:'빨간 꽃',t:[T.rose,T.rose,T.rose],solid:0,opaque:0,cross:1});
def(B.CARROT_PLANT,{name:'당근 풀',t:[T.carrot_plant,T.carrot_plant,T.carrot_plant],solid:0,opaque:0,cross:1});
def(B.WHEAT_PLANT,{name:'밀 풀',t:[T.wheat_plant,T.wheat_plant,T.wheat_plant],solid:0,opaque:0,cross:1});
def(B.DANDELION,{name:'노란 꽃',t:[T.dandelion,T.dandelion,T.dandelion],solid:0,opaque:0,cross:1});
def(B.COAL,{name:'석탄 광석',t:[T.coal,T.coal,T.coal]});
def(B.GRAVEL,{name:'자갈',t:[T.gravel,T.gravel,T.gravel]});
def(B.BIRCH,{name:'자작나무 원목',t:[T.birch_top,T.birch_side,T.birch_top]});
def(B.BIRCH_LEAVES,{name:'자작나무 잎',t:[T.birch_leaves,T.birch_leaves,T.birch_leaves],opaque:0,leaves:1,tint:1});
def(B.FERN,{name:'고사리',t:[T.fern,T.fern,T.fern],solid:0,opaque:0,cross:1,tint:1});
def(B.BEDROCK,{name:'단단한 바위',t:[T.bedrock,T.bedrock,T.bedrock],unbreak:1});
def(B.IRON_ORE,{name:'철광석',t:[T.iron_ore,T.iron_ore,T.iron_ore]});
def(B.GOLD_ORE,{name:'금광석',t:[T.gold_ore,T.gold_ore,T.gold_ore]});
def(B.GEM_ORE,{name:'보석 광석',t:[T.gem_ore,T.gem_ore,T.gem_ore]});
def(B.SANDSTONE,{name:'사암',t:[T.sandstone_top,T.sandstone_side,T.sandstone_top]});
def(B.STONE_BRICK,{name:'돌벽돌',t:[T.stonebrick,T.stonebrick,T.stonebrick]});
def(B.MOSSY,{name:'이끼 낀 조약돌',t:[T.mossy,T.mossy,T.mossy]});
def(B.BIRCH_PLANKS,{name:'자작나무 판자',t:[T.birch_planks,T.birch_planks,T.birch_planks]});
def(B.WOOL,{name:'양털',t:[T.wool,T.wool,T.wool]});
def(B.BOOKSHELF,{name:'책장',t:[T.planks,T.bookshelf,T.planks]});
def(B.TABLE,{name:'제작대',t:[T.table_top,T.table_side,T.planks]});
def(B.OBSIDIAN,{name:'흑요석',t:[T.obsidian,T.obsidian,T.obsidian]});
def(B.ICE,{name:'얼음',t:[T.ice,T.ice,T.ice]});
def(B.LAVA,{name:'용암',solid:0,opaque:0,lava:1,fluid:2,lvl:8,light:14,t:[T.lava,T.lava,T.lava]});
def(B.TORCH,{name:'횃불',solid:0,opaque:0,torch:1,light:14,t:[T.torch,T.torch,T.torch]});
[[B.TORCH_E,[1,0]],[B.TORCH_W,[-1,0]],[B.TORCH_S,[0,1]],[B.TORCH_N,[0,-1]]].forEach(([id,w])=>def(id,{name:'횃불',solid:0,opaque:0,torch:1,wall:w,light:14,t:[T.torch,T.torch,T.torch]}));
def(B.PUMPKIN,{name:'호박',t:[T.pumpkin_top,T.pumpkin_side,T.pumpkin_top]});
def(B.IRON_BLOCK,{name:'철 블록',t:[T.iron_block,T.iron_block,T.iron_block]});
def(B.GOLD_BLOCK,{name:'금 블록',t:[T.gold_block,T.gold_block,T.gold_block]});
def(B.GEM_BLOCK,{name:'보석 블록',t:[T.gem_block,T.gem_block,T.gem_block]});
for(let l=1;l<=7;l++){def(WFLOW+l-1,{name:'물',solid:0,opaque:0,water:1,fluid:1,lvl:l,t:[T.water,T.water,T.water]});def(LFLOW+l-1,{name:'용암',solid:0,opaque:0,lava:1,fluid:2,lvl:l,light:13,t:[T.lava,T.lava,T.lava]});}
const fluidId=(kind,l)=>l>=8?(kind===1?B.WATER:B.LAVA):(kind===1?WFLOW:LFLOW)+l-1;

// 아이템 정보
const ITEM={
  [I.STICK]:{name:'막대기'},[I.COAL]:{name:'석탄'},[I.IRON]:{name:'철 조각'},[I.GOLD]:{name:'금 조각'},[I.GEM]:{name:'푸른 보석'},
  [I.BUCKET]:{name:'양동이',stack:16},[I.WATER_BUCKET]:{name:'물 양동이',stack:1},[I.LAVA_BUCKET]:{name:'용암 양동이',stack:1},
  [I.CLUB]:{name:'도깨비 방망이',stack:1,dmg:10},[I.PORK]:{name:'돼지고기',food:5},[I.CHICKEN]:{name:'닭고기',food:4},[I.FEATHER]:{name:'깃털'},
  [I.RABBIT]:{name:'토끼고기',food:4},[I.APPLE]:{name:'사과',food:3},[I.FRAME]:{name:'액자',stack:16},[I.HORN]:{name:'도깨비 뿔'},[I.WISP]:{name:'도깨비불 조각'},[I.CARROT]:{name:'당근',food:3},[I.WHEAT]:{name:'밀'},[I.BREAD]:{name:'빵',food:6},
};
const isBlock=id=>id<200;
const nameOf=id=>isBlock(id)?BL[id].name:ITEM[id].name;
const maxStack=id=>isBlock(id)?64:(ITEM[id].stack||64);
// 블록을 부쉈을 때 나오는 것
function dropsOf(b){
  const bl=BL[b];if(!bl||bl.fluid)return [];
  if(bl.torch)return [[B.TORCH,1]];
  if(b===B.TALLGRASS||b===B.FERN)return Math.random()<0.1?[[I.WHEAT,1]]:[];
  if(b===B.CARROT_PLANT)return [[I.CARROT,1+(Math.random()<0.5?1:0)]];
  if(b===B.WHEAT_PLANT)return [[I.WHEAT,1+(Math.random()<0.6?1:0)]];
  if(b===B.LEAVES||b===B.BIRCH_LEAVES)return Math.random()<0.08?[[I.APPLE,1]]:Math.random()<0.1?[[I.STICK,1]]:[];
  if(b===B.COAL)return [[I.COAL,1]];
  if(b===B.IRON_ORE)return [[I.IRON,1]];
  if(b===B.GOLD_ORE)return [[I.GOLD,1]];
  if(b===B.GEM_ORE)return [[I.GEM,1]];
  if(b===B.GLASS||b===B.ICE)return [];
  return [[b,1]];
}
const START_HOTBAR=[B.GRASS,B.DIRT,B.STONE,B.COBBLE,B.PLANKS,B.LOG,B.GLASS,B.TORCH,B.TABLE];
const ALL_IDS=[...Object.values(B).filter(b=>b&&!(BL[b].torch&&BL[b].wall)),...Object.values(I)];

// ================= 텍스처 그리기 =================
const atlasCanvas=document.createElement('canvas'); atlasCanvas.width=NT*16; atlasCanvas.height=16;
const actx=atlasCanvas.getContext('2d');
const img=actx.createImageData(NT*16,16);
const R=mulberry32(4242);
const cl=v=>v<0?0:v>255?255:v|0;
function P(t,x,y,r,g,b,a=255){x&=15;y&=15;const i=(y*NT*16+t*16+x)*4;img.data[i]=cl(r);img.data[i+1]=cl(g);img.data[i+2]=cl(b);img.data[i+3]=a;}
function G(t,x,y){const i=(y*NT*16+t*16+x)*4;return [img.data[i],img.data[i+1],img.data[i+2]];}
function vnoise(cells){const g=[];for(let i=0;i<cells*cells;i++)g.push(R());const s=16/cells;
  return (x,y)=>{const fx=x/s,fy=y/s,ix=Math.floor(fx),iy=Math.floor(fy),tx=fx-ix,ty=fy-iy;
    const v=(a,b)=>g[((b%cells+cells)%cells)*cells+((a%cells+cells)%cells)];
    const sx=tx*tx*(3-2*tx), sy=ty*ty*(3-2*ty);
    return (v(ix,iy)*(1-sx)+v(ix+1,iy)*sx)*(1-sy)+(v(ix,iy+1)*(1-sx)+v(ix+1,iy+1)*sx)*sy;};}
const each=f=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++)f(x,y);};
const j=a=>(R()*2-1)*a;

function pGrassTop(t){const n=vnoise(4);each((x,y)=>{const v=n(x,y)*0.25+0.88+j(0.09);let r=92*v,g=158*v,b=58*v;if(R()<0.12){r*=0.78;g*=0.8;b*=0.78;}if(R()<0.05){r*=1.15;g*=1.12;}P(t,x,y,r,g,b);});}
function pDirt(t){const n=vnoise(4);each((x,y)=>{const v=0.85+n(x,y)*0.25+j(0.07);let r=124*v,g=88*v,b=60*v;const q=R();if(q<0.07){r*=0.72;g*=0.7;b*=0.7;}else if(q<0.11){r*=1.2;g*=1.18;b*=1.15;}P(t,x,y,r,g,b);});}
function pGrassSide(t){pDirt(t);for(let x=0;x<16;x++){const len=3+Math.floor(R()*2.6)+(R()<0.2?2:0);for(let y=0;y<len;y++){const v=0.9+j(0.1);P(t,x,y,90*v,150*v,56*v);}if(R()<0.5)P(t,x,len,70,118,44);}}
function pStone(t){const n=vnoise(4),n2=vnoise(8);each((x,y)=>{let v=112+n(x,y)*22+n2(x,y)*14+j(7);if(n2(x,y)>0.78)v-=18;P(t,x,y,v,v,v+3);});}
function pSand(t){const n=vnoise(4);each((x,y)=>{const v=0.94+n(x,y)*0.08+j(0.04);let r=222*v,g=208*v,b=160*v;if(R()<0.08){r*=0.9;g*=0.88;b*=0.85;}P(t,x,y,r,g,b);});}
function pGravel(t){each((x,y)=>{const q=R();const v=q<0.3?90:q<0.6?125:q<0.85?150:105;const w=v+j(10);P(t,x,y,w*1.02,w,w*0.95);});
  for(let k=0;k<9;k++){const cx=R()*16|0,cy=R()*16|0,c=100+R()*70;for(let dy=0;dy<2;dy++)for(let dx=0;dx<3;dx++)P(t,cx+dx,cy+dy,c+j(8),c*0.97,c*0.92);}}
function pLogSide(t){const cols=[];for(let x=0;x<16;x++)cols.push(0.85+R()*0.25);each((x,y)=>{let v=cols[x]*(0.95+j(0.06));if(x%5===2)v*=0.75;P(t,x,y,102*v,78*v,48*v);});}
function pLogTop(t){each((x,y)=>{const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));if(d>6.5){const v=0.9+j(0.1);P(t,x,y,96*v,74*v,46*v);}else{const ring=Math.floor(d)%2;const v=0.95+j(0.04);ring?P(t,x,y,168*v,134*v,84*v):P(t,x,y,186*v,152*v,98*v);}});}
function pLeaves(t,base){const n=vnoise(4);each((x,y)=>{if(R()<0.2){P(t,x,y,0,0,0,0);return;}const v=0.75+n(x,y)*0.35+j(0.12);P(t,x,y,base[0]*v,base[1]*v,base[2]*v);});}
function pPlanks(t,c=[166,133,84]){each((x,y)=>{const board=y>>2;const row=[1.0,0.93,1.04,0.96][board];let v=row*(0.96+j(0.04))*(0.97+0.03*Math.sin(x*0.9+board*3));let r=c[0]*v,g=c[1]*v,b=c[2]*v;if(y%4===3){r*=0.68;g*=0.66;b*=0.64;}if(x===((board*7+3)&15)&&y%4!==3){r*=0.72;g*=0.7;b*=0.68;}P(t,x,y,r,g,b);});}
function pGlass(t){each((x,y)=>{const edge=x===0||y===0||x===15||y===15;if(edge)P(t,x,y,205,230,240);else if((x-y===4||x-y===5)&&x>4&&x<12)P(t,x,y,255,255,255,210);else if(x===13&&y>9&&y<13)P(t,x,y,255,255,255,210);else P(t,x,y,0,0,0,0);});}
function pCobble(t){const pts=[];for(let i=0;i<10;i++)pts.push([R()*16,R()*16,0.8+R()*0.45]);
  each((x,y)=>{let d1=99,d2=99,c=0;for(let i=0;i<pts.length;i++)for(let ox=-16;ox<=16;ox+=16)for(let oy=-16;oy<=16;oy+=16){const dx=x+0.5-pts[i][0]-ox,dy=y+0.5-pts[i][1]-oy,d=Math.sqrt(dx*dx+dy*dy);if(d<d1){d2=d1;d1=d;c=i;}else if(d<d2)d2=d;}
    if(d2-d1<1.1){const v=62+j(8);P(t,x,y,v,v,v);}else{const v=(118*pts[c][2])*(1.08-d1*0.035)+j(7);P(t,x,y,v,v,v+2);}});}
function pSnow(t){each((x,y)=>{const v=240+j(6);P(t,x,y,v,v+2,v+6);});}
function pSnowSide(t){pDirt(t);for(let x=0;x<16;x++){const len=3+Math.floor(R()*3);for(let y=0;y<len;y++){const v=238+j(8);P(t,x,y,v,v+2,v+6);}}}
function pBrick(t){each((x,y)=>{const row=y>>2;const off=row%2?0:4;if(y%4===3||((x+off)&7)===0){const v=175+j(10);P(t,x,y,v,v*0.97,v*0.92);}else{const v=0.9+j(0.08);P(t,x,y,152*v,72*v,56*v);}});}
function clear(t){each((x,y)=>P(t,x,y,0,0,0,0));}
function pTallGrass(t,fern){clear(t);for(let k=0;k<(fern?6:9);k++){let x=1+R()*14,h=6+R()*9,lean=(R()-0.5)*0.5;for(let i=0;i<h;i++){const v=0.7+(i/h)*0.5;P(t,Math.round(x+lean*i),15-i,(fern?70:96)*v,(fern?140:166)*v,(fern?58:62)*v);if(fern&&i>2&&i%2===0){P(t,Math.round(x+lean*i)-1,15-i,64*v,128*v,52*v);P(t,Math.round(x+lean*i)+1,15-i,64*v,128*v,52*v);}}}}
function pCarrotPlant(t){clear(t);for(const [x,h,l] of [[4,8,-0.3],[7,10,0],[10,8,0.3],[6,7,-0.15],[9,9,0.15]])for(let i=0;i<h;i++){const v=0.7+i/h*0.45;const xx=Math.round(x+l*i);P(t,xx,13-i,70*v,150*v,52*v);if(i>3&&i%2)P(t,xx+(l<0?-1:1),13-i,60*v,135*v,46*v);}
  for(const [x,y] of [[6,14],[7,14],[8,14],[9,14],[7,15],[8,15]])P(t,x,y,232+j(10),122+j(10),30);}
function pWheatPlant(t){clear(t);for(const x of [2,5,8,11,14]){const h=11+(R()*3|0);for(let i=0;i<h;i++)P(t,x,15-i,i<h-5?150:210,i<h-5?170:180,i<h-5?70:90);for(let i=h-5;i<h;i+=1){P(t,x-1,15-i,224+j(8),190+j(8),96);if(i%2)P(t,x+1,15-i,214+j(8),178+j(8),84);}P(t,x,15-h,230,200,110);}}
function pFlower(t,col){clear(t);for(let y=8;y<16;y++)P(t,7,y,64,130,44);P(t,6,12,70,140,48);P(t,5,11,70,140,48);P(t,8,13,70,140,48);P(t,9,12,70,140,48);
  const pet=[[7,3],[6,4],[8,4],[5,5],[6,5],[7,5],[8,5],[9,5],[6,6],[7,6],[8,6],[7,7],[6,3],[8,3]];pet.forEach(([x,y])=>P(t,x,y,col[0]+j(15),col[1]+j(15),col[2]+j(10)));P(t,7,5,col[3],col[4],col[5]);}
function pOre(t,c,dark){pStone(t);for(let k=0;k<6;k++){const cx=1+R()*13|0,cy=1+R()*13|0;for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++)if(R()<0.85){const v=0.85+j(0.15);P(t,cx+dx,cy+dy,c[0]*v,c[1]*v,c[2]*v);}if(dark)P(t,cx+1,cy+1,dark[0],dark[1],dark[2]);}}
function pBirchSide(t){each((x,y)=>{const v=220+j(10);P(t,x,y,v,v*0.98,v*0.92);});for(let k=0;k<7;k++){const cy=R()*16|0,cx=R()*14|0,w=2+R()*4|0;for(let i=0;i<w;i++)P(t,cx+i,cy,40,38,34);}}
function pBirchTop(t){each((x,y)=>{const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));if(d>6.5)P(t,x,y,220,216,204);else{const r=Math.floor(d)%2;const v=0.95+j(0.04);P(t,x,y,(r?196:212)*v,(r?178:192)*v,(r?132:146)*v);}});}
function pBedrock(t){each((x,y)=>{const q=R();const v=q<0.35?40:q<0.7?75:q<0.9?105:140;P(t,x,y,v+j(6),v+j(6),v+j(6));});}
function pSandstoneTop(t){each((x,y)=>{const v=0.97+j(0.03);P(t,x,y,226*v,212*v,160*v);});}
function pSandstoneSide(t){each((x,y)=>{let v=0.96+j(0.03);if(y===3||y===4)v*=0.86;if(y===11)v*=0.9;if(y<2)v*=1.04;P(t,x,y,222*v,206*v,152*v);});}
function pStoneBrick(t){const n=vnoise(4);each((x,y)=>{const row=y>>3;const off=row?4:0;let v=118+n(x,y)*20+j(6);if(y%8===7||y%8===0&&y>0||((x+off+4)&7)===0&&false)v=72+j(5);if(((x+off)&15)===0||((x+off+8)&15)===0)v=72+j(5);if(y===0||y===8)v=140+j(5);P(t,x,y,v,v,v+3);});}
function pMossy(t){pCobble(t);const n=vnoise(4);each((x,y)=>{if(n(x,y)>0.55&&R()<0.85){const v=0.8+j(0.15);P(t,x,y,72*v,118*v,48*v);}});}
function pWool(t){each((x,y)=>{let v=0.93+j(0.04);if((x+y*3)%7===0||(x*5+y)%11===0)v*=0.9;P(t,x,y,236*v,234*v,228*v);});}
function pBookshelf(t){pPlanks(t);const cols=[[150,40,40],[50,80,150],[60,120,60],[170,130,50],[110,60,130],[40,110,120]];
  for(const y0 of [1,9]){let x=1;while(x<15){const w=1+(R()*2|0);const c=cols[R()*cols.length|0];const h=5+(R()*2|0);for(let dx=0;dx<w&&x+dx<15;dx++)for(let dy=6-h;dy<6;dy++){const v=0.85+j(0.1);P(t,x+dx,y0+dy,c[0]*v,c[1]*v,c[2]*v);}x+=w+(R()<0.3?1:0);}}}
function pTableTop(t){pPlanks(t,[176,140,90]);for(let i=0;i<16;i++){P(t,i,0,90,64,40);P(t,i,15,90,64,40);P(t,0,i,90,64,40);P(t,15,i,90,64,40);P(t,i,7,110,80,50);P(t,7,i,110,80,50);}}
function pTableSide(t){pPlanks(t);for(let x=3;x<7;x++)for(let y=3;y<6;y++)P(t,x,y,150,150,155);for(let y=6;y<12;y++)P(t,4,y,96,66,40);for(let x=9;x<13;x++)P(t,x,4,140,140,145);for(let y=4;y<12;y++)P(t,11,y,96,66,40);for(let x=0;x<16;x++){P(t,x,0,90,64,40);P(t,x,15,90,64,40);}}
function pObsidian(t){const n=vnoise(4);each((x,y)=>{const v=0.8+n(x,y)*0.4+j(0.08);P(t,x,y,22*v,14*v,36*v);if(R()<0.06)P(t,x,y,90,60,130);});}
function pIce(t){each((x,y)=>{const v=0.95+j(0.03);P(t,x,y,150*v,196*v,240*v);});for(let k=0;k<4;k++){const x0=R()*16|0,y0=R()*16|0,l=3+R()*5|0;for(let i=0;i<l;i++)P(t,x0+i,y0+i,220,240,255);}}
function pLava(t){const n=vnoise(4),n2=vnoise(8);each((x,y)=>{const v=n(x,y)*0.6+n2(x,y)*0.4;P(t,x,y,255,90+v*150,20+v*40);});}
function pWater(t){each((x,y)=>{const v=0.85+j(0.06);P(t,x,y,52*v,118*v,205*v);});}
function pTorch(t){clear(t);for(let y=8;y<16;y++){P(t,7,y,120,86,50);P(t,8,y,96,68,40);}P(t,7,6,255,236,140);P(t,8,6,255,250,200);P(t,7,7,255,170,40);P(t,8,7,255,200,60);P(t,7,5,255,210,90);P(t,8,5,255,160,40);}
function pPumpkinSide(t){each((x,y)=>{let v=0.92+j(0.05);if(x%4===0)v*=0.8;P(t,x,y,214*v,124*v,30*v);});}
function pPumpkinTop(t){pPumpkinSide(t);for(let y=6;y<10;y++)for(let x=6;x<10;x++)P(t,x,y,90,110,40);}
function pMetal(t,c){each((x,y)=>{let v=0.92+j(0.04);if(x===0||y===0)v*=1.15;if(x===15||y===15)v*=0.78;if((x===4||x===11)&&(y===4||y===11))v*=0.8;P(t,x,y,c[0]*v,c[1]*v,c[2]*v);});}

pGrassTop(T.grass_top);pGrassSide(T.grass_side);pDirt(T.dirt);pStone(T.stone);pSand(T.sand);pLogSide(T.log_side);pLogTop(T.log_top);
pLeaves(T.leaves,[62,128,40]);pPlanks(T.planks);pGlass(T.glass);pCobble(T.cobble);pSnow(T.snow);pSnowSide(T.snow_side);pBrick(T.brick);
pTallGrass(T.tallgrass,false);pFlower(T.rose,[205,32,40,80,20,20]);pFlower(T.dandelion,[245,212,40,220,140,20]);pOre(T.coal,[34,34,34]);pGravel(T.gravel);
pCarrotPlant(T.carrot_plant);pWheatPlant(T.wheat_plant);
pBirchSide(T.birch_side);pBirchTop(T.birch_top);pLeaves(T.birch_leaves,[96,150,60]);pTallGrass(T.fern,true);
pBedrock(T.bedrock);pOre(T.iron_ore,[216,175,147],[160,110,80]);pOre(T.gold_ore,[246,214,70],[200,150,20]);pOre(T.gem_ore,[100,230,235],[30,160,170]);
pSandstoneTop(T.sandstone_top);pSandstoneSide(T.sandstone_side);pStoneBrick(T.stonebrick);pMossy(T.mossy);pPlanks(T.birch_planks,[206,186,130]);pWool(T.wool);
pBookshelf(T.bookshelf);pTableTop(T.table_top);pTableSide(T.table_side);pObsidian(T.obsidian);pIce(T.ice);pLava(T.lava);pTorch(T.torch);
pPumpkinSide(T.pumpkin_side);pPumpkinTop(T.pumpkin_top);pMetal(T.iron_block,[214,214,218]);pMetal(T.gold_block,[248,206,60]);pMetal(T.gem_block,[96,222,226]);pWater(T.water);
actx.putImageData(img,0,0);
const atlas=new THREE.CanvasTexture(atlasCanvas);
atlas.magFilter=THREE.NearestFilter;atlas.minFilter=THREE.NearestFilter;atlas.generateMipmaps=false;atlas.colorSpace=THREE.SRGBColorSpace;
const tileColor=t=>{let r=0,g=0,b=0,n=0;for(let y=0;y<16;y++)for(let x=0;x<16;x++){const i=(y*NT*16+t*16+x)*4;if(img.data[i+3]>0){r+=img.data[i];g+=img.data[i+1];b+=img.data[i+2];n++;}}return new THREE.Color(`rgb(${r/n|0},${g/n|0},${b/n|0})`);};

// 물 텍스처
const wc=document.createElement('canvas');wc.width=wc.height=32;const wx=wc.getContext('2d');const wimg=wx.createImageData(32,32);
for(let y=0;y<32;y++)for(let x=0;x<32;x++){const i=(y*32+x)*4;const s=Math.sin((x+y*0.5)*0.4)*0.5+Math.sin((x*0.3-y)*0.35)*0.5;const v=0.85+s*0.12+(R()-0.5)*0.06;wimg.data[i]=cl(52*v);wimg.data[i+1]=cl(118*v);wimg.data[i+2]=cl(205*v);wimg.data[i+3]=255;}
wx.putImageData(wimg,0,0);
const waterTex=new THREE.CanvasTexture(wc);waterTex.wrapS=waterTex.wrapT=THREE.RepeatWrapping;waterTex.magFilter=THREE.NearestFilter;waterTex.colorSpace=THREE.SRGBColorSpace;waterTex.repeat.set(0.5,0.5);
// 용암 텍스처
const lc=document.createElement('canvas');lc.width=lc.height=32;{const g=lc.getContext('2d'),im=g.createImageData(32,32),ln=makeNoise(77);
  for(let y=0;y<32;y++)for(let x=0;x<32;x++){const a=x/32*Math.PI*2,b=y/32*Math.PI*2;const v=ln(Math.cos(a)*1.5+Math.sin(b)*0.4,Math.sin(a)*1.5+Math.cos(b)*1.5)*0.5+0.5+ln(Math.cos(b)*3,Math.sin(a)*3)*0.25;
    const i=(y*32+x)*4;im.data[i]=255;im.data[i+1]=cl(70+v*170);im.data[i+2]=cl(10+v*v*60);im.data[i+3]=255;}g.putImageData(im,0,0);}
const lavaTex=new THREE.CanvasTexture(lc);lavaTex.wrapS=lavaTex.wrapT=THREE.RepeatWrapping;lavaTex.magFilter=THREE.NearestFilter;lavaTex.colorSpace=THREE.SRGBColorSpace;lavaTex.repeat.set(0.5,0.5);

// ================= 아이템 그림 (16x16 픽셀) =================
const NUG=['................','................','................','.....aab........','....abbbbb......','...abbbcbbb.....','...bbcbbbbbb....','..abbbbbbcbb....','..bbbbbcbbbb....','..bbcbbbbbbb....','...bbbbbbbb.....','....bbbcbb......','.....bbbb.......','................','................','................'];
function pix(rows,pal){const c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d');rows.forEach((r,y)=>[...r].forEach((ch,x)=>{if(pal[ch]){g.fillStyle=pal[ch];g.fillRect(x,y,1,1);}}));return c;}
function draw16(f){const c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d');const p=(x,y,col)=>{g.fillStyle=col;g.fillRect(x,y,1,1);};f(p,g);return c;}
const ITEM_ART={
  [I.STICK]:()=>draw16(p=>{for(let i=0;i<11;i++){p(13-i,2+i,'#a9784a');p(14-i,2+i,'#6b4a2a');}}),
  [I.COAL]:()=>pix(NUG,{a:'#5a5a5a',b:'#2b2b2b',c:'#121212'}),
  [I.IRON]:()=>pix(NUG,{a:'#f2e4da',b:'#cfae98',c:'#9a7564'}),
  [I.GOLD]:()=>pix(NUG,{a:'#fff3a0',b:'#f0c832',c:'#b98a12'}),
  [I.GEM]:()=>draw16(p=>{const rows=[[6,9],[5,10],[4,11],[3,12],[4,11],[5,10],[6,9],[7,8]];rows.forEach(([a,b],k)=>{for(let x=a;x<=b;x++)p(x,4+k,k<2?'#bff7fa':x<8?'#5fe0e8':'#2fb4c0');});p(7,5,'#ffffff');}),
  [I.BUCKET]:()=>bucketArt(null),[I.WATER_BUCKET]:()=>bucketArt('#3a78d8'),[I.LAVA_BUCKET]:()=>bucketArt('#ff8a1c'),
  [I.CLUB]:()=>draw16(p=>{for(let i=0;i<5;i++){p(2+i,13-i,'#4a2e18');p(3+i,13-i,'#7a5232');p(2+i,12-i,'#6a4428');}
    for(let y=0;y<16;y++)for(let x=0;x<16;x++){const vx=x-5.5,vy=y-9.5;const s2=(vx-vy)/1.414,d=Math.abs(vx+vy)/1.414;const r=1.3+s2*0.2;
      if(s2>=0&&s2<=10.5&&d<=r){p(x,y,d>r-0.8?'#5a3a20':(vx+vy)<0?'#b07a48':'#8a5a34');}}
    [[8,5],[11,4],[12,7],[9,8],[13,2]].forEach(([x,y])=>p(x,y,'#ece6d8'));}),
  [I.PORK]:()=>draw16(p=>{for(let y=5;y<12;y++)for(let x=3;x<13;x++){const e=y===5||y===11||x===3||x===12;p(x,y,e?'#a8484c':y<7?'#ffd2cc':'#ef8f8f');}for(let x=4;x<12;x++)p(x,6,'#fff0ea');}),
  [I.CHICKEN]:()=>draw16(p=>{for(let y=3;y<10;y++)for(let x=3;x<10;x++){const d=(x-6)**2+(y-6)**2;if(d<11)p(x,y,d>6?'#b07040':'#e8b080');}for(let i=0;i<5;i++){p(9+i,9+i,'#f4eee0');p(10+i,9+i,'#d8d0c0');}p(14,13,'#f4eee0');p(13,14,'#f4eee0');}),
  [I.FEATHER]:()=>draw16(p=>{for(let i=0;i<12;i++){p(3+i,14-i,'#c8c0b0');if(i>1&&i<11){p(2+i,13-i,'#ffffff');p(3+i,12-i,'#f0f0f0');p(4+i,13-i,'#e8e8e8');}}}),
  [I.RABBIT]:()=>draw16(p=>{for(let y=5;y<12;y++)for(let x=4;x<12;x++){const e=y===5||y===11||x===4||x===11;p(x,y,e?'#9a4a3a':'#e09a84');}p(6,7,'#f4c0b0');p(7,7,'#f4c0b0');}),
  [I.APPLE]:()=>draw16(p=>{for(let y=4;y<14;y++)for(let x=3;x<13;x++){const d=(x-7.5)**2/25+(y-8.8)**2/24;if(d<1)p(x,y,d<0.3&&x<8&&y<9?'#ff7a7a':'#d82a2a');}p(8,2,'#5a3a1a');p(8,3,'#5a3a1a');p(9,2,'#4aa040');p(10,2,'#4aa040');p(10,1,'#4aa040');p(5,12,'#a01818');p(6,13,'#a01818');}),
  [I.FRAME]:()=>draw16(p=>{for(let y=2;y<14;y++)for(let x=2;x<14;x++){const e=x<4||x>11||y<4||y>11;p(x,y,e?((x+y)%3?'#9a6a3a':'#7a5028'):'#d9c49a');}for(let x=5;x<11;x++)p(x,9,'#6aa04a');p(7,6,'#e85a5a');p(8,7,'#e85a5a');}),
  [I.HORN]:()=>draw16(p=>{for(let i=0;i<10;i++){const w=Math.max(1,4-Math.floor(i/3));for(let k=0;k<w;k++)p(5+k+Math.floor(i/4),13-i,i>7?'#fff8d0':'#efd98a');}p(6,13,'#c9b060');p(7,13,'#c9b060');}),
  [I.WISP]:()=>draw16(p=>{for(let y=3;y<14;y++){const w=Math.max(0,Math.round(Math.sin((y-3)/11*Math.PI)*4));for(let x=8-w;x<=8+w-1;x++){const c=Math.abs(x-7.5)<w*0.4&&y>7?'#e8fbff':Math.abs(x-7.5)<w*0.75?'#6ad8ff':'#2a72e8';p(x,y,c);}}}),
  [I.CARROT]:()=>draw16(p=>{for(let i=0;i<10;i++){const w=i<2?1:i<5?2:3;for(let k=-w;k<=w-1;k++){const x=4+i*0.75+k*0.7|0,y=14-i*0.75+k*0.7|0;p(x,y,k===-w?'#f0a040':'#e07818');}}[[11,5],[10,6],[12,6]].forEach(([x,y])=>p(x,y,'#c06010'));
    for(const [x,y] of [[11,4],[12,3],[13,2],[12,4],[13,4],[14,4],[11,3],[10,2],[10,3],[14,3]])p(x,y,'#4aa040');p(12,2,'#3a8030');p(14,2,'#3a8030');}),
  [I.WHEAT]:()=>draw16(p=>{for(const [x0,l] of [[5,-0.25],[8,0],[11,0.25]]){for(let i=0;i<13;i++){const x=Math.round(x0+l*(i-6)),y=15-i;p(x,y,i<6?'#b8a050':'#e0c060');if(i>=6&&i%2===0){p(x-1,y,'#f0d070');p(x+1,y-1,'#c8a848');}}}}),
  [I.BREAD]:()=>draw16(p=>{for(let y=5;y<13;y++)for(let x=1;x<15;x++){const d=((x-7.5)/7)**2+((y-9)/4)**2;if(d<1)p(x,y,y<8?'#d08a3a':d>0.7?'#8a5020':'#b87030');}for(const x of [4,7,10])for(let k=0;k<2;k++)p(x+k,6+k,'#f0c070');}),
};
function bucketArt(fill){return draw16(p=>{for(let y=4;y<14;y++){const w=y<5?6:Math.max(3,6-Math.floor((y-5)/3));for(let x=8-w;x<8+w;x++){const e=x===8-w||x===7+w||y===13;p(x,y,e?'#5a5f66':'#b8bec6');}}
  for(let x=2;x<14;x++)p(x,4,'#d8dde2');if(fill)for(let x=3;x<13;x++)p(x,5,fill),p(x,6,fill);for(let x=4;x<12;x++)p(x,2,'#8a9098');p(3,3,'#8a9098');p(12,3,'#8a9098');});}
const art16Cache={};
function art16(id){ // 16x16 그림 (아이템, 납작한 블록)
  if(art16Cache[id])return art16Cache[id];
  let c;
  if(!isBlock(id))c=ITEM_ART[id]();
  else{c=document.createElement('canvas');c.width=c.height=16;c.getContext('2d').drawImage(atlasCanvas,BL[id].t[1]*16,0,16,16,0,0,16,16);}
  return art16Cache[id]=c;
}
const flatItem=id=>!isBlock(id)||BL[id].cross||BL[id].torch;
// 64x64 아이콘 (핫바·가방)
const iconCache={};
function iconCanvas(id){
  if(iconCache[id])return iconCache[id];
  const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
  if(flatItem(id)){g.drawImage(art16(id),4,4,56,56);}
  else if(BL[id].fluid){g.drawImage(art16(id),8,8,48,48);}
  else{const bl=BL[id];const tile=(t)=>g.drawImage(atlasCanvas,t*16,0,16,16,0,0,16,16);
    const shade=(a)=>{g.fillStyle=`rgba(0,0,0,${a})`;g.fillRect(0,0,16,16);};
    g.setTransform(26/16,-13/16,26/16,13/16,6,19);tile(bl.t[0]);
    if(bl.tint||bl.tintTop){g.globalCompositeOperation='multiply';g.fillStyle='#b8e08a';g.fillRect(0,0,16,16);g.globalCompositeOperation='destination-in';tile(bl.t[0]);g.globalCompositeOperation='source-over';}
    g.setTransform(26/16,13/16,0,30/16,6,19);tile(bl.t[1]);shade(0.22);
    g.setTransform(26/16,-13/16,0,30/16,32,32);tile(bl.t[1]);shade(0.4);
    g.setTransform(1,0,0,1,0,0);}
  return iconCache[id]=cv;
}
function drawIconTo(cv,id){const g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);if(id)g.drawImage(iconCanvas(id),0,0,cv.width,cv.height);}
const texCache={};
function itemTex(id){if(texCache[id])return texCache[id];const t=new THREE.CanvasTexture(art16(id));t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.colorSpace=THREE.SRGBColorSpace;return texCache[id]=t;}
const iconTexCache={};
function iconTex(id){if(iconTexCache[id])return iconTexCache[id];const t=new THREE.CanvasTexture(iconCanvas(id));t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearFilter;t.colorSpace=THREE.SRGBColorSpace;return iconTexCache[id]=t;}
// 불꽃 텍스처 (4장면)
const fireCanvas=document.createElement('canvas');fireCanvas.width=16;fireCanvas.height=64;
{const g=fireCanvas.getContext('2d'),fr=mulberry32(99);for(let f=0;f<4;f++)for(let x=0;x<16;x++){const h=6+fr()*8+Math.sin(x*0.8+f*1.7)*2.5;for(let y=0;y<h;y++){const k=y/h;g.fillStyle=k<0.35?'#fff2a0':k<0.7?'#ffb020':'#ff5a10';g.globalAlpha=k>0.85?0.6:1;g.fillRect(x,f*16+15-y,1,1);}}g.globalAlpha=1;}
const fireTex=new THREE.CanvasTexture(fireCanvas);fireTex.magFilter=fireTex.minFilter=THREE.NearestFilter;fireTex.repeat.set(1,0.25);fireTex.colorSpace=THREE.SRGBColorSpace;
const fireMat=new THREE.SpriteMaterial({map:fireTex,transparent:true,depthWrite:false});
