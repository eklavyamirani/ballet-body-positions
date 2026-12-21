/* The movement library. Add a movement: append to MOVES with a family, steps and keyframes per school.
   Everything is written for the RIGHT leg working on a LEFT standing leg; the page mirrors it.
   Text: {w} = working side, {s} = supporting side, ~text~ = inferred, not sourced.
   Angles: yaw + turns toward the dancer's left (screen right). ch = chest, hd = head: [pitch forward+, yaw left+, tilt right+].

   Keyframes: {t, ...tracks, e}. t is in steps (1.5 = halfway through step 2). Each track moves between the frames that name it:
     yaw  body direction          ar/al  right/left arm shape (ARMS in dancer.js)
     ch   chest                   hd     head                  sp  spotting, 0 to 1   fr  where the face points when a turn starts
     b    lower body, merged over the previous one:
          w  working leg: f5 b5 fifth, 1 first, F S B tendu, T0 to T180 tendu round the floor (0 front, 90 side), F90:.7 bent to 70%, flex couB pasB, F90 S90 B90 in the air at that angle, pas, cou, att, 4 fourth, 4w wide fourth, 2 second
          h  hips over the floor [x,z] metres: BOTH feet, one foot flat (ON), or over the ball of the foot (UP)
          pl plie depth in metres      ri/wr standing/working heel rise in degrees      pe pelvis [pitch, yaw, tilt]
   e = easing into the frame: s smooth (default), l linear, i speeding up, o slowing down */
const FAM=[['barre','Barre basics'],['pos','Body positions'],['arab','Arabesques'],['pir','Pirouettes en dehors'],['pid','Pirouettes en dedans']];
const BOTH=[0,0],ON=[-.05,0],UP=[.055,.03];

/* ---------- Body positions. x = not in every school. leg: F front, S side, B back. */
const POS=[
{id:'croise-devant',n:'Croisé devant',g:'Crossed in front. The legs look crossed to the audience.',yaw:45,leg:'F',
 l:'Leg nearer the audience ({w}) points to fourth front.',
 v:{ar:'low',al:'high',ch:[0,6,2],hd:[0,-58,9],a:'{s} arm high, {w} arm low to the side: the low arm matches the working leg.',h:'Torso upright. Head turns and inclines over the {w} shoulder, toward the low arm.'},
 b:{ar:'sec',al:'highB',ch:[0,5,0],hd:[-3,-64,16],a:'{s} (upstage) arm in high fifth, framing the face. ~{w} arm in second.~',h:'Body straight. Neck curves, head slants to the {w} shoulder, cheek forward.'},
 c:{ar:'low',al:'high',ch:[0,5,8],hd:[0,-50,15],a:'{s} arm high, {w} arm low, on the side of the working leg.',h:'Body and head both incline slightly toward the low arm.'}},
{id:'quatrieme-devant',n:'À la quatrième devant',g:'To the fourth, in front. Square to the audience.',yaw:0,leg:'F',
 l:'{w} leg points straight to fourth front.',
 v:{ar:'sec',al:'sec',ch:[0,0,0],hd:[0,0,0],a:'Both arms in second, elbows slightly rounded.',h:'Head and torso face front.'},
 b:{ar:'secB',al:'secB',ch:[0,0,0],hd:[-3,0,0],a:'Both arms in second, ~reaching wider~.',h:'~Head and torso face front.~'},
 c:{ar:'sec',al:'sec',ch:[0,0,0],hd:[0,0,0],a:'Both arms in second.',h:'Head and torso face front.'}},
{id:'ecarte',n:'Écarté',n2:'Écarté devant',g:'Thrown wide apart. A flat, open diagonal.',yaw:45,leg:'S',
 l:'Leg nearer the audience ({w}) points to second, along the other diagonal.',
 v:{ar:'high',al:'low',ch:[0,0,-9],hd:[-20,-52,0],a:'{w} arm high on the side of the working leg, {s} arm in demi-second.',h:'Body leans away from the leg. Head turns {w}, eyes up at the {w} hand.'},
 b:{ar:'high',al:'secB',ch:[0,0,0],hd:[-12,-52,4],a:'~{w} arm high, {s} arm in second.~',h:'Hips and shoulders stay flat on the diagonal. ~Head lifts toward the high arm.~'},
 c:{ar:'high',al:'low',ch:[0,0,0],hd:[-18,-50,0],a:'{w} arm high on the side of the working leg, {s} arm low.',h:'Torso perpendicular. Head lifts and turns to the raised arm, eyes into the palm.'}},
{id:'efface',n:'Effacé',n2:'Effacé devant',g:'Shaded. The legs look open, not crossed.',yaw:-45,leg:'F',
 l:'Leg farther from the audience ({w}) points to fourth front.',
 v:{ar:'low',al:'high',ch:[-7,-4,0],hd:[-6,50,-9],a:'{s} arm high, {w} arm low: the low arm matches the working leg.',h:'Body leans slightly back. Head inclines toward the high arm, eyes to the audience.'},
 b:{ar:'sec',al:'highB',ch:[0,-4,0],hd:[-11,54,-12],a:'~{s} arm in high fifth, {w} arm in second.~',h:'Body not tilted back. Head lifts gently and offers the cheek.'},
 c:{ar:'low',al:'high',ch:[-9,-3,0],hd:[0,42,-13],a:'{s} arm high, {w} arm low, on the side of the working leg.',h:'Body leans slightly back from the waist. Head inclines to the high arm, eyes to the audience.'}},
{id:'seconde',n:'À la seconde',g:'To the second. Square to the audience, leg to the side.',yaw:0,leg:'S',
 l:'{w} leg points directly to second.',
 v:{ar:'sec',al:'sec',ch:[0,0,0],hd:[0,0,0],a:'Both arms in second, elbows slightly rounded.',h:'Head and torso face front.'},
 b:{ar:'secB',al:'secB',ch:[0,0,0],hd:[-3,0,0],a:'Both arms in second, ~reaching wider~.',h:'~Head and torso face front.~'},
 c:{ar:'sec',al:'sec',ch:[0,0,0],hd:[0,0,0],a:'Both arms in second.',h:'Head and torso face front.'}},
{id:'epaule',n:'Épaulé',n2:'Épaulé devant',g:'Shouldered. A second arabesque aimed at the corner.',yaw:45,leg:'B',
 l:'Leg nearer the audience ({w}) extends to fourth back.',
 v:{ar:'front',al:'back',ch:[4,0,0],hd:[0,-52,7],a:'{w} arm, nearer the audience, reaches forward. {s} arm goes back.',h:'Shoulders square to the corner. Head turns to the audience.'},
 b:{ar:'front',al:'backB',ch:[2,4,0],hd:[-5,-48,8],pel:-22,a:'~{w} arm reaches forward~, side arm pressed back.',h:'Hip opens to the audience. ~Head turns to the audience.~'},
 c:{ar:'front',al:'back',ch:[0,0,0],hd:[0,-52,12],a:'{w} arm, nearer the audience, extends forward. {s} arm goes back.',h:'Shoulders square to the corner. Head inclines and turns to the audience.'}},
{id:'quatrieme-derriere',n:'À la quatrième derrière',g:'To the fourth, behind. Square to the audience.',yaw:0,leg:'B',
 l:'{w} leg points straight to fourth back.',
 v:{ar:'sec',al:'sec',ch:[0,0,0],hd:[0,0,0],a:'Both arms in second, elbows slightly rounded.',h:'Head and torso face front.'},
 b:{ar:'secB',al:'secB',ch:[0,0,0],hd:[-3,0,0],a:'Both arms in second, ~reaching wider~.',h:'~Head and torso face front.~'},
 c:{ar:'sec',al:'sec',ch:[0,0,0],hd:[0,0,0],a:'Both arms in second.',h:'Head and torso face front.'}},
{id:'croise-derriere',n:'Croisé derrière',g:'Crossed behind. The schools disagree on the arms.',yaw:-45,leg:'B',
 l:'Leg farther from the audience ({w}) points to fourth back.',
 v:{ar:'high',al:'low',ch:[0,-6,0],hd:[0,56,-10],a:'{w} arm high, the same side as the working leg. {s} arm low.',h:'Torso erect. Head turns and inclines toward the low arm.'},
 b:{ar:'highB',al:'sec',ch:[0,-5,0],hd:[-3,64,-16],a:'{w} (upstage) arm in high fifth, framing the face. ~{s} arm in second.~',h:'Body straight. Neck curves, head slants to the {s} shoulder, cheek forward.'},
 c:{ar:'low',al:'high',ch:[0,0,12],hd:[2,46,15],a:'Reversed from the other schools: {s} arm high, {w} arm low, same side as the leg.',h:'Body and head incline to the low arm, looking out under the high arm.'}},
{id:'ecarte-derriere',x:1,n:'Écarté derrière',g:'Écarté with the far leg, line running upstage.',yaw:-45,leg:'S',
 l:'Leg farther from the audience ({w}) points to second.',
 v:{ar:'high',al:'low',ch:[0,0,-10],hd:[14,56,-5],a:'{w} arm high on the side of the working leg, {s} arm in demi-second.',h:'Body leans away from the leg. Head turns {s}, eyes down along the {s} arm.'}},
{id:'efface-derriere',x:1,n:'Effacé derrière',g:'The exact opposite of effacé devant.',yaw:45,leg:'B',
 l:'Leg nearer the audience ({w}) points to fourth back.',
 v:{ar:'high',al:'low',ch:[8,3,0],hd:[-20,-48,0],a:'{w} arm high, the same side as the working leg. {s} arm low.',h:'Body leans slightly forward over the supporting leg. Eyes into the high palm.'},
 b:{ar:'highB',al:'sec',ch:[0,4,0],hd:[-11,-54,12],a:'~{w} arm in high fifth, {s} arm in second.~',h:'Body not tilted forward. Head lifts gently and offers the cheek.'}},
{id:'epaule-derriere',x:1,n:'Épaulé derrière',g:'Épaulé turned to a back corner.',yaw:135,leg:'B',
 l:'Leg nearer the audience ({w}) extends to fourth back.',
 v:{ar:'front',al:'back',ch:[4,-4,0],hd:[0,-62,5],a:'{w} arm reaches forward, {s} arm goes back.',h:'Same shape as épaulé, seen from behind. Head turns to the audience.'}}];

/* one still pose, built up in four steps: direction, leg, arms, torso and head */
function pose4(o,air){const hi=/\d/.test(o.leg),d=o.leg[0],st=d==='B'?'b5':'f5',up=hi||air,back=d==='B'&&up,q0=o.pel||0;
 const pe=o.pe||[back?18:0,q0,0],leg=air?d+90:o.leg,adj=back&&!hi?1:0,plus=(a,n)=>[a[0]+n,a[1],a[2]];
 return[{t:0,yaw:0,b:{w:st,h:BOTH,pl:0,ri:0,pe:[0,0,0]},ar:'bas',al:'bas',ch:[0,0,0],hd:[0,0,0]},{t:1,yaw:o.yaw,b:{}},
  ...(up?[{t:1.45,b:{w:d,h:ON}},{t:2,b:{w:leg,h:ON,pe,pl:o.pl||0}}]:[{t:2,b:{w:d,h:ON,pe}}]),
  {t:2,ar:'bas',al:'bas',ch:[0,0,0],hd:[0,0,0]},{t:2.42,ar:'first',al:'first'},...['ar','al'].filter(k=>/back|side/.test(o[k])).map(k=>({t:2.66,[k]:'sec',e:'l'})),{t:3,ar:o.ar,al:o.al,ch:[0,0,0],hd:[0,0,0],e:'o'},{t:4,ch:plus(o.ch,adj),hd:plus(o.hd,adj*-6)}]}
const FOUR=['Direction','Leg','Arms','Torso and head'],D4=[1.2,1.4,1.4,1.2];
const MOVES=POS.map(p=>({id:p.id,fam:'pos',n:p.n,n2:p.n2,g:p.g,d:D4,t:FOUR,air:1,
 note:p.id==='epaule'?{b:'Balanchine sources don’t list épaulé. This is the closest arabesque.'}:0,
 s:Object.fromEntries(['b','v','c'].filter(k=>p[k]).map(k=>[k,{x:[p.yaw,p.l,p[k].a,p[k].h],k:air=>pose4({...p,...p[k]},air)}]))}));

/* ---------- Arabesques. The right leg is raised, so the open ones face the dancer's left and the crossed ones the right corner. */
const arab=(id,n,g,s,o={})=>MOVES.push({id,fam:'arab',n,g,d:[1.2,1.8,1.4,1.2],t:FOUR,...o,
 s:Object.fromEntries(Object.entries(s).map(([k,q])=>[k,{x:[q.yaw,q.l,q.a,q.h],k:()=>pose4(q)}]))});
const BA={leg:'B103',pe:[26,-20,-9]},VA={leg:'B110',pe:[32,-7,-3]},CA={leg:'B90',pe:[24,-5,-2]};
const HIP='{w} leg extends straight behind, at hip height or above. The {w} hip opens to the audience.',VL='{w} leg extends behind at a right angle or higher.',CL='{w} leg extends behind at a right angle.';
const NUM={b:'I found no Balanchine source that numbers the arabesques. These use the common numbering, which matches Vaganova’s.'};
arab('arabesque-1','First arabesque','Open and in profile. The arm over the standing leg leads.',{
 b:{...BA,yaw:90,al:'front',ar:'sideB',ch:[5,-5,0],hd:[-5,-8,2],l:HIP,a:'~{s} arm reaches forward~, {w} arm pressed back past second. Reach in both directions, fingertip to fingertip.',h:'~Chest stays lifted as the leg rises. Eyes over the front hand.~'},
 v:{...VA,yaw:90,al:'front',ar:'side',ch:[13,0,0],hd:[-10,0,0],l:VL,a:'{s} arm forward, {w} arm to the side, a little behind second.',h:'Body inclines forward from the waist with a strongly arched back.'},
 c:{...CA,yaw:90,al:'frontH',ar:'back',ch:[0,0,0],hd:[0,0,0],l:CL,a:'{s} arm forward, fingertips at eye level. {w} arm back and slightly lower, making one straight line.',h:'Body upright from the waist, shoulders square to the line of direction.'}},{note:NUM});
arab('arabesque-2','Second arabesque','Same legs as first, arms swapped. The face turns to the audience.',{
 b:{...BA,yaw:90,ar:'front',al:'backB',ch:[5,3,0],hd:[-5,-56,7],l:HIP,a:'~{w} arm reaches forward~, {s} arm pressed back.',h:'~Chest lifted, head turned to the audience.~'},
 v:{...VA,yaw:90,ar:'front',al:'back',ch:[13,4,0],hd:[-6,-58,5],l:VL,a:'{w} arm forward, {s} arm back far enough to be seen behind the body.',h:'Body inclines forward, back arched. Head turned to the audience.'},
 c:{...CA,yaw:90,ar:'frontH',al:'back',ch:[0,0,0],hd:[0,-52,11],l:CL,a:'{w} arm forward, {s} arm back.',h:'Upright. Head slightly inclined and turned to the audience.'}},{note:NUM});
arab('arabesque-3','Third arabesque','Crossed: the standing leg is nearer the audience.',{
 b:{...BA,pe:[26,-14,-7],yaw:-45,ar:'front',al:'sideF',ch:[5,0,0],hd:[-4,-6,0],l:'{w} leg extends straight behind, at hip height or above.',a:'~{w} arm reaches forward, {s} arm to the side.~ These are the arms of the pirouette lunge.',h:'~Chest lifted, eyes over the front hand.~'},
 v:{...VA,yaw:-45,ar:'front',al:'sideF',ch:[12,0,0],hd:[-9,-7,0],l:VL,a:'{w} arm forward at shoulder level, {s} arm to the side.',h:'Body inclines forward. Head turned toward the forward arm.'},
 c:{...CA,yaw:90,al:'frontH',ar:'front',ch:[0,6,0],hd:[0,-10,0],l:CL,a:'A different pose: open, both arms forward. {s} hand at eye level, {w} hand at shoulder level.',h:'Body upright, head toward the hands.'}},{note:NUM});
arab('arabesque-4','Fourth arabesque','Crossed legs, with the shoulders spiralling against them.',{
 b:{...BA,pe:[26,-14,-7],yaw:-45,al:'front',ar:'backL',ch:[5,-18,0],hd:[-5,54,-8],l:'{w} leg extends straight behind, at hip height or above.',a:'~{s} arm reaches forward, {w} arm pressed back.~',h:'~Chest lifted, head turned to the audience.~'},
 v:{...VA,yaw:-45,al:'front',ar:'backL',ch:[12,-22,0],hd:[-6,58,-5],l:VL,a:'{s} arm forward, {w} arm back far enough to be seen, both at shoulder level.',h:'Strong arch half turns the body away. Head turned to the audience.'},
 c:{...CA,yaw:-45,pl:.11,ar:'frontH',al:'back',ch:[0,0,0],hd:[0,0,0],l:'{w} leg extends behind at a right angle. {s} knee bends in demi-plié.',a:'{w} arm forward, {s} arm back, in one line as in first.',h:'Body upright, head as in first.'}},{note:NUM});
arab('arabesque-5','Fifth arabesque','Crossed, in plié, both arms forward.',{
 c:{...CA,yaw:-45,pl:.11,ar:'frontH',al:'front',ch:[0,-6,0],hd:[0,10,0],l:'{w} leg extends behind at a right angle. {s} knee bends in demi-plié.',a:'Both arms forward. {w} arm, farther from the audience, is the higher.',h:'Body upright, head toward the hands.'}});
arab('arabesque-pliee','Arabesque pliée','Also called fondue. First arabesque on a bent standing leg.',{
 b:{...BA,yaw:90,pl:.13,al:'front',ar:'sideB',ch:[4,-5,0],hd:[-5,-8,2],l:'{w} leg extends behind. {s} knee bends, tracking over the toe.',a:'~{s} arm reaches forward~, {w} arm pressed back.',h:'Don’t tilt forward as the knee bends. ~The chest holds its height over the leg.~'}});
MOVES.push({id:'arabesque-penchee',fam:'arab',n:'Arabesque penchée',g:'Leaning. The foot of the raised leg becomes the highest point.',d:[2,1.8,1,1.8],t:['Arabesque','Lean','Hold','Return'],
 note:{b:'From Grant’s general definition. I found no Balanchine-specific description.'},
 s:{b:{x:['Start in first arabesque: {s} arm forward, {w} leg behind at hip height.','Tip forward over the standing leg as the {w} leg rises. ~Leg and torso move as one piece, leg leading.~','Front arm and head are low. The {w} foot is the highest point. ~Back stays arched, hips stay over the {s} foot.~','~Lower the leg last, lifting the chest back to arabesque.~'],
 k:()=>[{t:0,yaw:90,b:{w:'B',h:ON,pl:0,ri:0,pe:[0,0,0]},ar:'bas',al:'bas',ch:[0,0,0],hd:[0,0,0]},{t:.35,ar:'first',al:'first'},{t:.62,ar:'sec',e:'l'},{t:1,b:{w:BA.leg,pe:BA.pe},ar:'sideB',al:'front',ch:[5,-5,0],hd:[-5,-8,2]},
  {t:2,b:{w:'B156',pe:[80,-22,-8],h:[-.05,-.07]},ch:[56,-5,0],hd:[34,-6,0],ar:'sideB',al:'front'},{t:3,b:{},ch:[58,-5,0],hd:[36,-6,0]},{t:4,b:{w:BA.leg,pe:BA.pe,h:ON},ch:[5,-5,0],hd:[-5,-8,2]}]}}});

/* ---------- Turns. Every turning movement takes n, the number of turns. Extra turns become extra steps.
   spin() builds the body angle. dir: -1 to the right (en dehors), 1 to the left (en dedans). In degrees turned that way:
   a = body at the start, f = face at the start, z = how far past the audience the body finishes.
   Step 1 the body leaves, step 2 the head whips (until 285), step 3 the body arrives; then whole turns; then the finish. */
const pace=a=>a/165; /* seconds for a degrees: slower than real, so the head can be followed */
const leave=(a,f)=>Math.max(a+72,f+72);
const spin=({dir=-1,a=0,f=a,z=a},t,n)=>{const F=[{t,yaw:dir*a,dir},{t:t+1,yaw:dir*leave(a,f),e:'i'},{t:t+2,yaw:dir*285,e:'l'}],stop=z<=0,D=75+Math.min(z,0);
 for(let k=1;k<=n;k++){const end=t+2+k,last=k===n,slow=last&&stop;if(slow&&k>1)F.push({t:end-2*D/(285+2*D),yaw:dir*(360*k-75),e:'l'});F.push({t:end,yaw:dir*(360*k+(last?Math.min(z,0):0)),e:slow?'o':'l'})}
 if(z>0)F.push({t:t+2+n+z/115,yaw:dir*(360*n+z),e:'o'});return F};
const spinD=({a=0,f=a,z=a},n)=>{const stop=z<=0,D=75+Math.min(z,0);return[pace(285-leave(a,f)),pace(n>1||!stop?75:2*D),...Array.from({length:n-1},(_,i)=>pace(i===n-2&&stop?285+2*D:360))]};
const again=(t,at,n)=>[...t.slice(0,at),...Array.from({length:n-1},(_,i)=>typeof t[0]==='string'&&t.more?t.more.replace('#',i+2):''),...t.slice(at)];
const more=(a,m)=>Object.assign(a,{more:m});
const WHIP='The body is already going; the head leaves last. When the neck runs out of room, whip the face round in one move, faster than the body. A slow head drags the turn.';
const EYES='Eyes reach the audience first and wait for the body to catch up. Look at one real point at eye level, don’t just face front. Neck long, head upright.';
const AGAIN='Same rhythm: eyes hold the audience, whip, arrive. Count “one, two, land” ~on each arrival~, and let the spot set the speed.';
const NOSPOT='Same again, head and body together.';

MOVES.push({id:'spotting',fam:'pir',n:'Spotting',full:'Spotting',g:'The body turns smoothly. The head doesn’t: it stops, snaps round, and stops again. That keeps you oriented, and stops you getting dizzy.',turn:1,close:1,
 t:more(['Find the spot','Leave last','Whip','Arrive first'],'Turn #'),again:4,d:n=>[1.4,1.1,...spinD({},n)],
 note:{b:'A drill: turn on both feet with tiny steps and think only about the head. Start slow, then speed up. The model glides instead of stepping. Turns in arabesque don’t spot at all.'},
 s:{b:{x:more(['Pick one real thing at eye level, in front of you. ~Rise onto both feet, arms rounded in front.~','Start turning to the {w}. The shoulders go, the eyes stay on the spot for as long as the neck allows.','Snap the head round past the back shoulder, faster than the body. Not so hard that it throws you: the head is the heaviest part of you.','Eyes find the same spot again before the chest gets there, then wait. Refocus every time, no glazed look.'],AGAIN),
 k:(a,n)=>[{t:0,yaw:0,fr:0,b:{w:'f5',h:BOTH,pl:0,ri:0,wr:0,pe:[0,0,0]},ar:'bas',al:'bas',ch:[0,0,0],hd:[0,0,0],sp:1},{t:.9,ar:'first',al:'first',b:{ri:50,wr:50,h:[.03,.03]}},...spin({},1,n)]}}});

/* ---------- Pirouettes en dehors: the body turns toward the raised leg, here to the right, on the left foot. */
const TURN=more(['Prepare','Plié','Relevé','Whip','Spot','Finish'],'Turn #');
/* o: from yaw, dir and z as in spin(), prep/plie/up/land lower bodies, mid = optional pose on the way up, arms [ar,al] for prep, plie, turn, end. sp:0 = no spotting */
const spinOf=o=>{const dir=o.dir||-1,a=o.yaw*dir;return{dir,a,f:(o.f??o.yaw+(o.hd?o.hd[1]:0))*dir,z:o.z??a}};
function turn5(o,n){const y=o.yaw,sp3=spinOf(o),up={ri:56,pl:0,h:UP,pe:[0,0,0],...o.up},sp=o.sp===0?0:1,Z=[0,0,0],hd=o.hd||Z,th=o.th||Z,ch=o.ch||Z,A=o.arms,E=4+n;
 return[{t:0,fr:y+hd[1],b:{ri:0,pl:0,pe:Z,...o.start},ar:'bas',al:'bas',ch:Z,hd:[0,-y*.8,0],sp:0},{t:.4,ar:'first',al:'first',b:{}},{t:1,b:o.prep,ar:A[0][0],al:A[0][1],hd,sp:0},{t:1.25,b:{},ar:A[0][0],al:A[0][1]},{t:1.5,sp},
  {t:2,b:o.plie,ar:A[1][0],al:A[1][1],hd,ch:Z},...(o.mid?[o.mid]:[]),{t:2.6,b:up,ar:A[2][0],al:A[2][1],hd:th,ch},...spin(sp3,2,n),{t:E,b:{},ar:A[2][0],al:A[2][1],hd:th,ch},
  {t:E+(o.lt||.55),b:o.land,ar:A[3][0],al:A[3][1],hd,ch:Z},{t:E+1,b:o.end||{},ar:A[3][0],al:A[3][1]}]}
const pir=(id,n,g,s,o={})=>MOVES.push({id,fam:/^dedans/.test(id)?'pid':'pir',n,g,t:TURN,again:5,d:n=>{const q=spinOf(Object.values(s)[0]);return[1.6,.7,Math.max(.9,pace(2*(leave(q.a,q.f)-q.a))),...spinD(q,n),1.4]},turn:1,...o,s:Object.fromEntries(Object.entries(s).map(([k,q])=>[k,{x:more(q.x,q.sp===0?NOSPOT:AGAIN),k:(a,n)=>turn5(q,n)}]))});
const LUNGE={w:'4',h:[-.03,-.1],pl:0},WIDE={w:'4w',h:[-.03,-.12],pl:0},FOURTH={yaw:-45,start:{w:'B',h:ON},prep:LUNGE,plie:{pl:.035},land:{...LUNGE,ri:0,pe:[0,0,0],pl:.03},end:{pl:0}};
const BFOURTH={...FOURTH,prep:WIDE,land:{...FOURTH.land,...WIDE,pl:.03}};
const FIFTH={yaw:0,start:{w:'f5',h:BOTH},prep:{},plie:{pl:.13},land:{w:'b5',h:BOTH,ri:0,pl:.13,pe:[0,0,0]},end:{pl:0}};
const SECOND={yaw:0,start:{w:'S',h:ON},prep:{w:'2',h:[-.26,0]},plie:{pl:.11},land:{w:'b5',h:BOTH,ri:0,pl:.13,pe:[0,0,0]},end:{pl:0}};
const BLUNGE='Fourth, crossed, {w} foot back. Lunge wide: {s} knee bent, back knee straight, weight far over the front foot. {w} arm reaches forward, {s} arm to the side, palms down. Eyes over the front hand.';
const FRONT='Eyes land on the audience, not the corner you started from, and wait there for the body. One real point at eye level. Neck long, head upright, hips stacked over the standing foot.';
const LAND4='Land with control in fourth or fifth, {w} foot back. ~Arms open as the heel comes down.~';
pir('pirouette-4th','From fourth','The basic pirouette: turn toward the raised leg, away from the standing one.',{
 b:{...BFOURTH,up:{w:'pas'},arms:[['front','sideF'],['front','sideF'],['cross','cross'],['open','open']],hd:[-3,-4,0],
  x:[BLUNGE,'A quick deepening of the lunge. Most of the push comes from the legs and the back foot, not the arms.','Pull up over the {s} foot. {w} toe goes in front of the {s} knee or just below it, on the midline, without pressing. Eyes stay on the corner while the body starts to go. Turn the front hand in to the chest and close the other arm over it: rounded, slightly crossed, a little lower than first.',WHIP,FRONT,LAND4]},
 v:{...FOURTH,hd:[0,45,0],up:{w:'pas'},plie:{pl:.06},arms:[['first','sec'],['first','sec'],['first','first'],['open','open']],
  x:['Fourth, crossed, {w} foot back. {s} knee bent, back leg stretched with the whole foot on the floor, weight on the front leg. {w} arm curved in front, {s} arm in second.','Demi-plié on both legs, then push off with both heels.','Relevé on the {s} foot, {w} foot to cou-de-pied devant or up to the knee. {s} arm supplies the force and comes in to meet the {w} in front of the waist.','The head is the last to leave the audience as the body turns to the {w}. Then a rapid snap round.','The head is the first to come back, eyes on a definite point at eye level.','Demi-plié in fourth or fifth, {w} foot back. Arms open slightly forward of second.']}});
pir('pirouette-5th','From fifth','Less room to push, so the passé has to arrive fast.',{
 b:{...FIFTH,up:{w:'pas'},arms:[['first','sec'],['open','sec'],['cross','cross'],['open','open']],
  x:['Fifth, {w} foot front, body upright. {w} arm rounded in first, {s} arm in second.','Demi-plié on both feet, knees out to the side. The {w} arm opens forward and toward the side, all on one plane.','Straight to passé: {w} toe in front of the {s} knee or just below. {s} arm comes in fast and closes over the {w}. ~Think of the head turning {s} as you go, so there is something to whip from.~',WHIP,EYES,'Land in fifth, {w} foot now at the back, ~in demi-plié, then straighten.~']},
 v:{...FIFTH,up:{w:'pas'},arms:[['first','sec'],['first','sec'],['first','first'],['open','open']],
  x:['Fifth, {w} foot front. {w} arm curved in front, {s} arm in second.','Demi-plié, then push off with both heels.','Relevé on the {s} foot, {w} foot to cou-de-pied devant or up to the knee. {s} arm supplies the force and meets the {w} in front of the waist.','The head is the last to leave the audience as the body turns to the {w}. Then a rapid snap round.','The head is the first to come back, eyes on a definite point at eye level.','Demi-plié in fifth, {w} foot back, arms slightly forward of second. Then straighten the knees.']}});
const GR={b:'From Grant’s general description. I found no Balanchine source for this one.'};
pir('pirouette-2nd','From second','A wide, square start. Traditionally used by men.',{
 b:{...SECOND,up:{w:'cou'},arms:[['first','sec'],['first','sec'],['first','first'],['open','open']],
  x:['Feet in second, facing the audience. {w} arm curved in front, {s} arm in second.','Demi-plié with the weight between both feet, then push off with both heels.','Spring onto the {s} foot, drawing the {w} foot to the front of the ankle. {s} arm comes in to meet the {w}.','The head leaves last, then snaps round. ~The weight has to be all the way over the {s} foot by now.~',EYES,'Demi-plié in fifth, {w} foot back. Arms open slightly forward of second.']}},{note:GR});
pir('pirouette-cou-de-pied','Sur le cou-de-pied','The working foot stays low, at the ankle.',{
 b:{...BFOURTH,up:{w:'cou'},arms:[['front','sideF'],['front','sideF'],['cross','cross'],['open','open']],hd:[-3,-4,0],
  x:[BLUNGE,'A quick deepening of the lunge. The push comes from the legs and the back foot.','{w} foot goes to the front of the {s} ankle instead of the knee. ~Keep the {w} knee pressed back.~ Eyes stay on the corner. Arms close rounded and slightly crossed.',WHIP,FRONT,LAND4]}},
 {note:{b:'Schorer says Balanchine used the low foot only occasionally. Grant gives it as the usual height for men.'}});
pir('pirouette-seconde','À la seconde','The leg stays out to the side at hip height. Usually done in series.',{
 b:{...SECOND,up:{w:'S90'},arms:[['first','sec'],['first','sec'],['sec','sec'],['sec','sec']],land:{w:'S90',ri:0,pl:.1,h:ON},
  x:['Feet in second. {w} arm curved in front, {s} arm in second.','Demi-plié in second, weight between both feet.','Spring onto the {s} foot and throw the {w} leg to second at 90°. The {w} arm opens to second and gives the force.','Arms stay in second. The head leaves last, then whips round; it adds force to the turn.',EYES,'The {s} heel lowers in demi-plié with the leg still out, ready to push straight into the next turn. After 8 or 16, pull in to a low pirouette to end.']}},{note:GR,t:more(['Prepare','Plié','Relevé','Whip','Spot','Plié again'],'Turn #')});
pir('pirouette-attitude','En attitude','Turn in a held pose: raised leg bent behind, knee higher than the foot.',{
 b:{...BFOURTH,up:{w:'att',pe:[16,-14,-8]},arms:[['front','sideF'],['front','sideF'],['highB','sec'],['open','open']],hd:[-3,-4,0],ch:[2,-4,0],
  x:[BLUNGE,'A quick deepening of the lunge. The push comes from the legs and the back foot.','Arrive in attitude at once: {w} leg bent behind, knee higher than the foot. {w} arm high, {s} arm to the side.','Balanchine treated this as a pirouette, so it spots. The head whips; the rest of the shape doesn’t change.',FRONT,LAND4]},
 v:{...FOURTH,up:{w:'att',pe:[22,-6,-4]},plie:{pl:.06},arms:[['front','sec'],['front','sec'],['high','sec'],['open','open']],ch:[8,0,0],th:[-4,28,-6],sp:0,
  x:['Fourth, crossed, {w} foot back. {w} arm forward or curved in front of the waist, {s} arm to the side.','Demi-plié, then push off with both heels.','Relevé into attitude croisée at once: {w} leg bent behind, {w} arm high, {s} arm to the side.','No whip. The head does not spot: it holds the pose and travels with the body.','Head and body come round together.',LAND4]}});
pir('pirouette-arabesque','En arabesque','Take the pose, then turn it. The one turn with no spotting.',{
 b:{...BFOURTH,up:{w:'B92',pe:[24,-14,-7]},arms:[['front','sideF'],['front','sideF'],['front','sideF'],['open','open']],hd:[-3,-4,0],ch:[5,0,0],th:[-4,-6,0],sp:0,
  x:['Fourth, crossed, {w} foot back. {w} arm forward, {s} arm to the side, weight on the front leg.','Push off with both heels. The back leg stays stretched.','Relevé straight into third arabesque. {s} arm and hand give a push toward the {w}, staying in place.','Assume the pose and simply turn it. No spotting: a whip would break the line.','Head and body come round together, eyes following the front hand.','~Lower the heel, then bring the leg down to fourth.~']}},{t:more(['Prepare','Plié','Relevé','First half','Second half','Finish'],'Turn #')});

/* ---------- Pirouettes en dedans: the body turns toward the standing leg, here to the left, on the left foot. */
const DBACK={dir:1,yaw:-45,start:{w:'B',h:ON},land:{w:'f5',h:BOTH,ri:0,pl:.13,pe:[0,0,0]},end:{pl:0}};
const OPEN2={t:2.32,b:{w:'S45',h:UP,ri:40,pl:.02}},DF={b:'The path of the working foot follows Grant’s general description. Arms and head follow Schorer.'};
const LANDF='Demi-plié in fifth, {w} foot in front: en dedans closes front. Arms open slightly forward of second. Then straighten.';
pir('dedans-4th','From fourth','Turn toward the standing leg. The raised leg comes round from behind, so the hips have to lead it.',{
 b:{...DBACK,prep:WIDE,plie:{pl:.03},mid:{...OPEN2,ar:'sec',al:'sec'},up:{w:'pas'},z:45,hd:[-3,45,9],arms:[['sec','first'],['sec','first'],['cross','cross'],['open','open']],
  x:['Fourth, crossed, {s} foot front, weight on it with the knee bent. {w} leg stretched back, whole foot down. {s} arm rounded in front, {w} arm in second. Neck curved, head slanted, so the eyes are already front.','A quick deepening over the front leg.','The {w} leg opens to the side, low, as the {s} arm opens to second. Then relevé, drawing the {w} toe to the front of the {s} knee.',WHIP,EYES,LANDF]},
 v:{...DBACK,prep:LUNGE,plie:{pl:.05},up:{w:'pas'},z:45,hd:[0,45,0],arms:[['sec','first'],['sec','first'],['first','first'],['open','open']],
  x:['Fourth, crossed, {s} foot front, weight on it with the knee bent. {w} leg stretched back, whole foot down. {s} arm curved in front, {w} arm in second.','Demi-plié on the front leg, then push off.','On pointe the {w} foot goes straight to the front, without opening to the side first. {w} arm gives the force and both arms meet in front of the waist.','The head leaves last as the body turns to the {s}, then snaps round.','The head is first to come back, eyes on a definite point at eye level.',LANDF]}},{note:DF});
pir('dedans-5th','From fifth','The back foot has the longest way to travel: from behind to the front of the knee.',{
 b:{...DBACK,yaw:0,start:{w:'b5',h:BOTH},prep:{},plie:{pl:.13},up:{w:'pas'},arms:[['sec','first'],['sec','open'],['cross','cross'],['open','open']],
  x:['Fifth, {s} foot front. {s} arm rounded in first, {w} arm in second.','Demi-plié on both feet. The {s} arm opens forward and toward the side, all on one plane.','Push off with both heels. The {w} foot comes round to the front of the {s} knee straight away. {w} arm comes in to meet the {s}.',WHIP,EYES,LANDF]}},{note:DF});
pir('dedans-attitude','En attitude','An open attitude, turning toward the standing leg.',{
 b:{...DBACK,prep:WIDE,plie:{pl:.03},up:{w:'att',pe:[16,-14,-8]},land:{...LUNGE,ri:0,pe:[0,0,0],pl:.03},hd:[-3,45,9],ch:[2,-4,0],arms:[['sec','first'],['sec','first'],['highB','sec'],['open','open']],
  x:['Fourth, crossed, {s} foot front, weight on it. {s} arm curved in front of the waist, {w} arm in second.','A quick deepening over the front leg, then push off with both heels.','Arrive in attitude at once. The {s} arm thrusts to the side for the force while the {w} arm swings overhead.','Balanchine treated attitude turns as pirouettes, so they spot. The head whips; the rest of the shape doesn’t change.',EYES,'~Lower the heel, then bring the leg down to fourth behind.~']},
 v:{...DBACK,prep:LUNGE,plie:{pl:.05},up:{w:'att',pe:[22,-6,-4]},land:{...LUNGE,ri:0,pe:[0,0,0],pl:.03},f:0,hd:[0,0,0],th:[-4,24,-5],ch:[8,0,0],sp:0,arms:[['sec','first'],['sec','first'],['high','sec'],['open','open']],
  x:['Fourth, crossed, {s} foot front, weight on it. {s} arm curved in front of the waist, {w} arm in second.','Demi-plié, then push off with both heels.','Relevé into attitude effacée at once. {s} arm thrusts to the side, {w} arm swings overhead.','No whip. The head does not spot: it holds the pose and travels with the body.','Head and body come round together.','~Lower the heel, then bring the leg down to fourth behind.~']}},{note:{b:'Shape and force follow Grant. The spotting follows Schorer.'}});
pir('dedans-arabesque','En arabesque','First arabesque, turned toward the standing leg. No spotting.',{
 b:{...DBACK,prep:WIDE,plie:{pl:.03},up:{w:'B98',pe:[25,-18,-8]},z:90,lt:.95,land:{ri:0,pl:.1,h:ON},end:{},hd:[0,0,0],ch:[5,-5,0],th:[-5,-8,2],sp:0,arms:[['sec','first'],['sec','first'],['sideB','front'],['sideB','front']],
  x:['Fourth, crossed, {s} foot front, weight on it. {s} arm curved in front, {w} arm in second.','Push off with both heels. The back leg stays stretched.','Relevé into first arabesque as the body turns to the side. The {s} arm reaches forward and gives the force.','Assume the pose and simply turn it. No spotting: eyes follow the {s} hand.','Head and body come round together.','~Finish in profile, lowering the heel into plié with the leg still up.~']}},{t:more(['Prepare','Plié','Relevé','First half','Second half','Finish'],'Turn #'),note:{b:'From Grant. Schorer confirms that arabesque turns don’t spot.'}});

/* ---------- Barre. Left hand on the barre, right leg working. opts = a choice of versions; {d} in the text is the choice's word.
   t and x may be functions of the choice, k gets (air, n, choice). */
const DIRS=[['F','To the front','front'],['S','To the side','side'],['B','To the back','back']],Z3=[0,0,0],FIRST=[-.065,0];
const barre=(id,n,g,t,d,x,k,o={})=>MOVES.push({id,fam:'barre',barre:1,n,g,t,d,...o,s:{b:{x,k:(a,m,c)=>k(c)},...o.s}});
/* opening: from arm low to arm in second over the first step */
const open=(b,o={})=>[{t:0,yaw:0,b:{h:BOTH,pl:0,ri:0,wr:0,pe:Z3,...b},ar:'bas',al:'bas',ch:Z3,hd:Z3,...o},{t:.45,ar:'first',e:'l'},{t:1,b:{},ar:'sec',e:'o'}];
const fifth=c=>c==='B'?'b5':'f5',bk=(c,pe)=>c==='B'?pe:Z3,FIF='Fifth position, {w} foot {f}, {s} hand resting on the barre. {w} arm opens through first to second. ';
const GNOTE={b:'From Grant’s general description. I couldn’t open a Balanchine source for this exercise.'};

barre('demi-plie','Demi-plié','Bend as far as the heels stay down. Every jump, turn and landing starts here.',['Stand','Down','Up'],[1.4,1.2,1.2],
 ['First position, heels together, turned out from the hips. {s} hand resting on the barre. Shoulders over hips, hips over feet. Head straight front.','Lift up to go down. Thighs open so the knees bend over the toes. Weight on the middle of the balls of the feet, not rolled in or out. No tilting.','Push down to come up, no pause at the bottom. Same time up as down, slowing at the very end.'],
 ()=>[...open({w:'1',h:FIRST}),{t:2,b:{pl:.15},e:'s'},{t:3,b:{pl:0},e:'s'}],
 {note:{b:'Schorer lets advanced dancers release the heels slightly for a fuller demi-plié. Beginners keep them down.'}});
barre('grand-plie','Grand plié','A full bend in one unbroken movement. About two seconds down, two up.',['Stand','Down to demi','To the bottom','Heels down','Straighten'],[1.4,.8,1.2,1.2,.8],
 ['First position, heels together. {s} hand resting on the barre, back straight, eyes out and front.','Start down on the beat. Thighs open, knees over toes.','Go straight through: no stop as the heels release, and keep them as close to the floor as you can. ~The arm lowers as you go down.~','No pause at the bottom. Bring the heels back down as soon as possible. ~The arm passes through first.~','Finish rising, braking at the end. Back straight throughout: shoulders over hips, hips over feet.'],
 ()=>[...open({w:'1',h:FIRST}),{t:2,b:{pl:.16},ar:'sec',e:'i'},{t:3,b:{pl:.395,ri:36,wr:36},ar:'bas',e:'o'},{t:4,b:{pl:.16,ri:0,wr:0},ar:'first',e:'i'},{t:5,b:{pl:0},ar:'sec',e:'o'}],
 {note:{b:'Schorer: usually two each in first, second, fifth front and fifth back. In second the heels stay down. Balanchine almost never gave it in fourth.'}});
barre('releve','Relevé','Up to demi-pointe and back with control.',['Plié','Rise','Balance','Lower'],[1.4,.6,1.2,1.2],
 ['First position, {s} hand on the barre. Demi-plié, knees over toes.','A small spring, or a smooth push, to demi-pointe. Knees straight at once.','Weight over the balls of the feet. ~Ankles don’t roll out. The hand rests on the barre, it doesn’t grip.~','~Lower through the feet, resisting, heels forward.~'],
 ()=>[{...open({w:'1',h:FIRST})[0]},{t:.4,ar:'first',b:{},e:'l'},{t:1,b:{pl:.13},ar:'first'},{t:2,b:{pl:0,ri:52,wr:52,h:[-.055,.055]},ar:'first',e:'o'},{t:3,b:{},ar:'sec'},{t:4,b:{ri:0,wr:0,h:FIRST},ar:'sec'}],
 {note:{b:'From Grant: the French School rises smoothly, Cecchetti and the Russian School use a little spring.'}});
barre('tendu','Battement tendu','Stretch the foot along the floor. The start and end of almost every leg movement.',['Fifth','Brush out','Point','Close'],[1.4,1,.7,1],
 c=>[FIF,'Slide the whole foot, then the ball, then only the toe. The toe never leaves the floor and both knees stay straight.',{F:'Toe finishes on your centre line, not in front of the hip. Hips square.',S:'Toe finishes directly to the side. ~Hips level, weight up over the {s} leg.~',B:'Toe finishes behind, on the centre line. The {w} hip line opens to allow it; the {s} hip, shoulders and back stay straight.'}[c],'Slide back the same way, lowering through the foot into a tight fifth.'],
 c=>[...open({w:fifth(c)}),{t:2,b:{w:c,h:ON,pe:bk(c,[5,-9,-2])}},{t:3,b:{}},{t:4,b:{w:fifth(c),h:BOTH,pe:Z3}}],{opts:DIRS});
barre('degage','Dégagé','A tendu at twice the speed that leaves the floor.',['Fifth','Brush off','Hold','Close'],[1.4,.5,.5,.5],
 c=>[FIF,'Brush out as in tendu, but fast enough that the foot leaves the floor.','Foot about four inches (10 cm) up, fully pointed. ~A clean stop, not a swing.~','Toe touches down, then slides back to fifth.'],
 c=>[...open({w:fifth(c)}),{t:1.62,b:{w:c,h:ON,pe:bk(c,[5,-9,-2])},e:'l'},{t:2,b:{w:c+'41'},e:'o'},{t:3,b:{}},{t:3.35,b:{w:c},e:'i'},{t:4,b:{w:fifth(c),h:BOTH,pe:Z3},e:'o'}],
 {opts:DIRS,note:{b:'From Grant, who gives the height. Also called battement tendu jeté (Russian) or battement glissé (French).'}});
barre('fondu','Battement fondu','Both knees bend together and stretch together.',['Fifth','Sink','Unfold','Return'],[1.4,1.4,1.6,1.4],
 c=>[FIF,'{s} knee bends slowly while the {w} foot points at the '+(c==='B'?'back':'front')+' of the ankle.','{s} leg straightens as the {w} leg unfolds to the {d}, here at 45°. ~Both knees arrive straight at the same moment.~','{w} foot comes back to the ankle as the {s} knee bends, ready to repeat. Schorer notes that Balanchine’s way down is not timed like the way up.'],
 c=>[...open({w:fifth(c)}),{t:2,b:{w:c==='B'?'couB':'cou',h:ON,pl:.14},ar:'first'},{t:3,b:{w:c+'47',pl:0,pe:bk(c,[9,-11,-3])},ar:'sec'},{t:4,b:{w:c==='B'?'couB':'cou',pl:.14,pe:Z3},ar:'sec'}],
 {opts:DIRS,note:{b:'Steps follow Grant. The timing remark is from Schorer.'}});
const RONDS=[['out','En dehors','en dehors'],['in','En dedans','en dedans']];
barre('rond-de-jambe','Rond de jambe à terre','The toe draws a half circle on the floor. All of it comes from the hip.',c=>c==='in'?['First','Back','Side','Front','Through first']:['First','Front','Side','Back','Through first'],[1.4,.9,1,1,.9],
 c=>['First position, {s} hand on the barre, {w} arm opens to second.','Slide the {w} foot '+(c==='in'?'back':'front')+' to a point, heel rising gradually.','Carry the toe round to the side without lifting it. Both legs stay straight, hips still.','Carry on round to the '+(c==='in'?'front':'back')+', no further than fourth. '+(c==='in'?'~Heel leads forward.~':'Keep the toe well back and the heel forward.'),'Slide through first, lowering the heel. In a series the strong accent is here.'],
 c=>{const F=open({w:'1',h:FIRST}),A=i=>c==='in'?180-i:i,pe=a=>a>120?[5*(a-120)/60,-9*(a-120)/60,0]:Z3;F.push({t:2,b:{w:'T'+A(0),h:ON,pe:pe(A(0))}});for(let i=22.5;i<=180;i+=22.5){const a=Math.round(A(i));F.push({t:2+i/90,b:{w:'T'+a,pe:pe(a)},e:i===22.5?'i':i===180?'o':'l'})}F.push({t:5,b:{w:'1',h:FIRST,pe:Z3}});return F},{opts:RONDS,note:GNOTE});
const FRX=(a,b)=>c=>[a,'Thrust the leg out to the {d} from the knee, hard. '+b,'Accent out: hit it and hold, leg straight, foot pointed just off the floor.','Back to the ankle without striking the floor. Only the lower leg moves, ~the thigh stays put.~'];
const FRK=w=>c=>[...open({w:'f5'}).slice(0,2),{t:.55,b:{w:'f5'}},{t:1,b:{w,h:ON},ar:'sec',e:'o'},{t:1.55,b:{w:c,pe:bk(c,[5,-9,-2])},e:'i'},{t:2,b:{w:c+'41'},e:'o'},{t:3,b:{}},{t:4,b:{w,pe:Z3}}];
barre('frappe','Battement frappé','Struck. Sharp out, sharp stop. It builds the speed for jumps.',['At the ankle','Strike','Hold','Return'],[1.6,.35,.8,.45],
 FRX('{w} knee bent, ~foot flexed~, heel touching just above the {s} ankle. {s} hand on the barre.','The ball of the foot strikes the floor on the way.'),FRK('flex'),
 {opts:DIRS,note:{b:'The accent out is from Schorer. I couldn’t confirm Balanchine’s foot shape at the ankle, so this shows the flexed start Grant gives for Cecchetti.'},
  s:{v:{x:FRX('{w} knee bent, foot pointed or wrapped at the {s} ankle, never flexed. {s} hand on the barre.','The foot goes straight to a point.'),k:(a,m,c)=>FRK('cou')(c)}}});
barre('passe','Passé (retiré)','The foot travels up the leg to the knee. The shape of every pirouette.',['Fifth','To the ankle','To the knee','Close behind'],[1.4,.7,.9,1.1],
 [FIF,'Pick up the {w} foot, pointing it straight away at the front of the ankle.','Draw the toe up to the front of the {s} knee, thigh opening to the side. Don’t jam the toe into the leg. ~Hips level, no hitching.~','Pass to the back and lower down the leg into fifth behind.'],
 ()=>[...open({w:'f5'}),{t:2,b:{w:'cou',h:ON},ar:'sec',e:'i'},{t:3,b:{w:'pas'},ar:'first',e:'o'},{t:3.35,b:{w:'pasB'},e:'i'},{t:4,b:{w:'b5',h:BOTH},ar:'sec',e:'o'}],
 {note:{b:'Grant calls this battement retiré. The toe placement follows Schorer.'}});
barre('developpe','Développé','Draw up, lift, unfold. Slow control instead of a throw.',['Fifth','Draw up','Lift the knee','Unfold','Lower'],[1.4,1.4,1,1.6,1.8],
 c=>[FIF,'The {w} foot starts through the ankle and slides up to the '+(c==='B'?'back':'front')+' of the {s} knee.',c==='B'?'Lift the knee up and back, which opens the thigh.':'Lift the knee as high and as close to the body as you can.',(c==='B'?'Extend the leg behind, back straight.':'The heel leads the lower leg up and out.')+' Stay pulled up: don’t sink into the hip or lean back.','Lower the straight leg to a point on the floor, then slide into fifth.'],
 c=>{const B=c==='B';return[...open({w:fifth(c)}),{t:1.5,b:{w:B?'couB':'cou',h:ON},e:'i'},{t:2,b:{w:B?'pasB':'pas'},ar:'first',e:'o'},{t:3,b:{w:B?'att':c+(c==='F'?'86:.7':'84:.66'),pe:bk(c,[16,-14,-7])},ch:bk(c,[4,0,0])},{t:4,b:{w:c+(B?'92':'94'),pe:bk(c,[22,-14,-7])},ar:'sec'},{t:4.7,b:{w:c,pe:bk(c,[5,-9,-2])},ch:Z3,e:'s'},{t:5,b:{w:fifth(c),h:BOTH,pe:Z3},ar:'sec'}]},{opts:DIRS,note:{b:'From the développé excerpt of Schorer’s book. The leg height is a choice, not a rule.'}});
barre('grand-battement','Grand battement','A tendu thrown as high as it goes, then controlled all the way down.',['Fifth','Throw','Control down','Close'],[1.4,.6,.9,.6],
 c=>[FIF,'One sweeping movement: brush through tendu and up. Both knees straight'+(c==='B'?', ~the back tips forward only as much as the leg needs.~':', the rest of the body quiet.'),'The accent is on the way down. Resist, landing on the toe in tendu.','Slide the foot back into fifth.'],
 c=>[...open({w:fifth(c)}),{t:1.35,b:{w:c,h:ON,pe:bk(c,[5,-9,-2])},e:'i'},{t:2,b:{w:c+(c==='B'?'88':'108'),pe:bk(c,[21,-13,-6])},ch:bk(c,[5,0,0]),e:'o'},{t:3,b:{w:c,pe:bk(c,[5,-9,-2])},ch:Z3},{t:4,b:{w:fifth(c),h:BOTH,pe:Z3}}],{opts:DIRS,note:GNOTE});
/* library order follows FAM */
MOVES.sort((a,b)=>FAM.findIndex(f=>f[0]===a.fam)-FAM.findIndex(f=>f[0]===b.fam));
