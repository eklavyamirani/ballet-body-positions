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
   Traveling movements replace b with c, pl, L, R, plus the fixed tracks way and spot: see travel() in motion.js.
   e = easing into the frame: s smooth (default), l linear, i speeding up, o slowing down */
const FAM=[['barre','Barre basics'],['pos','Body positions'],['arab','Arabesques'],['pir','Pirouettes en dehors'],['pid','Pirouettes en dedans'],['trav','Traveling turns'],['link','Linking steps']];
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
const pir=(id,n,g,s,o={})=>MOVES.push({id,fam:/^dedans/.test(id)?'pid':'pir',n,g,t:TURN,again:5,d:n=>{const q=spinOf(Object.values(s)[0]);return[1.6,.7,Math.max(.9,pace(2*(leave(q.a,q.f)-q.a))),...spinD(q,n),1.4]},turn:1,/* starts in the lunge a pas de bourrée ends in */lunge:(q=>q.yaw===-45&&/^4/.test(q.prep&&q.prep.w))(Object.values(s)[0]),...o,s:Object.fromEntries(Object.entries(s).map(([k,q])=>[k,{x:more(q.x,q.sp===0?NOSPOT:AGAIN),k:(a,n)=>turn5(q,n)}]))});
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
/* ---------- Traveling turns. Feet and hips are placed on the floor: see travel() in motion.js.
   way = path, spot = where the eyes go, y = body at the start. Balanchine spots the audience; otherwise the spot is where you are going.
   A cycle is written once in seconds and then repeated, so a series keeps one speed: steps() gives the first turn a step per
   phase and every later turn one step. */
const CORNER='Eyes reach the corner you’re traveling to first and wait for the body. Look at one real point at eye level.';
const FRONTX='Eyes reach the audience first and wait for the body. In Balanchine the spot is front, even though the path is diagonal.';
const CRO='it crosses toward the front corner you’re not going to.';
const DASH=' The dashed arrow is the path: bold while you travel. The upright arrow shows while you turn in place: that force goes up. The floor slides because the view follows the dancer.';
/* secs = seconds per phase of the first turn, from = seconds into it where a repeat joins, lead = steps before it */
const steps=(secs,from,lead)=>{const cum=[0];secs.forEach(x=>cum.push(cum[cum.length-1]+x));const all=cum[cum.length-1];
 return{turn:all-from,at:(s,j)=>{if(j)return lead+secs.length+j-1+(s-from)/(all-from);let i=0;while(i<secs.length-1&&s>cum[i+1])i++;return lead+i+(s-cum[i])/secs[i]}}};
/* every key of every track, in time order */
const lane=F=>{const by=F.map((k,i)=>[k,i]).sort((a,b)=>a[0].t-b[0].t||a[1]-b[1]).map(a=>a[0]);return by};
const trav=(id,n,g,t,o)=>MOVES.push({id,fam:'trav',n,g,turn:1,in:1,t:more(t,'Turn #'),...o});

/* Piqué en dedans, to the left: step onto the left foot, right foot behind the knee. y = body, spot, way in degrees */
const PQ=[1.05,.8,1.1,.4,.6],PQS=steps(PQ,.35,1);
const STEP=.47;
/* All three start croise: the leg points at the corner you are not going to. From there a quarter circle brings it onto the path.
   o.y = body in croise (45, or less when the spot is so far round that the neck would not reach) */
const toSpot=(spot,y)=>[0,Math.max(-NECKMAX,Math.min(NECKMAX,spot-y)),0],NECKMAX=78;
function pique(o,n){const y=o.y,F=[{t:0,way:45,spot:o.spot,dir:1,fr:o.spot,yaw:y,pe:Z3,ch:Z3,hd:toSpot(o.spot,y),sp:0,pl:0,c:[0,0],R:{g:[0,0],ri:0},L:{w:'F'},ar:'bas',al:'bas'},{t:.4,ar:'first',al:'first'},{t:.5,sp:0},{t:1,yaw:y,pl:0,c:[0,0],R:{g:[0,0],ri:0},L:{w:'F'},ar:'sec',al:'first',sp:1}];
 let q=[0,0];for(let j=0;j<n;j++){const T=s=>PQS.at(s,j),B=360*j,Y=y+B,P=[q[0]+STEP,0],N=[P[0]-.13,.02],A={g:q,ri:0},air={pl:.11};
  /* the hips wait over the bent leg while the other one draws its rond de jambe, then go up and over; from T(1.52) to T(3.25) they don't move */
  F.push({t:T(.35),L:{w:'A0@46',...air},pl:.11,yaw:Y,c:q},{t:T(.42),L:{w:'A0@46',...air},yaw:Y},{t:T(.95),L:{w:'A52@46',...air},yaw:B-7,ar:'sec',al:'sec',e:'s'},{t:T(.92),c:q,R:A,pl:.11},
   {t:T(1.17),L:{w:'A49@35',ri:45},R:{g:q,ri:46},c:[q[0]+STEP*.2,q[1]*.8+P[1]*.2],pl:0,yaw:B-3,e:'s'},{t:T(1.32),L:{g:P,ri:57},R:{g:q,ri:58},c:[q[0]+STEP*.56,q[1]*.44+P[1]*.56],yaw:B+8,e:'l'},{t:T(1.3),ar:'sec',al:'sec'},{t:T(1.52),c:P,yaw:B+33,e:'o'},{t:T(1.62),L:{g:P,ri:60}},{t:T(1.75),R:{w:'pasB',ri:60},ar:o.arm,al:o.arm,e:'o'},{t:T(1.85),yaw:B+88,e:'l'},
   {t:T(2.95),yaw:B+285,R:{w:'pasB',ri:60},e:'l'},{t:T(3.25),R:{w:'couB',ri:60},L:{g:P,ri:60},yaw:Y+352,pl:0,c:P,ar:o.arm,al:o.arm,e:'l'},
   {t:T(3.6),R:{g:N,ri:0},L:{g:P,ri:40},c:[P[0]-.01,P[1]-.05],pl:.03,e:'s'},{t:T(3.95),L:{w:'A0@46',...air},R:{g:N,ri:0},c:N,pl:.11,yaw:Y+360,ar:'sec',al:'first',e:'o'});q=N}
 const E=5+n;F.push({t:E+.5,L:{g:[q[0]+.62,q[1]+.08],ri:0},R:{g:q,ri:10},c:[q[0]+.25,q[1]],pl:.04,e:'s'},{t:E+1,L:{g:[q[0]+.62,q[1]+.08],ri:0},R:{g:q,ri:36},c:[q[0]+.55,q[1]+.07],pl:0,yaw:360*n-5,ar:'open',al:'open',e:'o'});return lane(F)}
const PQT=['Prepare','Rond de jambe','Step up','Whip','Arrive','Come down','Finish'],PQF='~Step out onto the {s} foot in a small lunge, back leg stretched, and hold.~';
trav('pique-turn','Piqué turn','Rond de jambe, step up, turn. You travel only from one leg to the other; the turn itself goes up, not along.',PQT,{flip:1,again:6,
 d:n=>[1.3,...PQ,...Array(n-1).fill(PQS.turn),1.1],note:{b:'Steps follow Grant and Boston Ballet’s Larissa Ponomarenko; the spot, the path and the rond de jambe follow Schorer.'+DASH},
 s:{b:{x:more(['Stand on the {w} leg, {s} foot pointed in front in croisé: '+CRO+' ~{s} arm rounded in front, {w} arm in second.~ Eyes front.','Plié on the {w} leg and keep your weight there while the {s} leg draws a rond de jambe from croisé front round to the side, onto the diagonal you’ll travel. The body finds front with it. Don’t cut it short~, and don’t fall after it~.','Push up off the plié and place the {s} foot on the diagonal, knee straight. ~This is the only part that travels.~ Hips go up and over in one smooth movement. The {w} foot goes just above the back of the {s} knee.','~Traveling is over: all the force goes up through the {s} leg.~ '+WHIP,FRONTX+' The {w} toe stays on the leg as long as possible as it slides down.','Land on the {w} foot in plié under you, {s} leg already out in croisé front for the next one.',PQF],'Same again from croisé: rond de jambe, step up, whip, arrive. ~Along, then up; never both.~ The body finds front each time while the foot keeps to the diagonal.'),k:(a,n)=>pique({y:-45,spot:0,arm:'cross'},n)},
  v:{x:more(['Stand on the {w} leg, {s} foot pointed in front in croisé: '+CRO+' Eyes on the corner you’ll travel to. ~{s} arm rounded in front, {w} arm in second.~','Demi-plié on the {w} leg as the {s} leg opens from croisé front to the side, low off the floor. ~Weight stays over the plié until the leg has opened.~','Step directly up onto the {s} foot, on pointe or demi-pointe, knee straight. ~The traveling ends here.~ The {w} foot goes behind the {s} knee, or lower, behind the ankle.','~Force goes up, not sideways.~ The body turns first; the eyes hold the corner as long as the neck allows, then the head snaps round.',CORNER,'Fall onto the {w} foot in demi-plié, close under you, {s} leg extended low in front, croisé.',PQF],'Same again, eyes back to the same corner every time.'),k:(a,n)=>pique({y:-30,spot:45,arm:'first'},n)}}});

/* Step-over turn, to the right: fall onto the right foot, left foot crosses in front and takes the weight */
const SO=[1,.75,1.05,1.1,.75],SOS=steps(SO,1.35,1);
function stepover(o,n){const y=o.y,k=o.cr,F=[{t:0,way:-45,spot:o.spot,dir:-1,fr:o.spot,yaw:k,pe:Z3,ch:Z3,hd:toSpot(o.spot,k),sp:0,pl:0,c:[0,0],L:{g:[0,0],ri:0},R:{w:'F'},ar:'bas',al:'bas'},{t:.4,ar:'first',al:'first'},{t:.5,sp:0},{t:1,yaw:k,pl:0,c:[0,0],L:{g:[0,0],ri:0},R:{w:'F'},ar:'first',al:'sec',sp:1},
  {t:1.35,yaw:k,pl:.1,R:{w:'A0@46',pl:.1}},{t:2,yaw:y,pl:.1,c:[0,0],L:{g:[0,0],ri:0},R:{w:'A54@46',pl:.1}},
  {t:2.45,R:{g:[.55,0],ri:0},L:{g:[0,0],ri:25},c:[.24,0],pl:.03,e:'i'},{t:2.75,pl:.11,c:[.55,0],e:'o'}];
 let q=[.55,0];for(let j=0;j<n;j++){const T=s=>SOS.at(s+1,j),Y=y-360*j,P=[q[0]+.4,.03],N=[P[0]+.42,0],air={pl:.11};
  F.push({t:T(.75),L:{w:'A88@46',...air},R:{g:q,ri:0},c:q,pl:.11,yaw:Y,ar:'first',al:'sec',e:'o'},{t:T(1),L:{w:'A44@46',...air},yaw:Y-12,ar:'sec',e:'i'},
   {t:T(1),c:q,pl:.11,R:{g:q,ri:0}},{t:T(1.2),L:{w:'A20@35',ri:45},R:{g:q,ri:46},c:[q[0]+.07,.005],pl:0,yaw:Y-32,e:'s'},{t:T(1.34),c:[q[0]+.22,.017],L:{g:P,ri:57},R:{g:q,ri:58},yaw:Y-47,e:'l'},{t:T(1.52),c:P,yaw:Y-68,e:'o'},{t:T(1.62),L:{g:P,ri:60},ar:o.arm,al:o.arm},{t:T(1.78),R:{w:'pas',ri:60},e:'o'},{t:T(1.8),yaw:Y-115,e:'l'},
   {t:T(2.9),yaw:o.spot-285-360*j,R:{w:'pas',ri:60},L:{g:P,ri:60},c:P,pl:0,ar:o.arm,al:o.arm,e:'l'},{t:T(3.3),R:{g:N,ri:0},L:{g:P,ri:40},c:[P[0]+.18,.02],pl:.03,e:'s'},{t:T(3.65),L:{w:'A88@46',...air},R:{g:N,ri:0},c:N,pl:.11,yaw:Y-360,ar:'first',al:'sec',e:'o'});q=N}
 const E=5+n;F.push({t:E+.6,L:{g:[q[0]-.6,.1],ri:36},R:{g:q,ri:0},c:[q[0]-.05,0],pl:.02,e:'s'},{t:E+1,L:{g:[q[0]-.6,.1],ri:36},R:{g:q,ri:0},c:[q[0]-.05,0],pl:0,yaw:y-360*n,ar:'open',al:'open',e:'o'});return lane(F)}
const SORJ='~Plié on the {s} leg while the {w} leg draws a rond de jambe from croisé front round to the side, onto the diagonal.~';
const SOT=['Prepare','Rond de jambe','Fall','Step over','Whip','Come down','Finish'],SOF='~Stay on the {w} leg in plié, place the {s} foot stretched behind, arms open.~';
trav('step-over-turn','Step-over turn','Also called a lame duck, or piqué en dehors. You cross one foot in front of the other and turn away from it.',SOT,{again:6,
 d:n=>[1.3,...SO,...Array(n-1).fill(SOS.turn),1.1],note:{b:'Steps follow Grant’s piqué tour en dehors. I found no Balanchine source for this turn; only the front spot comes from his general rule for traveling turns.'+DASH},
 s:{b:{x:more(['Stand on the {s} leg, {w} foot pointed in front. ~Start in croisé: '+CRO+' {w} arm rounded in front, {s} arm in second.~',SORJ,'Fall onto the {w} foot in demi-plié, traveling down the diagonal. The {s} leg extends low to the side.','Bring the {s} leg across in front and step directly up onto a straight leg. The {w} foot comes up to the front of the {s} knee.','Turn away from the {s} leg. ~The traveling is in the fall and the step; the turn stays in place and goes up.~ '+WHIP,'Eyes reach the audience first. Fall onto the {w} foot in plié as the body arrives, {s} leg opening to the side again.',SOF],'Same again: fall, cross, up, whip. It has a down-up lilt; ~keep the up as long as the down.~'),k:(a,n)=>stepover({cr:45,y:8,spot:0,arm:'cross'},n)},
  v:{x:more(['Stand on the {s} leg, {w} foot pointed in front. ~Start in croisé: '+CRO+' {w} arm rounded in front, {s} arm in second.~',SORJ,'Fall onto the {w} foot in demi-plié, traveling toward the corner. The {s} leg extends to second, at half height.','Bring the {s} leg across in front and step directly onto pointe or demi-pointe. The {w} foot goes to the front of the {s} knee, or the front of the ankle.','The eyes hold the corner you’re traveling to, then the head snaps round.',CORNER+' Fall onto the {w} foot in demi-plié, {s} leg opening to second.',SOF],'Same again, eyes back to the same corner every time.'),k:(a,n)=>stepover({cr:30,y:0,spot:-45,arm:'first'},n)}}});

/* Chaînés, to the right: half a turn on each foot */
const CH=[1,.6,1,1.09];
function chaines(o,n){const y=o.y,H=.2,F=[{t:0,way:-45,spot:o.spot,dir:-1,fr:o.spot,yaw:o.cr,pe:Z3,ch:Z3,hd:toSpot(o.spot,o.cr),sp:0,pl:0,c:[0,0],L:{g:[0,0],ri:0},R:{w:'F'},ar:'bas',al:'bas'},{t:.35,ar:'first',al:'first'},{t:.4,sp:0},{t:1,yaw:o.cr,pl:0,c:[0,0],R:{w:'F'},ar:'first',al:'sec',sp:1},
  {t:1.35,yaw:o.cr,pl:.1,R:{w:'A0@46',pl:.1}},{t:2,yaw:y,pl:.1,c:[0,0],L:{g:[0,0],ri:0},R:{w:'A'+(45+y)+'@46',pl:.1}},
  {t:2.55,yaw:y,c:[.13,0],R:{g:[.34,0],ri:54},pl:0,e:'s'},{t:2.7,L:{g:[0,0],ri:54},e:'s'},{t:3,yaw:y-25,pl:0,c:[.31,0],ar:'sec',al:'sec',e:'i'}];
 for(let j=0;j<n;j++){const b=.34+2*H*j,Y=y-360*j,h=j?2.18/2:1,T=j?u=>4+j+u/2:u=>3+u,E=j?0:25;
  /* u: 0 to 1 on the right foot, 1 to 2 on the left */
  F.push({t:T(.08),...(j?{L:{g:[b-H,0],ri:54}}:{}),R:{g:[b,0],ri:54}},{t:T(.5),ar:o.arm,al:o.arm},{t:T(.94),L:{g:[b+H,0],ri:54,bow:.13,up:.03}},{t:T(1),yaw:Y-180,c:[b+H/2,0],e:'l'},{t:T(1.08),R:{g:[b,0],ri:54},L:{g:[b+H,0],ri:54}},
   {t:T(1.94),R:{g:[b+2*H,0],ri:54,bow:.13,up:.03}},{t:T(2),yaw:Y-360,c:[b+H*1.5,0],pl:0,ar:o.arm,al:o.arm,L:{g:[b+H,0],ri:54},R:{g:[b+2*H,0],ri:54},e:'l'})}
 const e=.34+2*H*n,E=4+n;F.push({t:E+.45,R:{g:[e+.42,0],ri:0,up:.03},L:{g:[e-H,0],ri:50},pl:.02,c:[e+.12,0],e:'s'},{t:E+1,yaw:y-360*n-(45+y)*.8,R:{g:[e+.42,0],ri:0},L:{g:[e-H,0],ri:36},c:[e+.36,0],pl:0,ar:'open',al:'open',e:'o'});return lane(F)}
const CHN='Berman (Marin Dance Theatre), Sales (Joffrey) and Kuranaga (Boston Ballet) for the technique; Schorer for the front spot.'+DASH;
trav('chaines','Chaînés','A chain of quick turns: step, step, step along a straight line, half a turn on each foot, both legs straight and up the whole way. In a soutenu the feet stay put instead.',['Prepare','Rond de jambe','Step out','First half','Second half','Finish'],{again:5,
 d:n=>[1.4,...CH,...Array(n-1).fill(2.18),1.2],note:{b:CHN+' Shown slowly: real ones are as quick as you can keep even.'},
 s:{b:{x:more(['Stand on the {s} leg, {w} foot pointed in front. ~Start in croisé: '+CRO+'~',SORJ,'Step up onto the {w} foot. ~Arms open~, then close to a rounded first that’s smaller than usual: a big circle throws you off.','Half a turn on the {w} foot. The {s} foot steps past it, close. Pull the back round fast; that’s what makes chaînés quick. Eyes stay front until the neck runs out, then whip.','Half a turn on the {s} foot. Heels stay together and the legs feel connected: letting the feet drift apart is how you lose control. Eyes are front before the body.','Deep plié after the last one, to put on the brakes.'],'Same again. Small steps, even halves, one whip per full turn. Energy goes up, not just along.'),k:(a,n)=>chaines({cr:45,y:25,spot:0,arm:'cross'},n)},
  v:{x:more(['Stand on the {s} leg, {w} foot pointed in front. ~Start in croisé: '+CRO+'~',SORJ,'Step up onto the {w} foot, on pointe or demi-pointe. ~Arms open, then close to first.~','Half a turn on the {w} foot, the {s} foot stepping forward along the line. Eyes hold the corner as long as they can.','Half a turn on the {s} foot, feet very close together in first. Eyes find the corner again before the body.','~Demi-plié to stop, arms open.~'],'Same again, as quickly and evenly as possible, one snap of the head per full turn.'),k:(a,n)=>chaines({cr:30,y:20,spot:-45,arm:'first'},n)}}});

/* Soutenu en dedans, to the left: both feet planted for the whole second half.
   rond = the leg goes side, front, then in (Grant's French School); without it, side then straight in (Russian School) */
const ST=[.8,1.7,.85,.5,.9],STS=steps(ST,0,1);
function soutenu(n,rond,arm='high'){const B5=[-.08,-.19],X=[-.11,.02],out={w:'A90@46',pl:.11},F=[{t:0,way:0,spot:0,dir:1,fr:0,yaw:0,pe:Z3,ch:Z3,hd:Z3,sp:0,pl:0,c:[-.04,-.09],L:{g:[0,0],ri:0},R:{g:B5,ri:0},ar:'bas',al:'bas'},{t:.5,ar:'first',al:'first',sp:0},{t:1,yaw:0,pl:0,c:[-.04,-.09],L:{g:[0,0],ri:0},R:{g:B5,ri:0},ar:'first',al:'first',sp:1}];
 for(let j=0;j<n;j++){const T=s=>STS.at(s,j),Y=360*j;
  F.push({t:T(.1),R:{g:B5,ri:15},c:[-.02,-.05],ar:'first',al:'first'},{t:T(.72),c:[0,0],pl:.11,R:out,ar:'sec',al:'sec'},
   ...(rond?[{t:T(.8),R:out},{t:T(1.15),R:{w:'A45@46',pl:.11},e:'i'},{t:T(1.5),R:{w:'A0@46',pl:.11},e:'o'}]:[{t:T(1.4),R:out}]),
   {t:T(1.45),yaw:Y,c:[0,0],pl:.11,L:{g:[0,0],ri:0},ar:'sec',al:'sec'},{t:T(1.92),L:{g:[0,0],ri:54},pl:0,c:[0,0],e:'o'},{t:T(2.05),R:{g:X,ri:54}},{t:T(2.2),c:[-.05,.01]},{t:T(2.25),yaw:Y+115,e:'i'},{t:T(2.4),ar:arm,al:arm},
   {t:T(3.05),yaw:Y+290,e:'l'},{t:T(3.55),yaw:Y+360,L:{g:[0,0],ri:54},R:{g:X,ri:54},c:[-.05,.01],pl:0,e:'o'},{t:T(3.7),ar:arm,al:arm},{t:T(3.85),L:{g:[0,0],ri:54},R:{g:X,ri:54},c:[-.05,.01],pl:0},{t:T(4.25),ar:'first',al:'first'},{t:T(4.65),L:{g:[0,0],ri:0},R:{g:B5,ri:0,up:0},c:[-.04,-.09],pl:.1,...(j<n-1?{ar:'first',al:'first'}:{ar:'bas',al:'bas'})})}
 const E=5+n;F.push({t:E+1,yaw:360*n,pl:0,c:[-.04,-.09],L:{g:[0,0],ri:0},R:{g:B5,ri:0},ar:'bas',al:'bas'});return lane(F)}
const ARMW=c=>c==='first'?'~Arms close to first, a circle in front of the body.~':'~Arms go overhead, to high fifth.~';
const SO5=['Both feet stay where they are and the body unwinds over them. Head leaves last, then whips.',EYES+' The feet have swapped: {s} foot is in front again.','Lower the heels into demi-plié in fifth. ~Every soutenu comes down; chaînés stay up.~','Straighten.'],SOM='Same again from the demi-plié, on the same spot.';
trav('soutenu-turn','Soutenu turn','One turn on two feet, on the spot: plié, close in fifth, rise, unwind, plié. In chaînés the feet keep stepping and you stay up; here they stay put and you come down after every turn.',['Fifth','Slide out','Into fifth','Whip','Arrive','Lower','Finish'],{again:6,flip:1,opts:[['high','Arms overhead'],['first','Arms in front']],
 d:n=>[1.2,...ST,...Array(n-1).fill(STS.turn),.9],note:{b:'The rond de jambe entry is Grant’s French School version. I found no Balanchine source for soutenu, and no written source for the arms: both versions are used.',v:'Grant’s Russian School version: no rond de jambe. Its arms aren’t described, so these are inferred.'},
 s:{b:{x:c=>more(['Fifth, {s} foot front.','Bend the {s} knee while the {w} foot slides out to the side, pointed on the floor. ~Arms open to second.~','Rond de jambe on the floor: the {w} leg comes round from the side to the front, then closes in fifth front as you rise, already turning toward the {s} side. '+ARMW(c)+' ~Legs squeezed together so they look like one.~',...SO5],'Same again from the demi-plié, on the same spot, rond de jambe included.'),k:(a,n,c)=>soutenu(n,1,c)},
  v:{x:c=>more(['Fifth, {s} foot front.','Bend the {s} knee while the {w} foot slides out to the side, pointed on the floor. ~Arms open to second.~','No rond de jambe: draw the {w} foot straight in from the side to fifth front as you rise, already turning toward the {s} side, until your back is to the audience. '+ARMW(c)+' ~Legs squeezed together.~',...SO5],SOM),k:(a,n,c)=>soutenu(n,0,c)}}});
/* ---------- Linking steps, from Grant. Floor points here are [to the dancer's left, toward the audience]; walk() turns them to the path. face = where the body looks; steps to the front or back go along a diagonal.
   in and out: in a sequence the step starts at "in" and hands over "out" steps before its end. */
{
const walk=(way,fr,face=0)=>{const s=Math.sin((way-face)*Math.PI/180),c=Math.cos((way-face)*Math.PI/180),P=([x,z])=>[s*x+c*z,c*x-s*z],G=q=>q&&q.g?{...q,g:P(q.g)}:q;
 return lane(fr.map((k,i)=>({...(i?{}:{way,yaw:face,pe:Z3,ch:Z3,hd:Z3}),...k,...(k.c?{c:P(k.c)}:{}),...(k.L?{L:G(k.L)}:{}),...(k.R?{R:G(k.R)}:{})})))};
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],mid=(a,b,k=.5)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
/* fifth: where the right foot is when the left is at 0,0 */
const RB=[-.19,-.08],RF=[-.19,.08],UPB=[.01,-.1],UPF=[.01,.1],O=[0,0],neg=a=>[-a[0],-a[1]];
const CORNER=' Face the front corner on your {w} (effacé).';
const TIP={ri:62,pt:1},LNOTE='From Grant. I found no Balanchine source for this step. Size, timing and arms are my estimates.';
const lstep=(id,n,g,opts,t,d,x,k,o)=>MOVES.push({id,fam:'link',n,g,opts,t,d,...o,note:{b:LNOTE+(o.more||'')+' The dashed arrow is the path.'},s:{b:{x,k:(a,m,c)=>k(c)}}});
const from5=(R,o={})=>[{t:0,pl:0,c:mid(O,R),L:{g:O,ri:0},R:{g:R,ri:0},ar:'bas',al:'bas'},{t:.35,pl:0,c:mid(O,R)},{t:1,pl:.1,c:mid(O,R),L:{g:O,ri:0},R:{g:R,ri:0},ar:'bas',al:'bas',...o}];

lstep('tombe','Tombé','A fall. Lift a leg, let the weight go past the foot you stand on, and catch it in plié on the other one.',DIRS,['Prepare','Lift','Fall','Hold','Finish'],[1,.9,.6,.6,.9],
 c=>['Fifth, {w} foot '+(c==='B'?'back':'front')+'. Demi-plié.'+(c==='S'?'':'~'+CORNER+'~'),'Stretch the {w} leg out '+(c==='S'?'to the side':'to the {f}')+', low. ~Rise on the {s} foot so there is somewhere to fall from. Arms open.~','Let the body go off balance and fall onto the {w} leg, landing in a deep plié. ~Toe, ball, heel.~','All the weight is on the {w} leg. The {s} leg stays behind it, stretched, toe on the floor. ~A pas de bourrée usually starts here.~','~Draw the {s} foot into fifth and straighten.~'].map((x,i)=>i===3&&c!=='F'?x.replace('stays behind it, stretched','stays where it was, stretched'):x),
 c=>{const R=c==='B'?RB:RF,E={F:[-.12,.58],S:[-.68,.02],B:[-.12,-.56]}[c],end=add(E,c==='B'?neg(RB):neg(RF)),A=c==='S'?'sec':'open',lift={w:c+'42',ri:42};
  return walk({F:-45,S:-90,B:135}[c],[...from5(R),{t:1.25,ar:'first',al:'first'},{t:1.95,pl:0,c:O,L:{g:O,ri:42},R:lift,ar:A,al:A},{t:2.2,c:O,L:{g:O,ri:42},R:lift,e:'l'},{t:2.7,L:{g:O,ri:54},R:{g:E,ri:18},c:mid(O,E,.62),pl:0,e:'i'},{t:3,c:mid(O,E,.92),R:{g:E,ri:0},L:{g:O,...TIP},pl:.02,e:'o'},
   {t:4,c:mid(O,E,.94),R:{g:E,ri:0},L:{g:O,...TIP},pl:.02,ar:A,al:A},{t:4.6,L:{g:end,ri:0,up:.02},c:mid(end,E),pl:.06},{t:5,c:mid(end,E),pl:0,L:{g:end,ri:0},R:{g:E,ri:0},ar:'bas',al:'bas'}],c==='S'?0:-45)},{in:2,out:1});

lstep('pas-de-bourree','Pas de bourrée','Three small steps, up, up, down. The first two are on demi-pointe, the last one closes in plié.',[['under','Under (dessous)'],['over','Over (dessus)']],['Prepare','Open',"First step",'Side','Close','Finish'],[1,.7,.55,.55,.6,.7],
 c=>['Fifth, {w} foot '+(c==='over'?'front':'back')+'. Demi-plié.','Still in plié, open the {w} leg to the side, off the floor.',(c==='over'?'In front':'Behind')+': bring the {w} foot to fifth '+(c==='over'?'front':'back')+' and rise onto demi-pointe on both feet.','Side: open the {s} foot to second and step onto it, still up. ~A small step, under the hips.~',(c==='over'?'Behind':'In front')+': bring the {w} foot '+(c==='over'?'behind':'in front of')+' the {s} one and lower both heels into demi-plié.','Straighten. '+(c==='over'?'Over means front, side, behind.':'Under means behind, side, front.')],
 c=>{const o=c==='over',R=o?RF:RB,X=o?UPF:UPB,S=[.33,o?.05:-.05],E=add(S,o?RB:RF),open={w:'S42',pl:.1};
  return walk(90,[...from5(R),{t:1.4,ar:'first',al:'first'},{t:2,pl:.1,c:[0,0],L:{g:O,ri:0},R:open,ar:'sec',al:'sec'},{t:2.12,R:open,L:{g:O,ri:0},pl:.1,c:O,e:'l'},{t:2.7,L:{g:O,ri:52},pl:0,c:[.005,X[1]*.3]},{t:2.8,R:{g:X,ri:52}},{t:3,c:mid(O,X,.8),L:{g:O,ri:52},R:{g:X,ri:52}},
   {t:3.65,L:{g:S,ri:52,up:.05},c:mid(X,S,.5)},{t:4,c:mid(X,S,.92),R:{g:X,ri:52},pl:0},{t:4.6,R:{g:E,ri:40,up:.05}},{t:4.2,ar:'sec',al:'sec'},{t:4.66,L:{g:S,ri:46},pl:0},{t:5,c:mid(S,E),L:{g:S,ri:0},R:{g:E,ri:0},pl:.1,ar:'bas',al:'bas'},{t:6,c:mid(S,E),L:{g:S,ri:0},R:{g:E,ri:0},pl:0,ar:'bas',al:'bas'}])},{flip:1,in:2,out:1});

/* the two together, the way they are usually danced. Stage directions here, because the body turns on the way */
lstep('tombe-pas-de-bourree','Tombé pas de bourrée','The usual run-up to a pirouette or a jump: fall forward onto one leg, then behind, side, front, without a stop.',[['fourth','To fourth'],['fifth','To fifth']],
 c=>['Prepare','Lift','Fall','Behind','Side','Front',c==='fourth'?'Lunge':'Finish'],[1,.8,.5,.45,.45,.55,.8],
 c=>['Fifth, {w} foot front. Demi-plié.~'+CORNER+'~','Stretch the {w} leg out to the front, low. ~Rise on the {s} foot so there is somewhere to fall from. Arms open.~','Fall onto the {w} leg in a deep plié. ~Don’t stop here: the push out of this plié is what lifts you into the next step.~',
  'Behind: bring the {s} foot to fifth back and rise onto demi-pointe on both feet. ~The body turns to face the audience.~','Side: open the {w} foot to second and step onto it, still up. ~A small step.~',
  c==='fourth'?'In front: step the {s} foot forward to fourth and lower both heels into plié. ~The body turns back to the corner, now crossed (croisé).~':'In front: bring the {s} foot in front of the {w} one and lower both heels into demi-plié. ~The body turns back to the corner, now crossed (croisé).~',
  c==='fourth'?'Weight over the front foot, back knee straight. This is the preparation for a pirouette from fourth.':'Straighten, or go straight into the next step. The feet have changed: the {s} foot is in front.'],
 c=>{const s=Math.SQRT1_2,B=([x,z])=>[s*(x-z),s*(x+z)],R=B(RF),E=B([-.12,.58]),X=add(E,[-.01,-.1]),S=add(E,[-.33,-.05]),f=c==='fourth',D=add(S,B(f?[.01,.7]:neg(RB))),lift={w:'F42',ri:42},end=f?add(D,B([-.01,-.12])):mid(S,D);
  return walk(-60,[{t:0,yaw:-45,pl:0,c:mid(O,R),L:{g:O,ri:0},R:{g:R,ri:0},ar:'bas',al:'bas'},{t:.35,pl:0,c:mid(O,R)},{t:1,pl:.1,c:mid(O,R),L:{g:O,ri:0},R:{g:R,ri:0},ar:'bas',al:'bas'},{t:1.25,ar:'first',al:'first'},
   {t:1.95,pl:0,c:O,L:{g:O,ri:42},R:lift,ar:'open',al:'open'},{t:2.15,c:O,L:{g:O,ri:42},R:lift,e:'l'},{t:2.7,L:{g:O,ri:54},R:{g:E,ri:18},c:mid(O,E,.62),pl:0,e:'i'},{t:3,yaw:-45,c:mid(O,E,.92),R:{g:E,ri:0},L:{g:O,...TIP},pl:.03,e:'o'},
   {t:3.12,R:{g:E,ri:0},L:{g:O,...TIP}},{t:3.7,R:{g:E,ri:52},pl:0},{t:3.85,L:{g:X,ri:52,up:.05}},{t:4,yaw:0,c:mid(E,X,.8),R:{g:E,ri:52},L:{g:X,ri:52},ar:'sec',al:'sec'},
   {t:4.65,R:{g:S,ri:52,up:.05},c:mid(X,S,.5)},{t:5,yaw:0,c:mid(X,S,.92),L:{g:X,ri:52},R:{g:S,ri:52},pl:0},{t:5.1,ar:'sec',al:'sec'},
   {t:5.6,L:{g:D,ri:f?20:40,up:.05},c:mid(S,D,f?.4:.3)},{t:5.66,R:{g:S,ri:f?40:46},pl:0},{t:5.85,yaw:-45},{t:6,c:f?mid(S,D,.62):end,L:{g:D,ri:0},R:{g:S,ri:0},pl:f?.05:.1,ar:f?'front':'bas',al:f?'sideF':'bas'},
   {t:7,c:end,L:{g:D,ri:0},R:{g:S,ri:0},pl:0,ar:f?'front':'bas',al:f?'sideF':'bas'}])},{in:2,out:1});

lstep('glissade','Glissade','A glide. From plié to plié, with one moment in between where both knees are straight and both feet pointed.',[['keep','Side, same foot front'],['change','Side, changing feet'],['fwd','Forward']],['Prepare','Glide','Stretch','Land','Close','Finish'],[1,.65,.4,.4,.5,.7],
 c=>['Fifth, {w} foot '+(c==='keep'?'back':'front')+'. Demi-plié.'+(c==='fwd'?CORNER:''),'Slide the pointed {w} foot along the floor '+(c==='fwd'?'to the front':'to the side')+'.','A slight spring off the {s} foot. For a moment both knees are straight and both feet are pointed, just off the floor.','Shift onto the {w} leg, bending the knee. ~Heel down.~','Slide the pointed {s} foot into fifth '+(c==='fwd'?'behind':'front')+' and lower the heel into demi-plié.','Straighten, or go straight into the next step. '+(c==='change'?'The {w} foot started in front and is now at the back.':'The feet end the way they began.')],
 c=>{const f=c==='fwd',R=c==='keep'?RB:RF,V=(d,z=0)=>f?[-.15,.08+d]:[-.19-d,z],a=V(.55),e=V(.63),end=add(e,f?neg(RF):neg(RB)),b=mid(O,end,.08),m=mid(O,R),q=mid(end,e);
  return walk(f?-45:-90,[...from5(R),{t:1.5,ar:'first',al:'first'},{t:1.92,R:{w:f?'A0@46':'A90@46',pl:.1},c:mid(m,O,.6),pl:.1,L:{g:O,ri:0},e:'o'},{t:2,ar:'open',al:'open',R:{w:f?'A0@46':'A90@46',pl:.1},L:{g:O,ri:4}},{t:2.35,L:{g:O,...TIP},R:{g:a,...TIP,h:.004},pl:0,c:mid(m,a,.35)},{t:2.72,L:{g:mid(O,end,.04),...TIP,h:.055},R:{g:mid(a,e,.75),...TIP,h:.06},c:mid(O,e,.5),pl:0,e:'o'},
   {t:3.05,R:{g:e,ri:22},e:'i'},{t:3.2,L:{g:b,...TIP,h:.03},c:mid(m,e,.8),pl:0,e:'l'},{t:3.6,R:{g:e,ri:0},c:mid(m,e,.93),pl:.02,L:{g:b,...TIP,h:.02},e:'o'},{t:4,R:{g:e,ri:0},c:mid(m,e,.96),pl:.03,L:{g:b,...TIP,h:.02},ar:'open',al:'open'},{t:5,L:{g:end,ri:0},R:{g:e,ri:0},c:q,pl:.1,ar:'bas',al:'bas'},{t:6,L:{g:end,ri:0},R:{g:e,ri:0},c:q,pl:0,ar:'bas',al:'bas'}],f?-45:0)},{in:1,out:1});

lstep('chasse','Chassé','Chased: one foot slides out, the other chases it and knocks it out of its place, in the air.',[['fwd','Forward'],['side','To the side'],['glide','Glide only']],
 c=>c==='glide'?['Prepare','Glide','Stretch','Finish']:['Prepare','Spring','Slide','Chase','Slide again','Finish'],c=>c==='glide'?[1,1,.7,.9]:[1,.8,.7,.75,.7,.9],
 c=>c==='glide'?['Fifth, {w} foot front. Demi-plié on both feet.'+CORNER,'Slide the {w} foot forward to fourth. Both knees stay bent and the weight stays shared between the feet.','Straighten the knees and arrive over the {w} leg, {s} foot stretched behind, toe on the floor.','Close the {s} foot into fifth, or go straight into the next step.']:
  ['Fifth, {w} foot front. Demi-plié.'+(c==='side'?'':CORNER),'Spring up and land on the {s} leg in plié, {w} foot at the front of the ankle.','Slide the {w} foot out '+(c==='side'?'to second':'to fourth front')+' and move the weight onto it.','Draw the {s} foot up to the {w} one and spring: both feet meet in fifth in the air, toes stretched'+(c==='side'?', {s} foot behind':'')+'.','Land on the {s} leg in plié and slide the {w} foot straight out again. Chassés usually come in a series.','~Close the {s} foot into fifth and straighten.~'],
 c=>{const s=c==='side',V=d=>s?[-.19-d,.04]:[-.14,.08+d],back=e=>add(e,neg(RF));
  if(c==='glide'){const e=V(.46),end=back(e);return walk(-45,[...from5(RF),{t:1.4,ar:'first',al:'first'},{t:2,R:{g:e,ri:0},L:{g:O,ri:4},c:mid(O,e),pl:.1,ar:'open',al:'open'},{t:2.85,R:{g:e,ri:0},L:{g:O,...TIP},c:mid(O,e,.93),pl:0},{t:3,L:{g:O,...TIP},c:mid(O,e,.94),ar:'open',al:'open'},{t:3.8,L:{g:end,ri:0,up:.01},c:mid(end,e)},{t:4,R:{g:e,ri:0},L:{g:end,ri:0},c:mid(end,e),pl:0,ar:'bas',al:'bas'}],-45)}
  const e=V(.44),l=mid(O,back(e),.98),k={w:'couF',pl:.11},x=add(l,UPF),e2=add(e,s?[-.46,0]:[0,.46]),end=back(e2),air=add(l,s?[-.12,0]:[0,.12]);
  return walk(s?-90:-45,[...from5(RF),{t:1.06,pl:.1,c:mid(O,RF),L:{g:O,ri:0},R:{g:RF,ri:0}},{t:1.38,L:{g:O,...TIP},R:{g:RF,...TIP},pl:0,c:mid(O,RF,.3),e:'i'},{t:1.6,L:{g:O,...TIP,h:.09},c:O,pl:0,e:'o',ar:'first',al:'first'},{t:1.72,R:k},{t:1.8,L:{g:O,ri:40},pl:.01,e:'i'},{t:2,L:{g:O,ri:0},R:k,c:O,pl:.11,e:'o'},
   {t:2.6,R:{g:e,ri:0},c:mid(O,e,.55),pl:.06},{t:3,R:{g:e,ri:0},c:mid(O,e,.9),pl:.02,L:{g:O,ri:50},ar:'open',al:'open'},
   {t:3.3,R:{g:e,...TIP},c:mid(O,e,1),pl:0,L:{g:mid(O,l,.55),...TIP,h:.02},e:'l'},{t:3.58,R:{g:add(air,UPF),...TIP,h:.12},L:{g:air,...TIP,h:.1},c:add(air,[0,.05]),pl:0,e:'o'},{t:3.84,L:{g:air,ri:40},R:{g:add(air,[-.06,.14]),...TIP,h:.05},c:add(air,[0,.02]),pl:.01,e:'i'},{t:4.06,L:{g:air,ri:0},pl:.1,c:add(air,[-.02,.03]),R:{g:add(air,[-.1,.16]),...TIP,h:.02},e:'o'},
   {t:4.6,R:{g:e2,ri:0},c:mid(air,e2,.55),pl:.06},{t:5,R:{g:e2,ri:0},c:mid(air,e2,.92),pl:.02,L:{g:air,...TIP},ar:'open',al:'open'},{t:5.7,L:{g:end,ri:0,up:.02},c:mid(end,e2),pl:.05},{t:6,L:{g:end,ri:0},R:{g:e2,ri:0},c:mid(end,e2),pl:0,ar:'bas',al:'bas'}],s?0:-45)},{in:2,out:1,more:' The glide is Grant’s Cecchetti version; the other two are French and Russian.'});
/* Détourné: a turn that stays on the spot, so it sits with the soutenu. The feet trade places by circling each other half as fast as the body turns; in the half turns they stay on their marks. */
MOVES.push({id:'detourne',fam:'trav',n:'Détourné',g:'Turned aside. Rise in fifth and pivot toward the back foot, both feet down the whole time. The feet swap: back becomes front.',turn:1,one:1,flip:1,in:1,out:1,opts:[['full','Full turn'],['half','Half turns (demi)']],
 t:c=>c==='half'?['Prepare','Rise','Half turn','Plié','Rise','Half turn','Finish']:['Prepare','Rise','Pivot','Whip','Lower','Finish'],d:(n,c)=>c==='half'?[1,.6,1,.7,.6,1,1.2]:[1,.6,.6,.6,.7,.8],
 note:{b:'From Grant. I found no Balanchine source for this step. The arms, the timing and how the feet get round each other in the full turn are my estimates. A soutenu starts with the leg sliding out to the side and closing in; a détourné starts from fifth. The second half of a soutenu is a demi-détourné.'},
 s:{b:{x:c=>c==='half'?['Fifth, {w} foot front. Demi-plié.','Rise onto both feet, legs pulled together. ~Arms rounded in front.~','Pivot half a turn toward the back foot, so to the {s}, until your back is to the audience. The feet stay on their marks and the {s} foot ends up in front.','Lower the heels into demi-plié.','Rise again.','The back foot is now the {w} one, so this half goes the other way, to the {w}. ~Always turn toward whichever foot is behind.~','Lower the heels, then straighten. {w} foot front again. At the barre, one half turn is how you change sides.']:
  ['Fifth, {w} foot front. Demi-plié.','Rise onto both feet, legs pulled together. No leg opens first: that is the difference from a soutenu. ~Arms go overhead.~','Pivot on both feet toward the back foot, so to the {s}. Weight stays between the feet. Head leaves last.',EYES+' ~The feet work round each other in tiny adjustments, legs tight.~','Lower the heels into demi-plié in fifth. The feet have swapped: {s} foot is in front.','Straighten.'],
 k:(a,n,c)=>{const half=c==='half',up=(L,R)=>({L:{g:L,ri:54},R:{g:R,ri:54}}),flat=(L,R)=>({L:{g:L,ri:0},R:{g:R,ri:0}}),fl=neg(mid(O,RF)),A=[fl,neg(fl)],Z=[[.095,.04],[-.095,-.04]],T=[[0,-.05],[0,.05]],arm=half?'first':'high',
   go=(t0,t1,y0,y1,f0,f1)=>Array.from({length:17},(_,i)=>{const k=i/16,q=k*k*(3-2*k),y=(f0+(f1-f0)*q)*Math.PI/180,r=[.05*Math.sin(y),.05*Math.cos(y)];return{t:t0+(t1-t0)*k,yaw:y0+(y1-y0)*q,...up(neg(r),r),e:'l'}}),
   rise=(t,P)=>[{t:t+.7,...up(...P),pl:0},{t:t+.8,ar:arm,al:arm}],
   first=[{t:0,pl:0,c:O,...flat(...A),ar:'bas',al:'bas',sp:0,spot:0,dir:1,fr:0},{t:.35,pl:0},{t:.9,ar:'first',al:'first',sp:0},{t:1,pl:.1,c:O,...flat(...A),ar:'first',al:'first',sp:half?0:1},...rise(1,T)];
  return walk(0,half?[...first,...go(2,3,0,180,0,0),{t:3.1,...up(...T),pl:0,ar:arm,al:arm},{t:4,...flat([-.095,-.04],[.095,.04]),pl:.1},{t:4.1,...flat([-.095,-.04],[.095,.04]),pl:.1},{t:4.7,...up(...T),pl:0},...go(5,6,180,0,0,0),{t:6.05,...up(...T),pl:0,ar:arm,al:arm},{t:6.55,...flat(...A),pl:.1},{t:7,...flat(...A),pl:0,ar:'bas',al:'bas'}]:
   [...first,...go(2,4,0,360,0,180),{t:4.15,...up(T[1],T[0]),pl:0,ar:arm,al:arm},{t:5,...flat(...Z),pl:.1,ar:'first',al:'first'},{t:6,...flat(...Z),c:O,pl:0,ar:'bas',al:'bas'}])}}}});
}

/* library order follows FAM */
MOVES.sort((a,b)=>FAM.findIndex(f=>f[0]===a.fam)-FAM.findIndex(f=>f[0]===b.fam));
