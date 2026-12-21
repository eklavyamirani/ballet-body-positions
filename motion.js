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
 else if(b.w==='flex'){return{b,pq,M,ankle:sa.clone().add(V(-.03,.1,.085)),hip,foot:WF,pt:0,g:0,wr:0}}
 else if(b.w==='att'){const th=V(-.42,-.02,-.91).normalize(),sh=V(.86,-.12,-.5).normalize();a=hip.clone().addScaledVector(th,f.L1).addScaledVector(sh,f.L2);d=sh}
 else{const low=b.w.startsWith('cou'),k=b.w.endsWith('B')?-1:1,kn=f.bend(M.clone().add(sup),sa,1).knee;d=low?V(.5,-.86,-.02*k).normalize():V(.62,-.78,-.1*k).normalize();
  const tip=low?sa.clone().add(V(.012,.075,.06*k)):kn.clone().add(V(-.005,-.015,.062*k));a=tip.addScaledVector(d,-f.FL)}
 return{b,pq,M,ankle:a,hip,foot:d,pt:1,g:0,wr:0}}

/* fill in every track so each keyframe is complete, once per sequence */
function sequence(fr){const T={};let b={};for(const k of fr)for(const n in k){if(n==='t'||n==='e')continue;let v=k[n];
  if(n==='b')v=b={...b,...v};else if(n==='ar'||n==='al')v=ARMS[v].flatMap(a=>a.toArray());else if(!Array.isArray(v))v=[v];
  (T[n]=T[n]||[]).push({t:k.t,v,e:k.e||'s'})}
 return T}
function at(track,p){let i=0;while(i<track.length-1&&track[i+1].t<=p)i++;const a=track[i],b=track[i+1]||a,k=b===a?0:Math.min(1,Math.max(0,(p-a.t)/(b.t-a.t)));return[a.v,b.v,EASE[b.e](k)]}
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);

/* Spotting, either way round (dir -1 = to the right). y = body angle, from = where the face pointed at the start.
   The face holds until the neck runs out, whips round faster than the body, then waits at the audience. Repeats every turn.
   Returns the head's angle on the body. */
const NECK=78;
function spotting(from,y,dir){const a=y*dir,f=from*dir;let hold=a-f,turn=360-f;if(a>=360){hold=a%360;turn=360}
 if(hold<=NECK)return-dir*hold;const home=hold-turn;if(home>=-NECK)return-dir*Math.min(0,home)||0;
 return-dir*(NECK-2*NECK*EASE.s((hold-NECK)/(turn-2*NECK)))}
/* where the body and the face point, in degrees turned; locked = eyes on the audience */
function heading(c){const body=c[0],head=c[0]+c[17]+c[20],r=((head%360)+360)%360;return{body,head,locked:Math.min(r,360-r)<9}}

/* one flat list of numbers for time p, so any two poses can be blended */
function sample(f,seq,p){const[A,B,k]=at(seq.b,p),a=lower(f,A),b=A===B?a:lower(f,B),c=(x,y)=>mix(x.toArray(),y.toArray(),k),n=(x,y)=>x+(y-x)*k;
 const M=c(a.M,b.M),pe=mix(A.pe,B.pe,k),rise=n(A.ri,B.ri),hip=V(...M).add(V(-f.HX,0,0).applyQuaternion(Q(...pe)));let rel;
 if(a.g&&b.g)rel=V(...c(a.ankle,b.ankle)).sub(hip);
 else{const u=a.ankle.clone().sub(a.hip),v=b.ankle.clone().sub(b.hip);rel=u.clone().normalize().lerp(v.clone().normalize(),k).normalize().multiplyScalar(n(u.length(),v.length()))}
 const g=q=>mix(...at(seq[q],p)),yaw=g('yaw')[0],hd=g('hd');
 if(seq.sp){const s=g('sp')[0];if(s)hd[1]+=(spotting(seq.fr[0].v[0],yaw,seq.dir?seq.dir[0].v[0]:-1)-hd[1])*s}
 return[yaw,...M,...pe,rise,...rel.toArray(),...c(a.foot,b.foot),n(a.pt,b.pt),n(a.wr,b.wr),...g('ch'),...hd,...g('ar'),...g('al')]}

/* pose the figure from that list; returns the ball of the standing foot, which is the axis of every turn */
/* the barre, scaled to the dancer: [distance out, height, how far forward the hand rests] */
const rail=f=>[.42*f.hipY,1.12*f.hipY,.17*f.hipY];
function apply(f,c,bal,barre){const rl=barre&&rail(f);let i=0;const n=()=>c[i++],v=()=>V(n(),n(),n());n();
 const M=v(),pe=v(),rise=n(),rel=v(),foot=v(),point=n(),wr=n(),ch=v(),hd=v(),arms=[0,1].map(()=>[0,1,2,3,4,5].map(i=>i<5?v().normalize():v()));
 const pq=Q(pe.x,pe.y,pe.z),cq=Q(ch.x,ch.y,ch.z),hq=cq.clone().multiply(Q(0,0,hd.z)).multiply(Q(hd.x,hd.y,0)),L=f.L1+f.L2-.0006;
 const sa=stand(f,'L',...SA,SF,rise),s=V(f.HX,0,0).applyQuaternion(pq).add(M);
 M.y+=Math.min(0,sa.y+Math.sqrt(Math.max(.05,L*L-(s.x-sa.x)**2-(s.z-sa.z)**2))-s.y);
 const w=V(-f.HX,0,0).applyQuaternion(pq).add(M).add(rel);if(foot.lengthSq()<1e-6)foot.copy(WF);foot.normalize();
 w.y=Math.max(w.y,f.AH*(1-point)+point*(.01-Math.min(0,foot.y)*f.FL));
 const put=pt=>{f.pose({pq,cq,hq,mid:M,arms,bal,hold:rl&&V(rl[0]-.055,rl[1]+.045,rl[2]),legs:[{ankle:w,foot,point:pt,rise:wr},{ankle:sa,foot:SF,point:0,rise}]});return f.toe('R')};
 /* a foot brushing the floor points only as far as the floor lets it */
 if(put(point)<.004&&point>.02){let a=0,b=point;for(let j=0;j<7;j++){const m=(a+b)/2;put(m)<.004?b=m:a=m}put(a)}
 return V(SA[0],0,SA[1]).add(f.sole('L',SF,0)[2]).setY(0)}
