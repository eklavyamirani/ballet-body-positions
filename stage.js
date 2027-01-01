/* Renderer, camera and lights, shared by the movement library and the exercises page. */
function stage(canvas){
const ren=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.outputEncoding=T.sRGBEncoding;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(20,1,.1,60);
ren.toneMapping=T.LinearToneMapping;ren.toneMappingExposure=.74;
{const env=new T.Scene(),box=(c,i,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i)}));m.position.set(x,y,z);env.add(m)};
 env.add(new T.Mesh(new T.SphereGeometry(12,32,16),new T.MeshBasicMaterial({color:0x6d6364,side:T.BackSide})));box(0xfff6ee,4.5,-4,5,5,3.5,3.5,.2);box(0xffffff,3,0,8,0,6,.2,6);box(0xffe9e4,3,6,2,2,.2,5,4);box(0xdfe6ff,4,2,4,-7,5,3,.2);box(0xb9797c,1,0,-4,0,14,.2,14);
 const pm=new T.PMREMGenerator(ren);scene.environment=pm.fromScene(env,.03).texture}
const sun=new T.DirectionalLight(0xfff0e2,1.5),rim=new T.DirectionalLight(0xe6ebff,.7);rim.position.set(2.5,3.5,-4);
sun.position.set(-1.1,4.4,5.6);sun.target.position.set(0,.8,0);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.012;sun.shadow.radius=3.5;
Object.assign(sun.shadow.camera,{left:-2.3,right:2.3,top:1.9,bottom:-1.9,near:2,far:11});scene.add(sun,sun.target,rim);
return{ren,scene,cam}}
