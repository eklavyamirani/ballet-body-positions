/* Turns the keyframes in moves.js into poses for the solver in dancer.js.
   Everything is in the dancer's own space: standing foot near the origin, facing +z, right leg working (-x side). */
const SA=[-.02,0],SF=V(.95,0,.3),WF=V(-.95,0,.3);
const EASE={s:t=>t*t*(3-2*t),l:t=>t,i:t=>t*t,o:t=>1-(1-t)*(1-t)};

/* ankle of a foot standing on the floor at (x,z), pivoting on the ball as the heel rises */
function stand(f,s,x,z,dir,rise){const a=V(x,f.AH,z);if(!rise)return a;return a.add(f.sole(s,dir,0)[2]).sub(f.sole(s,dir,rise)[2])}

/* lower body for one keyframe: hip height, and where the working foot goes */
function lower(f,b){const pq=Q(...b.pe),L=f.L1+f.L2-.001,sup=V(f.HX,0,0).applyQuaternion(pq),wk=V(-f.HX,0,0).applyQuaternion(pq),M=V(b.h[0],0,b.h[1]);
 const sa=stand(f,'L',...SA,SF,b.ri),reach=(s,a)=>{const x=M.x+s.x-a.x,z=M.z+s.z-a.z;return a.y+Math.sqrt(Math.max(.05,L*L-x*x-z*z))-s.y};
 const spot={f5:[.034,.078],b5:[.034,-.082],1:[-.11,0],4:[-.03,-.58],'4w':[-.03,-.7],2:[-.5,.02]}[b.w];M.y=reach(sup,sa);
 if(spot){const a=stand(f,'R',...spot,WF,b.wr||0);M.y=Math.min(M.y,reach(wk,a))-b.pl;return{b,pq,M,ankle:a,hip:M.clone().add(wk),foot:WF,pt:0,g:1,wr:b.wr||0}}
 M.y-=b.pl;const hip=M.clone().add(wk);let a,d,m;
 if(m=/^T(\d+)$/.exec(b.w)){/* toe on the floor, m degrees round from the front */
  const t=m[1]*RAD,R=Math.sqrt(Math.max(.01,(L+f.FL)**2-(hip.y-.012)**2)),x=Math.max(-R,-R*Math.sin(t)+(.008-hip.x)*Math.abs(Math.cos(t))),z=Math.sqrt(R*R-x*x)*Math.sign(Math.cos(t).toFixed(6));
  d=V(x,.012-hip.y,z).normalize();a=hip.clone().addScaledVector(d,L)}
 else if(m=/^([FSB])(\d*)(?::(\.\d+))?$/.exec(b.w)){const D=m[1],h=m[2];
  if(h){const s=Math.sin(h*RAD),c=-Math.cos(h*RAD);d={F:V(.1*s,c,s),S:V(-s,c,.12*s),B:V(.09*s,c,-s)}[D].normalize()}
  else{const r=dx=>Math.sqrt(Math.max(.01,(L+f.FL)**2-(hip.y-.012)**2-dx*dx));
   const toe=D==='F'?V(.012,.012,hip.z+r(hip.x)):D==='B'?V(.004,.012,hip.z-r(hip.x)):V(hip.x-r(.03),.012,.03);d=toe.sub(hip).normalize()}
  a=hip.clone().addScaledVector(d,L*(m[3]||1))}
 else if(m=/^A(\d+)@(\d+)$/.exec(b.w)){/* straight, m1 degrees round from the front, m2 degrees up */const t=m[1]*RAD,s=Math.sin(m[2]*RAD);d=V(-Math.sin(t)*s,-Math.cos(m[2]*RAD),Math.cos(t)*s).normalize();a=hip.clone().addScaledVector(d,L)}
 else if(b.w==='flex'){return{b,pq,M,ankle:sa.clone().add(V(-.03,.1,.085)),hip,foot:WF,pt:0,g:0,wr:0}}
 else if(b.w==='att'){const th=V(-.42,-.02,-.91).normalize(),sh=V(.86,-.12,-.5).normalize();a=hip.clone().addScaledVector(th,f.L1).addScaledVector(sh,f.L2);d=sh}
 else{const low=b.w.startsWith('cou'),k=b.w.endsWith('B')?-1:1,kn=f.bend(M.clone().add(sup),sa,1).knee;d=low?V(.5,-.86,-.02*k).normalize():V(.62,-.78,-.1*k).normalize();
  const tip=low?sa.clone().add(V(.012,.075,.06*k)):kn.clone().add(V(-.005,-.015,.062*k));a=tip.addScaledVector(d,-f.FL)}
 return{b,pq,M,ankle:a,hip,foot:d,pt:1,g:0,wr:0}}

/* fill in every track so each keyframe is complete, once per sequence */
function sequence(fr){const T={};let b={};for(const k of fr)for(const n in k){if(n==='t'||n==='e')continue;let v=k[n];
  if(n==='b')v=b={...b,...v};else if(n==='ar'||n==='al')v=ARMS[v].flatMap(a=>a.toArray());else if(!Array.isArray(v)&&typeof v!=='object')v=[v];
  (T[n]=T[n]||[]).push({t:k.t,v,e:k.e||'s'})}
 return T}
function at(track,p){let i=0;while(i<track.length-1&&track[i+1].t<=p)i++;const a=track[i],b=track[i+1]||a,k=b===a?0:Math.min(1,Math.max(0,(p-a.t)/(b.t-a.t)));return[a.v,b.v,EASE[b.e](k)]}
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);

/* Spotting, either way round (dir -1 = to the right). y = body angle, from = where the face pointed at the start,
   both measured from the spot. The face holds until the neck runs out, whips round faster than the body, then waits at the spot. Repeats every turn.
   Returns the head's angle on the body. */
const NECK=78;
function spotting(from,y,dir){const a=y*dir,f=from*dir;let hold=a-f,turn=360-f;if(a>=360){hold=a%360;turn=360}
 if(hold<=NECK)return-dir*Math.max(-NECK,hold);const home=hold-turn;if(home>=-NECK)return-dir*Math.min(0,home)||0;
 return-dir*(NECK-2*NECK*EASE.s((hold-NECK)/(turn-2*NECK)))}
const fixed=(seq,n,d)=>seq[n]?seq[n][0].v[0]:d; /* a track that never changes: spot = where the spot is, 0 = audience */
const neck=(seq,yaw)=>{const o=fixed(seq,'spot',0);return spotting(seq.fr[0].v[0]-o,yaw-o,fixed(seq,'dir',-1))};
/* where the body and the face point, in degrees turned; locked = eyes on the spot */
function heading(c,spot=0){const body=c[0],head=c[0]+c[17]+c[20],r=(((head-spot)%360)+360)%360;return{body,head,locked:Math.min(r,360-r)<9}}

/* one flat list of numbers for time p, so any two poses can be blended */
function sample(f,seq,p){if(seq.L)return travel(f,seq,p);const[A,B,k]=at(seq.b,p),a=lower(f,A),b=A===B?a:lower(f,B),c=(x,y)=>mix(x.toArray(),y.toArray(),k),n=(x,y)=>x+(y-x)*k;
 const M=c(a.M,b.M),pe=mix(A.pe,B.pe,k),rise=n(A.ri,B.ri),hip=V(...M).add(V(-f.HX,0,0).applyQuaternion(Q(...pe)));let rel;
 if(a.g&&b.g)rel=V(...c(a.ankle,b.ankle)).sub(hip);
 else{const u=a.ankle.clone().sub(a.hip),v=b.ankle.clone().sub(b.hip);rel=u.clone().normalize().lerp(v.clone().normalize(),k).normalize().multiplyScalar(n(u.length(),v.length()))}
 const g=q=>mix(...at(seq[q],p)),yaw=g('yaw')[0],hd=g('hd');
 if(seq.sp){const s=g('sp')[0];if(s)hd[1]+=(neck(seq,yaw)-hd[1])*s}
 return[yaw,...M,...pe,rise,...rel.toArray(),...c(a.foot,b.foot),n(a.pt,b.pt),n(a.wr,b.wr),...g('ch'),...hd,...g('ar'),...g('al'),
  0,...stand(f,'L',...SA,SF,rise).sub(V(...M)).sub(V(f.HX,0,0).applyQuaternion(Q(...pe))).toArray(),...SF.toArray(),0,0,0,0,0]}

/* ---------- Travel. Here the weight passes from foot to foot, so both feet and the hips are placed on the floor itself.
   seq.way = direction of the path in degrees. Floor points are [along the path, to the dancer's left of it], in metres for a 0.86 m leg.
   Tracks: c = where the hips are, pl = plie, L and R = one foot each:
     {g:[along,side],ri}  ball of the foot planted there, heel up ri degrees. The same point twice = it stays, and pivots.
     {g:.., h, pt}        held h metres off the floor (both feet at once = a jump), and pointed, 0 to 1
     {g:.., bow, up}      reached from another planted point by swinging bow metres to the side and up metres high
     {w:'pasB',pl,ri}     in the air, shapes as in lower(); pl and ri describe the other, standing leg */
const LEG=.86,SHAPE=new WeakMap();
const ballOf=(f,s)=>f.sole(s,s==='L'?SF:WF,0)[2].clone().setY(0);
/* ankle relative to the hip for a foot in the air, solved once with the body balanced over the ball of the other foot */
function shape(f,s,k){let m=SHAPE.get(f);if(!m)SHAPE.set(f,m={});const id=[s,k.w,k.pl||0,k.ri||0].join();if(m[id])return m[id];
 const b=ballOf(f,'L'),o=lower(f,{w:k.w,pl:k.pl||0,ri:k.ri||0,pe:[0,0,0],h:[SA[0]+b.x,SA[1]+b.z]}),rel=o.ankle.clone().sub(o.hip),d=o.foot.clone(),x=s==='L'?-1:1;rel.x*=x;d.x*=x;return m[id]={rel,d}}
function travel(f,seq,p){const g=q=>mix(...at(seq[q],p)),yaw=g('yaw')[0],pe=g('pe'),pl=g('pl')[0],way=fixed(seq,'way',0)*RAD,sc=(f.L1+f.L2)/LEG,L=f.L1+f.L2-.001,pq=Q(...pe),up=V(0,1,0);
 const world=a=>V(Math.sin(way)*a[0]+Math.cos(way)*a[1],0,Math.cos(way)*a[0]-Math.sin(way)*a[1]).multiplyScalar(sc),C=g('c'),cw=world(C);
 const foot=(s)=>{const[a,b,k]=at(seq[s],p),dir=s==='L'?SF:WF,hip=V(s==='L'?f.HX:-f.HX,0,0).applyQuaternion(pq),same=a.g&&b.g&&a.g[0]===b.g[0]&&a.g[1]===b.g[1],n=(x,y)=>(x||0)+((y||0)-(x||0))*k,swing=a.g&&b.g&&!same?Math.sin(Math.PI*k):0;
  const put=(q,r)=>world(q).sub(cw).applyAxisAngle(up,-yaw*RAD).add(V(0,f.AH,0)).add(f.sole(s,dir,0)[2]).sub(f.sole(s,dir,r)[2]).sub(ballOf(f,s));
  let A=null,ri=0,free=0;if(a.g&&b.g){ri=n(a.ri,b.ri);A=put([n(a.g[0],b.g[0]),n(a.g[1],b.g[1])+swing*(b.bow||0)],ri);A.y+=(swing*(b.up||0)+n(a.h,b.h))*sc;free=same?0:Math.min(k,1-k)}
  else if(a.g){A=put(a.g,a.ri||0);ri=a.ri||0;free=k}else if(b.g){A=put(b.g,b.ri||0);ri=b.ri||0;free=1-k}else free=9;
  const pt=x=>x.g?x.pt||0:1;return{s,a,b,k,hip,dir,A,ri,free,h:a.g&&b.g?n(a.h,b.h):0,pt:n(pt(a),pt(b)),air:a.g&&b.g?0:a.g?k:b.g?1-k:1}};
 const F={L:foot('L'),R:foot('R')},jump=Math.max(0,1-Math.min(F.L.h,F.R.h)/.02);
 /* two feet sliding on the floor at once: one of them still carries the weight */
 if(F.L.a.g&&F.L.b.g&&F.R.a.g&&F.R.b.g){const m=Math.min(F.L.free,F.R.free);F.L.free-=m;F.R.free-=m}
 /* hips as high as the feet on the floor allow; a foot lets go gradually as it leaves */
 let H=9;for(const q of[F.L,F.R])if(q.A){const n=1-q.air,x=(q.hip.x-q.A.x)*n,z=(q.hip.z-q.A.z)*n;H=Math.min(H,q.A.y+Math.sqrt(Math.max(.05,L*L-x*x-z*z))-q.hip.y+q.free*jump*(q.a.g&&q.b.w?1.2:.3))}
 H-=pl*sc;
 const end=q=>{const rel=q.A&&q.A.clone().sub(q.hip).setY(q.A.y-q.hip.y-H);const gp=q.a.g&&q.b.g?q.pt:(q.a.g?q.a:q.b).pt||0,gd=rel&&gp?q.dir.clone().lerp(rel.clone().normalize(),gp):q.dir;
  if(q.a.g&&q.b.g)return[rel,gd];
  const u=q.a.g?0:shape(f,q.s,q.a),v=q.b.g?0:shape(f,q.s,q.b);
  if(u&&v)return[u.rel.clone().normalize().lerp(v.rel.clone().normalize(),q.k).normalize().multiplyScalar(u.rel.length()+(v.rel.length()-u.rel.length())*q.k),u.d.clone().lerp(v.d,q.k)];
  const o=u||v,k=q.air;return[rel.lerp(o.rel,k),gd.clone().lerp(o.d,k)]};
 const l=end(F.L),r=end(F.R),hd=g('hd'),s=seq.sp?g('sp')[0]:0;if(s)hd[1]+=(neck(seq,yaw)-hd[1])*s;
 /* the view follows the dancer, a little late, so they still drift across the floor */
 const T=seq.c[seq.c.length-1].v[0]||1,fo=world([C[0]-(C[0]/T-.5)*Math.min(.36,T/3),0]);
 return[yaw,0,H,0,...pe,F.L.ri,...r[0].toArray(),...r[1].toArray(),F.R.pt,F.R.ri,...g('ch'),...hd,...g('ar'),...g('al'),
  1,...l[0].toArray(),...l[1].toArray(),F.L.pt,cw.x-fo.x,cw.z-fo.z,fo.x,fo.z]}

/* The same pose written the travel way: both feet and the place on the floor spelled out, instead of standing on the left foot */
function grounded(f,c){const u=c[58];if(u===1)return c;const o=c.slice(),pq=Q(c[4],c[5],c[6]),l=[...stand(f,'L',...SA,SF,c[7]).sub(V(c[1],c[2],c[3])).sub(V(f.HX,0,0).applyQuaternion(pq)).toArray(),...SF.toArray(),0],
 v=V(SA[0],0,SA[1]).add(f.sole('L',SF,0)[2]).setY(0).applyAxisAngle(V(0,1,0),c[0]*RAD);
 l.push(-v.x,-v.z);l.forEach((x,i)=>o[59+i]=x+(c[59+i]-x)*u);o[58]=1;return o}
/* and its mirror image: left and right change places. Only for a grounded pose. */
function mirrored(c){const o=c.slice(),neg=i=>o[i]=-c[i],swap=(a,b)=>{o[a]=c[b];o[b]=c[a]};[0,1,5,6,17,18,66,68].forEach(neg);[20,21].forEach(i=>o[i]=-c[i]);swap(7,15);swap(14,65);
 for(let i=0;i<6;i++){const s=i%3?1:-1;o[8+i]=s*c[59+i];o[59+i]=s*c[8+i]}for(let i=22;i<40;i++)swap(i,i+18);return o}

/* pose the figure from that list; returns the ball of the standing foot, which is the axis of every turn */
/* the barre, scaled to the dancer: [distance out, height, how far forward the hand rests] */
const rail=f=>[.42*f.hipY,1.12*f.hipY,.17*f.hipY];
function apply(f,c,bal,barre){const rl=barre&&rail(f);let i=0;const n=()=>c[i++],v=()=>V(n(),n(),n());n();
 const M=v(),pe=v(),rise=n(),rel=v(),foot=v();let point=n();const wr=n(),ch=v(),hd=v(),arms=[0,1].map(()=>[0,1,2,3,4,5].map(i=>i<5?v().normalize():v())),u=n(),relL=v(),footL=v(),pointL=n(),px=n(),pz=n();
 const pq=Q(pe.x,pe.y,pe.z),cq=Q(ch.x,ch.y,ch.z),hq=cq.clone().multiply(Q(0,0,hd.z)).multiply(Q(hd.x,hd.y,0)),L=f.L1+f.L2-.0006;
 const sa=stand(f,'L',...SA,SF,rise),s=V(f.HX,0,0).applyQuaternion(pq).add(M);
 if(u<.5)M.y+=Math.min(0,sa.y+Math.sqrt(Math.max(.05,L*L-(s.x-sa.x)**2-(s.z-sa.z)**2))-s.y);
 const w=V(-f.HX,0,0).applyQuaternion(pq).add(M).add(rel);if(foot.lengthSq()<1e-6)foot.copy(WF);foot.normalize();
 w.y=Math.max(w.y,f.AH*(1-point)+point*(.01-Math.min(0,foot.y)*f.FL));
 const la=sa.clone(),fl=SF.clone().lerp(footL,u);if(u){la.lerp(s.clone().add(relL),u);la.y=Math.max(la.y,f.AH*(1-pointL)+pointL*(.01-Math.min(0,fl.y)*f.FL))}if(fl.lengthSq()<1e-6)fl.copy(SF);fl.normalize();
 let pL=pointL*u;
 const put=pt=>{f.pose({pq,cq,hq,mid:M,arms,bal,gw:+barre,hold:rl&&V(rl[0]-.055,rl[1]+.045,rl[2]),legs:[{ankle:w,foot,point:pt,rise:wr},{ankle:la,foot:fl,point:pL,rise}]});return f.toe('R')};
 /* a foot brushing the floor points only as far as the floor lets it */
 if(put(point)<.004&&point>.02){let a=0,b=point;for(let j=0;j<7;j++){const m=(a+b)/2;put(m)<.004?b=m:a=m}put(a);point=a}
 if(pL>.02&&f.toe('L')<.004){let a=0,b=pL;for(let j=0;j<7;j++){pL=(a+b)/2;put(point);f.toe('L')<.004?b=pL:a=pL}pL=a;put(point)}
 /* a foot leaving the floor clears it */
 if(u)for(let j=0;j<3;j++){const low=s=>Math.min(f.toe(s),f.P['toes.'+s].y),l=pointL>0?low('L'):1,r=c[14]>0?low('R'):1;if(l<.002)la.y+=.004-l;if(r<.002)w.y+=.004-r;if(l<.002||r<.002)put(point)}
 if(u===1)return V(-px,0,-pz);/* already in floor directions */
 return V(SA[0],0,SA[1]).add(f.sole('L',SF,0)[2]).setY(0)}
