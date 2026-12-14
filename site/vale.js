// Starfall Lake. World units match the 900-unit illustrated sky.
function createVale(host,sky){
 const T=THREE,canvas=document.createElement('canvas');
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:false});if(!gl)return null;
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true});
 const world=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,5000);
 const island=new T.Group();world.add(island);
 const key=new T.DirectionalLight(0xffdfaa,2.3),rim=new T.DirectionalLight(0x8addff,2);
 const fill=new T.HemisphereLight(0xd4ebff,0x614852,1.4);
 key.position.set(-400,600,320);rim.position.set(200,390,-520);world.add(key,rim,fill);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 key.castShadow=true;Object.assign(key.shadow.camera,{left:-400,right:400,top:490,bottom:-250,near:10,far:1600});
 key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=1.1;key.shadow.bias=-.0004;
 renderer.shadowMap.autoUpdate=false;
 let n=125;const rand=()=> (n=n*16807%2147483647)/2147483647;
 const shapes={block:new T.BoxGeometry(),round:new T.CylinderGeometry(1,1,1,12),cone:new T.CylinderGeometry(.02,1,1,12),
  pine:canopy(),hill:new T.IcosahedronGeometry(1,4),peak:new T.IcosahedronGeometry(1,9),sphere:new T.SphereGeometry(1,32,18),
  ring:new T.TorusGeometry(1,.055,6,40),roof:new T.CylinderGeometry(.001,1,1,4)};
 // Uneven branch whorls share a single instanced mesh per species.
 function canopy(){
  const xyz=[],colors=[];
  for(let tier=0;tier<5;tier++){
   const count=16,y=.05+tier*.166,rad=1-tier*.174;
   const edge=j=>{
    j%=count;const a=j*Math.PI/8+tier*1.71;
    const l=rad*(j%2?.49:.93+.14*Math.cos(3*a));
    return [Math.cos(a)*l,y+(j%2?.09:.024*Math.sin(a*3)),Math.sin(a)*l];
   };
   for(let j=0;j<count;j++){
    xyz.push(...edge(j),.08*Math.sin(tier),y+.32,0,...edge(j+1));
    for(const m of [.55,1.28,.68]){const v=m*(.68+tier*.18);colors.push(v*.92,v,v*.98)}
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g;
 }
 const summit=shapes.peak.attributes.position;
 for(let i=0;i<summit.count;i++){
  const x=summit.getX(i),y=summit.getY(i),z=summit.getZ(i);
  const crags=.046*Math.sin(x*11+z*7)+.012*Math.cos(z*21-x*22)+.008*Math.sin(y*28+x*18);
  summit.setY(i,y+Math.max(0,y)*(crags+.16*Math.pow(Math.max(0,y),6)));
 }
 shapes.peak.computeVertexNormals();
 const palettes={
 // limestone, shadow, slate, copper, windows, fir, spruce, cliff, scarlet, mountain
 night:[0x7188a7,0x384866,0x214568,0xf0b55b,0xffb04e,0x124050,0x17605c,0x344459,0xbd273d,0x284465],
 dusk:[0xe3a284,0x96657a,0x5f375d,0xffce73,0xffbd62,0x35374a,0x415454,0x624558,0xa5223a,0x855676],
 day:[0xffefd1,0xb7b6a5,0x287486,0xe0a34c,0x274b59,0x18594b,0x478451,0x71827a,0xd33939,0x669a95]};
 const mats=palettes.night.map((color,i)=>new T.MeshStandardMaterial({color,roughness:i===3?.31:.82,metalness:i===3?.45:.03,flatShading:i===5||i===6}));
 const wind={value:0},edgeLight={value:new T.Color()};
 // Tileable height, roughness and crevice occlusion packed into RGB.
 function relief(kind){
  const size=256,data=new Uint8Array(size*size*4);
  const grain=(x,y)=>Math.sin(x*6.2831853)*Math.cos(y*6.2831853);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const s=x/size,t=y/size,row=Math.floor(t*8),u=s*(kind===1?8:4)+.5*(row%2),v=t*8-row;
   const f=u%1,rand=.5+.5*Math.sin(51*Math.floor(u)+row*231);
   const veins=grain(s*4+t*2,t*3)*.22+grain(s*19,t*16-s*6)*.1+grain(s*63,t*53)*.06;
   const seam=Math.min(1,Math.min(f,1-f)*22,Math.min(v,1-v)*11);
   const h=kind===2?.5+veins:seam*(kind===1?.32+.5*v:.48+rand*.25)+veins*.28;
   const k=4*(x+y*size);data[k]=Math.max(0,Math.min(255,h*255));data[k+1]=165+veins*190+rand*20;
   data[k+2]=kind===2?198+veins*130:116+seam*116+rand*22;data[k+3]=255;
  }
  const map=new T.DataTexture(data,size,size);map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true;return map;
 }
 const maps=[0,1,2].map(relief);
 function surface(mat,kind){
  const tree=kind===3;mat.vertexColors=tree;
  mat.customProgramCacheKey=()=>`vale-${kind}`;
  mat.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{wind,edgeLight,reliefMap:{value:maps[tree?2:kind]}});
   shader.vertexShader='varying vec3 localPoint;uniform float wind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    ${tree?`float phase=instanceMatrix[3].x*.033+instanceMatrix[3].z*.021;
    transformed.x+=position.y*position.y*(sin(wind*1.6+phase)*.11+sin(wind*2.7+phase*3.)*.04);`:''}
    localPoint=(instanceMatrix*vec4(transformed,1.)).xyz;
   `);
   shader.fragmentShader='varying vec3 localPoint;uniform vec3 edgeLight;uniform sampler2D reliefMap;\n'+shader.fragmentShader
    .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
     vec3 P=localPoint/${['56.','42.','128.','66.'][kind]};
     vec3 weights=pow(abs(normalize(cross(dFdx(P),dFdy(P)))),vec3(4.));weights/=max(.001,dot(weights,vec3(1.)));
     vec3 detail=texture2D(reliefMap,P.zy).rgb*weights.x+texture2D(reliefMap,P.xz).rgb*weights.y+texture2D(reliefMap,P.xy).rgb*weights.z;
     roughnessFactor=clamp(roughnessFactor*detail.g*1.32,.3,1.);
     diffuseColor.rgb*=detail.b*(.78+.42*detail.r);`)
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     vec3 tilt=vec3(dFdx(detail.r),dFdy(detail.r),0.);
     normal=normalize(normal-tilt*${kind===2?'.58':'.75'});`)
    .replace('#include <opaque_fragment>',`float edge=pow(clamp(1.-abs(normal.z),0.,1.),2.2);
     outgoingLight+=edgeLight*(edge*.7+.085)*${tree?'.21':kind===2?'.36':'1.'}*max(0.,dot(normal,normalize(vec3(-.85,.68,-.12))));
     #include <opaque_fragment>`);
  };
 }
 for(const i of [0,1,2,7,9])surface(mats[i],i<2?0:i===2?1:2);
 for(const i of [5,6])surface(mats[i],3);
 const batches=new Map(),dummy=new T.Object3D();
 function put(type,m,x,y,z,w,h,d=w,ry=0,rz=0){
  const id=type+':'+m;if(!batches.has(id))batches.set(id,{type,m,items:[]});
  dummy.position.set(x,y,z);dummy.rotation.set(0,ry,rz);dummy.scale.set(w,h,d);dummy.updateMatrix();batches.get(id).items.push(dummy.matrix.clone());
 }
 const box=(...args)=>put('block',...args);
 const drum=(...args)=>put('round',...args);
 const flags=[];
 function pennant(x,y,z,len){
  drum(3,x,y,z,1,len);put('sphere',3,x,y+len/2,z,2,2);
  const cloth=new T.Mesh(new T.PlaneGeometry(len,.35*len,12,2).translate(len/2,0,0),mats[8]);
  mats[8].side=T.DoubleSide;cloth.position.set(x,y+len*.22,z);flags.push(cloth);island.add(cloth);
 }
 function spire(x,z,top,r,h,flag=false){
  drum(0,x,top/2,z,r,top);drum(1,x,top-11,z,r+2,12);
  for(const y of [top,top-17,top-54,top-94])drum(3,x,y,z,r+2,2);
  for(let j=0;j<12;j++){
   const a=(j+.5)*Math.PI/6;
   for(let y=top-32;y>114;y-=40){
    box(rand()>.34?4:1,x+Math.sin(a)*r*.97,y,z+Math.cos(a)*r*.97,r*.19,15,2,a);
   }
  }
  put('cone',2,x,top+h*.5,z,r*1.28,h);put('cone',2,x,top+h*.2,z,r*1.52,h*.42);
  drum(3,x,top+2,z,r*1.5,2);drum(3,x,top+h-2,z,1.3,17);
  if(flag)pennant(x,top+h+9,z,32);
 }
 // Crown keep, flanking turrets and a terraced stair between wings.
 box(0,0,158,-16,100,218,87);
 for(const y of [170,223,261])box(1,0,y,-16,109,9,98);
 for(let x=-40;x<=40;x+=16)for(let y=142;y<260;y+=48)box(4,x,y,28,5,19,3);
 spire(0,-26,330,33,119,true);spire(-46,-48,273,17,76);spire(45,-36,286,14,59);
 spire(-147,-24,183,19,62,true);spire(146,-32,160,16,64);
 function hall(x,y,z,w,h,depth){
  box(0,x,y*.5,z,w,y,depth);
  const angle=Math.atan2(h,w/2),len=Math.hypot(w/2,h);
  for(const s of [-1,1]){
   box(2,x+s*w*.25,y+h*.5,z,len+10,7,depth+13,0,-s*angle);
   box(3,x+s*w*.25,y+h*.5,z+depth/2+7,len+10,2,2,0,-s*angle);
  }
  for(let k=0;k<20;k++)box(0,x,y+h*k/20,z,w*(1-k/20),h/18,depth);
  for(let j=-2;j<=2;j++)box(4,x+j*w*.16,y-37,z+depth*.5,w*.075,27,3);
 }
 hall(-81,192,24,85,73,103);hall(38,153,33,64,37,83);
 // Rose window, brass tracery and buttresses.
 put('sphere',4,-81,207,77,18,18,2);put('ring',3,-81,207,80,20,20,20);
 for(let i=0;i<6;i++)box(1,-81,207,80,1.7,36,2,0,i*Math.PI/6);
 for(const x of [-122,-40])spire(x,72,184,8,38);
 drum(0,95,94,19,42,188);drum(1,95,186,19,46,10);
 put('sphere',2,95,192,19,44,49,44);drum(3,95,193,19,45,3);
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8;box(4,95+41*Math.sin(a),164,19+41*Math.cos(a),6,20,3,a);
  for(let k=0;k<7;k++){
   const b=k*Math.PI/14;put('sphere',3,95+44*Math.cos(b)*Math.sin(a),192+49*Math.sin(b),19+44*Math.cos(b)*Math.cos(a),1.5,1.5);
  }
 }
 spire(95,19,254,8,20);
 for(let i=-5;i<=5;i++){
  const x=i*28,z=112-Math.abs(i)*6;
  box(1,x,86,z,29,82,26);box(0,x,126,z,31,7,29);
  for(let j=-1;j<=1;j++)box(0,x+j*10,133,z,6,8,28);
  box(4,x,109,z+13,6,12,2);
 }
 hall(0,143,117,52,38,45);
 box(1,0,82,141,31,43,3);put('sphere',1,0,102,141,15.5,16,2);
 for(const s of [-1,1]){
  spire(31*s,135,148,12,34);
  // Keep the parapet at y=51; bury the foot below the projected waterline even at maximum yaw.
  box(1,s*358,-11,-38,403,124,22);
  for(let i=0;i<31;i++)box(0,s*(160+13*i),55,-38,7,9,20);
  for(let i=0;i<3;i++){
   const x=s*(211+155*i);
   spire(x,-38,82,18,32);
   drum(1,x,-26,-38,21,78);
  }
 }
 function fir(x,y,z,h,m){
  const radius=h*(.23+.13*rand());put('pine',m,x,y,z,radius,h,radius,rand()*6.28);
 }
 put('hill',5,0,-18,0,252,117,201);
 for(let i=0;i<1050;i++){
  const a=rand()*6.28,r=.52+.48*rand(),x=Math.sin(a)*247*r,z=Math.cos(a)*195*r;
  if(z>100&&Math.abs(x)<20)continue;
  fir(x,112*Math.sqrt(1-r*r)-18,z,14+rand()**2*47,rand()<.65?5:6);
 }
 for(let i=0;i<32;i++){
  const x=Math.sin(i*.21)*22,z=132+2*i,y=70-i*1.65;
  box(7,x,y,z,19,4,6);if(i%5===0)put('sphere',4,x+9,y+4,z,2,3);
 }
 for(let row=0;row<3;row++)for(let i=-14;i<=14;i++){
  const x=i*168+rand()*100,z=-340-row*300;
  const width=150+rand()*135,height=135+rand()*150+row*23;
  put('peak',9,x,-110,z,width,height,156);
  if(!row)for(let j=0;j<48;j++){
   const a=rand()-.5,b=rand()*.46;
   fir(x+a*width,height*Math.sqrt(1-a*a-b*b)-131,z+b*156,22+rand()*50,5);
  }
 }
 // Overlap the wall ends in depth, so the forested banks hide the cut faces from either side.
 for(const side of [-1,1]){
  put('hill',7,side*661,-45,-20,204,159,158);
  put('hill',7,side*597,-39,36,135,103,104);
  for(let i=0;i<215;i++){
   const a=rand()*2-1,b=rand()*.82;
   if(a*a+b*b>.94)continue;
   const y=159*Math.sqrt(1-a*a-b*b)-58;
   fir(side*(661+a*204),y,-20+b*158,23+rand()*52,rand()<.65?5:6);
  }
 }
 // The left causeway threads behind the wooded islet and keeps running past the ultrawide edge.
 for(let x=-614;x>-3340;x-=108){
  box(1,x,-11,-38,108,124,22);
  for(let i=0;i<8;i++)box(0,x-50+i*13,55,-38,7,9,20);
 }
 for(let i=3;i<18;i++){
  const x=-521-155*i;
  spire(x,-38,82-(i%3)*5,18,32);
  drum(1,x,-26,-38,21,78);
 }
 for(const {type,m,items} of batches.values()){
  const mesh=new T.InstancedMesh(shapes[type],type==='hill'?mats[7]:mats[m],items.length);
  items.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));mesh.castShadow=m!==9&&m!==4;mesh.receiveShadow=m!==4;island.add(mesh);
 }
 const buffer=new T.WebGLRenderTarget(1,1,{samples:2,depthTexture:new T.DepthTexture(1,1)});
 const screen=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const tex=new T.CanvasTexture(sky);tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
 const u={sunTint:{value:new T.Color()},zMap:{value:buffer.depthTexture},orbit:{value:new T.Vector2()},skyMap:{value:tex},lit:{value:buffer.texture},time:{value:0},night:{value:1},aspect:{value:1},shore:{value:.23},
   ripple:{value:Array.from({length:4},()=>new T.Vector3(0,0,-20))},lake:{value:new T.Color()},samplesFX:{value:12},pixelHeight:{value:900}};
 const finish=new T.ShaderMaterial({uniforms:u,vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 v;uniform sampler2D lit,skyMap;uniform float time,night,aspect,shore;uniform vec3 ripple[4],lake;uniform vec2 orbit;
  uniform sampler2D zMap;uniform vec3 sunTint;uniform int samplesFX;uniform float pixelHeight;
  float hash(vec2 p){return fract(sin(dot(p,vec2(31.71,87.31)))*4375.87);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
  float clouds(vec2 p){
   vec2 q=p*vec2(aspect*4.2,10.)+vec2(time*.012,5.2);
   return smoothstep(.43,.76,noise(q)*.54+noise(q*2.1)*.27+noise(q*4.3)*.13+noise(q*9.)*.06);
  }
  // Intersect the view ray with the lake. The horizon lies above the opposite bank.
  vec2 lakePoint(vec2 uv){return vec2((uv.x-.5)*aspect,.86)*(.265/(.145+shore-uv.y));}
  float chop(vec2 q,float footprint){
   float h=.6*(noise(q+vec2(.18,.34)*time)-.5);
   h+=.3*(noise(q*2.2-vec2(.42,.3)*time)-.5)*(1.-smoothstep(.13,.45,footprint));
   if(samplesFX>6 && footprint<.19)h+=.09*(noise(q*4.6+vec2(.6,.3)*time)-.5)*(1.-smoothstep(.055,.19,footprint));
   return h;
  }
  void main(){
  vec2 p=v;float depth=max(shore-v.y,0.);float water=smoothstep(0.,.004,depth);
   float wave=0.;float ring=0.;float fresnel=0.;float glint=0.;
  if(water>0.){
   vec2 plane=lakePoint(v),q=plane*vec2(15.,38.);
   float footprint=17.*.265*.86/(pixelHeight*pow(depth+.145,2.));
   float nearFactor=smoothstep(0.,shore,depth);
   wave=chop(q,footprint);
   for(int i=0;i<4;i++){
    float age=time-ripple[i].z;
    if(age<0.||age>2.)continue;
    float dist=length(plane-lakePoint(ripple[i].xy))-age*.19;
    ring+=sin(dist*172.)*exp(-abs(dist)*32.)*(1.-age*.5);
   }
   vec2 slope=vec2(chop(q+vec2(.12,0.),footprint),chop(q+vec2(0.,.12),footprint))-wave;
   vec3 N=normalize(vec3(slope.x*.34,1.,slope.y*.5+ring*.13));
   vec3 V=normalize(vec3((.5-v.x)*aspect,depth+.145,.86));
   fresnel=.025+.975*pow(1.-clamp(dot(N,V),0.,1.),5.);
   glint=pow(max(0.,dot(N,normalize(vec3((orbit.x-v.x)*aspect*.55,1.,.13)))),110.);
   float strength=smoothstep(0.,.024,depth)*mix(.24,1.,nearFactor);
   p.y=shore+depth*1.46+(wave*.009+N.z*.04+ring*.007)*strength;
   p.x+=(N.x*.022+wave*.003)*strength/aspect;
   glint*=mix(.13,.62,nearFactor);
  }
  vec3 sky=texture2D(skyMap,p).rgb;
   vec2 offset=(p-orbit)*vec2(aspect,1.);
   float distSun=length(offset);
   float cloud=clouds(p);
   float lightThrough=max(0.,cloud-clouds(p+vec2(.006,.016)));
   vec3 vapor=mix(vec3(.45,.58,.74),vec3(.1,.22,.37),night)+sunTint*(lightThrough*.9+.18);
   sky=mix(sky,vapor,cloud*(.35+.52*smoothstep(.12,.33,distSun))*(1.-smoothstep(.81,1.,p.y)));
   sky+=sunTint*.14*exp(-distSun*5.);
  for(int j=0;j<3;j++){
   float a=float(j)*2.094-time*.085;
   vec2 diff=offset-vec2(cos(a),sin(a))*.169;
   sky+=night*vec3(1.,.85,.52)*(.54*exp(-length(diff)*118.)+exp(-min(abs(diff.x),abs(diff.y))*900.-length(diff)*106.));
  }
  float age=mod(time+6.,7.);vec2 delta=(p-vec2(.98,.91))*vec2(aspect,1.)+vec2(.64,.35)*age;
  float along=dot(delta,vec2(.877,.48));float axis=abs(dot(delta,vec2(-.48,.877)));
  sky+=night*vec3(.6,.86,1.)*exp(-axis*640.)*step(0.,along)*exp(-along*11.)*(1.-smoothstep(.7,1.25,age));
   float z=texture2D(zMap,p).r;
   vec4 obj=texture2D(lit,p);
   float blur=smoothstep(.314,.47,z)*(1.-step(.99,z));
   vec4 blurred=obj;float occlusion=0.;vec3 bloom=vec3(0.);
   float taps=float(samplesFX);
   for(int j=0;j<samplesFX;j++){
    float k=float(j)*2.4;vec2 dir=vec2(cos(k)/aspect,sin(k));
    float radius=float(j)/taps;
    vec2 off=dir*(.002+radius*.018);
    float dz=(z-texture2D(zMap,p+off).r)*5000.;
    occlusion+=smoothstep(1.,10.,dz)*(1.-smoothstep(28.,110.,dz));
    vec3 tap=texture2D(lit,p+off).rgb;
    bloom+=tap*smoothstep(.52,.98,tap.r)*max(.0,tap.r-tap.b)*(.17-.12*radius);
    if(blur>0.)blurred+=texture2D(lit,p+dir*.006*sqrt(radius)*blur);
   }
   obj=mix(obj,blurred/(taps+1.),blur);
   vec3 terrain=sqrt(max(obj.rgb,vec3(0.)))*(1.-occlusion*.53/taps);
   vec3 haze=mix(vec3(.51,.66,.74),sunTint,.23)*(1.-.34*night);
   terrain=mix(terrain,haze,blur*.31);
   vec3 color=mix(sky,terrain,obj.a);
   float shaft=0.;
   if(distSun<.76){
    for(int i=0;i<samplesFX+4;i++){
     float f=(float(i)+hash(gl_FragCoord.xy))/(taps+4.);
     shaft+=(1.-texture2D(lit,mix(p,orbit,f*.92)).a)*(1.-f);
    }
    float angle=atan(offset.y,offset.x);
    shaft*=(.015+.028*noise(vec2(angle*19.+time*.065,1.)))*16./(taps+4.);
    color+=sunTint*shaft*(1.-smoothstep(.11,.76,distSun))*(.32+.68*obj.a);
   }
  vec2 fogPos=p*vec2(aspect,1.);float fog=noise(fogPos*vec2(6.,28.)+vec2(time*.066,0.));
  color=mix(color,vec3(.68,.83,.86),fog*.27*exp(-abs(p.y-shore-.06)*13.));
   color+=bloom*(.42+.6*night)*12./taps;
   color=mix(color,mix(lake*.66,color,.5+.46*fresnel)+sunTint*(glint*.24+abs(ring)*.29),water);
   float luminance=dot(color,vec3(.2126,.7152,.0722));
   color=mix(vec3(luminance),color,1.12);
   color*=mix(vec3(.81,1.04,1.08),vec3(1.09,1.02,.9),smoothstep(.16,.86,luminance));
  float mask=aspect<1.?smoothstep(.17,.5,v.y):smoothstep(.06,.67,v.x);
  color=mix(vec3(.012,.052,.076),color,.23+.77*mask);
   color*=1.-.54*dot(v-.5,v-.5);color+=(hash(gl_FragCoord.xy)-.5)*.014;
  gl_FragColor=vec4(color,1.);
 }`});
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),finish));
 let mx=0,my=0,dx=0,dy=0,last=-100,visible=true;
 new IntersectionObserver(([e])=>visible=e.isIntersecting).observe(host);
 addEventListener('pointermove',e=>{if(motion){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5}});
 function draw(t){
  dx+=(mx-dx)*.055;dy+=(my-dy)*.055;
  const yaw=.126+dx*.2,pitch=.138+dy*.09;
  camera.position.set(1500*Math.sin(yaw)*Math.cos(pitch),1500*Math.sin(pitch),1500*Math.cos(yaw)*Math.cos(pitch));camera.lookAt(0,0,0);
  u.time.value=wind.value=t/1000;
  rings.forEach((r,i)=>u.ripple.value[i].set(r.x,(1-r.y)*u.shore.value,r.t/1000));
  for(const flag of flags){const p=flag.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,Math.sin(x*.23-t*.004)*x*.16)}p.needsUpdate=true}
  renderer.setRenderTarget(buffer);renderer.render(world,camera);renderer.setRenderTarget(null);renderer.render(screen,flat);
 }
 const tiers=[{scale:.68,taps:5},{scale:.84,taps:8},{scale:1,taps:12}];
 let tier=(navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4)?1:2;
 let baseW,baseH,frames=0,elapsed=0,fastWindows=0;
 function applyTier(){
  const {scale,taps}=tiers[tier];
  const width=Math.round(baseW*scale),height=Math.round(baseH*scale);
  if(canvas.width!==width||canvas.height!==height){renderer.setSize(width,height,false);buffer.setSize(width,height)}
  u.samplesFX.value=taps;u.pixelHeight.value=height;canvas.dataset.quality=['low','medium','high'][tier];
  elapsed=frames=fastWindows=0;last=-100;
 }
 // Use delivered frame intervals, including GPU stalls. Require sustained headroom to upgrade.
 function loop(t){
  if(!host.classList.contains('webgl'))return;
  requestAnimationFrame(loop);
  if(!visible||document.hidden||document.body.matches('.reading,.tag-view')){last=-100;elapsed=frames=fastWindows=0;return}
  const dt=t-last;if(dt<30)return;
  if(last>=0){elapsed+=Math.min(dt,150);frames++}
  last=t;
  if(elapsed>=1800){
   const avg=elapsed/frames;elapsed=frames=0;
   fastWindows=avg<36?fastWindows+1:0;
   if(avg>48&&tier>0){tier--;applyTier()}
   else if(fastWindows>=5&&tier<2){tier++;applyTier()}
  }
  draw(t);
 }
 let running=false;
 return {resize(w,h,mode){
  const scale=Math.min(devicePixelRatio,1.55,1700/w,1100/h),width=Math.round(w*scale),height=Math.round(h*scale);
  // WebGL2 allocates immutable texture storage. Reallocate on source resize only.
  if(tex.userData.w!==sky.width||tex.userData.h!==sky.height){
   tex.dispose();tex.userData.w=sky.width;tex.userData.h=sky.height;
  }
  baseW=width;baseH=height;applyTier();tex.needsUpdate=true;
  const size=small?.72:1,half=W/size;
  Object.assign(camera,{left:-X/size,right:half-X/size,top:lakeY/size,bottom:(lakeY-900)/size});camera.updateProjectionMatrix();
  const night=mode==='night',day=mode==='day';u.night.value=+night;u.aspect.value=w/h;u.shore.value=1-lakeY/900;
  u.lake.value.set(day?0x4f94a0:night?0x183855:0xad627a).convertLinearToSRGB();
  u.orbit.value.set((X-(night?54:small?96:154))/W,1-(night?313:day?209:387)/900);
  u.sunTint.value.set(day?0xffefd0:night?0x99e6ff:0xffb266).convertLinearToSRGB();
  edgeLight.value.copy(u.sunTint.value).multiplyScalar(night?.45:.8);
  mats.forEach((m,i)=>m.color.set(palettes[mode][i]));mats[4].emissive.set(day?0:0xff8314);mats[4].emissiveIntensity=night?.86:.58;
  key.color.set(day?0xfff2d0:night?0xb9e5ff:0xffbd77);key.intensity=night?1:2.55;fill.intensity=night?.79:1.6;
  rim.color.set(day?0xb0e7ff:night?0x79dbff:0xffac6c);
  world.fog=new T.Fog(day?0xb3dcd9:night?0x4981a1:0xffb391,1550,2780);
  renderer.shadowMap.needsUpdate=true;draw(performance.now());
  if(!running){running=true;canvas.id='vale';host.append(canvas);host.classList.add('webgl');if(motion)requestAnimationFrame(loop)}
 }};
}
