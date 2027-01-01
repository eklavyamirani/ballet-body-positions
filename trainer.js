/* The exercises page: page state and text, then the 3D stage. Exercises live in exercises.js, the figure in dancer.js. */
{
const $=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const MODES=[['learn','Learn'],['tempo','Real tempo'],['wrong','Common mistake']],VIEWS=[['auto','Auto'],['side','Side'],['front','Front'],['feet','Feet']];
const find=id=>EXERCISES.find(x=>x.id===id);
/* wait = seconds left at a cue, seen = where the last stop was */
let ex=find(location.hash.slice(1))||EXERCISES[0],mode='learn',view='auto',left=false,guides=true,play=!still,p=still?3.2:0,wait=0,seen=-1,stopAt=0,sex='f',lit='';
try{sex=JSON.parse(localStorage.getItem('ballet-figures')||'{}').b||'f'}catch(e){}
let az=0,el=8,zm=0,azT=0,elT=8,zmT=0;
const say=t=>t.replace(/\{w\}/g,left?'left':'right').replace(/\{s\}/g,left?'right':'left');
const cues=()=>mode==='wrong'?ex.wrong:mode==='learn'?ex.cues:[];
const seqs={},seq=()=>{const k=ex.id+(mode==='wrong');return seqs[k]=seqs[k]||sequence(ex.k(mode==='wrong'))};
const step=()=>Math.min(ex.t.length-1,Math.max(0,Math.ceil(p-1e-6)-1));
const cue=()=>{const c=cues().find(c=>p>=c.t-1e-6&&p<c.until);if(c)return c;if(mode!=='tempo')return;const s=Math.min(ex.t.length-1,Math.floor(p));return ex.beats[s]&&{say:ex.beats[s],on:s===1?'chest':'knee',side:'f'}};

/* ---------- Text */
function text(){
 $('lib').innerHTML=GROUPS.map(([f,n])=>`<div class="grp"><span class="fam">${n}</span><div class="list">${EXERCISES.filter(x=>x.fam===f).map(x=>`<button data-m="${x.id}" aria-pressed="${x===ex}">${x.n}</button>`).join('')}</div></div>`).join('');
 $('name').textContent=ex.n;$('gist').textContent=ex.g;$('dose').textContent=ex.dose;
 $('steps').innerHTML=ex.t.map((t,i)=>`<li><button data-i="${i}"><b>${t}</b>${ex.x[i]?say(ex.x[i]):''}${ex.cues.map((c,j)=>[c,j]).filter(([c])=>Math.floor(c.t)===i).map(([c,j])=>`<span data-c="${j}">${say(c.more)}</span>`).join(' ')}</button></li>`).join('');
 document.title=ex.n+' · Exercises';lit=''}
function tools(){const b=(k,id,n,on)=>`<button data-${k}="${id}" aria-pressed="${on}">${n}</button>`;
 $('modes').innerHTML=MODES.map(([i,n])=>b('mode',i,n,i===mode)).join('');
 $('views').innerHTML=VIEWS.map(([i,n])=>b('view',i,n,i===view)).join('')+b('t','left','Left leg',left)+b('t','guides','Guides',guides);
 $('t0').innerHTML=`<div role="group" aria-label="Figure">${[['f','Female'],['m','Male']].map(([i,n])=>b('sex',i,n,i===sex)).join('')}</div>`}
const refocus=(e,f)=>{const d=e.target.dataset,k=Object.keys(d)[0];if(!k)return;f(d);tools();const b=document.querySelector(`[data-${k}="${d[k]}"]`);if(b)b.focus({preventScroll:true})};
/* Auto: the feet while the band goes on, the front for cues about level hips, otherwise the side */
function aim(){const s=left?-1:1,[a,e,z]={side:[-62,7,0],front:[-6,7,0],feet:[-38,16,1]}[view==='auto'?(p<1&&ex.band?'feet':(cue()||{}).on==='pelvis'?'front':'side'):view]||[azT*s,elT,zmT];azT=a*s;elT=e;zmT=z}
$('modes').onclick=e=>refocus(e,d=>{mode=d.mode;stopAt=0;wait=0;seen=-1;if(!still){if(p>=ex.from||mode!=='learn')p=mode==='learn'?1:ex.from;play=true}});
$('views').onclick=e=>refocus(e,d=>{if(d.view){view=d.view;aim()}else if(d.t==='left'){left=!left;text();if(view==='free')azT=-azT;else aim();az=azT}else guides=!guides});
$('t0').onclick=e=>refocus(e,d=>{sex=d.sex;try{const o=JSON.parse(localStorage.getItem('ballet-figures')||'{}');o.b=sex;localStorage.setItem('ballet-figures',JSON.stringify(o))}catch(e){}});
$('steps').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;wait=0;seen=-1;if(still){p=i+.9;play=false}else{p=i;stopAt=i+1;play=true}};
$('play').onclick=()=>{stopAt=0;play=!play;if(play&&p>=ex.t.length)p=ex.from};
$('scrub').oninput=e=>{play=false;wait=0;stopAt=0;p=+e.target.value;seen=p};
function open(id){const x=find(id);if(!x)return;ex=x;p=still?3.2:0;seen=-1;wait=0;play=!still;$('scrub').max=ex.t.length;text()}
$('lib').onclick=e=>{const id=e.target.dataset.m;if(id)location.hash=id};
addEventListener('hashchange',()=>open(location.hash.slice(1)));
$('scrub').max=ex.t.length;text();tools();aim();az=azT;el=elT;zm=zmT;

/* time: in Learn and Common mistake, stop at each cue long enough to read it */
function tick(dt){if(!play)return;if(wait>0){wait-=dt;return}
 const N=ex.t.length,was=p;p=Math.min(N,p+dt/ex.d[Math.min(N-1,Math.floor(p))]);
 const c=cues().find(c=>c.t>seen&&c.t>=was-1e-6&&c.t<=p&&(!stopAt||c.t<stopAt));if(c){p=c.t;seen=c.t;wait=2.4;return}
 if(stopAt&&p>=stopAt){p=stopAt;stopAt=0;play=false}
 else if(p>=N){p=ex.from;seen=-1;wait=mode==='tempo'?.15:.8}}

/* ---------- Pose */
const FWD=V(0,0,1),ss=t=>EASE.s(Math.min(1,Math.max(0,t)));
function pose(f,q,p){const g=n=>mix(...at(q[n],p)),X=f.HX,hip=g('hip'),lift=g('lift')[0],L=g('L'),Rt=g('R'),pq=Q(...g('pe')),ch=g('ch'),cq=Q(...ch),hq=cq.clone().multiply(Q(...g('hd')));
 const mid=V(hip[0]*X,f.hipY-hip[2],hip[1]),foot=(s,a)=>stand(f,s,a[0]*X,a[1],FWD,a[3]).add(V(0,a[2],0));
 const la=foot('L',L),ra=foot('R',Rt);let tilt=Rt[3];
 if(lift){/* thigh at this angle, lower leg hanging from it, the band pulling it a little back */
  const a=lift*RAD,b=17*Math.sin(Math.PI*lift/130)*RAD,w=ss(lift/14),h=V(-X,0,0).applyQuaternion(pq).add(mid);
  const k=h.add(V(0,-Math.cos(a),Math.sin(a)).multiplyScalar(f.L1)).add(V(0,-Math.cos(b),-Math.sin(b)).multiplyScalar(f.L2));k.y=Math.max(k.y,f.AH+.012);ra.lerp(k,w);tilt-=10*w}
 const arm=n=>{const v=g(n);return[0,1,2,3,4,5].map(i=>{const x=V(...v.slice(i*3,i*3+3));return i<5?x.normalize():x})};
 f.pose({pq,cq,hq,mid,arms:[arm('ar'),arm('al')],legs:[{ankle:ra,foot:FWD,point:0,rise:tilt,pole:FWD},{ankle:la,foot:FWD,point:0,rise:L[3],pole:FWD}]});
 return{lift,slack:g('slack')[0],wall:g('wall')[0]}}

/* ---------- Band: a closed loop round both feet. Tight, it is the shortest loop round the two feet seen from the front,
   each point keeping the depth of the foot it lies on. */
const AT=.058;/* where it crosses the foot, metres in front of the ankle */
function section(f,s){const g=f.cloth.geometry.attributes.position,J=f.J['foot.'+s],o=[];
 for(let i=0;i<g.count;i++){const x=g.getX(i),y=g.getY(i),z=g.getZ(i);if((s==='L'?x>0:x<0)&&y<.14&&Math.abs(z-J.z-AT)<.011)o.push(V(x-J.x,y-J.y,AT))}
 return o}
const hull=pts=>{const P=pts.slice().sort((a,b)=>a.x-b.x||a.y-b.y),X=(o,a,b)=>(a.x-o.x)*(b.y-o.y)-(a.y-o.y)*(b.x-o.x),half=a=>{const h=[];for(const q of a){while(h.length>1&&X(h[h.length-2],h[h.length-1],q)<=0)h.pop();h.push(q)}h.pop();return h};return half(P).concat(half(P.slice().reverse()))};
const NB=180,NC=9;/* points along the band, and round its rim */
/* even steps along a closed path, starting under the standing foot */
function even(c,x0){let b=0,bd=9;const n=c.length;let pts=c;
 {/* split the bottom edge at x0 so every frame starts at the same place */for(let i=0;i<n;i++){const a=c[i],d=c[(i+1)%n];if(a.x<=x0&&d.x>=x0&&Math.min(a.y,d.y)<bd){bd=Math.min(a.y,d.y);b=i}}
  const a=c[b],d=c[(b+1)%n],m=a.clone().lerp(d,d.x-a.x?(x0-a.x)/(d.x-a.x):0);pts=[m,...c.slice(b+1),...c.slice(0,b+1),m]}
 const len=[0];for(let i=1;i<pts.length;i++)len.push(len[i-1]+pts[i].distanceTo(pts[i-1]));const T0=len[len.length-1],o=[];let j=0;
 for(let i=0;i<NB;i++){const s=i/NB*T0;while(len[j+1]<s)j++;o.push(pts[j].clone().lerp(pts[j+1],(s-len[j])/(len[j+1]-len[j]||1)))}return{o,len:T0}}
class Band{constructor(){const g=this.geo=new T.BufferGeometry();this.p=new Float32Array((NB+1)*NC*3);g.setAttribute('position',new T.BufferAttribute(this.p,3).setUsage(T.DynamicDrawUsage));
  const uv=[],ix=[];for(let i=0;i<=NB;i++)for(let j=0;j<NC;j++){uv.push(i/NB,j/(NC-1));if(i<NB&&j<NC-1){const a=i*NC+j;ix.push(a,a+1,a+NC,a+NC,a+1,a+NC+1)}}g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
  /* light marks across the band: they spread apart as it stretches */
  const c=document.createElement('canvas');c.width=64;c.height=8;const x=c.getContext('2d');x.fillStyle='#d90f2c';x.fillRect(0,0,64,8);x.fillStyle='#ffc4c0';x.fillRect(0,0,9,8);
  const tx=new T.CanvasTexture(c);tx.wrapS=T.RepeatWrapping;tx.repeat.set(26,1);tx.encoding=T.sRGBEncoding;tx.anisotropy=8;
  const m=new T.MeshStandardMaterial({map:tx,side:T.DoubleSide,roughness:.6,emissive:0x6a0010,emissiveIntensity:.55});this.g=new T.Group();const o=new T.Mesh(g,m);o.frustumCulled=false;o.castShadow=true;
  const k=this.knot=new T.Group(),km=new T.MeshStandardMaterial({color:lin('#d90f2c'),roughness:.6,side:T.DoubleSide}),b=new T.Mesh(new T.SphereGeometry(.013,20,14),km);b.scale.set(1.1,.9,1.3);k.add(b);
  for(const s of[-1,1]){const t=new T.Mesh(new T.PlaneGeometry(.016,.05),km);t.position.set(s*.012,-.026,.012);t.rotation.set(-.3,0,s*.45);k.add(t)}this.g.add(o,k)}
 set(f,slack){if(this.f!==f){this.f=f;this.sec={L:section(f,'L'),R:section(f,'R')};this.rest=0}
  const X=f.HX,pts=[];if(slack<1)for(const s of['L','R'])for(const v of this.sec[s])pts.push(v.clone().applyQuaternion(f.R['foot.'+s]).add(f.P['foot.'+s]));
  const ring=[];for(let i=0;i<72;i++){const a=i/72*2*Math.PI,c=Math.cos(a),s=Math.sin(a),e=(v,k)=>Math.sign(v)*Math.abs(v)**k;ring.push(V(e(c,.6)*(X+.085),.004+.078*(1+e(s,.6)),AT))}
  const r=even(ring,X),h=slack<1&&even(hull(pts),X),o=h?h.o.map((v,i)=>v.lerp(r.o[i],slack)):r.o;
  this.stretch=h&&!slack?h.len:0;const w=.021*(this.stretch?Math.min(1,Math.sqrt(.62/h.len)):1),t=V(),d=V(),n=V();
  for(let i=0;i<=NB;i++){const q=o[i%NB];t.copy(o[(i+1)%NB]).sub(o[(i+NB-1)%NB]).normalize();d.set(0,0,1).addScaledVector(t,-t.z).normalize();n.copy(t).cross(d);/* flat, a little thick so it still shows edge-on, and clear of the shoe and the floor */
   for(let j=0;j<NC;j++){const b=j/(NC-1)*2*Math.PI,u=Math.cos(b)*w,v=.0055+Math.sin(b)*.005;this.p.set([q.x+d.x*u+n.x*v,Math.max(.003,q.y+d.y*u+n.y*v),q.z+d.z*u+n.z*v],(i*NC+j)*3)}}
  this.geo.attributes.position.needsUpdate=true;this.geo.computeVertexNormals();this.mid=o[Math.round(NB*.36)];this.knot.position.copy(o[Math.round(NB*.3)]).add(V(0,.006,0))}}

/* ---------- 3D */
if(!window.THREE)$('msg').textContent='The 3D library didn’t load. The written steps still work.';
else try{
const{ren,scene,cam}=stage($('c'));
const probe=document.createElement('i');probe.hidden=true;document.body.append(probe);
const css=n=>{probe.style.color=`var(${n})`;return getComputedStyle(probe).color};
const root=new T.Group(),body=new T.Group();scene.add(root);root.add(body);
const flat=new T.MeshBasicMaterial({toneMapped:false}),mat=new T.Mesh(new T.PlaneGeometry(1.7,1.7),flat),sh=new T.Mesh(new T.PlaneGeometry(1.7,1.7),new T.ShadowMaterial({opacity:.3,color:0x2a0010}));
mat.rotation.x=sh.rotation.x=-Math.PI/2;sh.position.y=.002;sh.receiveShadow=true;root.add(mat,sh);
const wallM=new T.MeshBasicMaterial({toneMapped:false,transparent:true,side:T.DoubleSide,depthWrite:false}),wall=new T.Mesh(new T.PlaneGeometry(1.1,1.7),wallM);wall.rotation.y=Math.PI/2;wall.position.y=.85;wall.renderOrder=-1;body.add(wall);
const band=new Band();body.add(band.g);
/* guides, drawn over the body */
const over=new T.MeshBasicMaterial({toneMapped:false,depthTest:false,transparent:true}),dots=n=>{const g=new T.Group();for(let i=0;i<n;i++){const o=new T.Mesh(new T.SphereGeometry(.0055,8,8),over);o.renderOrder=9;g.add(o)}body.add(g);return g};
const plumb=dots(34),level=dots(12),bar=dots(9),line=(g,a,b)=>g.children.forEach((o,i)=>o.position.copy(a).lerp(b,i/(g.children.length-1)));
const psM=new T.MeshBasicMaterial({color:lin('#ffb21a'),toneMapped:false,depthTest:false,transparent:true,opacity:.82}),ps=new T.Mesh(new T.BufferGeometry(),psM);ps.renderOrder=8;ps.frustumCulled=false;body.add(ps);
const theme=()=>{flat.color.set(css('--mat')).convertSRGBToLinear();wallM.color.copy(flat.color);over.color.set(css('--ink')).convertSRGBToLinear();accent.value.set(css('--leg')).convertSRGBToLinear()};
const accent={value:new T.Color()};theme();
new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme);

const have={};let fig=null,want='';
function dress(){if(want===sex)return;const x=want=sex,show=f=>{if(want!==x)return;if(fig)body.remove(fig.g);fig=f;body.add(f.g);
  /* the wall stands where the fingertips end up */
  pose(f,sequence(ex.k()),3);f.wallX=f.P['finger3-3.L'].x+.028;const m=$('msg');if(m)m.remove()};
 if(have[x])return show(have[x]);
 figure('b',x,accent).then(f=>show(have[x]=f)).catch(e=>{console.error(e);const m=$('msg');if(m)m.textContent='The figure didn’t load. Reload the page to try again.';else{sex=x==='f'?'m':'f';tools()}})}

/* points on the body that cues attach to, in the figure's own space */
const on=(f,b,x,y,z)=>V(x,y,z).applyQuaternion(f.R[b]).add(f.P[b]);
const ANCHOR={knee:f=>on(f,'lowerleg01.R',0,.01,.05),shin:f=>on(f,'lowerleg01.R',0,-f.L2*.5,.045),stand:f=>on(f,'foot.L',0,-.03,.06),ribs:f=>on(f,'spine02',-.03,.02,.11),chest:f=>on(f,'spine01',-.05,.13,.03),
 back:f=>on(f,'spine04',0,.02,-.085),pelvis:f=>on(f,'upperleg01.R',-.05,.05,0),band:()=>band.mid.clone()};
function psoas(f){const r='upperleg01.R',spine=b=>on(f,b,-.032,0,.02),c=new T.CatmullRomCurve3([spine('spine03'),spine('spine04'),spine('spine05'),f.P[r].clone().add(V(.018,.035,.048).applyQuaternion(f.R.root)),on(f,r,.022,-.055,-.004)]);
 ps.geometry.dispose();const g=ps.geometry=new T.TubeGeometry(c,28,.019,10),a=g.attributes.position,m=V();
 for(let i=0;i<=28;i++){c.getPointAt(i/28,m);const k=.35+.65*Math.sin(Math.PI*Math.min(1,Math.max(0,.1+i/28*.84)));for(let j=0;j<=10;j++){const n=i*11+j;a.setXYZ(n,m.x+(a.getX(n)-m.x)*k,m.y+(a.getY(n)-m.y)*k,m.z+(a.getZ(n)-m.z)*k)}}}

/* drag to turn */
const cv=$('c');let dr=null;const free=()=>{if(view!=='free'){view='free';tools()}};
cv.onpointerdown=e=>{dr=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(!dr)return;free();azT-=(e.clientX-dr[0])*.5;az=azT;if(e.pointerType==='mouse'){elT=Math.min(85,Math.max(2,elT+(e.clientY-dr[1])*.35));el=elT}dr=[e.clientX,e.clientY]};
cv.onpointerup=cv.onpointercancel=()=>{dr=null};
cv.onkeydown=e=>{const k={ArrowLeft:[15,0],ArrowRight:[-15,0],ArrowUp:[0,8],ArrowDown:[0,-8]}[e.key];if(!k)return;e.preventDefault();free();azT+=k[0];elT=Math.min(85,Math.max(2,elT+k[1]))};
let W=0,H=0;new ResizeObserver(()=>{W=cv.clientWidth;H=cv.clientHeight;ren.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}).observe(cv);

/* the cue: a label beside the body, a line, and a ring on the spot it is about */
function label(){const c=fig&&cue(),b=$('cue'),s=$('lead');b.hidden=!c;s.style.visibility=c?'':'hidden';
 const j=c?ex.cues.indexOf(c):-1,k=step()+'/'+j;if(k!==lit){lit=k;[...$('steps').children].forEach((x,i)=>x.classList.toggle('now',i===step()));$('steps').querySelectorAll('[data-c]').forEach(x=>x.classList.toggle('on',+x.dataset.c===j))}
 if(!c)return;const t=say(c.say);if(b.textContent!==t)b.textContent=t;b.classList.toggle('bad',mode==='wrong');s.classList.toggle('bad',mode==='wrong');
 const v=body.localToWorld(ANCHOR[c.on](fig)).project(cam),x=(v.x+1)/2*W,y=(1-v.y)/2*H;if(y<0||y>H){b.hidden=true;s.style.visibility='hidden';return}
 /* which way the body faces on screen */
 const fwd=-Math.sin(az*RAD)>=0?1:-1,right=(c.side==='f'?1:-1)*fwd>0,w=b.offsetWidth,h=b.offsetHeight,gap=Math.min(90,W*.12);
 const lx=right?Math.min(W-w-4,x+gap):Math.max(4,x-gap-w),over=right?lx<x+16:lx+w>x-16,ly=Math.min(H-h-4,Math.max(4,over?y-h-34:y-h/2-18));
 b.style.transform=`translate(${lx.toFixed(1)}px,${ly.toFixed(1)}px)`;s.innerHTML=`<line x1="${over?Math.min(lx+w-12,Math.max(lx+12,x)):right?lx:lx+w}" y1="${over?ly+h:ly+h/2}" x2="${x}" y2="${y}"/><circle cx="${x}" cy="${y}" r="9"/>`}

let last=performance.now();
function draw(){const sg=left?-1:1;root.rotation.y=-az*RAD;body.scale.x=sg;
 if(fig){const o=pose(fig,seq(),p);band.g.visible=!!ex.band;if(ex.band)band.set(fig,o.slack);
  wall.position.x=fig.wallX;wallM.opacity=.75*o.wall;wall.visible=o.wall>.01;
  const reps=guides&&p>=1.5,P=fig.P,hy=P['upperleg01.R'].y;plumb.visible=reps;level.visible=guides&&p>2;const c=cue();bar.visible=reps&&!!c&&c.on==='pelvis';ps.visible=!!(guides&&ex.psoas&&p>=1.95);
  if(reps){const x=fig.HX*.8;line(plumb,V(x,.02,.035),V(x,1.62,.035));const y=fig.hipY-.006;line(level,V(-fig.HX,y,.14),V(-fig.HX,y,.62));const a=P['upperleg01.R'],b=P['upperleg01.L'];line(bar,a.clone().lerp(b,-.35).add(V(0,.03,.1)),b.clone().lerp(a,-.35).add(V(0,.03,.1)))}
  if(ps.visible)psoas(fig)}
 const wide=1.5*(1-zm)+.85*zm,tall=2.1*(1-zm)+(view==='feet'?.86:.62)*zm,tn=Math.tan(10*RAD),dist=Math.max(tall/2/tn,wide/2/tn/cam.aspect)+.5,e=el*RAD,cy=(.84-.7*Math.sin(e)**2)*(1-zm)+(view==='feet'?.26:.14)*zm;
 cam.position.set(0,cy+Math.sin(e)*dist,Math.cos(e)*dist);cam.lookAt(0,cy,0);root.updateMatrixWorld();cam.updateMatrixWorld();label();ren.render(scene,cam)}
function frame(now){requestAnimationFrame(frame);const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;if(!W)return;dress();
 if(fig)tick(dt);if(view==='auto')aim();
 $('scrub').value=p;$('play').textContent=play?'Pause':'Play';
 const k=still?1:1-Math.exp(-dt*5);az+=(azT-az)*k;el+=(elT-el)*k;zm+=(zmT-zm)*k;draw()}
onBytes.f=b=>{const m=$('msg');if(m)m.textContent=`Loading the figure… ${(b/1048576).toFixed(1)} MB`};requestAnimationFrame(frame);
}catch(err){console.error(err);const m=$('msg');if(m)m.textContent='3D needs WebGL, which this browser has turned off. The written steps still work.'}
}
