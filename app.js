/* Page state, text and controls, then the 3D stage. Movements live in moves.js. */
{
const ST={b:'Balanchine',v:'Vaganova',c:'Cecchetti'};
const $=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const find=id=>MOVES.find(m=>m.id===id);
let mv=find(location.hash.slice(1))||MOVES[0],sty='b',cmp=false,p=0,play=!still,hold=0,left=false,air=false,guides=true,slow=false,step=-1,stopAt=0,cuts=0,turns=1,close=false;
/* the sequence: movements in order, each with its own turns, side and version. si = the one on stage, -1 while browsing. link = seconds left of the move into it */
let list=[],si=-1,link=0,LINK=.9;
let az=0,el=11,azT=0,elT=11;

const sex={v:'m',b:'f',c:'f'};
/* one dancer all the way through a sequence, even where a movement exists in only one school */
const who=k=>si>=0&&!cmp?sex.b:sex[k];
try{Object.assign(sex,JSON.parse(localStorage.getItem('ballet-figures')||'{}'))}catch(e){}

/* can be done several times in a row */
const multi=m=>!!m.turn&&!m.one;
/* a movement at the chosen number of turns: step titles, seconds per step, text */
const pick={},optOf=()=>mv.opts&&(mv.opts.find(o=>o[0]===pick[mv.opts[0][0]])||mv.opts[0]);
let T5={};const cur=()=>{const o=optOf(),c=o&&o[0],get=q=>typeof q==='function'?q(c):q,k=mv.id+turns+c;if(T5.k!==k){const n=multi(mv)?turns:1,x=a=>multi(mv)?again(get(a),mv.again,n):get(a);T5={k,n,c,word:o&&o[2],t:x(mv.t),d:mv.turn?mv.d(n,c):get(mv.d),x:s=>x(mv.s[s].x)}}return T5};
/* mirrored on screen: movements marked flip are authored for the other leg, so that a whole family turns the same way */
const travels=m=>m.fam==='trav'||m.fam==='link';
const mir=()=>left!==!!mv.flip;
/* ---------- Text */
const one=()=>mv.s[sty]?sty:mv.s.b?'b':Object.keys(mv.s)[0];
const shown=()=>cmp&&mv.s.b&&one()!=='b'?['b',one()]:[one()];
const cache={};const seqs=k=>{const q=mv.s[k]?k:one(),id=mv.id+q+(mv.air&&air)+cur().n+cur().c;return cache[id]=cache[id]||sequence(mv.s[q].k(mv.air&&air,cur().n,cur().c))};
const say=t=>t.replace(/\{d\}/g,cur().word).replace(/\{f\}/g,cur().c==='B'?'back':'front').replace(/\{w\}/g,mir()?'left':'right').replace(/\{s\}/g,mir()?'right':'left').replace(/(^|[.:] )(~?)([a-z])/g,(m,a,b,c)=>a.startsWith(':')?m:a+b+c.toUpperCase()).replace(/~(.+?)~/g,'<u>$1</u>');
function facing(y,s){
 if(!y)return'Square to the audience.';
 const toLeft=(y>0)!==mir(),A=Math.abs(y),side=toLeft?'left':'right';
 if(A===90){const n={v:toLeft?7:3,c:toLeft?6:8}[s];return`Turn to the side of the stage on your ${side}, in profile.${n?` (${s==='v'?'Point':'Wall'} ${n})`:''}`}
 const up=A>90,n=s==='v'?(up?(toLeft?6:4):(toLeft?8:2)):s==='c'?(toLeft?2:1):0;
 return`Turn to the ${up?'back':'front'} corner on your ${side}${n?` (${s==='v'?'point':'corner'} ${n})`:''}.`}
const line=(s,i)=>{const x=cur().x(s)[i];return typeof x==='number'?facing(x,s):say(x)};
function text(){
 const S=shown(),k=S[0],ts=cur().t,has=Object.keys(ST).filter(s=>mv.s[s]);
 const strip=()=>$('lib').querySelector('.list'),sl=strip()?strip().scrollLeft:0;
 $('lib').innerHTML=FAM.map(([f,n])=>`<div class="grp"><button class="fam" data-f="${f}" aria-expanded="${f===mv.fam}">${n}</button>${f===mv.fam?`<div class="list">${MOVES.filter(m=>m.fam===f).map(m=>`<button data-m="${m.id}" aria-pressed="${m===mv}">${m.n}</button>`).join('')}</div>`:''}</div>`).join('');strip().scrollLeft=sl;
 const full=mv.full||/^pi/.test(mv.fam)?mv.full||'Pirouette '+(mv.fam==='pid'?'en dedans ':'')+mv.n[0].toLowerCase()+mv.n.slice(1):k==='v'&&mv.n2||mv.n;$('name').textContent=full;$('gist').textContent=mv.g;
 $('steps').innerHTML=ts.map((t,i)=>`<li><button data-i="${i}"><b>${t}</b>${line(k,i)}</button></li>`).join('');
 $('flag').textContent=(!mv.s.b?`${ST[k]} only. I found no Balanchine version of this one. `:'')+(mv.note&&mv.note[k]||'');
 /* schools: extra detail, only where the wording differs */
 const rows=has.filter(s=>s!==k).map(s=>{const d=ts.map((t,i)=>[t,line(s,i),line(k,i)]).filter(([,a,b])=>a.replace(/ \((point|corner|Point|Wall) \d\)/,'')!==b.replace(/ \((point|corner|Point|Wall) \d\)/,''));
  return`<h4>${ST[s]}</h4>`+(d.length?d.map(([t,a])=>`<p><b>${t}.</b> ${a}</p>`).join(''):'<p>Same as above.</p>')}).join('');
 $('sch').hidden=has.length<2;$('sum').textContent=k==='b'&&S.length<2?'How other schools do it':`Schools (showing ${S.map(s=>ST[s]).join(' and ')})`;
 $('style').innerHTML=has.map(s=>`<button data-s="${s}" aria-pressed="${s===one()}">${ST[s]}</button>`).join('')+(mv.s.b?`<button data-c="1" aria-pressed="${cmp}">Side by side</button>`:'');$('rows').innerHTML=rows;
 [0,1].forEach(i=>{const s=S[i];$('t'+i).innerHTML=s?`${S.length>1||s!=='b'?ST[s]:''}<div role="group" aria-label="${ST[s]} figure">${[['f','Female'],['m','Male']].map(([v,n])=>`<button data-k="${s}" data-v="${v}" aria-pressed="${who(s)===v}">${n}</button>`).join('')}</div>`:''});
 $('scrub').max=ts.length;chart();document.title=full+' · Ballet movement library';step=-1}
$('stage').addEventListener('click',e=>{const{k,v}=e.target.dataset;if(!v)return;sex[si>=0&&!cmp?'b':k]=v;try{localStorage.setItem('ballet-figures',JSON.stringify(sex))}catch(e){}text();$('stage').querySelector(`[data-k=${k}][data-v=${v}]`).focus()});
/* at the barre, look from the working side so the barre is behind the dancer */
const side=()=>mv.barre?(left?90:-90):90,rest=()=>mv.barre?(left?42:-42):0;
function tools(){
 const near=(a,e)=>Math.abs(azT-a)<1&&Math.abs(elT-e)<1;
 const b=(id,n,on)=>`<button id="${id}" aria-pressed="${on}">${n}</button>`;
 $('views').innerHTML=b('vf','Audience',near(0,11))+b('vs','Side',near(side(),11))+b('vb','Behind',near(180,11))+b('vt','Above',near(0,78))+(mv.air?b('air','Leg in the air',air):'')+b('left',travels(mv)?'Other side':'Left leg',left)+b('gd','Guides',guides)+b('slow','Slow',slow)+(mv.turn?b('close','Close-up',close):'')+(multi(mv)?`<span class="row" role="group" aria-label="Number of turns">${[1,2,3].map(n=>`<button id="n${n}" aria-pressed="${n===turns}">${n} turn${n>1?'s':''}</button>`).join('')}</span>`:'');
 const o=$('opts');o.hidden=!mv.opts;o.innerHTML=mv.opts?mv.opts.map(x=>`<button id="o${x[0]}" data-o="${x[0]}" aria-pressed="${x===optOf()}">${x[1]}</button>`).join(''):''}
/* spotting chart: how far the body and the face have turned, against time. Body is a ramp, a spotting head is a staircase. */
function chart(){const el=$('spot');el.hidden=!mv.turn;if(!mv.turn)return;const N=cur().t.length,q=seqs(shown()[0]),X=p=>p/N*1000,dir=fixed(q,'dir',-1),A=Math.max(...q.yaw.map(k=>k.v[0]*dir))+12,Y=a=>66-(a*dir+50)/(A+50)*60;let B='',H='',bands='',on=-1;
 for(let i=0;i<=N*40;i++){const p=i/40,h=heads(q,p),c=i?'L':'M';B+=c+X(p).toFixed(1)+' '+Y(h.body).toFixed(1);H+=c+X(p).toFixed(1)+' '+Y(h.head).toFixed(1);
  if(h.locked&&on<0)on=p;if((!h.locked||i===N*40)&&on>=0){if(p-on>.12&&h.spots)bands+=`<rect x="${X(on)}" y="0" width="${X(p)-X(on)}" height="72"/>`;on=-1}}
 el.innerHTML=`<svg viewBox="0 0 1000 72" preserveAspectRatio="none" role="img" aria-label="Turning angle over time for body and head"><g class="band">${bands}</g><path class="bd" d="${B}"/><path class="hd" d="${H}"/><line id="now" y1="0" y2="72"/></svg><p><span class="k1">Head</span><span class="k2">Body</span>${bands?'<span>Shaded: spotting</span>':'<span>No spotting in this turn</span>'}</p>`}
const heads=(q,p)=>{const g=n=>q[n]?mix(...at(q[n],p)):[0,0,0],yaw=g('yaw')[0],s=g('sp')[0],hd=g('hd')[1],h=heading(Object.assign([],{0:yaw,17:g('ch')[1],20:hd+(neck(q,yaw)-hd)*s}),fixed(q,'spot',0));h.spots=q.sp.some(k=>k.v[0]);return h};

function start(){cuts++;hold=0;stopAt=0;if(still)p=cur().t.length;else{p=0;play=true}}
function go(id){const m=find(id);if(!m)return;link=0;$('added').textContent='';if(m.close)close=true;else if(mv.close)close=false;const was=mv.barre;mv=m;if(was!==m.barre){azT=rest();elT=11}start();text();tools()}
/* ---------- Sequence. Saved in this browser; the address holds it too, so it can be shared. */
const code=q=>[q.m,q.n,q.l?'l':'r',q.o].join('.');
const decode=t=>t.split(',').map(x=>x.split('.')).filter(x=>find(x[0])).slice(0,40).map(([m,n,l,o])=>{const v=find(m);return{m,n:multi(v)?Math.min(3,Math.max(1,+n||1)):1,l:l==='l',o:v.opts?(v.opts.find(x=>x[0]===o)||v.opts[0])[0]:''}});
const snap=()=>({m:mv.id,n:multi(mv)?turns:1,l:left,o:optOf()?optOf()[0]:''});
const label=q=>{const v=find(q.m),o=v.opts&&v.opts.find(x=>x[0]===q.o);return v.n+(q.n>1?' ×'+q.n:'')+(o?', '+o[1].toLowerCase():'')+(q.l?travels(v)?', other side':', left leg':'')};
function save(){try{localStorage.setItem('ballet-sequence',list.map(code).join(','))}catch(e){}if(si>=0)history.replaceState(null,'','#seq='+list.map(code).join(','))}
function strip(){const e=$('seq'),l=e.querySelector('.list'),sc=l?l.scrollLeft:0;e.hidden=!list.length;
 e.innerHTML=list.length?`${si<0?'<button id="qp">Play sequence</button>':''}<div class="list">${list.map((q,i)=>`<button id="q${i}" data-q="${i}" aria-pressed="${i===si}">${i+1}. ${label(q)}</button>`).join('')}</div>`+(si>=0?`<div class="row ed"><button id="qa" aria-label="Move earlier" ${si?'':'disabled'}>←</button><button id="qb" aria-label="Move later" ${si<list.length-1?'':'disabled'}>→</button><button id="qx" aria-label="Remove from sequence">✕</button></div>`:''):'';
 const n=e.querySelector('.list'),b=si>=0&&$('q'+si);if(!n)return;n.scrollLeft=sc;if(b){const a=b.getBoundingClientRect(),c=n.getBoundingClientRect();if(a.left<c.left||a.right>c.right)n.scrollLeft+=a.left-c.left-24}}
/* put number i on stage; linked = move into it from wherever the dancer is */
function cue(i,linked){const from=mv.fam,q=list[i],a=document.activeElement,id=a&&a.id;si=i;turns=q.n;left=q.l;if(q.o)pick[find(q.m).opts[0][0]]=q.o;go(q.m);if(linked){/* a linking step starts from the plié it is given */link=LINK=from==='link'||mv.fam==='link'?.5:.9;p=i&&(mv.in||(mv.lunge&&list[i-1].o==='fourth'?1:0))||0;play=true}save();strip();reveal();if(id&&$(id)&&document.activeElement!==$(id))$(id).focus({preventScroll:true})}
/* turns, side and version belong to the one on stage */
function edited(){if(si<0)return;list[si]=snap();save();strip()}
function browse(){if(si>=0){si=-1;strip()}}
$('add').onclick=()=>{list.push(snap());save();strip();const n=$('seq').querySelector('.list');n.scrollLeft=n.scrollWidth;$('added').textContent=`Added as number ${list.length}.`};
$('seq').onclick=e=>{const b=e.target.closest('button');if(!b)return;const id=b.id,to=id==='qa'?si-1:si+1;
 if(b.dataset.q)cue(+b.dataset.q);else if(id==='qp'){cue(0);p=0;play=true}
 else if(id==='qx'){list.splice(si,1);if(list.length)cue(Math.min(si,list.length-1));else{si=-1;save();strip();history.replaceState(null,'','#'+mv.id);$('add').focus()}}
 else{[list[si],list[to]]=[list[to],list[si]];si=to;save();strip()}
 const t=$(id);if(t&&!t.disabled)t.focus();else if(si>=0)$('q'+si).focus()};
/* phone: bring the chosen movement into the strip */
function reveal(){const l=$('lib').querySelector('.list'),b=l&&l.querySelector(`[data-m="${mv.id}"]`);if(b&&l.scrollWidth>l.clientWidth)l.scrollLeft+=b.getBoundingClientRect().left-l.getBoundingClientRect().left-24}
$('lib').onclick=e=>{const{m,f}=e.target.dataset,id=m||f&&(f===mv.fam?0:MOVES.find(x=>x.fam===f).id);if(!id)return;const l=$('lib').querySelector('.list'),sc=l&&!f?l.scrollLeft:0;
 browse();go(id);history.replaceState(null,'','#'+id);$('lib').querySelector('.list').scrollLeft=sc;$('lib').querySelector(f?`[data-f="${f}"]`:`[data-m="${id}"]`).focus({preventScroll:true})};
$('style').onclick=e=>{const{s,c}=e.target.dataset;if(!s&&!c)return;const was=shown().join();
 if(s){sty=s;if(s==='b')cmp=false}else{cmp=!cmp;if(cmp&&one()==='b')sty=mv.s.v?'v':'c'}
 if(shown().join()!==was)start();text();$('style').querySelector(s?`[data-s=${s}]`:'[data-c]').focus()};
$('steps').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;cuts++;link=0;p=still?i+1:i;hold=0;stopAt=i+1;play=!still};
$('play').onclick=()=>{stopAt=0;play=!play;if(play&&p>=cur().t.length){if(si>=0&&list.length>1)return cue((si+1)%list.length,1);p=0;hold=0;cuts++}};
$('scrub').oninput=e=>{play=false;link=0;stopAt=0;p=+e.target.value};
$('views').onclick=e=>{const id=e.target.id;const v={vf:[0,11],vs:[side(),11],vb:[180,11],vt:[0,78]}[id];
 if(v)[azT,elT]=v;else if(id==='air'){air=!air;cuts++}else if(id==='left'){left=!left;if(mv.barre)azT=-azT;text();edited()}else if(id==='gd')guides=!guides;else if(id==='slow')slow=!slow;else if(id==='close')close=!close;else if(/^n\d$/.test(id)){turns=+id[1];link=0;start();text();edited()}else return;tools();$(id).focus()};
$('opts').onclick=e=>{const o=e.target.dataset.o;if(!o)return;pick[mv.opts[0][0]]=o;link=0;start();text();tools();edited();$('o'+o).focus()};
const shared=()=>{const h=decodeURIComponent(location.hash);if(!h.startsWith('#seq='))return 0;const l=decode(h.slice(5));if(l.length)list=l;return l.length};
addEventListener('hashchange',()=>{if(shared())return cue(0);browse();go(location.hash.slice(1));reveal()});
try{list=decode(localStorage.getItem('ballet-sequence')||'')}catch(e){}
if(mv.close)close=true;az=azT=rest();if(still)p=cur().t.length;text();tools();reveal();strip();if(shared())cue(0);

/* ---------- 3D */
if(!window.THREE)$('msg').textContent='The 3D library didn’t load. The written steps still work.';
else try{
const R=RAD;
const ren=new T.WebGLRenderer({canvas:$('c'),antialias:true,alpha:true});
ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.outputEncoding=T.sRGBEncoding;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(20,1,.1,60);
ren.toneMapping=T.LinearToneMapping;ren.toneMappingExposure=.74;
{const env=new T.Scene(),box=(c,i,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i)}));m.position.set(x,y,z);env.add(m)};
 env.add(new T.Mesh(new T.SphereGeometry(12,32,16),new T.MeshBasicMaterial({color:0x6d6364,side:T.BackSide})));box(0xfff6ee,4.5,-4,5,5,3.5,3.5,.2);box(0xffffff,3,0,8,0,6,.2,6);box(0xffe9e4,3,6,2,2,.2,5,4);box(0xdfe6ff,4,2,4,-7,5,3,.2);box(0xb9797c,1,0,-4,0,14,.2,14);
 const pm=new T.PMREMGenerator(ren);scene.environment=pm.fromScene(env,.03).texture}
const sun=new T.DirectionalLight(0xfff0e2,1.5),rim=new T.DirectionalLight(0xe6ebff,.7);rim.position.set(2.5,3.5,-4);
sun.position.set(-1.1,4.4,5.6);sun.target.position.set(0,.8,0);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.012;sun.shadow.radius=3.5;
Object.assign(sun.shadow.camera,{left:-2.3,right:2.3,top:1.9,bottom:-1.9,near:2,far:11});scene.add(sun,sun.target,rim);

function floor(kind){const s=1024,c=document.createElement('canvas');c.width=c.height=s;const tx=new T.CanvasTexture(c);tx.anisotropy=8;tx.encoding=T.sRGBEncoding;
 const m=new T.Mesh(new T.PlaneGeometry(2.02,2.02),new T.MeshBasicMaterial({map:tx,toneMapped:false}));m.rotation.x=-Math.PI/2;
 m.draw=(k=kind)=>{const g=c.getContext('2d'),ink=css('--ink');g.fillStyle=css('--mat');g.fillRect(0,0,s,s);g.strokeStyle=ink;g.lineWidth=4;g.globalAlpha=.45;
  if(!m.tv){g.beginPath();g.rect(90,90,844,844);g.moveTo(90,90);g.lineTo(934,934);g.moveTo(934,90);g.lineTo(90,934);g.stroke()}g.globalAlpha=1;
  g.fillStyle=ink;g.font='600 58px "Instrument Sans",sans-serif';g.textAlign='center';g.textBaseline='middle';
  const word=(t,x,y)=>{g.save();g.translate(x,y);g.scale(1,1.7);g.fillText(t,0,0);g.restore()};
  const N={v:{1:[1,2],2:[0,2],3:[0,1],4:[0,0],5:[1,0],6:[2,0],7:[2,1],8:[2,2]},c:{1:[0,2],2:[2,2],3:[2,0],4:[0,0],5:[1,2],6:[2,1],7:[1,0],8:[0,1]},b:{}}[k];
  for(const i in N){const[x,y]=N[i];if(i===(k==='v'?'1':'5'))continue;word(i,46+x*466,46+y*466)}
  word('Audience'+(k==='v'?' (1)':k==='c'?' (5)':''),512,972);tx.needsUpdate=true};return m}
const CELL=.4;
function grid(){const c=document.createElement('canvas');c.width=c.height=256;const tx=new T.CanvasTexture(c);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(1.68/CELL,1.68/CELL);tx.anisotropy=8;tx.encoding=T.sRGBEncoding;
 const m=new T.Mesh(new T.PlaneGeometry(1.68,1.68),new T.MeshBasicMaterial({map:tx,transparent:true,toneMapped:false,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.001;m.visible=false;
 m.draw=()=>{const g=c.getContext('2d');g.clearRect(0,0,256,256);g.strokeStyle=css('--ink');g.globalAlpha=.4;g.lineWidth=5;g.strokeRect(0,0,256,256);tx.needsUpdate=true};return m}
const probe=document.createElement('i');probe.hidden=true;document.body.append(probe);
const css=n=>{probe.style.color=`var(${n})`;return getComputedStyle(probe).color};

class Dancer{constructor(k){this.k=k;const g=this.g=new T.Group(),b=this.b=new T.Group();scene.add(g);g.add(this.f=floor(k),b);this.accent={value:new T.Color()};
 const sh=new T.Mesh(new T.PlaneGeometry(2.02,2.02),new T.ShadowMaterial({opacity:.3,color:0x2a0010}));sh.rotation.x=-Math.PI/2;sh.position.y=.002;sh.receiveShadow=true;g.add(sh);
 const im=this.im=new T.MeshBasicMaterial({toneMapped:false,side:T.DoubleSide}),p=new T.Shape();p.moveTo(-.014,.28);p.lineTo(-.014,.8);p.lineTo(-.055,.8);p.lineTo(0,.92);p.lineTo(.055,.8);p.lineTo(.014,.8);p.lineTo(.014,.28);
 const ar=this.ar=new T.Mesh(new T.ShapeGeometry(p),im);ar.rotation.x=Math.PI/2;ar.position.y=.006;b.add(ar);const arc=this.arc=new T.Group(),am=new T.Mesh(new T.RingGeometry(.5,.514,64,1,Math.PI*.75,Math.PI*1.5),im),hs=new T.Shape();hs.moveTo(-.04,0);hs.lineTo(.04,0);hs.lineTo(0,.09);const hm=new T.Mesh(new T.ShapeGeometry(hs),im);hm.position.set(-.507*Math.SQRT1_2,.507*Math.SQRT1_2,0);hm.rotation.z=-Math.PI/4;arc.add(am,hm);arc.rotation.x=-Math.PI/2;arc.position.y=.007;g.add(arc);
 /* travel: a grid that slides under the dancer, and a dashed arrow along the path */
 this.wi=im.clone();this.wi.transparent=true;const way=this.way=new T.Group(),wm=(w,h,y)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),this.wi);m.position.y=y;way.add(m)};for(let i=0;i<13;i++)wm(.026,.075,-(-.92+i*.13));const wh=new T.Shape();wh.moveTo(-.075,-.72);wh.lineTo(.075,-.72);wh.lineTo(0,-.93);way.add(new T.Mesh(new T.ShapeGeometry(wh),this.wi));
 const ax=this.axis=new T.Group(),am2=(geo,y)=>{const m=new T.Mesh(geo,im);m.position.y=y;ax.add(m)};am2(new T.CylinderGeometry(.007,.007,.2,10),.12);am2(new T.ConeGeometry(.032,.08,20),.25);ax.visible=false;g.add(ax);
 way.rotation.x=-Math.PI/2;way.position.y=.005;way.visible=false;g.add(way);
 this.grid=grid();g.add(this.grid);
 this.gz=new T.Group();for(let i=0;i<14;i++){const o=new T.Mesh(new T.SphereGeometry(.0065,8,8),im);o.position.set(0,0,.2+i*.05);this.gz.add(o)}
 const wood=new T.MeshStandardMaterial({color:lin('#b98555'),roughness:.55,transparent:true}),rl=this.rail=new T.Group(),bar=(r,l,x,z,up)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,l,20),wood);if(!up)m.rotation.x=Math.PI/2;m.position.set(x,0,z);m.castShadow=true;rl.add(m)};this.wood=wood;
 bar(.019,1.9,0,0);bar(.016,1,0,-.8,1);bar(.016,1,0,.8,1);rl.visible=false;b.add(rl);
 /* the spot: a target at eye level toward the audience, filled while the eyes are on it */
 const tg=this.tg=new T.Group();tg.add(new T.Mesh(new T.RingGeometry(.05,.062,40),im),this.dot=new T.Mesh(new T.CircleGeometry(.034,32),im));tg.visible=false;g.add(tg);
 this.cur=this.off=null;this.cut=0;this.base=[0,0];this.hw=0;this.sx='';this.have={}}
 theme(){this.f.draw();this.grid.draw();this.im.color.set(css('--ink')).convertSRGBToLinear();this.wi.color.copy(this.im.color);this.accent.value.set(css('--leg')).convertSRGBToLinear()}
 dress(){const x=who(this.k);if(this.sx===x)return;this.sx=x;const show=f=>{if(this.sx!==x)return;if(this.fig)this.b.remove(this.fig.g);this.fig=f;this.b.add(f.g);f.head.add(this.gz);this.gz.position.copy(f.eye);this.cur=null;const m=$('msg');if(m)m.remove()};
  if(this.have[x])return show(this.have[x]);
  figure(this.k,x,this.accent).then(f=>show(this.have[x]=f)).catch(e=>{console.error(e);this.sx='';const m=$('msg');if(m){m.textContent='The dancers didn’t load. Reload the page to try again.';this.sx=x}else{sex[si>=0&&!cmp?'b':this.k]=x==='f'?'m':'f';text();this.sx=who(this.k)}})}
 /* jumps (new movement, replay, step click) ease out as a fading offset, so playback itself is never smoothed */
 update(dt){this.dress();const f=this.fig;this.ar.visible=guides;this.rail.visible=!!(mv.barre&&f);if(this.rail.visible){const[x,y,z]=rail(f);this.rail.position.set(x,0,z);this.rail.children.forEach((o,i)=>{if(!i)o.position.y=y;else{o.scale.y=y;o.position.y=y/2}})}const tv=travels(mv),Q0=(tv||mv.turn)&&seqs(this.k),sg=mir()?-1:1;this.arc.visible=guides&&!!mv.turn&&!tv;this.arc.scale.x=sg*(mv.fam==='pid'?-1:1);this.way.visible=guides&&tv&&mv.id!=='soutenu-turn';const fl=tv||si>=0&&list.some(q=>travels(find(q.m)));this.grid.visible=fl;if(this.f.tv!==fl){this.f.tv=fl;this.f.draw()}if(tv){const w=fixed(Q0,'way',0);this.way.rotation.z=w*R*sg;if(!mv.turn&&w===fixed(Q0,'yaw',0))this.ar.visible=false/* the path already points where the body does */}if(!f)return;const t=sample(f,seqs(this.k),p),c0=this.cur;
  if(this.cut!==cuts){this.cut=cuts;this.off=null;this.k_=1;this.lk=link>0;const stay=mv.barre&&this.hw===1&&this.sg===sg;this.reach=!!(mv.barre&&c0&&!still&&!stay);
   if(c0&&!still){const flip=this.sg!==sg,g=this.gr=flip||c0[58]!==t[58]||c0[58]%1!==0;let a=c0,b=t;if(this.hw&&!stay&&f.gripped){a=c0.slice();f.gripped.forEach((x,i)=>a[40+i]=x)}
    
    if(g){a=grounded(f,a);b=grounded(f,t);const w=[0,1].map(i=>a[68+i]+a[66+i]);if(flip)a=mirrored(a);/* same place on the floor before and after */this.base[0]+=w[0]*this.sg-(b[68]+b[66])*sg;this.base[1]+=w[1]-b[69]-b[67]}
    else{this.base[0]+=(c0[68]-t[68])*sg;this.base[1]+=c0[69]-t[69]}
    this.off=this.from=a.map((x,i)=>x-b[i]);this.off[0]-=Math.round(this.off[0]/360)*360;this.off[68]=this.off[69]=0}}
  this.sg=sg;let dip=0;
  if(this.off&&this.lk){const u=link/LINK,k=u*u*(3-2*u);this.k_=k;dip=Math.sin(Math.PI*k);this.off=link>0?this.from.map(x=>x*k):null}
  else if(this.off){const k=Math.exp(-dt*8);this.k_*=k;this.off=this.off.map(x=>x*k);if(Math.max(...this.off.map(Math.abs))<.002)this.off=null}
  const o=this.off,c=this.cur=o?(this.gr?grounded(f,t):t).map((x,i)=>x+o[i]):t;
  /* moving into the next one: soften the knees, and pick up the foot that has to go somewhere */
  if(o&&dip){const d=.035*dip,far=Math.min(1,Math.hypot(this.from[8],this.from[10])/.12);c[2]-=d;c[9]+=d+.035*dip*far;c[60]+=d}
  this.hw=mv.barre?this.reach&&o?1-this.k_:1:0;this.wood.opacity=this.reach&&o?1-this.k_:1;const piv=apply(f,c,this.k==='b',this.hw),yaw=c[0]*R*sg;
  this.b.rotation.y=yaw;this.b.scale.x=sg;this.b.position.set(piv.x*sg,0,piv.z);if(c[58]!==1)this.b.position.applyAxisAngle(V(0,1,0),yaw);this.b.position.negate();if(c[58]&&c[58]!==1)this.b.position.lerp(V(c[66]*sg,0,c[67]),c[58]);
  if(fl)this.grid.material.map.offset.set((this.base[0]+(c[68]-(o&&this.gr?o[66]:0))*sg)/CELL%1,-(this.base[1]+c[69]-(o&&this.gr?o[67]:0))/CELL%1);
  {/* traveling or turning in place? The path arrow is bold for one, the arrow over the head shows for the other */
   const cq=tv&&Q0.c,far=cq?Math.hypot(...[0,1].map(i=>mix(...at(cq,p+.03))[i]-mix(...at(cq,p-.03))[i])):0,turns=tv&&Math.abs(mix(...at(Q0.yaw,p+.03))[0]-mix(...at(Q0.yaw,p-.03))[0])>2;
   this.wi.opacity=far>.002?1:.28;this.axis.visible=guides&&turns&&far<.002&&zm<.5&&at(Q0.pl,p)[0][0]<.02;}
  this.g.updateMatrixWorld();{const h=f.head.matrixWorld.elements;this.axis.position.set(this.b.position.x,h[13]-this.g.position.y+.12,this.b.position.z)}const so=mv.turn?fixed(seqs(this.k),'spot',0):0,h=heading(c,so),spots=mv.turn&&seqs(this.k).sp.some(k=>k.v[0]),e=this.gz.matrixWorld.elements,side=Math.abs(Math.sin((az-so*sg)*R))>.35||el>40;
  this.tg.visible=guides&&!!spots&&side;{const d=1.02-.42*zm;this.tg.position.set(Math.sin(so*R)*sg*d,e[13]-this.g.position.y,Math.cos(so*R)*d)}this.tg.rotation.set(-el*R,az*R,0,'YXZ');this.dot.visible=h.locked;
  const far=spots&&h.locked&&side;this.gz.children.forEach((o,i)=>o.visible=i<(far&&zm<.5?14:7));this.gz.visible=guides&&(!spots||h.locked||p<2)&&(e[9]*Math.sin(el*R)+e[10]*Math.cos(el*R))/Math.hypot(e[8],e[9],e[10])<.86}}
const ds={v:new Dancer('v'),b:new Dancer('b'),c:new Dancer('c')};
const theme=()=>{for(const k in ds)ds[k].theme()};theme();
const mo=new MutationObserver(theme);mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme);if(document.fonts)document.fonts.ready.then(theme);

/* drag to turn */
const cv=$('c');let dr=null;
cv.onpointerdown=e=>{dr=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(!dr)return;azT-=(e.clientX-dr[0])*.5;az=azT;if(e.pointerType==='mouse'){elT=Math.min(85,Math.max(2,elT+(e.clientY-dr[1])*.35));el=elT}dr=[e.clientX,e.clientY]};
cv.onpointerup=cv.onpointercancel=()=>{if(dr){dr=null;tools()}};
cv.onkeydown=e=>{const k={ArrowLeft:[15,0],ArrowRight:[-15,0],ArrowUp:[0,8],ArrowDown:[0,-8]}[e.key];if(!k)return;e.preventDefault();azT+=k[0];elT=Math.min(85,Math.max(2,elT+k[1]));tools()};
let W=0,H=0,zm=close?1:0;const ro=new ResizeObserver(()=>{W=$('c').clientWidth;H=$('c').clientHeight;ren.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()});ro.observe($('c'));

let last=performance.now(),on='b';
function frame(now){requestAnimationFrame(frame);const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;if(!W)return;
 let N=cur().t.length;const D=cur().d;
 /* and passes on before straightening up */
 if(play&&!link&&!stopAt&&mv.out&&si>=0&&si<list.length-1&&p>=N-mv.out)cue(si+1,1);
 if(play){if(link>0)link=Math.max(0,link-dt*(slow?.4:1));else if(p<N){p=Math.min(N,p+dt*(slow?.4:1)/D[Math.min(N-1,Math.floor(p))]);if(stopAt&&p>=stopAt){p=stopAt;stopAt=0;play=false}}else if((hold+=dt)>(si<0||list.length<2?3.5:si<list.length-1?.15:1.6)){if(si>=0&&list.length>1)cue((si+1)%list.length,1);else{hold=0;p=0;cuts++}}}
 N=cur().t.length;$('scrub').value=p;{const l=$('now');if(l&&mv.turn){const x=p/N*1000;l.setAttribute('x1',x);l.setAttribute('x2',x)}}$('play').textContent=play?'Pause':'Play';
 const st=p>=N&&play?-2:Math.min(N-1,Math.max(0,Math.ceil(p-1e-6)-1));if(st!==step){step=st;[...$('steps').children].forEach((x,i)=>x.classList.toggle('now',i===st))}
 const kk=still?1:1-Math.exp(-dt*7);az+=(azT-az)*kk;el+=(elT-el)*kk;
 const S=shown(),two=S.length>1,gap=two?1.02:0;
 /* another school's dancer takes over mid-pose */
 {const a=ds[on],b=ds[S[0]];if(a!==b&&!two&&a.cur&&b.fig&&b.sx===who(b.k)&&!b.cur){b.cur=a.cur;b.sg=a.sg;b.base=a.base.slice();b.hw=a.hw;b.fig.gripped=a.fig&&a.fig.gripped;b.cut=-1}on=S[0]}
 if(si>=0)for(const k in ds)if(list.some(q=>!find(q.m).s.b&&find(q.m).s[k]))ds[k].dress();
 for(const k in ds){const d=ds[k],i=S.indexOf(k);d.g.visible=i>=0;if(i<0){d.cur=null;continue}d.g.position.x=two?(i?gap:-gap):0;d.g.rotation.y=-az*R;d.update(dt)}
 zm+=((close&&mv.turn?1:0)-zm)*kk;
 const wide=(two?(cam.aspect<1.2?3.6:4.25):2.3)*(1-zm)+(two?3.3:1.35)*zm,tall=2.42*(1-zm)+1.1*zm,tn=Math.tan(10*R),dist=Math.max(tall/2/tn,wide/2/tn/cam.aspect)+.6,e=el*R;
 const cy=(.93-.77*Math.sin(e)**2)*(1-zm)+1.42*zm;cam.position.set(0,cy+Math.sin(e)*dist,Math.cos(e)*dist);cam.lookAt(0,cy,0);
 [0,1].forEach(i=>{const t=$('t'+i),k=S[i];if(k){const v=V(two?(i?gap:-gap):0,0,0).project(cam);t.style.left=(v.x+1)/2*W+'px'}});
 ren.render(scene,cam)}
onBytes.f=b=>{const m=$('msg');if(m)m.textContent=`Loading the dancers… ${(b/1048576).toFixed(1)} MB`};requestAnimationFrame(frame);
}catch(err){console.error(err);const m=$('msg');if(m)m.textContent='3D needs WebGL, which this browser has turned off. The written steps still work.'}
}
