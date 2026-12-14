
const $=s=>document.querySelector(s),d=$('dialog'),motion=!matchMedia('(prefers-reduced-motion:reduce)').matches;
d.onclick=e=>{if(e.target===d&& !d.matches(':hover'))d.close()};function clock(){$('time').textContent=new Date().toTimeString().slice(0,5)}clock();setInterval(clock,10000);
const land=$('#land'),dust=$('#dust'),c=land.getContext('2d'),f=dust.getContext('2d');let W,X,seed,small,target;
const r=()=> (seed=seed*16807%2147483647)/2147483647;
function rect(x,y,w,h,col){target.fillStyle=col;target.fillRect(x,y,w,h)}
function poly(col,...a){target.beginPath();for(let i=0;i<a.length;i+=2)target.lineTo(a[i],a[i+1]);target.closePath();target.fillStyle=col;target.fill()}
function fade(y,h,...colors){let g=target.createLinearGradient(0,y,0,y+h);colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g}
function glow(x,y,s,col){let g=target.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,col);g.addColorStop(1,'transparent');rect(x-s,y-s,s*2,s*2,g)}
function pine(x,y,h,col){rect(x-h*.013,y-h,h*.026,h,col);for(let i=1;i<17;i++){let w=h*i*.011,b=y-h+i*h*.055;for(let j of [-1,1])poly(col,x,b-h*.18,x+j*w*(.6+r()*.6),b,x,b-h*.045)}}
const lightSets={
 day:{peaks:['#a3c9c7','#77aba4','#4b8980','#285e55'],stone:'#d5c9a7',sun:'#fff4cd',shade:'#8b9e98',trim:'#63777a',roof:'#286378',ridge:'#65a9b3',window:'#425967',lights:0},
 dusk:{peaks:['#bd8291','#936479','#654c67','#433b52'],stone:'#ad7361',sun:'#ffc789',shade:'#694859',trim:'#49354a',roof:'#412d4a',ridge:'#a65d64',window:'#372837',lights:.23},
 night:{peaks:['#506789','#324d70','#1d3857','#10243f'],stone:'#17243e',sun:'#324764',shade:'#101b33',trim:'#0d1b34',roof:'#101932',ridge:'#40516c',window:'#0b162f',lights:.44}
};
function tower(x,b,w,h,roof,flag){
 const y=b-h,t=y-roof,l=x-w/2,p=lightSets[phase];
 rect(l,y,w,h,p.stone);rect(l,y,w*.23,h,p.sun);rect(l+w*.74,y,w*.26,h,p.shade);rect(l,y,1,h,phase==='night'?'#93b3c2':p.sun);
 for(let a=0;a<3;a++)rect(l-2,y+a*4,w+4,2,p.trim);
 for(let j=y+19;j<b-4;j+=16){
  for(let i=l+4;i<l+w-2;i+=6){const lit=r()>1-p.lights;rect(i,j,2,5,lit?'#ffcf83':p.window);if(lit)glow(i,j,8,'#ffb44b88')}
  rect(l-1,j+9,w+2,2,p.trim);
 }
 poly(p.roof,l-5,y,x-w*.24,y-roof*.3,x,t,x+w*.22,y-roof*.3,l+w+5,y);poly(p.ridge,l-5,y,x-w*.24,y-roof*.3,x,t,x-w*.13,y);rect(x,t-14,1,17,p.trim);if(flag)poly('#a84449',x,t-14,x+12,t-15,x+31,t-9,x+14,t-8,x,t-5);else rect(x-1,t-14,3,3,'#ffdb94')
}
const shoreBuf=document.createElement('canvas'),shoreCtx=shoreBuf.getContext('2d');
const waterBuf=document.createElement('canvas'),waterCtx=waterBuf.getContext('2d',{willReadFrequently:true});
let lakeY=697,waterW=0,waterH=0,waterSrc=null,waterImg=null,waterData=null,rings=[],lastWater=0;
const TAU=Math.PI*2,SINT=Float32Array.from({length:2048},(_,i)=>Math.sin(i*TAU/2048));
const fsin=a=>SINT[((a*325.949)|0)&2047],fcos=a=>SINT[(((a*325.949)|0)+512)&2047];
let phase='night';
try{phase=localStorage.getItem('moloTime')||phase}catch{}
if(!Object.hasOwn(lightSets,phase))phase='night';
document.body.dataset.phase=phase;
const sky=document.createElement('canvas'),layers=document.createElement('div');
layers.id='landscape';land.before(layers);layers.append(sky,$('#star'),land);
let vale;
const flatCanvas=new URLSearchParams(location.search).get('scene')==='2d';
// 单独探测 WebGL2 能力，2D 模式下也要知道能否切回 3D。
let can3d=false;
try{const probe=document.createElement('canvas').getContext('webgl2');can3d=!!probe;probe?.getExtension('WEBGL_lose_context')?.loseContext()}catch{}
if(!window.THREE)can3d=false;
try{if(can3d&&!flatCanvas)vale=createVale(layers,sky)}catch(error){console.warn('Canvas fallback',error)}
if(!flatCanvas&&!vale)can3d=false;
function paint(bounds){
const {width,height}=bounds||layers.getBoundingClientRect();
if(!width||!height)return;
seed=77;target=c;W=900*width/height;small=innerWidth<=700;X=W*(small?.62:.735);
land.width=Math.ceil(W*2);land.height=1800;
// Match both axes in CSS pixels, including fractional container sizes.
c.scale(land.width/W,2);dust.width=land.clientWidth;dust.height=land.clientHeight;
const day=phase==='day',night=phase==='night';
if(night){
rect(0,0,W,900,fade(0,710,'#080f27','#183663','#477ba3','#f9a984'));glow(X,360,540,'#72efffa3');
for(let i=0;i<W*1.5;i++){let x=r()*W,y=r()*550,s=r()**6*2+.45;rect(x,y,s,s,'#e5ffffaa');if(s>2.3){glow(x,y,12,'#9deeffaa');rect(x-4,y,10,.7,'#fff');rect(x,y-5,.8,12,'#fff')}}
let mx=X-54,my=313;glow(mx,my,300,'#afffffcc');c.save();c.beginPath();c.arc(mx,my,124,0,7);c.clip();rect(mx-125,my-125,250,250,fade(my-125,250,'#fffde7','#c3f3ed'));for(let i=0;i<2700;i++)glow(mx+r()*250-125,my+r()*250-125,r()*17,'#76b4c61a');c.restore();
}else{
const x=X-(small?96:154),y=day?209:387;
rect(0,0,W,900,fade(0,610,...(day?['#186aaa','#66c9eb','#fff6d5']:['#352953','#b96285','#ff9961','#ffd990'])));
glow(x,y,340,day?'#fffde2ee':'#ffbb46');c.fillStyle=day?'#fffef3':'#fff2ae';c.beginPath();c.arc(x,y,day?49:78,0,7);c.fill();
}
// Celestial dial behind the keep.
c.save();
c.translate(X-(night?54:small?96:154),night?313:day?209:387);
const radius=night?152:day?80:110;
c.strokeStyle=night?'#fce7b680':'#fff5cd99';c.lineWidth=.8;
for(const size of [radius-15,radius,radius+6]){c.beginPath();c.arc(0,0,size,0,TAU);c.stroke()}
for(let i=0;i<120;i++){
 c.rotate(TAU/120);rect(-.45,radius,.9,i%5?3:10,'#fff1bbad');
 if(i%15===14)poly('#fff0c6',0,radius+4,4,radius+15,0,radius+29,-4,radius+15);
}
c.restore();
seed=517;
// Layered cloud banks with a common light-facing rim.
if(!vale)for(let i=0;i<16;i++){
 const x=r()*W,y=145+r()*320,w=140+r()*270,h=(18+r()*68)*(night?.58:1);
 const ridge=[];let drift=0;
 for(let j=0;j<=120;j++){
  const u=j/120;drift=.88*drift+(r()-.5)*.12;
  const rise=Math.sin(u*Math.PI)**1.3*(.7+.19*Math.sin(17*u+i)+.09*Math.cos(42*u)+drift);
  ridge.push(x+w*(u-.5),y-h*rise);
 }
 c.save();c.globalAlpha=(night?.28:.82)*Math.min(1,.15+Math.abs(x-X+60)/260);
 const rim=night?'#b0e3f7':day?'#fffde9':'#ffdb93';
 poly(rim,...ridge,x+w*.5,y+2,x-w*.5,y+2);
 c.translate(0,1.6);
 poly(fade(y-h,h+4,rim,night?'#7299bd':day?'#e4f6ff':'#de8190',night?'#315183':day?'#9ac8df':'#955578'),...ridge,x+w*.5,y+2,x-w*.5,y+2);
 c.restore();
}
sky.width=land.width;sky.height=land.height;
sky.getContext('2d').drawImage(land,0,0);
if(vale){
 lakeY=small?598:697;
 try{vale.resize(width,height,phase);return}catch(error){console.warn(error);vale=null;layers.classList.remove('webgl')}
}
c.clearRect(0,0,W,900);
const light=lightSets[phase];
for(let k=0;k<4;k++){let n=0,col=light.peaks[k];for(let x=0;x<W;x++){n=n*.987+(r()-.5)*8;let y=510+k*64-115*Math.abs(Math.sin((x-X)/178+k*.2))-Math.abs(x-X)*.1+n+Math.sin(x/22)*11;rect(x,y,1.2,710-y,col);if(k>1&&r()<.35)pine(x,y+5,6+r()*23,col)}rect(0,492+k*53,W,160,fade(492+k*53,160,'transparent',day?'#fff7cc50':night?'#84c7dd55':'#ffac8150'))}
// Lakeside curtain wall.
c.save();c.translate(X,small?598:697);c.scale(small?.64:1,small?.64:1);
// 左端长堤：从松林小岛背后穿出，一路延伸到超宽屏左边界之外。
const wallSeed=seed,axis=small?.64:1;
for(let i=-Math.ceil((X/axis+24)/108);i<-6;i++){
 const x=i*108,y=-65+Math.min(Math.abs(i+.5),5.5)*4,h=-y+7;
 rect(x,y,109,h,fade(y,h,light.sun,light.shade,light.trim));
 for(let j=0;j<9;j++){
  rect(x+j*12,y-7,7,8,light.stone);rect(x+j*12,y-7,7,1,'#efc897');
  for(let row=0;row<7;row++)rect(x+j*12+row%2*6,y+6+row*7,11,6,r()<.5?'#07172320':'#aecada0c');
 }
 rect(x,y+2,108,3,'#102238');rect(x,y,108,1,'#fbd69a');
 for(let j=18;j<108;j+=36){rect(x+j,y+13,2,8,light.window);if(!day&&j===54&&i%3===0){rect(x+j,y+14,2,6,'#ffd398');glow(x+j,y+17,14,'#ff963c99')}}
}
for(let i=3,n=Math.ceil(X/axis/152)+1;i<n;i++){
 const x=-(321+152*i);
 tower(x,0,35,74+(i%4)*7,41,false);
 poly(light.shade,x-19,-39,x+19,-39,x+25,0,x-25,0);
}
seed=wallSeed;
for(let i=-6;i<6;i++){
 const x=i*108,y=-65+Math.abs(i+.5)*4;
 rect(x,y,109,-y,fade(y,-y,light.sun,light.shade,light.trim));
 for(let j=0;j<9;j++){
  rect(x+j*12,y-7,7,8,light.stone);rect(x+j*12,y-7,7,1,'#efc897');
  for(let row=0;row<7;row++)rect(x+j*12+row%2*6,y+6+row*7,11,6,r()<.5?'#07172320':'#aecada0c');
 }
 rect(x,y+2,108,3,'#102238');rect(x,y,108,1,'#fbd69a');
 for(let j=18;j<108;j+=36){rect(x+j,y+13,2,8,light.window);if(!day&&j===54){rect(x+j,y+14,2,6,'#ffd398');glow(x+j,y+17,14,'#ff963c99')}}
}
for(const side of [-1,1])for(let i=0;i<3;i++){
 const x=side*(321+152*i);tower(x,0,35,101-i*9,41,i===0);
 poly(light.shade,x-19,-39,x+19,-39,x+25,0,x-25,0);
}
c.restore();
// The keep and its lower wards share a rocky island.
c.save();c.translate(X,small?495:580);let scale=small?.73:1;c.scale(scale,scale);
{
const {stone,sun,shade,trim,roof,ridge}=light;
const glass=day?'#295968':night?'#ffd18a':'#ffbd67';
function lancet(x,y,w,h,color=glass){
 c.beginPath();c.moveTo(x-w/2,y+h);c.lineTo(x-w/2,y+w);
 c.quadraticCurveTo(x-w/2,y+w*.4,x,y);c.quadraticCurveTo(x+w/2,y+w*.4,x+w/2,y+w);
 c.lineTo(x+w/2,y+h);c.closePath();c.fillStyle=color;c.fill();
 c.lineWidth=1.6;c.strokeStyle=trim;c.stroke();
 if(w>=8){rect(x-.7,y+2,1.4,h-2,trim);rect(x-w/2,y+w,w,1.4,trim)}
}
function battlement(x,y,w){
 rect(x,y,w,28-y,stone);rect(x+w*.72,y,w*.28,28-y,shade);
 rect(x-3,y,w+6,7,trim);rect(x-3,y,w+6,1.6,sun);
 for(let j=x;j<x+w-4;j+=10){rect(j,y-8,6,8,stone);rect(j,y-8,6,1.5,sun)}
 for(let j=x+8;j<x+w-3;j+=12)lancet(j,y+14,4,12);
}
// Upper keep and recessed clerestory.
tower(3,0,48,244,106,true);tower(-28,0,17,210,53);tower(35,0,15,197,48);
battlement(-46,-191,94);
for(let i=-3;i<=3;i++)lancet(i*12,-153,8,34);
// Western great hall: long pitched roof, deep gable and radial tracery.
rect(-122,-129,123,153,shade);
poly(roof,-128,-128,-84,-216,-20,-196,6,-128);
poly(ridge,-84,-216,-20,-196,-18,-189,-83,-207);
for(let j=0;j<5;j++)poly(trim,-75+j*12,-208+j*4,-73+j*12,-208+j*4,-50+j*13,-128,-52+j*13,-128);
poly(stone,-123,23,-123,-132,-84,-206,-45,-132,-45,23);
for(const side of [-1,1]){
 poly(ridge,-84,-217,-84+side*47,-126,-84+side*39,-129,-84,-203);
 const x=-84+side*36;rect(x-4,-135,8,155,shade);rect(x-4,-135,2,155,sun);
 poly(roof,x-6,-134,x,-161,x+6,-134);
}
c.save();c.translate(-84,-132);
if(!day)glow(0,0,35,'#ffb65366');
for(const [radius,color] of [[22,trim],[19,sun],[17,roof],[15,glass]]){
 c.beginPath();c.arc(0,0,radius,0,TAU);c.fillStyle=color;c.fill();
}
for(let j=0;j<10;j++){c.rotate(TAU/10);rect(-.9,3,1.8,13,trim)}
c.restore();
for(let j=-2;j<=2;j++)lancet(-84+j*11,-101,8,38);
// Observatory dome, lantern and brass ribs.
c.save();c.translate(86,-154);
rect(-36,0,72,180,stone);rect(16,0,20,180,shade);
c.beginPath();c.ellipse(0,0,39,49,0,Math.PI,TAU);c.fillStyle=roof;c.fill();
for(const dx of [-37,-19,0,19,37]){
 c.beginPath();c.moveTo(0,-49);c.bezierCurveTo(dx*.72,-44,dx,-24,dx,0);
 c.strokeStyle=dx<=0?'#daa85e':ridge;c.lineWidth=1.6;c.stroke();
}
rect(-8,-64,16,16,trim);lancet(0,-63,7,13);poly(roof,-11,-63,0,-82,11,-63);
rect(-1,-92,2,15,'#e7bd76');rect(-41,0,82,7,trim);rect(-41,0,82,2,'#d1ab75');
for(let j=-2;j<=2;j++)lancet(j*13,13,9,29);
c.restore();
// Terraced galleries and the central gatehouse.
for(const side of [-1,1]){
 c.save();c.scale(side,1);
 rect(28,-59,126,86,stone);poly(roof,25,-58,52,-92,134,-92,161,-58);
 rect(26,-60,132,3,ridge);
 for(let j=45;j<145;j+=14)lancet(j,-50,10,32);
 battlement(137,side===1?-91:-74,35);
 c.restore();
}
battlement(-37,-109,79);
for(const x of [-38,36]){rect(x,-111,9,134,shade);rect(x,-111,2,134,sun);poly(roof,x-3,-110,x+4,-139,x+12,-110)}
lancet(3,-72,48,97,trim);lancet(3,-63,35,88,day?'#273e40':'#a05a33');
for(let x=-10;x<18;x+=5)rect(x,-46,2,61,trim);
for(const x of [-24,30]){rect(x,-59,5,20,'#9f3542');if(!day){glow(x,-28,17,'#ffae43aa');rect(x-1,-31,3,6,'#ffe5a2')}}
}
// Overlapping wooded banks, anchored to the castle foundations and lake.
const bankColors=night?['#193349','#10283a','#081b29','#06141e']:day?['#345954','#254844','#173839','#10292e']:['#493a48','#302e3e','#1d2532','#111e2b'];
const bankY=(small?598-495:697-580)/scale;
function bank(layer,width,height){
 const shade=bankColors[layer];
 const edge=x=>height(x)+Math.pow(Math.abs(x)/width,8)*bankY;
 c.beginPath();c.moveTo(-width,bankY+10);
 for(let x=-width;x<=width;x+=2)c.lineTo(x,edge(x));
 c.lineTo(width,bankY+10);c.closePath();
 c.fillStyle=fade(layer*24,85,shade,bankColors[Math.min(3,layer+1)]);c.fill();
 for(let x=-width;x<width;x+=1+r()*4){
  const y=edge(x),grove=.5+.5*Math.sin(x/26+layer*4)*Math.cos(x/41);
  if(y>bankY||r()>.55+grove*.45)continue;
  const h=5+(6+layer*5)*grove*(.5+r()*1.7);
  pine(x,y+4,h,shade);
 }
}
bank(0,242,x=>14+Math.abs(x)*.052+4*Math.sin(x/42));
bank(1,258,x=>39+15*Math.sin((x+18)/65)+5*Math.cos(x/21));
bank(2,282,x=>bankY*.58-17*Math.sin(x/60)+5*Math.cos(x/31));
if(!day)for(const [x,y] of [[-112,79],[-96,81],[12,72],[24,74],[118,58]]){
 glow(x,y,9,'#ffb25266');rect(x,y,1.8,2.4,'#ffd693');
}
bank(3,312,x=>bankY-15+8*Math.sin(x/51)+3*Math.cos(x/18));
const waterLine=((small?598:697)-(small?495:580))/scale-4;
for(let x=-228;x<=228;x+=8){if(r()<.75){c.beginPath();c.moveTo(x,waterLine+2*Math.sin(x/17));c.lineTo(x+9,waterLine+2*Math.sin((x+9)/17)+1);c.strokeStyle='#a8dbe02e';c.lineWidth=1.6;c.stroke()}}
c.restore();
const lake=lakeY=small?598:697;rect(0,lake,W,900-lake,fade(lake,200,'#50809a','#183553','#081729'));
c.save();
// Clip in scene coordinates before mirroring around the shoreline.
c.beginPath();c.rect(0,lake,W,900-lake);c.clip();
c.translate(0,lake*1.6);c.scale(1,-.6);c.globalAlpha=.6;c.drawImage(land,0,0,W,900);c.restore();
for(let i=0;i<6000;i++){let x=r()*W,y=r()*210;rect(x,lake+y,r()*42,.3+r()*1.6,Math.abs(x-X+42)<r()*105&&r()<.25?'#ffc08380':r()<.5?'#0d27496e':'#8ddef333')}
if(!night){c.globalCompositeOperation='screen';rect(0,395,W,505,fade(395,505,'transparent',day?'#47b5ac80':'#ff653e77','transparent'));rect(0,lake,W,900-lake,fade(lake,190,day?'#74ebff88':'#ff996acc','transparent'));c.globalCompositeOperation='source-over'}
const shade=c.createLinearGradient(0,0,W*.67,0);shade.addColorStop(0,'#040c1be6');shade.addColorStop(.55,'#091528aa');shade.addColorStop(1,'#06142800');if(!small)rect(0,0,W,900,shade);rect(0,small?450:733,W,small?450:167,fade(small?450:733,small?450:167,'#070f1b00',small?'#070f1bd9':'#070f1b77','#070f1b'));for(let i=0;i<W*90;i++)rect(r()*W,r()*900,1,1,r()<.5?'#ffffff0b':'#00000011');
const shoreSeed=seed;
prepareWater(lake);
shoreBuf.width=land.width;shoreBuf.height=land.height;shoreCtx.setTransform(1,0,0,1,0,0);shoreCtx.scale(2,2);
target=shoreCtx;seed=shoreSeed;for(let i=0;i<W;i+=3)shoreShape(i);
target=c;seed=shoreSeed;for(let i=0;i<W;i+=3)shoreShape(i)}
function shoreShape(i){let y=870-280*Math.max(0,1-i/W*2.1)-190*(i/W)**10+r()*22;rect(i,y,4,900-y,'#060e1b');if(r()<.44)pine(i,y+15,r()*Math.max(40,260-i/W*490,290-(W-i)*2),'#060e1b')}
function prepareWater(lake){waterW=Math.min(small?400:560,Math.max(240,Math.round(land.clientWidth)));waterH=Math.max(36,Math.round(waterW*(900-lake)/W));waterBuf.width=waterW;waterBuf.height=waterH;waterCtx.drawImage(land,0,lake*2,W*2,(900-lake)*2,0,0,waterW,waterH);waterSrc=waterCtx.getImageData(0,0,waterW,waterH).data;waterImg=waterCtx.createImageData(waterW,waterH);waterData=waterImg.data;for(let i=3;i<waterData.length;i+=4)waterData[i]=255}
function water(t){if(!waterSrc||!motion)return;const ww=waterW,wh=waterH,s=waterSrc,out=waterData,time=t*.0011;rings=rings.filter(q=>t-q.t<2100);for(let y=0;y<wh;y++){const p=y/wh,env=Math.min(1,y/6)*Math.pow(p,1.15),rEnv=Math.min(1,y/5),v=Math.log(p+.03)*24;for(let x=0;x<ww;x++){const u=(x-ww/2)/(10+30*p),p1=u*1.8+v*2.4-time*2.2,p2=u*4.1-v*4.8+time*1.6,p3=u*9.3+v*6.9-time*3.4;let h=fsin(p1)*.55+fsin(p2)*.3+fsin(p3)*.15,g=fcos(p1)*.55*1.8-fcos(p2)*.3*4.1+fcos(p3)*.15*9.3,rh=0,rg=0,ringGl=0;for(const q of rings){const age=(t-q.t)/1000,dx=x/ww-q.x,dy=(y/wh-q.y)*.55,z=Math.sqrt(dx*dx+dy*dy)-age*.45;if(Math.abs(z)<.12){const fade=1-age/2.1,a=(Math.exp(-z*z/.0008)+.3*Math.exp(-(z+.045)*(z+.045)/.0008))*fade;rh+=a*rEnv*2.4;rg+=a*rEnv*13;ringGl+=a*rEnv*80}}let sx=x+g*env*3+rg,sy=y+h*env*2.2+rh;sx=sx<0?0:sx>=ww?ww-1:sx|0;sy=sy<0?0:sy>=wh?wh-1:sy|0;const j=(sy*ww+sx)*4,i=(y*ww+x)*4,e=.62+.38*(1-p)+h*env*.12,gl=Math.max(0,h-.3)*90*env+ringGl;out[i]=Math.min(255,s[j]*e+gl*.85);out[i+1]=Math.min(255,s[j+1]*e+gl*.66);out[i+2]=Math.min(255,s[j+2]*e+gl*.36)}}waterCtx.putImageData(waterImg,0,0);c.save();c.globalAlpha=1;c.beginPath();c.rect(0,lakeY,W,900-lakeY);c.clip();c.drawImage(waterBuf,0,lakeY,W,900-lakeY);c.drawImage(shoreBuf,0,0,W,900);c.restore()}
paint();
new ResizeObserver(([entry])=>paint(entry.contentRect)).observe(layers);
if(motion){
 const trail=Array.from({length:18},()=>{
  const spark=document.createElement('i');spark.className='pointer-spark';spark.setAttribute('aria-hidden','true');document.body.append(spark);return spark;
 });
 let last=0,index=0;
 addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||e.buttons||d.open||e.timeStamp-last<22)return;
  last=e.timeStamp;
  const spark=trail[index++%trail.length],x=e.clientX-4,y=e.clientY-4;
  const size=index%3===0?1.25:.62;
  spark.animate([
   {opacity:.94,transform:`translate(${x}px,${y}px) scale(${size})`},
   {opacity:0,transform:`translate(${x+Math.random()*16-8}px,${y+15}px) scale(.1) rotate(65deg)`}
  ],{duration:380,easing:'ease-out'});
 },{passive:true});
}
let sparks=[];onpointermove=e=>{if(!motion)return;const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;layers.style.transform=`translate3d(${x*-20}px,${y*-13}px,0)`;dust.style.transform=`translate3d(${x*-6}px,${y*-4}px,0)`};$('#home').onpointerdown=e=>{if(motion)for(let i=0;i<23;i++)sparks.push([e.pageX,e.pageY,r()*6-3,r()*6-3,1]);const b=layers.getBoundingClientRect(),wy=(e.clientY-b.top)/b.height*900;if(wy>lakeY){rings.push({x:(e.clientX-b.left)/b.width,y:(wy-lakeY)/(900-lakeY),t:performance.now()});if(rings.length>4)rings.shift()}};
const mote=document.createElement('canvas');mote.width=mote.height=48;
const brush=mote.getContext('2d'),halo=brush.createRadialGradient(24,24,0,24,24,24);
for(const [stop,color] of [[0,'#fffbe0'],[.085,'#ffdf97'],[.18,'#ffbf5359'],[.48,'#ff9e3318'],[1,'#ffab3700']])halo.addColorStop(stop,color);
brush.fillStyle=halo;brush.fillRect(0,0,48,48);
function frame(t){
 f.clearRect(0,0,dust.width,dust.height);
 for(let i=1;i<88;i++){
  const x=i*176.24%dust.width+23*Math.sin(i+t/3400),y=(i*145.52+t*(.006+i%4*.003))%(dust.height+30)-15;
  const size=8+(i%5)*4;
  f.globalAlpha=(.51+.47*Math.sin(i+t/900))*(phase==='day'?.56:1);
  f.drawImage(mote,x-size/2,y-size/2,size,size);
 }
 for(const p of sparks){f.globalAlpha=p[4];f.drawImage(mote,(p[0]+=p[2])-9,(p[1]+=p[3])-9,18,18);p[4]-=.019}
 sparks=sparks.filter(p=>p[4]>0);
 if(!vale&&t-lastWater>30&&scrollY<dust.height){lastWater=t;water(t)}
 if(motion)requestAnimationFrame(frame)
}frame(0);
let audio,step=0;function note(m,v,len){let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.frequency.value=440*2**((m-69)/12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.065);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(audio.destination);o.start();o.stop(t+len)}function ambience(){let len=audio.sampleRate*4,buf=audio.createBuffer(1,len,audio.sampleRate),data=buf.getChannelData(0),v=0;for(let i=0;i<len;i++)data[i]=v=(v+.03*(Math.random()*2-1))*.985;let src=audio.createBufferSource();src.buffer=buf;src.loop=true;let lp=audio.createBiquadFilter();lp.type='lowpass';lp.frequency.value=520;let gain=audio.createGain();gain.gain.value=.05;src.connect(lp).connect(gain).connect(audio.destination);src.start();let lfo=audio.createOscillator(),depth=audio.createGain();lfo.frequency.value=.09;depth.gain.value=.02;lfo.connect(depth).connect(gain.gain);lfo.start();[73.42,110,146.83].forEach((hz,i)=>{const o=audio.createOscillator(),g=audio.createGain();o.type=i?'sine':'triangle';o.frequency.value=hz;g.gain.value=.011/(1+i*.7);o.connect(g).connect(audio.destination);o.start()})}function play(){if(audio.state!=='running')return;let a=[[50,57,62,65,69],[46,53,58,62,65],[41,48,57,60,65],[48,55,60,64,67]][(step>>3)%4];if(step%8===0){note(a[0]-12,.085,6);note(a[1],.04,5)}note(a[[2,3,4,1,3,4,2,3][step%8]]+(step%5===0?12:0),.066,3);step++}
const music=$('#music');
let enabled=true,musicTimer;
function musicState(){
 const playing=audio?.state==='running';
 music.setAttribute('aria-pressed',String(enabled));
 music.title=!enabled?'开启音乐':playing?'暂停音乐 · 月之回响':'音乐已开启，等待浏览器允许播放';
 music.querySelector('b').textContent=enabled?'音乐 · 开':'音乐 · 关';
 if(playing&&enabled&&!musicTimer){play();musicTimer=setInterval(play,570)}
 if(!playing||!enabled){clearInterval(musicTimer);musicTimer=null}
}
function startMusic(e){
 if(!enabled||e&&music.contains(e.target))return;
 if(!audio){audio=new AudioContext();audio.onstatechange=musicState;ambience()}
 if(audio.state!=='running')audio.resume().catch(musicState);
 musicState();
}
music.onclick=()=>{
 enabled=!enabled;
 if(enabled)startMusic();else{audio?.suspend();musicState()}
};
for(const event of ['click','keydown'])addEventListener(event,e=>{
 if(audio?.state!=='running')startMusic(e);
},true);
startMusic();
