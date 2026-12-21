/* The movement library. Add a movement: append to MOVES with a family, steps and keyframes per school.
   Everything is written for the RIGHT leg working on a LEFT standing leg; the page mirrors it.
   Text: {w} = working side, {s} = supporting side, ~text~ = inferred, not sourced.
   Angles: yaw + turns toward the dancer's left (screen right). ch = chest, hd = head: [pitch forward+, yaw left+, tilt right+].

   Keyframes: {t, ...tracks, e}. t is in steps (1.5 = halfway through step 2). Each track moves between the frames that name it:
     yaw  body direction          ar/al  right/left arm shape (ARMS in dancer.js)
     ch   chest                   hd     head                  sp  spotting, 0 to 1   fr  where the face points when a turn starts
     b    lower body, merged over the previous one:
          w  working leg: f5 b5 fifth, F S B tendu, F90 S90 B90 in the air at that angle, pas, cou, att, 4 fourth, 4w wide fourth, 2 second
          h  hips over the floor [x,z] metres: BOTH feet, one foot flat (ON), or over the ball of the foot (UP)
          pl plie depth in metres      ri/wr standing/working heel rise in degrees      pe pelvis [pitch, yaw, tilt]
   e = easing into the frame: s smooth (default), l linear, i speeding up, o slowing down */
const FAM=[['pos','Body positions'],['arab','Arabesques'],['pir','Pirouettes en dehors']];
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
   spin() gives the body angle: from yaw y at time t it leaves (72 degrees), comes round (to -285), arrives (-360), then repeats. */
const pace=a=>a/165; /* seconds for a degrees: slower than real, so the head can be followed */
const spin=(y,t,n)=>{const f=[{t,yaw:y},{t:t+1,yaw:y-72,e:'i'},{t:t+2,yaw:-285,e:'l'},{t:t+3,yaw:-360,e:n>1||y?'l':'o'}];
 for(let k=2;k<=n;k++){const end=t+2+k;if(k===n&&!y)f.push({t:end-.345,yaw:75-360*n,e:'l'});f.push({t:end,yaw:-360*k,e:k===n&&!y?'o':'l'})}return f};
const spinD=(y,n)=>[pace(213+y),pace(n>1||y?75:150),...Array.from({length:n-1},(_,i)=>pace(i===n-2&&!y?435:360))];
const again=(t,at,n)=>[...t.slice(0,at),...Array.from({length:n-1},(_,i)=>typeof t[0]==='string'&&t.more?t.more.replace('#',i+2):''),...t.slice(at)];
const more=(a,m)=>Object.assign(a,{more:m});
const WHIP='The body is already going; the head leaves last. When the neck runs out of room, whip the face round in one move, faster than the body. A slow head drags the turn.';
const EYES='Eyes reach the audience first and wait for the body to catch up. Look at one real point at eye level, don’t just face front. Neck long, head upright.';
const AGAIN='Same rhythm: eyes hold the audience, whip, arrive. Count “one, two, land” ~on each arrival~, and let the spot set the speed.';
const NOSPOT='Same again, head and body together.';

MOVES.push({id:'spotting',fam:'pir',n:'Spotting',full:'Spotting',g:'The body turns smoothly. The head doesn’t: it stops, snaps round, and stops again. That keeps you oriented, and stops you getting dizzy.',turn:1,close:1,
 t:more(['Find the spot','Leave last','Whip','Arrive first'],'Turn #'),again:4,d:n=>[1.4,1.1,...spinD(0,n)],
 note:{b:'A drill: turn on both feet with tiny steps and think only about the head. Start slow, then speed up. The model glides instead of stepping. Turns in arabesque don’t spot at all.'},
 s:{b:{x:more(['Pick one real thing at eye level, in front of you. ~Rise onto both feet, arms rounded in front.~','Start turning to the {w}. The shoulders go, the eyes stay on the spot for as long as the neck allows.','Snap the head round past the back shoulder, faster than the body. Not so hard that it throws you: the head is the heaviest part of you.','Eyes find the same spot again before the chest gets there, then wait. Refocus every time, no glazed look.'],AGAIN),
 k:(a,n)=>[{t:0,yaw:0,fr:0,b:{w:'f5',h:BOTH,pl:0,ri:0,wr:0,pe:[0,0,0]},ar:'bas',al:'bas',ch:[0,0,0],hd:[0,0,0],sp:1},{t:.9,ar:'first',al:'first',b:{ri:50,wr:50,h:[.03,.03]}},...spin(0,1,n)]}}});

/* ---------- Pirouettes en dehors: the body turns toward the raised leg, here to the right, on the left foot. */
const TURN=more(['Prepare','Plié','Relevé','Whip','Spot','Finish'],'Turn #');
/* o: from yaw, prep/plie/up/land lower bodies, arms [ar,al] for prep, plie, turn, end. sp:0 = no spotting */
function turn5(o,n){const y=o.yaw,up={ri:56,pl:0,h:UP,pe:[0,0,0],...o.up},sp=o.sp===0?0:1,Z=[0,0,0],hd=o.hd||Z,th=o.th||Z,ch=o.ch||Z,A=o.arms,E=4+n;
 return[{t:0,fr:y+hd[1],b:{ri:0,pl:0,pe:Z,...o.start},ar:'bas',al:'bas',ch:Z,hd:[0,-y*.8,0],sp:0},{t:.4,ar:'first',al:'first',b:{}},{t:1,b:o.prep,ar:A[0][0],al:A[0][1],hd,sp:0},{t:1.25,b:{},ar:A[0][0],al:A[0][1]},{t:1.5,sp},
  {t:2,b:o.plie,ar:A[1][0],al:A[1][1],hd,ch:Z},{t:2.6,b:up,ar:A[2][0],al:A[2][1],hd:th,ch},...spin(y,2,n),{t:E,b:{},ar:A[2][0],al:A[2][1],hd:th,ch},...(y?[{t:E+.4,yaw:y-360*n,e:'o'}]:[]),
  {t:E+.55,b:o.land,ar:A[3][0],al:A[3][1],hd,ch:Z},{t:E+1,b:o.end||{},ar:A[3][0],al:A[3][1]}]}
const pir=(id,n,g,s,o={})=>MOVES.push({id,fam:'pir',n,g,t:TURN,again:5,d:n=>[1.6,.7,.9,...spinD(Object.values(s)[0].yaw,n),1.4],turn:1,...o,s:Object.fromEntries(Object.entries(s).map(([k,q])=>[k,{x:more(q.x,q.sp===0?NOSPOT:AGAIN),k:(a,n)=>turn5(q,n)}]))});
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
