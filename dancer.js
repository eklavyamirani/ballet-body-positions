/* A rigged human figure driven by pose directions. Figure data comes from build_figures.py (MakeHuman, CC0).
   Rest pose bones have identity rotation, so every bone quaternion here is "rest direction -> target direction". */
const T=THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),RAD=Math.PI/180;
const Q=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x*RAD,y*RAD,z*RAD,'YXZ'));
const lin=c=>new T.Color(c).convertSRGBToLinear();
const basis=(a,b)=>{const x=a.clone().normalize(),y=b.clone().addScaledVector(x,-b.dot(x)).normalize(),z=x.clone().cross(y);return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))};
const turn=(a0,b0,a1,b1)=>basis(a1,b1).multiply(basis(a0,b0).invert());
const mixQ=(a,b,t)=>a.clone().slerp(b,t),toward=(d,v,deg)=>new T.Quaternion().setFromAxisAngle(d.clone().cross(v).normalize(),deg*RAD);

/* Arm shapes: directions [out, up, forward] for upper arm, forearm, hand, palm, elbow; last = finger stretch */
const ARMS={bas:[[.42,-.9,.12],[-.22,-.88,.42],[-.66,-.6,.45],[-.6,.35,-.7],[.85,.1,-.5],[-.6,0,0]],
 first:[[.52,-.5,.7],[-.35,.02,.94],[-.88,.02,.42],[-.35,0,-.95],[.9,.25,-.2],[-.7,0,0]],
 sec:[[.93,-.13,.26],[.87,-.13,.47],[.86,-.24,.42],[-.4,-.25,.85],[.1,.1,-1],[.3,0,0]],
 secB:[[.96,-.02,.2],[.92,-.04,.36],[.93,-.08,.3],[-.25,-.6,.75],[.1,.1,-1],[.5,0,0]],
 low:[[.82,-.52,.2],[.78,-.5,.38],[.78,-.55,.3],[-.35,-.3,.85],[.2,.1,-1],[.3,0,0]],
 high:[[.5,.83,.22],[-.24,.94,.2],[-.62,.76,.2],[-.75,-.62,.05],[.95,.1,-.3],[-1,0,0]],
 highB:[[.6,.76,.24],[-.42,.87,.22],[-.82,.55,.16],[-.55,-.82,0],[.95,.2,-.3],[-.8,0,0]],
 front:[[.06,.08,.99],[-.05,.12,.98],[-.03,.08,.99],[-.15,-1,.1],[.75,-.6,0],[1,0,0]],
 back:[[.8,-.12,-.56],[.76,-.14,-.62],[.76,-.18,-.6],[0,-1,.1],[.2,-.6,-.7],[1,0,0]],
 frontH:[[.05,.3,.95],[-.06,.3,.95],[-.03,.2,.98],[-.15,-1,.1],[.75,-.6,0],[1,0,0]],
 side:[[.98,-.05,-.2],[.97,-.06,-.24],[.97,-.1,-.2],[0,-1,.1],[.2,-.6,-.7],[1,0,0]],
 sideB:[[.9,-.05,-.42],[.88,-.07,-.46],[.88,-.1,-.43],[0,-1,.1],[.2,-.6,-.7],[1,0,0]],
 cross:[[.5,-.62,.6],[-.62,.08,.78],[-.96,.04,.28],[-.3,0,-.95],[.9,.05,-.2],[-.7,0,0]],
 sideF:[[.97,-.04,.22],[.96,-.05,.27],[.96,-.1,.24],[0,-1,.1],[.2,-.6,-.7],[1,0,0]],
 open:[[.84,-.3,.45],[.8,-.26,.54],[.8,-.3,.52],[-.4,.1,.85],[.1,.1,-1],[.3,0,0]],
 backL:[[.42,-.04,-.9],[.38,-.06,-.92],[.38,-.08,-.9],[0,-1,.1],[.2,-.6,-.7],[1,0,0]],
 backB:[[.7,-.06,-.72],[.66,-.08,-.76],[.66,-.1,-.74],[0,-1,.1],[.2,-.6,-.7],[1,0,0]]};
for(const k in ARMS)ARMS[k]=ARMS[k].map((a,i)=>i<5?V(...a).normalize():V(...a));

/* Costume per school: suit, supporting-leg tights, shoe, hair tint, hair texture, skirt */
const FIT={v:{f:['#8f1537','#ecc6be','#eeb7ad','#b58a6a','ponytail01','#ece4e4'],m:['#cdc8c5','#4d4854','#d8d3cf','#8f7a68','short04',,[2.5,1.75,1.3]]},
 b:{f:['#17141a','#dedad7','#eeb7ad','#3b2d28','ponytail01'],m:['#cdc8c5','#1a171d','#d8d3cf','#ffffff','short01']},
 c:{f:['#dedad8','#ecc6be','#eeb7ad','#33262a','ponytail01','#e4e0e0'],m:['#cdc8c5','#34406b','#d8d3cf','#ffffff','short04']}};

let bytes=0;const files={},texs={},onBytes={f:null};
const load=k=>files[k]=files[k]||fetch('m/'+k+'.json').then(async r=>{if(!r.ok)throw Error(k);if(!r.body)return r.json();
 const rd=r.body.getReader(),c=[];for(;;){const{done,value}=await rd.read();if(done)break;c.push(value);bytes+=value.length;if(onBytes.f)onBytes.f(bytes)}
 return JSON.parse(await new Blob(c).text())}).catch(e=>{delete files[k];throw e});
const tex=u=>texs[u]=texs[u]||new Promise((ok,no)=>new T.TextureLoader().load('m/'+u,t=>{t.encoding=T.sRGBEncoding;t.anisotropy=8;ok(t)},undefined,no));

function geo(o){const raw=(s,A)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new A(u.buffer)};
 const g=new T.BufferGeometry(),q=raw(o.p,Uint16Array),p=new Float32Array(q.length);
 for(let i=0;i<q.length;i++)p[i]=(o.lo[i%3]+q[i]/65535*(o.hi[i%3]-o.lo[i%3]))/10;
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(raw(o.nr,Int8Array),3,true));
 g.setAttribute('skinIndex',new T.BufferAttribute(raw(o.si,Uint8Array),4));g.setAttribute('skinWeight',new T.BufferAttribute(raw(o.sw,Uint8Array),4,true));
 if(o.uv)g.setAttribute('uv',new T.BufferAttribute(raw(o.uv,Uint16Array),2,true));g.setIndex(new T.BufferAttribute(raw(o.i,Uint16Array),1));return g}

/* Dancewear: garment edges are drawn analytically from the rest position, so they stay crisp. Mirrors cover() in build_figures.py */
function clothMaterial(d,c,accent){const m=new T.MeshStandardMaterial({roughness:.78,side:T.DoubleSide}),J=d.J,male=d.sex==='male';
 m.u={suit:{value:lin(c[0])},tight:{value:lin(c[1])},shoe:{value:lin(c[2])},accent:accent,sh:{value:V(...J['upperarm01.L'])},el:{value:V(...J['lowerarm01.L'])},nk:{value:V(...J.neck01)},hip:{value:V(...J['upperleg01.L'])},rt:{value:V(...J.root)},an:{value:V(...J['foot.L'])},to:{value:V(...J['toes.L'])}};
 const cover=`float x=abs(vR.x),y=vR.y,z=vR.z,c;
  ${male?`vec3 a=el-sh;float L=length(a);float t=dot(vec3(x,y,z)-sh,a/L)/L;float ne=y<nk.y-1.3?9.:min(length(vec2(x,(z-nk.z-.1)*.95))-.87,nk.y+.35-y);
  c=y<sh.y-3.2?sh.x+1.2-x:(x>sh.x-.25?(.42-t)*L:L);c=min(c,ne);`
  :`float top=sh.y-.62+(z>nk.z+.1?.1:-.35)+.42*pow(min(x/.9,1.),2.)-1.3*max(0.,x-1.02);float ar=sh.x-.12-x+max(0.,sh.y-1.-y)*2.2;ar=min(ar,(y>10.3?sh.x+.38:sh.x+1.2)-x);c=min(top-y,ar);
  c=max(c,y>sh.y-1.2?.075-abs(x-.98):-1.);`}
  if(c<0.)discard;`;
 const vert=s=>{Object.assign(s.uniforms,m.u);s.vertexShader='varying vec3 vR;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=position*10.;')};
 m.onBeforeCompile=s=>{vert(s);
  s.fragmentShader='varying vec3 vR;uniform vec3 suit,tight,shoe,accent,sh,el,nk,hip,rt,an,to;\n'+s.fragmentShader.replace('#include <color_fragment>',`
  ${cover}
  float w=max(fwidth(y),.004),leg=${male?'rt.y+.95':'hip.y-.78+x*.95-.12*x*x'};
  float isSuit=smoothstep(-w,w,y-leg);
  float line=.3+.42*(1.-smoothstep(an.z-.45,an.z+.2,z))+1.3*pow(smoothstep(to.z-1.,to.z-.2,z),1.6);float isShoe=y<1.5?1.-smoothstep(-w,w,y-line):0.;
  vec3 low=mix(vR.x<0.?accent:tight,vR.x<0.?accent*.72:shoe,isShoe);vec3 col=mix(low,suit,isSuit);
  float seam=min(abs(y-leg),c);col*=1.-.22*(1.-smoothstep(.035,.05,seam))*step(.5,isSuit);
  diffuseColor.rgb=col;`)};m.customProgramCacheKey=()=>'cloth-'+d.sex;
 /* trimmed-away cloth must not cast shadows either */
 const dm=m.depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,skinning:true,side:T.DoubleSide});
 dm.onBeforeCompile=s=>{vert(s);s.fragmentShader='varying vec3 vR;uniform vec3 sh,el,nk;\n'+s.fragmentShader.replace('#include <map_fragment>',cover+'\n#include <map_fragment>')};
 dm.customProgramCacheKey=()=>'cloth-depth-'+d.sex;return m}

/* Skin: colour map, a little pore relief, and warm light bleeding past the shadow line */
function skinMaterial(map){const m=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.0012,roughness:.56,envMapIntensity:.7});
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  float rim=1.-saturate(dot(normal,normalize(vViewPosition)));reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.10,.025,.012)*(.3+rim);`)};return m}

let strandTex;
function strands(){if(strandTex)return strandTex;const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');g.fillStyle='#6b4a37';g.fillRect(0,0,512,256);
 for(let i=0;i<1500;i++){const y=(i*97.3)%256,l=i*53%100;g.strokeStyle=`rgba(${70+l},${42+l*.75},${28+l*.6},.35)`;g.lineWidth=.6+i%3*.5;g.beginPath();g.moveTo(-20,y);g.bezierCurveTo(150,y+i%9-4,330,y-i%7+3,532,y+i%5-2);g.stroke()}
 strandTex=new T.CanvasTexture(c);strandTex.encoding=T.sRGBEncoding;strandTex.wrapS=strandTex.wrapT=T.RepeatWrapping;return strandTex}
function bun(tint){const g=new T.SphereGeometry(1,64,40),p=g.attributes.position;
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const a=Math.atan2(y,x),r=Math.hypot(x,y),k=1+.05*Math.sin(r*15-a*2)*Math.min(1,r*2.5);p.setXYZ(i,x*k,y*k,z*k*(1-.1*Math.exp(-r*r*14)))}
 const u=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),r=Math.hypot(x,y);u.setXY(i,Math.atan2(y,x)/Math.PI/1.0+r*.6,r*1.1+(p.getZ(i)<0?.3:0))}
 g.computeVertexNormals();const o=new T.Mesh(g,new T.MeshStandardMaterial({map:strands(),color:lin(tint).multiplyScalar(1.25),roughness:.55,envMapIntensity:.45}));o.castShadow=true;return o}

/* Tulle: a radial pleat pattern in alpha, several stacked layers */
let tulleTex;
function tulle(){if(tulleTex)return tulleTex;const c=document.createElement('canvas');c.width=1024;c.height=128;const g=c.getContext('2d');
 for(let x=0;x<1024;x++){const a=.55+.25*Math.sin(x*.55)+.2*Math.sin(x*1.7+2);g.fillStyle=`rgba(255,255,255,${Math.max(.18,a)})`;g.fillRect(x,0,1,128)}
 tulleTex=new T.CanvasTexture(c);tulleTex.wrapS=T.RepeatWrapping;tulleTex.anisotropy=8;return tulleTex}
function skirt(kind,col){const G=new T.Group(),tutu=kind==='v',N=tutu?7:2;
 for(let l=0;l<N;l++){const n=240,m=6,v=[],uv=[],ix=[],R0=tutu?.118:.112,R1=tutu?.37-l*.022:.24-l*.012;
  for(let i=0;i<=n;i++){const a=i/n*2*Math.PI;for(let j=0;j<=m;j++){const t=j/m,r=R0+(R1-R0)*(tutu?t:Math.pow(t,.8)*.62),
   w=Math.sin(a*(tutu?34:17)+l*1.9)*(tutu?.0085:.011)*t+Math.sin(a*5+l)*.004*t,y=tutu?-.004-l*.0085*t-.016*t*t+w:-.17*t-.012*l*t,rr=tutu?r:r+w;
   v.push(Math.cos(a)*rr*(1.08-.08*t),y,Math.sin(a)*rr*(tutu?.86+.14*t:.86));uv.push(i/n*(tutu?4:2),t)}
   if(i<n)for(let j=0;j<m;j++){const p=i*(m+1)+j;ix.push(p,p+m+1,p+1,p+1,p+m+1,p+m+2)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const o=new T.Mesh(g,new T.MeshStandardMaterial({color:lin(col),map:tulle(),transparent:true,opacity:l||!tutu?.8:1,side:T.DoubleSide,roughness:.95,depthWrite:l===0}));o.renderOrder=3+N-l;G.add(o)}
 return G}

class Figure{
 constructor(d,c,t,accent,kind){this.d=d;const g=this.g=new T.Group(),J=this.J={};for(const k in d.J)J[k]=V(...d.J[k]).multiplyScalar(.1);
  this.bones=d.bones.map(n=>{const b=new T.Bone();b.name=n;b.matrixAutoUpdate=false;return b});
  this.sk=new T.Skeleton(this.bones,d.bones.map(n=>new T.Matrix4().makeTranslation(-J[n].x,-J[n].y,-J[n].z)));
  this.ix={};d.bones.forEach((n,i)=>this.ix[n]=i);this.P={};this.R={};
  const hairM=new T.MeshStandardMaterial({map:t.hair,color:c[6]?new T.Color(...c[6]):lin(c[3]),alphaTest:.4,side:T.DoubleSide,roughness:.6,envMapIntensity:.4});
  hairM.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor.a=1.;')};
  const add=(k,m,sh=true)=>{m.skinning=true;const o=new T.SkinnedMesh(geo(d[k]),m);o.bindMode='detached';o.bind(this.sk,new T.Matrix4());o.frustumCulled=false;o.castShadow=sh;o.receiveShadow=sh;g.add(o);return o};
  add('body',skinMaterial(t.skin));this.cloth=add('cloth',clothMaterial(d,c,accent));this.cloth.customDepthMaterial=this.cloth.material.depth;add('hair',hairM);
  add('eyes',new T.MeshStandardMaterial({map:t.eye,roughness:.12,envMapIntensity:1.2}),false);
  for(const k of['brow','lash'])add(k,new T.MeshStandardMaterial({map:t[k],transparent:true,depthWrite:false,roughness:.8,side:T.DoubleSide,color:k==='brow'?lin(c[3]).lerp(new T.Color(1,1,1),.25):0x222222}),false).renderOrder=2;
  const h=this.head=new T.Group();h.matrixAutoUpdate=false;g.add(h);
  if(d.sex==='female'){const[top,back]=d.skull,b=bun(c[3]);b.scale.set(.043,.043,.031);b.position.set(0,(top-.62)/10,(back-.2)/10);b.rotation.x=-.42;b.position.sub(J.head);b.rotation.y=Math.PI;b.rotation.order='YXZ';b.rotation.x=.42;h.add(b)}
  this.eye=J['eye.L'].clone().add(J['eye.R']).multiplyScalar(.5).sub(J.head);
  if(c[5]){this.skirt=skirt(kind,c[5]);this.skirt.matrixAutoUpdate=false;g.add(this.skirt);this.skirtAt=V(0,(J['upperleg01.L'].y+(kind==='v'?.045:.1)),J['upperleg01.L'].z-.022)}
  /* measurements */
  const D=(a,b)=>J[a].distanceTo(J[b]);this.L1=D('upperleg01.L','lowerleg01.L');this.L2=D('lowerleg01.L','foot.L');this.FL=D('foot.L','toeTip.L');this.AH=J['foot.L'].y;this.HX=J['upperleg01.L'].x;
  this.hipY=this.AH+this.L1+this.L2-.002;this.mid=V(0,J['upperleg01.L'].y,J['upperleg01.L'].z);
  this.side={};for(const s of['L','R']){const j=n=>J[n+'.'+s],n=(a,b)=>j(b).clone().sub(j(a)).normalize(),o=this.side[s]={};
   o.u=n('upperarm01','lowerarm01');o.f=n('lowerarm01','wrist');o.e=o.u.clone().sub(o.f);o.h=n('wrist','finger3-1');
   const pn=j('finger2-1').clone().sub(j('wrist')).cross(j('finger5-1').clone().sub(j('wrist'))).normalize();if(pn.dot(n('finger3-1','tip3').sub(o.h))<0)pn.negate();o.p=pn;
   o.t=n('upperleg01','lowerleg01');o.s=n('lowerleg01','foot');o.toe=n('foot','toeTip');o.flat=n('foot','toes').setY(0).normalize();
   o.fd={};for(let i=1;i<6;i++)for(let k=1;k<4;k++)o.fd[i+'-'+k]=j(`finger${i}-${k}`).clone().sub(k<3?j(`finger${i}-${k+1}`):j('tip'+i)).negate().normalize();
   o.sp={2:n('finger3-1','finger2-1'),3:n('finger4-1','finger3-1'),4:n('finger3-1','finger4-1'),5:n('finger4-1','finger5-1')}}}
 /* height of the toe tip */
 toe(s){const J=this.J,t='toes.'+s;return J['toeTip.'+s].clone().sub(J[t]).applyQuaternion(this.R[t]).add(this.P[t]).y}
 /* two-bone leg: thigh and shin directions, and the knee. Turned out, unless a pole says where the knee points */
 bend(hip,ankle,sg,to){const L=this.L1+this.L2,v=ankle.clone().sub(hip),n=Math.min(v.length(),L-.0005),w=v.normalize();
  const co=(this.L1**2+n*n-this.L2**2)/(2*this.L1*n),A=Math.acos(Math.min(1,co)),pole=to?to.clone():V(sg,.45,.3);pole.addScaledVector(w,-pole.dot(w)).normalize();
  const td=w.clone().multiplyScalar(Math.cos(A)).addScaledVector(pole,Math.sin(A)),knee=hip.clone().addScaledVector(td,this.L1);return{td,sd:hip.clone().addScaledVector(w,n).sub(knee).normalize(),pole,knee}}
 /* foot on the floor, heel lifted by `rise` degrees: [toe rotation, foot rotation, ankle -> ball of the foot] */
 sole(s,dir,rise){const r=this.side[s],d=dir.clone().setY(0);if(d.lengthSq()<1e-6)d.set(s==='R'?-1:1,0,.3);d.normalize();const fl=turn(r.flat,V(0,1,0),d,V(0,1,0)),
  hl=new T.Quaternion().setFromAxisAngle(d.clone().cross(V(0,-1,0)).normalize(),rise*RAD).multiply(fl);
  return[fl,hl,this.J['toes.'+s].clone().sub(this.J['foot.'+s]).applyQuaternion(hl)]}
 /* set one bone: rotation, and position carried by its parent */
 set(b,par,q){const J=this.J;this.R[b]=q;this.P[b]=par?J[b].clone().sub(J[par]).applyQuaternion(this.R[par]).add(this.P[par]):this.P[b];
  this.bones[this.ix[b]].matrixWorld.compose(this.P[b],q,V(1,1,1))}
 pose(o){const J=this.J,{pq,cq,hq}=o,ONE=V(0,1,0);
  this.P.root=J.root.clone().sub(this.mid).applyQuaternion(pq).add(o.mid);this.set('root',null,pq);
  let par='root';[['spine05',.12],['spine04',.35],['spine03',.62],['spine02',.86],['spine01',1]].forEach(([b,t])=>{this.set(b,par,mixQ(pq,cq,t));par=b});
  [['neck01',.22],['neck02',.48],['neck03',.76],['head',1]].forEach(([b,t])=>{this.set(b,par,mixQ(cq,hq,t));par=b});
  this.set('eye.L','head',hq);this.set('eye.R','head',hq);this.head.matrix.compose(this.P.head,hq,V(1,1,1));this.head.matrixWorldNeedsUpdate=true;
  if(this.skirt){const sq=mixQ(pq,cq,.15);this.skirt.matrix.compose(this.skirtAt.clone().sub(J.root).applyQuaternion(sq).add(this.P.root),sq,V(1,1,1))}
  for(const[s,sg,a]of[['R',-1,o.arms[0]],['L',1,o.arms[1]]]){const r=this.side[s],B=n=>n+'.'+s,W=v=>V(v.x*sg,v.y,v.z).applyQuaternion(cq),grip=s==='L'&&o.hold;let[u,f,h,pl,e]=a.slice(0,5).map(W),ext=a[5].x;
   /* gw: how far the hand has got toward the barre, 0 to 1 */
   const gw=grip?o.gw:0,to=(x,y)=>x+(y-x)*gw,lift=to(Math.max(0,a[0].y+.15)*19,0),fw=to((a[0].z-.2)*9,1),cl=cq.clone().multiply(Q(0,-sg*fw,sg*lift));
   this.set(B('clavicle'),'spine01',mixQ(cq,cl,.75));this.set(B('shoulder01'),B('clavicle'),cl);
   if(grip){const at=J[B('upperarm01')].clone().sub(J[B('shoulder01')]).applyQuaternion(cl).add(this.P[B('shoulder01')]),U=J[B('upperarm01')].distanceTo(J[B('lowerarm01')]),F=J[B('lowerarm01')].distanceTo(J[B('wrist')]);
    const v=grip.clone().sub(at),n=Math.min(v.length(),U+F-.002),free=[u,f,h,pl,e],w=v.normalize(),A=Math.acos(Math.max(-1,Math.min(1,(U*U+n*n-F*F)/(2*U*n))));e=V(.6,-.45,-.65);e.addScaledVector(w,-e.dot(w)).normalize();
    u=w.clone().multiplyScalar(Math.cos(A)).addScaledVector(e,Math.sin(A));f=w.clone().multiplyScalar(n).addScaledVector(u,-U).normalize();h=V(.5,-.12,.86).normalize();pl=V(-.1,-1,-.05).normalize();ext=to(ext,-.9);
    if(gw<1)[u,f,h,pl,e]=[u,f,h,pl,e].map((x,i)=>x.multiplyScalar(gw).addScaledVector(free[i],1-gw).normalize());const ci=cq.clone().conjugate();this.gripped=[...[u,f,h,pl,e].flatMap(x=>x.clone().applyQuaternion(ci).toArray()),ext,0,0]}
   const q2=turn(r.u,r.e,u,e),sw=new T.Quaternion().setFromUnitVectors(r.u.clone().applyQuaternion(cl),u).multiply(cl);
   this.set(B('upperarm01'),B('shoulder01'),mixQ(sw,q2,.45));this.set(B('upperarm02'),B('upperarm01'),q2);
   const f1=turn(r.f,r.e,f,e),f2=turn(r.f,r.p,f,pl),wq=turn(r.h,r.p,h,pl);
   this.set(B('lowerarm01'),B('upperarm02'),mixQ(f1,f2,.2));this.set(B('lowerarm02'),B('lowerarm01'),mixQ(f1,f2,.72));this.set(B('wrist'),B('lowerarm02'),wq);
   const bal=o.bal;for(let i=1;i<6;i++){let pr=B('wrist'),cum=wq.clone();for(let k=1;k<4;k++){const d=r.fd[i+'-'+k],nm=B(`finger${i}-${k}`);let deg;
     if(i===1)deg=k===1?(bal?4:16):(bal?6:10);
     else{const v=[[-14,-8,-6],[2,2,2],[-3,0,0],[-12,-8,-6]][i-2],b=[[-20,2,4],[-10,8,6],[-8,8,6],[-16,4,4]][i-2];deg=(bal?b:v)[k-1]*(1-Math.max(0,ext))+[-20,-14,-9][k-1]*(ext>0?ext:ext*1.15)}
     cum=cum.clone().multiply(toward(d,r.p,deg));if(k===1&&i>1&&bal)cum.multiply(toward(d,r.sp[i],[7,1,4,10][i-2]));this.set(nm,pr,cum);pr=nm}}}
  for(const[s,sg,l]of[['R',-1,o.legs[0]],['L',1,o.legs[1]]]){const r=this.side[s],B=n=>n+'.'+s;
   const hip=J[B('upperleg01')].clone().sub(J.root).applyQuaternion(pq).add(this.P.root),{td,sd,pole}=this.bend(hip,l.ankle,sg,l.pole);
   const kt=V(0,0,1),q2=turn(r.t,kt,td,pole),sw=new T.Quaternion().setFromUnitVectors(r.t.clone().applyQuaternion(pq),td).multiply(pq);
   this.set(B('upperleg01'),'root',mixQ(sw,q2,.6));this.set(B('upperleg02'),B('upperleg01'),q2);
   const sq=turn(r.s,kt,sd,pole);this.set(B('lowerleg01'),B('upperleg02'),sq);this.set(B('lowerleg02'),B('lowerleg01'),sq);
   const[fl,hl]=this.sole(s,l.foot,l.rise||0),pt=turn(r.toe,ONE,sd.clone().lerp(l.foot,.6).normalize().multiplyScalar(Math.cos(.2)).addScaledVector(pole,Math.sin(.2)),pole),fq=mixQ(hl,pt,l.point);
   this.set(B('foot'),B('lowerleg02'),fq);this.set(B('toes'),B('foot'),mixQ(fl,fq.clone().multiply(toward(r.flat,V(0,-1,0),25)),l.point))}}
}
async function figure(school,sex,accent){const k=school+'-'+sex,c=FIT[school][sex];
 const[d,skin,hair,eye,brow,lash]=await Promise.all([load(k),tex(k+'.jpg'),tex(`hair-${c[4]}.webp`),tex('eye.webp'),tex(`brow-${sex}.webp`),tex(`lash-${sex}.webp`)]);
 return new Figure(d,c,{skin,hair,eye,brow,lash},accent,school)}
