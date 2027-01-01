/* A bare foot that can do what the dancer's shoe can't: lift its arch, and move the ankle, the toe joints and the toe tips one by one.
   Data from build_figures.py foot. It replaces the figure's own feet on exercises with barefoot:1. */
const PITCH=d=>new T.Quaternion().setFromAxisAngle(V(1,0,0),d*RAD),DOWN=V(0,-1,0);
class BareFoot{
 /* d, map = data and skin; f = the figure; s = 'L' or 'R'. The data is a left foot, a right one is its mirror image. */
 constructor(d,map,f,s){this.f=f;this.s=s;const m=this.m=s==='L'?1:-1,J=this.J={};for(const k in d.J)J[k]=V(d.J[k][0]*m,d.J[k][1],d.J[k][2]).multiplyScalar(.1);J.leg=f.J['lowerleg02.'+s];
  this.heel=V(J.foot.x,0,J.foot.z-.022);this.hinge=V(J.foot.x,.045,d.hinge/10);this.ball=V(J.foot.x,0,J['toe1-1'].z);
  const g=this.geo=geo(d.foot),P=g.attributes.position,N=g.attributes.normal,I=g.index.array;
  if(m<0){for(let i=0;i<P.count;i++){P.setX(i,-P.getX(i));N.array[i*3]*=-1}for(let i=0;i<I.length;i+=3){const a=I[i];I[i]=I[i+1];I[i+1]=a}}
  this.names=d.bones;this.at=d.bones.map(n=>n==='leg'?J.leg:V());/* each bone moves points given in the resting foot's own space */
  this.bones=d.bones.map(()=>{const b=new T.Bone();b.matrixAutoUpdate=false;return b});this.M={};
  const o=this.mesh=new T.SkinnedMesh(g,Object.assign(skinMaterial(map),{skinning:true}));o.bindMode='detached';o.bind(new T.Skeleton(this.bones,d.bones.map(()=>new T.Matrix4())),new T.Matrix4());o.frustumCulled=false;o.castShadow=o.receiveShadow=true}
 /* dome: arch lift, mid: instep bending down, mtp: toes bending down where they join the foot, curl: the toes' own joints. All in degrees. */
 pose({dome=0,mid=0,mtp=0,curl=0}){const{f,J,M,heel,hinge,ball}=this,s=this.s,about=(p,q,to=p)=>new T.Matrix4().compose(to,q,V(1,1,1)).multiply(new T.Matrix4().makeTranslation(-p.x,-p.y,-p.z));
  const foot=about(J.foot,f.R['foot.'+s],f.P['foot.'+s]);M.leg=about(J.leg,f.R['lowerleg02.'+s],f.P['lowerleg02.'+s]);
  /* arch lift: the heel bone tips up about the heel, the front half tips down until the ball is back on the floor, so the foot gets shorter */
  const hind=about(heel,PITCH(-dome)),top=hinge.clone().applyMatrix4(hind);let lo=0,hi=60,drop=0;
  if(dome)for(let i=0;i<22;i++){drop=(lo+hi)/2;ball.clone().applyMatrix4(about(hinge,PITCH(drop),top)).y>0?lo=drop:hi=drop}
  const fore=about(hinge,PITCH(drop+mid),top),lfore=about(hinge,PITCH(mid)),lhind=new T.Matrix4();
  M.hind=foot.clone().multiply(hind);M.fore=foot.clone().multiply(fore);M.lhind=foot.clone().multiply(lhind);M.lfore=foot.clone().multiply(lfore);
  for(let i=1;i<6;i++){const a=`toe${i}-`,base=J[a+1],p=base.clone().applyMatrix4(fore).lerp(base.clone().applyMatrix4(lfore),[0,.2,.5,.8,1][i-1]);
   let t=mid+mtp,m=about(base,PITCH(t),p);M[a+1]=foot.clone().multiply(m);
   for(let k=2;J[a+k];k++){const j=J[a+k],q=j.clone().applyMatrix4(m);t+=curl*(k===2?1:.75);m=about(j,PITCH(t),q);M[a+k]=foot.clone().multiply(m)}}
  this.names.forEach((n,i)=>this.bones[i].matrixWorld.copy(M[n]))}
 /* where a point of the resting foot is now: by bone, or by vertex number */
 on(b,x,y,z){return V(x*this.m,y,z).applyMatrix4(this.M[b])}
 vertex(i,out=V()){const g=this.geo.attributes,p=V().fromBufferAttribute(g.position,i),q=V();out.set(0,0,0);for(let k=0;k<4;k++){const w=g.skinWeight.array[i*4+k]/255;if(w)out.addScaledVector(q.copy(p).applyMatrix4(this.bones[g.skinIndex.array[i*4+k]].matrixWorld),w)}return out}
 /* vertices whose resting position passes a test */
 find(f){const p=this.geo.attributes.position,o=[];for(let i=0;i<p.count;i++)if(f(p.getX(i)*this.m,p.getY(i),p.getZ(i)))o.push(i);return o}
 /* the underside of the inner edge, heel to ball: the line that lifts */
 arch(){if(this.line)return this.line;const p=this.geo.attributes.position,z0=this.heel.z+.012,z1=this.ball.z-.004;return this.line=[...Array(25)].map((_,k)=>{const z=z0+(z1-z0)*k/24,near=this.find((x,y,w)=>Math.abs(w-z)<.0035&&y<.06),x=i=>p.getX(i)*this.m,inner=Math.min(...near.map(x));
   return near.filter(i=>x(i)<inner+.009).reduce((a,b)=>p.getY(b)<p.getY(a)?b:a)})}}
const footData={};
const bareFeet=(sex,f)=>(footData[sex]=footData[sex]||Promise.all([load('foot-b-'+sex),tex('foot-b-'+sex+'.jpg')]).catch(e=>{delete footData[sex];throw e})).then(([d,map])=>({L:new BareFoot(d,map,f,'L'),R:new BareFoot(d,map,f,'R')}));
/* cut the tights off above the ankle, and hide the shoe */
function footless(f){const m=f.cloth.material,cut=.142,wrap=(x,key)=>{const was=x.onBeforeCompile;x.onBeforeCompile=s=>{was(s);s.uniforms.bare=f.bare;s.fragmentShader='uniform float bare;\n'+s.fragmentShader.replace('if(c<0.)discard;','if(c<0.||vR.y<bare)discard;')};x.customProgramCacheKey=()=>key+f.d.sex;x.needsUpdate=true};
 f.bare={value:-9};f.setBare=on=>f.bare.value=on?cut*10:-9;wrap(m,'footless-');wrap(m.depth,'footless-depth-')}

/* A flat exercise band round the ball and toes of one foot, its two ends in the hands. It lies on the sole and leaves the foot at the edges. */
class FlatBand{constructor(){this.W=13;this.N=41;const g=this.geo=new T.BufferGeometry(),{W,N}=this;this.p=new Float32Array(W*N*3);g.setAttribute('position',new T.BufferAttribute(this.p,3).setUsage(T.DynamicDrawUsage));
  const ix=[];for(let i=0;i<W-1;i++)for(let j=0;j<N-1;j++){const a=i*N+j;ix.push(a,a+1,a+N,a+N,a+1,a+N+1)}g.setIndex(ix);
  const o=this.g=new T.Mesh(g,new T.MeshStandardMaterial({color:lin('#d90f2c'),side:T.DoubleSide,roughness:.55,emissive:0x6a0010,emissiveIntensity:.5,transparent:true,opacity:.66,depthWrite:false}));o.frustumCulled=false;o.castShadow=true;o.renderOrder=4}
 set(foot,hands,slack){const{W,N}=this;if(this.foot!==foot){this.foot=foot;const z0=foot.ball.z-.022,z1=foot.J.tip2.z-.006;this.rows=[...Array(W)].map((_,i)=>{const z=z0+(z1-z0)*i/(W-1);return foot.find((x,y,w)=>Math.abs(w-z)<.0028)})}
  /* seen along the foot: x across it, y from the sole up */
  const M=foot.M['toe2-1'],X=V(foot.m,0,0).transformDirection(M),Y=V(0,1,0).transformDirection(M),O=V().setFromMatrixPosition(M);
  this.rows.forEach((row,i)=>{const pts=row.map(v=>{const w=foot.vertex(v),d=w.clone().sub(O);return{x:d.dot(X),y:d.dot(Y),w}});
   const ends=hands.map(h=>{const d=h.clone().sub(O);return{x:d.dot(X),y:Math.max(.12,d.dot(Y)),w:h}}).sort((a,b)=>a.x-b.x);
   /* lower hull from one hand, round the sole, to the other */
   const all=[...pts,...ends].sort((a,b)=>a.x-b.x||a.y-b.y),h=[];for(const q of all){while(h.length>1){const a=h[h.length-2],b=h[h.length-1];if((b.x-a.x)*(q.y-a.y)-(b.y-a.y)*(q.x-a.x)<=0)h.pop();else break}h.push(q)}
   const c=h.filter(q=>!ends.includes(q)&&q.y<.02),a=c[0],b=c[c.length-1];if(!a)return;
   const sole=[a.w];let S=0;const len=[0];for(let k=1;k<c.length;k++){S+=c[k].w.distanceTo(c[k-1].w);len.push(S)}
   const grip=e=>e.w.clone().addScaledVector(Y,(i/(W-1)-.5)*-.03),put=(j,v,out)=>{this.p.set([v.x-Y.x*out,v.y-Y.y*out,v.z-Y.z*out],(i*N+j)*3)},A=grip(ends[0]),B=grip(ends[1]);
   for(let j=0;j<N;j++){let v;const sag=t=>V(0,-.12*slack*Math.sin(Math.PI*t),0);if(j<12){const t=j/12;v=A.clone().lerp(a.w,t).add(sag(t))}else if(j>28){const t=(j-28)/12;v=b.w.clone().lerp(B,t).add(sag(t))}
    else{const s=(j-12)/16*S;let k=0;while(k<c.length-2&&len[k+1]<s)k++;v=c.length>1?c[k].w.clone().lerp(c[k+1].w,(s-len[k])/(len[k+1]-len[k]||1)):a.w.clone()}put(j,v,.0016)}});
  this.geo.attributes.position.needsUpdate=true;this.geo.computeVertexNormals()}
 get mid(){const i=(3*this.N+20)*3;return V(this.p[i],this.p[i+1],this.p[i+2])}}
