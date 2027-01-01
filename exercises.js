/* The exercise library. Add an exercise: append to EXERCISES. Drawn and animated by trainer.js.
   Everything is written for the RIGHT leg working on a LEFT standing leg; the page mirrors it.
   Text: {w} = working side, {s} = standing side.

   t step titles, d seconds per step, slow = {step: seconds} where Learn needs a different pace, from = the step each new rep starts at
   x     one sentence per step, before its cues
   cues  {t, until, on, side, say, more, view}  t and until in steps (2.5 = halfway through the third). on = body point (ANCHOR in trainer.js).
         side f = label in front of the body, b = behind it, u = above, d = below. view = camera for this cue. In Learn the animation stops at each cue long enough to read it.
   beats one short label per step, for Real tempo: text, or [text, body point, side]. # = seconds left in the step
   wrong the cues of the common mistake
   also, key, lead, limits   notes under the steps, what the drawn marks mean, and the texts round the evidence table
   ev    [cue, what the research says, 1 if nothing supports it]   refs [authors, link, title, details]; [2] in ev links to the second one
   pose  raise, split, ballet or sit: which tracks k uses (POSES in trainer.js). cams = own camera views, auto(p) = which view when no cue decides
   props band (loop round both feet), flatBand, bench (its z), bells, towel, barefoot, wallAt (the step where the hand reaches the wall)
   guide plumb [x in hip half-widths, z] with from = first step, level, arch       rest = where it stands when motion is turned off
   k(bad) keyframes {t, ...tracks, e}; e = easing as in moves.js. pe ch hd = pelvis, chest, head: [pitch forward+, yaw left+, tilt right+]; ar al = arm shapes
     raise   hip [x, z, drop]    x in hip half-widths (1 = over the left foot), z and drop in metres
             L R [x, z, up, heel]  a foot: ankle position, metres off the floor, heel lift in degrees
             lift  working thigh, degrees from straight down; 90 = level      slack  band, 1 = lying open, 0 = pulled tight      wall  0 hidden to 1
     split   hip [x, z, height]  height 1 = standing      R [x, z, heel]  front foot      L [x, z, up, point, heel]  back foot, point 1 = toes back
             cave  front knee falling inward, 0 to 1
     ballet  as in moves.js, plus wall
     sit     hip [height, z]   R L ankles [x, metres above where a flat foot has it, z]   kr kl which way each knee points   slack
             fR fL  bare foot [ankle pointed, instep, toe base, toe joints, arch lift, roll out] in degrees   flat  1 = right foot level with the floor */
Object.assign(ARMS,Object.fromEntries(Object.entries({
 hang:[[.2,-.95,-.24],[.06,-.97,.12],[0,-.98,.2],[-.98,0,.1],[.3,.1,-.95],[-.3,0,0]],
 wall:[[.5,-.82,.28],[.62,.2,.76],[.62,.72,.3],[.75,-.6,-.1],[.5,-.5,-.7],[.2,0,0]],
 bell:[[.16,-.98,.02],[.05,-.99,.1],[0,-1,.04],[-1,0,0],[.3,.1,-.95],[-3.2,0,0]],
 lap:[[.16,-.93,.32],[-.02,-.42,.9],[-.05,-.25,.96],[-.1,-1,-.2],[.6,.1,-.8],[-.2,0,0]],
 pull:[[.2,-.95,.2],[-.3,.05,.95],[-.1,.1,.99],[-1,-.1,0],[.5,-.3,-.8],[-3.2,0,0]]
}).map(([k,a])=>[k,a.map((x,i)=>i<5?V(...x).normalize():V(...x))])));

const BENCH=.43;/* seat height, metres */
const GROUPS=[['hipflex','Hip flexors'],['legs','Legs and glutes'],['balance','Balance'],['feet','Feet and ankles']];
const EXERCISES=[{
 id:'banded-knee-raise',fam:'hipflex',n:'Banded standing knee raise',
 g:'The psoas exercise. Stand on one leg and lift the other knee against a band. Only the thigh moves.',
 dose:'2 sets of 8 to 12 per side',
 t:['Band on','Stand tall','Drive the knee up','Hold','Lower slowly'],d:[4.5,2,1,1,2.5],from:2,band:1,psoas:1,wallAt:3,guide:{plumb:[.8,.035],from:1.5,level:1},
 cams:{fit:[-38,16,.62,.85,0,.14,0]},auto:p=>p<1&&'fit',
 x:['Knot the band into a loop and step both feet through it, toes first. It sits across the middle of both feet, and the {s} foot pins it down.'],
 cues:[
  {t:1.5,until:1.72,on:'stand',side:'b',say:'All your weight here',more:'Shift onto the {s} foot. It also pins the band.'},
  {t:1.74,until:1.9,on:'ribs',side:'f',say:'Ribs down, over the hips',more:'Ribs down, stacked over the hips.'},
  {t:1.92,until:2.1,on:'pelvis',side:'b',say:'Hips level',more:'Hips level. Fingertips on a wall if you wobble.'},
  {t:2.3,until:2.55,on:'knee',side:'f',say:'Knee leads, forward and up',more:'The knee leads, forward and up.'},
  {t:2.57,until:2.76,on:'shin',side:'f',say:'Shin just hangs',more:'The lower leg just hangs from it. Don’t kick.'},
  {t:2.78,until:2.99,on:'back',side:'b',say:'Back stays still',more:'The back stays still: the thigh folds up, the trunk doesn’t move.'},
  {t:3,until:3.45,on:'knee',side:'f',say:'Hip height or a bit above',more:'Knee at hip height or a bit above, for 1 second.'},
  {t:3.5,until:4.1,on:'chest',side:'b',say:'Tall, no leaning back',more:'Still tall. If you have to lean back, that is too high or the band is too strong.'},
  {t:4.3,until:4.9,on:'band',side:'f',say:'Fight the band down, 2–3 s',more:'2 to 3 seconds down. You lower the leg, the band doesn’t pull it.'}],
 beats:[0,'Stand tall','Up','Hold 1 s','Lower 2–3 s'],
 wrong:[
  {t:2.55,until:3,on:'chest',side:'b',say:'Leaning back to get height'},
  {t:3,until:3.45,on:'back',side:'b',say:'Lower back arches, ribs pop up'},
  {t:3.5,until:4.1,on:'pelvis',side:'b',say:'Hip hikes up with the knee'}],
 also:['Start with the red band. Go to green when both sets reach 12 on each side.',
  'Stop if the front of the hip hurts or snaps, or the lower back takes over.',
  'Check the band for nicks before each use.'],
 key:'The yellow strip is the psoas, simplified: it runs from the lower spine to the top of the thigh bone. Dotted lines mark upright and hip height.',
 lead:'I found no study of this exact exercise, a standing knee raise with a band looped round both feet, or of 2 sets of 8 to 12 for it. These are the closest ones. I searched PubMed and the web, not systematically.',
 ev:[['Lift to hip height','Partly supported. In people holding one leg up while standing, psoas activity rose with height: 0, 21, 52 and 85 µV at 0°, 30°, 60° and 90° of hip flexion [1, 2]. The same table gives only 34 µV at 90° with the knee bent too, which is closer to this exercise. That is seven people holding still, not doing reps. Another study found the iliopsoas signal itself didn’t change from 0° to 60°, while two helper muscles dropped off [3]. I found nothing showing you must go above 90°.'],
  ['Use a band, add resistance','Supported for strength. Six weeks of elastic band training, 3 times a week, going from a 15-rep to an 8-rep maximum, raised hip flexion strength 17% in a trial of 33 people [4]. In 15 ballet dancers, band training twice a week for six weeks raised torque 38% (13% in the control group) and they held the leg at its highest for longer. It didn’t go higher [5]. Neither abstract says how the band was attached.'],
  ['Lower for 2 to 3 seconds','Not shown to build more muscle. Reps of 0.5 to 8 seconds gave similar growth across eight studies; the abstract doesn’t mention hip flexors [6]. Here it is for control, so the band doesn’t snap the leg down.'],
  ['Band round the middle of both feet','Instructions, not research: [P]rehab teaches the same setup, with both hands on a wall in front [7].'],
  ['Ribs down, hips level, no leaning back, shin hangs, 1 second hold','Coaching cues. I found no study testing them for this exercise.',1],
  ['Red then green, move up at 12 reps, when to stop','Practical rules. I found no study testing them for this exercise.',1]],
 refs:[['Juan J, Leff G, Kevorken K, Jeanfavre M.','https://www.mdpi.com/2077-0383/13/21/6617','Hip flexor muscle activation during common rehabilitation and strength exercises','J Clin Med. 2024;13(21):6617. Systematic review, open access. I checked the numbers above in its Table A10.'],
  ['Andersson E, Oddsson L, Grundström H, Thorstensson A.','https://doi.org/10.1111/j.1600-0838.1995.tb00004.x','The role of the psoas and iliacus muscles for stability and movement of the lumbar spine, pelvis and hip','Scand J Med Sci Sports. 1995;5(1):10–16. Wire electrodes, 7 people. Abstract only; its numbers come through [1].'],
  ['Jiroumaru T, Kurihara T, Isaka T.','https://doi.org/10.1186/2193-1801-3-624','Measurement of muscle length-related electromyography activity of the hip flexor muscles','SpringerPlus. 2014;3:624. Skin electrodes, 10 men, maximal holds. Abstract only.'],
  ['Thorborg K, Bandholm T, Zebis M, et al.','https://doi.org/10.1007/s00167-015-3583-y','Large strengthening effect of a hip-flexor training programme: a randomized controlled trial','Knee Surg Sports Traumatol Arthrosc. 2016;24(7):2346–2352. Abstract only.'],
  ['Zuccolotto AP, Bellini MABC, Rech A, Sonda FC, Melo MO.','https://revistas.usp.br/rbefe/en/article/view/126183','Effects of resistance training with elastic resistance on performance of the hip flexion of ballet dancers','Braz J Phys Educ Sport. 2016;30(4):893–901. Abstract only.'],
  ['Schoenfeld BJ, Ogborn DI, Krieger JW.','https://doi.org/10.1007/s40279-015-0304-0','Effect of repetition duration during resistance training on muscle hypertrophy','Sports Med. 2015;45(4):577–585. Abstract only.'],
  ['[P]rehab.','https://library.theprehabguys.com/vimeo-video/standing-psoas-march-band-2/','Standing psoas march, band','Exercise instructions.']],
 limits:['Joint angles and the path of the band are my reading of the cues, not measured from a person. The figure doesn’t show how hard muscles work, and the band’s stretch is drawn, not calculated from a real band.',
  'Muscle activity in µV shows that a muscle is switched on. It doesn’t show force, or how much it will grow.',
  'This is not medical advice. If the hip hurts, see a physio.'],
 k:bad=>[
  {t:0,hip:[0,-.235,.02],L:[1,-.27,0,0],R:[-1,-.27,0,0],lift:0,pe:[0,0,0],ch:[6,0,0],hd:[22,0,0],ar:'hang',al:'hang',slack:1,wall:0},
  {t:.12,hip:[-.7,-.235,.02],L:[1,-.27,0,0]},
  {t:.27,L:[1,-.13,.035,-4]},
  {t:.4,hip:[-.1,-.14,.035],L:[1,0,0,0],R:[-1,-.27,0,8]},
  {t:.53,hip:[.7,.02,.02],R:[-1,-.27,0,32]},
  {t:.68,R:[-1,-.13,.035,4]},
  {t:.82,hip:[.4,.03,.015],R:[-1,0,0,0],slack:1,ch:[6,0,0],hd:[22,0,0]},
  {t:1,hip:[.1,.035,.012],slack:0,ch:[0,0,0],hd:[0,0,0],al:'hang',wall:0},
  {t:1.5,hip:[.8,.035,.006],al:'wall',wall:1},
  {t:2,lift:0,pe:[0,0,0],ch:[0,0,0],hip:[.8,.035,.006],hd:[0,0,0]},
  {t:3,lift:bad?99:97,e:'o',...(bad?{pe:[-7,0,-11],ch:[-21,0,-4],hd:[8,0,0],hip:[.8,.075,.006]}:{})},
  {t:4,lift:bad?99:97,...(bad?{pe:[-7,0,-11],ch:[-21,0,-4],hd:[8,0,0],hip:[.8,.075,.006]}:{})},
  {t:5,lift:0,pe:[0,0,0],ch:[0,0,0],hd:[0,0,0],hip:[.8,.035,.006]}],
},{
 id:'bulgarian-split-squat',fam:'legs',n:'Bulgarian split squat',pose:'split',
 g:'A one-leg squat with the back foot on a bench. The front leg does the work; the back leg keeps you upright.',
 dose:'3 sets of 8 per leg. Left leg first, then match its reps on the right',
 t:['Set the distance','Back foot up','Lower','Bottom','Drive up'],d:[2.5,2,2.2,.5,1.3],from:2,rest:3.4,bench:-.66,bells:1,guide:{plumb:[-1,.2],from:2.3},
 cams:{knees:[-16,7,2.1,1.5,0,.83,0],feet:[-52,12,.95,.95,0,.27,-.12],low:[-100,8,.6,.7,-.1,.16,.2]},auto:()=>'side',
 x:['Stand with your back to a knee-high bench, a dumbbell in each hand.'],
 cues:[
  {t:.6,until:1,on:'front',side:'f',say:'About one leg length from foot to foot',more:'Put the {w} foot far enough forward that your feet end up about one leg length apart.'},
  {t:1.7,until:1.85,on:'rear',side:'b',say:'Laces down. This leg just balances',more:'{s} foot on the bench, laces down. It balances you, it doesn’t push.'},
  {t:1.87,until:2.15,on:'front',side:'f',say:'Weight on the whole front foot',more:'Weight on the whole front foot: heel, big toe, little toe.'},
  {t:2.4,until:2.64,on:'glute',side:'b',say:'Hips drop down, slightly back',more:'The hips drop down and slightly back, not forward over the knee.'},
  {t:2.66,until:2.84,on:'knee',side:'f',view:'knees',say:'Knee points where the toes point',more:'The knee points where the toes point. It can travel forward as long as the heel stays down.'},
  {t:2.86,until:3.02,on:'chest',side:'f',say:'Slight lean, back flat',more:'A slight lean from the hips is fine, with the back flat.'},
  {t:3.1,until:3.9,on:'thigh',side:'f',say:'Front thigh about level',more:'Stop when the front thigh is about level with the floor.'},
  {t:4.15,until:4.5,on:'heel',side:'b',say:'Push the floor away with this foot',more:'Push the floor away with the front foot, heel down.'},
  {t:4.55,until:4.95,on:'pelvis',side:'b',view:'knees',say:'Hips level all the way up',more:'Hips stay level all the way up.'}],
 beats:[0,0,['Down 2 s','thigh','f'],['Level','thigh','f'],['Up','heel','b']],
 wrong:[
  {t:2.72,until:3,on:'knee',side:'f',view:'knees',say:'Knee falls inward'},
  {t:3.02,until:3.35,on:'chest',side:'b',say:'Chest folds onto the thigh'},
  {t:3.4,until:4,on:'heel',side:'b',view:'low',say:'Heel lifts, weight slides to the toes'}],
 also:['Go up a dumbbell when every rep is clean and steady.','No dumbbells yet? Learn it with bodyweight, one hand on a wall.','Stop if the front knee or the front of the back hip hurts.'],
 key:'The dotted line runs straight up from the front foot, so you can see where the hips and knee are.',
 lead:'Studied more than the other moves here, but mostly as muscle signals and joint loads in one session. Several of the numbers come from split squats with the back foot on the floor, and the table says which. I searched PubMed and the web, not systematically.',
 ev:[
  ['It builds strength and size','Supported. In 24 trained men, 6 weeks of Bulgarian split squats (18 sessions, 4 sets of 10 at 80% of their max) raised their one-rep max 13% and outer-thigh thickness 9% [1]. Every leg trained, so there was no untrained leg to compare with. That is more than 3 sets of 8, and I found no study of that dose.'],
  ['About one leg length between the feet','Partly supported, from split squats with the back foot on the floor. In 20 men testing 50, 70, 100 and 120% of leg length, longer steps worked the glutes and hamstrings harder and changed the quads little. The authors suggest 100% [2]. A study with the foot on a 40 cm box used 100% and 130%, but didn’t test which is better [3].'],
  ['Slight lean, back flat','A choice, not a rule. Leaning forward raised the glute, hamstring and rectus femoris signals in 21 trained women [4]. In 9 men, going from leaning to upright cut the front hip’s load by 15 to 19% and left the knee’s about the same [3].'],
  ['The back leg just balances','Only partly true. It pushes back on the front hip: that made up 62 to 98% of the load the front hip works against [3]. The cue still helps you put the effort in the front leg, but I found no study testing it.'],
  ['The knee may travel forward','No limit found. With the back foot on the floor, a shin that leans further forward changes how the load splits between knee and hip [5]. That is a trade-off, not a danger line.'],
  ['Front thigh about level, laces down, no knee caving in','Instructions, not research: NASM teaches the same depth and foot position, and lists the knee caving in as a common mistake. It teaches an upright chest, not a lean [6].'],
  ['Hips level, whole foot, 2 seconds down, weaker leg first','Coaching cues. I found no study testing them for this exercise.',1]],
 refs:[
  ['Wang Y, Zhao X, Zhang L, et al.','https://doi.org/10.3389/fphys.2026.1786733','Unilateral low-load blood flow restriction vs. high-load training in the Bulgarian split squat: a randomized within-subject design on strength, hypertrophy, and asymmetry','Front Physiol. 2026;17:1786733. Each leg got a different program. Abstract only.'],
  ['Song Q, Ma M, Liu H, Wei X, Chen X.','https://doi.org/10.3389/fbioe.2023.1277493','Effects of step lengths on biomechanical characteristics of lower extremity during split squat movement','Front Bioeng Biotechnol. 2023;11:1277493. Back foot on the floor. Abstract, plus methods and tables of the open-access article.'],
  ['Arakawa H, Nakashima H, Li X, Tanimoto M.','https://doi.org/10.70252/NEXQ5666','Rear leg-derived moment contributes to resistance against hip extension in Bulgarian split squats','Int J Exerc Sci. 2025;18(7):881–894. Bodyweight only. Abstract, plus methods and Table 1 of the open-access article.'],
  ['Aygun-Polat E, Guzel NA, Guruhan S, Polat Y, Karatas N.','https://doi.org/10.1186/s13102-025-01306-z','Targeted muscle activation in Bulgarian split squat variations: effects of trunk position and suspension-based execution','BMC Sports Sci Med Rehabil. 2025;17:251. Skin electrodes. Abstract only.'],
  ['Schütz P, List R, Zemp R, Schellenberg F, Taylor WR, Lorenzetti S.','https://doi.org/10.1123/jab.2013-0175','Joint angles of the ankle, knee, and hip and loading conditions during split squats','J Appl Biomech. 2014;30(3):373–380. 11 people, a barbell at 25% of body weight. Abstract only.'],
  ['NASM.','https://www.nasm.org/resource-center/exercise-library/bulgarian-split-squat','Bulgarian split squat','Exercise instructions.']],
 limits:['Joint angles and distances are my reading of the cues, not measured from a person. The figure doesn’t show how hard muscles work.','A stronger muscle signal doesn’t prove more growth.','This is not medical advice. If a knee or hip hurts, see a physio.'],
 k:bad=>{const low=bad?{hip:[-.15,.1,.56],pe:[32,0,0],ch:[44,0,0],hd:[-16,0,0],R:[-1,.3,20],cave:.55}:{hip:[-.15,0,.555],pe:[16,0,0],ch:[20,0,0],hd:[-10,0,0],R:[-1,.3,0],cave:0};return[
  {t:0,hip:[0,.3,.995],R:[-1,.3,0],L:[1,.3,0,0,0],cave:0,pe:[0,0,0],ch:[0,0,0],hd:[0,0,0],ar:'bell',al:'bell'},
  {t:1,hip:[0,.3,.995],L:[1,.3,0,0,0]},
  {t:1.2,hip:[-.9,.27,.99],L:[1,.1,.06,.25,0]},
  {t:1.45,L:[1,-.3,BENCH+.12,.9,0]},
  {t:1.65,hip:[-.5,.18,.975],L:[1,-.49,BENCH+.0,1,0],pe:[6,0,0],ch:[6,0,0]},
  {t:2,hip:[-.4,.17,.975],pe:[6,0,0],ch:[6,0,0],hd:[0,0,0],cave:0,R:[-1,.3,0]},
  {t:3,...low},{t:3.5,...low},{t:4,...low},
  {t:5,hip:[-.4,.17,.975],pe:[6,0,0],ch:[6,0,0],hd:[0,0,0],cave:0,R:[-1,.3,0]}]},
},{
 id:'passe-releve-hold',fam:'balance',n:'Passé relevé hold',pose:'ballet',
 g:'Balance on the ball of one foot with the other toe at the knee. The hold is the exercise.',
 dose:'3 holds per side, up to 20 seconds each. End the hold when you lose the position',
 t:['Fifth position','Plié','Rise to passé','Hold','Lower'],d:[1.6,1,.8,20,1.8],slow:{3:7},from:1,rest:3.5,guide:{plumb:[1,.03],from:2.9},
 cams:{side:[62,7,2.1,1.5,0,.83,0],feet:[-14,12,.9,.85,.04,.27,0]},auto:()=>'front',
 x:['{w} foot in front.'],
 cues:[
  {t:.6,until:1,on:'hand',side:'f',say:'Wall or barre within reach',more:'Stand within reach of a wall or barre. Touch it only to save the balance.'},
  {t:1.85,until:2.1,on:'sknee',side:'f',say:'Knees over the toes',more:'A small plié, knees over the toes, to push from.'},
  {t:2.85,until:3.04,on:'toe',side:'f',say:'Toe to the front of the knee',more:'One push: up onto the {s} ball of the foot while the {w} toe goes to the front of the {s} knee.'},
  {t:3.06,until:3.2,on:'sheel',side:'b',view:'feet',say:'Heel high, and keep it there',more:'{s} heel as high as you can keep it. If it sinks, the hold is over.'},
  {t:3.22,until:3.34,on:'sball',side:'f',view:'feet',say:'Weight over big and second toe',more:'Weight over the big and second toe, so the ankle doesn’t roll out.'},
  {t:3.36,until:3.48,on:'sknee',side:'b',say:'Standing knee straight',more:'{s} knee straight and pulled up.'},
  {t:3.5,until:3.62,on:'hipR',side:'f',bar:1,say:'Hips level, this one stays down',more:'Hips level. The {w} hip stays down while the thigh opens to the side.'},
  {t:3.64,until:3.78,on:'chest',side:'f',view:'side',say:'Ribs over hips over the ball of the foot',more:'Ribs over hips, hips over the ball of the foot.'},
  {t:3.8,until:3.98,on:'eyes',side:'f',say:'Eyes on one spot',more:'Eyes on one spot at eye level. Keep breathing.'},
  {t:4.3,until:4.9,on:'sheel',side:'b',view:'feet',say:'Roll down slowly, don’t drop',more:'Roll down through the {s} foot into fifth. Don’t drop.'}],
 beats:[0,['Plié','sknee','b'],['Up','toe','f'],['Hold, # s left','chest','f'],['Roll down','sheel','b']],
 wrong:[
  {t:3.05,until:3.3,on:'hipR',side:'f',bar:1,say:'Hip hikes up with the knee'},
  {t:3.35,until:3.6,on:'chest',side:'f',say:'Body tips to the side to balance'},
  {t:3.65,until:4,on:'sheel',side:'b',view:'feet',say:'Heel has sunk: stop the hold here'}],
 also:['One rep in your log is one hold on each side.','New to it? Hold it flat first, then on the ball of the foot with fingertips on the wall.','Stop if the ankle gives way, or the big toe joint or the back of the ankle hurts.'],
 key:'The highlighted leg is the one in passé. The standing leg does most of the work. The dotted line runs up from the ball of the standing foot.',
 lead:'Passé on the ball of the foot is used in studies as a balance test. I found no study where people got better by practising this hold on its own, and none of 3 holds of 20 seconds. I searched PubMed and the web, not systematically.',
 ev:[
  ['Balance training works for this position','Supported for a bigger program. In a trial of 33 modern dance students, 8 weeks of balance training (twice a week, 60 minutes, stable and unstable surfaces) improved all the balance tests, one of them passé relevé with eyes open. In the class-only group one test out of the set improved [1]. That is a lot more than 3 holds.'],
  ['Hold up to 20 seconds','20 seconds is how long professional dancers held it in a test [2]. That makes it a fair target, not a proven training dose.'],
  ['Eyes on one spot','Indirect. Professional dancers swayed more than non-dancers once their eyes were closed, so the authors conclude they lean on vision more [2]. That was standing on a flat foot. I found no test of looking at one spot.'],
  ['Strong toes, weight over big and second toe','Indirect. In 11 dancers, stronger toe flexors went with less sway on one ball of the foot [3]. That is a link, not proof that one causes the other. I found no study on where the weight should sit.'],
  ['Heel high','Dancers stood on the balls of their feet with the ankle about 45° pointed, non-dancers about 23°, and the dancers swayed less [4]. It doesn’t show that the height is the reason.'],
  ['Do it fresh, stop when you lose it','Indirect. Tiredness raised the sway in passé in 15 dancers [5]. Those authors suggest also training balance while tired, so this rule is about clean practice, not the only way.'],
  ['Hips level, ribs over hips, standing knee straight, plié first','Technique cues from ballet and coaching. I found no study testing them for this hold.',1]],
 refs:[
  ['Tekin D, Agopyan A, Baltaci G.','https://doi.org/10.21091/mppa.2018.3022','Balance training in modern dancers: proprioceptive-neuromuscular training vs kinesio taping','Med Probl Perform Art. 2018;33(3):156–165. Abstract only.'],
  ['de Mello MC, de Sá Ferreira A, Ramiro Felicio L.','https://doi.org/10.12678/1089-313X.21.4.151','Postural control during different unipodal positions in professional ballet dancers','J Dance Med Sci. 2017;21(4):151–155. 14 dancers, 14 non-dancers. Abstract only.'],
  ['Ishihara H, Maeda N, Komiya M, Tashiro T, Urabe Y.','https://doi.org/10.12678/1089-313X.121522a','Investigation of the relationship between the morphology of the toe flexor muscles in ballet dancers and the postural stability during standing on demi-pointe: a cross-sectional study','J Dance Med Sci. 2022;26(4):205–212. Abstract only.'],
  ['Fujii E, Yoshida Y, Kuno-Mizumura M, et al.','https://doi.org/10.21091/mppa.2025.04016','Ballet-trained individuals demonstrate reduced postural sway and less variation of spinopelvic kinematics compared with an age-matched untrained group during demi-pointe standing','Med Probl Perform Art. 2025;40(4):145–154. Abstract only.'],
  ['Bulkley D, Jarvis DN.','https://doi.org/10.1080/14763141.2023.2212643','Dancers exhibit decreases in postural control after fatigue','Sports Biomech. 2024;23(12):3358–3369. The abstract doesn’t say whether the heel was up. Abstract only.']],
 limits:['Joint angles are my reading of the cues, not measured from a person. A real hold wobbles; the figure doesn’t.','The figure doesn’t show how hard muscles work.','This is not medical advice. If the ankle or foot hurts, see a physio.'],
 k:bad=>{const UP=[.055,.03],up={w:'pas',h:UP,pl:0,ri:52,pe:[0,0,0]};return[
  {t:0,yaw:0,b:{w:'f5',h:[0,0],pl:0,ri:0,wr:0,pe:[0,0,0]},ar:'bas',al:'bas',ch:[0,0,0],hd:[0,0,0]},
  {t:1,b:{},ar:'bas',al:'bas'},{t:2,b:{pl:.09},ar:'first',al:'sec'},
  {t:2.4,b:{w:'cou',h:[.02,.02],pl:.03,ri:22},e:'i'},{t:3,b:bad?{...up,pe:[0,0,-13]}:up,ar:'first',al:'first',ch:[0,0,0],e:'o'},
  ...(bad?[{t:3.3,b:{pe:[0,0,-13]},ch:[0,0,-3],hd:[0,0,0]},{t:3.45,b:{pe:[0,0,-15],h:[.07,.03]},ch:[3,0,-15],hd:[0,0,9]},{t:3.65,b:{ri:22,pe:[0,0,-15],h:[.02,.02]},ch:[3,0,-15],hd:[0,0,9]},{t:4,b:{ri:18},ch:[3,0,-15],hd:[0,0,9]}]:[{t:4,b:{},ch:[0,0,0],hd:[0,0,0]}]),
  {t:4.55,b:{w:'cou',h:[.02,.02],pl:0,ri:16,pe:[0,0,0]},ch:[0,0,0],hd:[0,0,0],ar:'first',al:'first',e:'i'},
  {t:5,b:{w:'f5',h:[0,0],pl:0,ri:0,wr:0,pe:[0,0,0]},ar:'bas',al:'bas',e:'o'}]},
},{
 id:'band-point',fam:'feet',n:'Band point',pose:'sit',
 g:'Point the foot against a flat band in two stages: first the ankle, then the toes.',
 dose:'2 sets of 10 to 15 per side',
 t:['Band on','Flex','Ankle first','Then the toes','Hold','Come back slowly'],d:[2,1,1.8,1,.6,3],from:2,rest:4.5,barefoot:1,flatBand:1,towel:1,
 cams:{side:[-62,8,1.35,1.5,0,.42,.38],front:[-12,20,1.35,1.3,0,.4,.38],feet:[-66,10,.42,.5,-.1,.135,.89],top:[-14,40,.44,.44,-.1,.1,.93]},auto:p=>p<.9?'side':'feet',
 x:['Sit with the {w} leg straight and a rolled towel under the calf, so the heel hangs free.'],
 cues:[
  {t:.5,until:.88,on:'band',side:'f',say:'Flat band over the ball and the toes',more:'Lay the flat band over the ball of the foot and the toes, one end in each hand.'},
  {t:1.7,until:2.1,on:'toes',side:'f',say:'Start flexed, toes pulled back',more:'Start flexed, toes pulled back toward you, the band just tight.'},
  {t:2.35,until:2.65,on:'bankle',side:'d',say:'The ankle moves first',more:'Push through the ball of the foot. Only the ankle moves.'},
  {t:2.7,until:3.05,on:'toes',side:'u',say:'Toes still pulled back',more:'The toes are still pulled back, as if you stood on the ball of the foot.'},
  {t:3.6,until:4.05,on:'toes',side:'u',say:'Now the toes: long, no scrunching',more:'Now the toes press down and lengthen. Don’t scrunch them.'},
  {t:4.3,until:4.95,on:'bankle',side:'b',view:'top',say:'Shin, ankle and second toe in one line',more:'Shin, ankle and second toe make one straight line.'},
  {t:5.25,until:5.55,on:'toes',side:'u',say:'Toes come back first',more:'The toes come back first.'},
  {t:5.6,until:5.95,on:'bankle',side:'d',say:'Then the ankle. Fight the band, 3 s',more:'Then the ankle. Take about 3 seconds: you let the band win slowly.'}],
 beats:[0,0,['Ankle','bankle','d'],['Toes','toes','u'],['Long','toes','u'],['Back slowly, 3 s','bankle','d']],
 wrong:[
  {t:2.55,until:3.3,on:'toes',side:'u',say:'Toes scrunch before the ankle moves'},
  {t:4,until:4.9,on:'bankle',side:'b',view:'top',say:'Foot turns in (sickling)'},
  {t:5.35,until:5.9,on:'band',side:'u',say:'Band snaps the foot back'}],
 also:['Start with the red band. Go to green when 15 slow reps are clean on both sides.','Cramp in the sole? Stop, flex the foot, and use less band.','Stop if the back of the ankle pinches or hurts when you point.','Check the band for nicks before each use.'],
 key:'The band is see-through so you can watch the toes. The figure’s other foot is bare too, because the page’s shoes can’t show toes.',
 lead:'I found no study of this two-stage point, in dancers or anyone else, and none of 2 sets of 10 to 15 for it. These are the closest ones. I searched PubMed and the web, not systematically.',
 ev:[
  ['Ankle first, then long toes','Instructions, not research. Allegro Dance teaches this order: push the ball of the foot into the band with the toes up, point the toes without crunching them, then reverse [1].'],
  ['Don’t scrunch the toes','A pointe shoe fitter warns about the same habit at the end of the point [2]. I found no study comparing long and scrunched toes here.'],
  ['Band work for the ankle','Mixed. 52 people with unstable ankles did 6 weeks of band work in four directions, pointing included, or trained on a machine. Both groups gained strength turning the foot in and out, the machine group more [3]. The abstract gives no result for pointing.'],
  ['Band or standing work?','Standing wins on muscle signal. In 30 women, standing exercises switched on the ankle and foot muscles more than band exercises did [4]. So this is practice in control, and single-leg calf raises are the heavier work.'],
  ['Training the toes separately','Promising, with another tool. In 49 ballet students, 6.5 weeks with a toe-bending device raised toe strength 15 to 16%. Single-leg heel raises on a slope did nothing for it [5]. A band is not that device.'],
  ['Shin and second toe in line, 3 seconds back, red then green at 15','Technique cues and practical rules. I found no study testing them for this exercise.',1]],
 refs:[
  ['Allegro Dance Boutique.','https://allegrodanceboutique.com/blogs/news/how-to-use-a-theraband','How to use a TheraBand','Instructions from a dance shop. It suggests sets of 10.'],
  ['LaRoche H.','https://www.danceinforma.com/2023/06/06/before-getting-fitted-how-to-prepare-your-feet-to-start-pointe/','Before getting fitted: how to prepare your feet to start pointe','Dance Informa. 2023. Interview with pointe shoe fitter Josephine Lee.'],
  ['Wang B, Zhang X, Zhu F, et al.','https://doi.org/10.1371/journal.pone.0278284','A randomized controlled trial comparing rehabilitation with isokinetic exercises and Thera-Band strength training in patients with functional ankle instability','PLoS One. 2022;17(12):e0278284. Abstract only.'],
  ['Baldim I, Miguel MS, Spinoso DH.','https://doi.org/10.1016/j.jbmt.2024.05.036','Electromyographic activity of the ankle and foot during functional exercises and traditional exercises','J Bodyw Mov Ther. 2024;40:862–867. Skin electrodes. The abstract prints p &gt; 0.05 beside this result, which would mean not significant; it may be a typo. Abstract only.'],
  ['Schrefl A, Schärli A, Goldmann JP, Erlacher D, Kolokythas N.','https://doi.org/10.1177/1089313X261420458','The effect of targeted toe flexor training on muscular strength and jump performance in adolescent ballet dancers: a randomized controlled trial','J Dance Med Sci. 2026;30(4):615–627. Abstract only.']],
 limits:['Joint angles and the path of the band are my reading of the cues, not measured from a person. The band’s pull is drawn, not calculated.','The foot bends at the ankle, the instep and the toe joints. A real foot has many more small joints.','This is not medical advice. If the ankle or foot hurts, see a physio.'],
 k:bad=>{const F=(...a)=>a,flex=F(-8,0,-28,0,0,0),mid=F(50,10,-30,0,0,0),full=F(58,13,26,4,0,0);return[
  {t:0,hip:[.1,0],R:[-1/9,.055,.852],L:[.4,.005,.76],kr:[0,1,0],kl:[.3,1,0],pe:[-4,0,0],ch:[4,0,0],hd:[16,0,0],ar:'pull',al:'pull',slack:.8,flat:0,fL:[22,0,0,0,0,0],fR:F(18,0,0,0,0,0)},
  {t:1,slack:.5,fR:F(18,0,0,0,0,0)},{t:1.6,fR:flex,slack:0},{t:2,fR:flex},
  ...(bad?[{t:2.5,fR:F(4,0,-18,48,0,0)},{t:3,fR:F(28,4,-10,58,0,8)},{t:4,fR:F(50,10,10,52,0,30)},{t:5,fR:F(50,10,10,52,0,30)},{t:5.35,fR:flex,e:'i'},{t:6,fR:flex}]
   :[{t:3,fR:mid},{t:4,fR:full},{t:5,fR:full},{t:5.5,fR:F(51,10,-28,0,0,0)},{t:6,fR:flex}])]},
},{
 id:'doming',fam:'feet',n:'Doming',pose:'sit',
 g:'Lift the arch without gripping the toes. Also called the short foot exercise. The movement is tiny.',
 dose:'2 sets of 10 per side, 5-second holds',
 t:['Foot flat','Lift the arch','Hold','Let it down','Rest'],d:[2.5,1.5,5,1.5,.7],from:1,rest:2.5,barefoot:1,bench:-.06,guide:{arch:1},
 cams:{side:[-62,7,1.7,1.5,0,.66,.15],front:[-10,8,1.7,1.4,0,.66,.15],feet:[64,8,.25,.34,-.116,.05,.47],top:[18,34,.3,.34,-.116,.03,.48]},auto:p=>p<.45?'side':'feet',
 x:['Sit with the {w} foot bare and flat on the floor, no band.'],
 cues:[
  {t:.3,until:.44,on:'knee',side:'f',say:'Knee over the ankle',more:'Knee over the ankle, foot pointing straight ahead.'},
  {t:.75,until:1,on:'bheel',side:'d',say:'Heel, big-toe ball and little-toe ball stay down',more:'Three points stay on the floor the whole time: heel, ball of the big toe, ball of the little toe.'},
  {t:1.4,until:1.65,on:'bigball',side:'d',say:'Pull this ball toward the heel',more:'Pull the ball of the foot toward the heel, as if the foot gets shorter. It barely slides.'},
  {t:1.7,until:2.05,on:'arch',side:'d',say:'The arch lifts',more:'The arch lifts. That is the whole movement.'},
  {t:2.2,until:2.5,on:'toes',side:'f',view:'top',say:'Toes long and relaxed',more:'Toes stay long and relaxed. You should be able to wiggle them.'},
  {t:2.55,until:2.95,on:'bigball',side:'d',say:'Big-toe ball still down',more:'The ball of the big toe is still down, so the foot doesn’t roll to the outside.'},
  {t:3.2,until:3.8,on:'arch',side:'d',say:'Let it down slowly',more:'Let the arch down slowly.'}],
 beats:[0,['Lift','arch','d'],['Hold, # s left','arch','d'],['Down slowly','arch','d'],0],
 wrong:[
  {t:1.6,until:2.05,on:'toes',side:'f',say:'Toes grip and curl'},
  {t:2.3,until:2.6,on:'arch',side:'d',say:'Arch has hardly moved'},
  {t:2.7,until:3,on:'bigball',side:'d',say:'Foot rolls out, big-toe ball comes up'}],
 also:['Can’t find it? Shape the arch with your hand first, then try to keep it there.','Easy sitting down? Do it standing, then on one leg.','Cramp in the sole is common at first. Rest and do fewer.'],
 key:'The yellow line is the underside of the arch. The dotted line is where it started. The lift is about 8 mm here, a bit more than you will probably see on your own foot.',
 lead:'The best-studied of the two foot exercises, mostly in people with flat feet or after injury. I found no trial of doming on its own in ballet dancers, and none of 2 sets of 10. I searched PubMed and the web, not systematically.',
 ev:[
  ['It does something for the foot','Supported, with limits. A review of 13 trials found that training the small foot muscles reduced how far the arch drops and improved balance and strength, but not pain [1]. Another review found no change in arch mobility at 4 weeks and a change at 8, with low-quality evidence [2]. So give it about 8 weeks.'],
  ['Don’t grip the toes','Supported on muscle signal. In 20 people, this exercise worked the muscle along the inner arch harder than curling the toes did, and lifted the arch more [3]. A pointe shoe fitter gives dancers the same advice [4].'],
  ['Hold for 5 seconds','Common in trials: most of those in [2] used 5-second holds. I found no comparison with other lengths.'],
  ['Sit first, then stand','Standing on one leg worked that muscle harder than sitting [3], and most trials went from sitting to standing [2].'],
  ['It is hard to learn','Yes. 16 people who had practised once or twice got more out of swinging one leg while standing on the other than from some versions of this exercise [5]. If it won’t click after a few sessions, balancing on one leg is a fair stand-in.'],
  ['Three points down, 2 sets of 10, shaping the arch by hand','Coaching cues and a practical dose. I found no study testing them on their own.',1]],
 refs:[
  ['Jaffri AH, Koldenhoven R, Saliba S, Hertel J.','https://doi.org/10.4085/1062-6050-0162.22','Evidence for intrinsic foot muscle training in improving foot function: a systematic review and meta-analysis','J Athl Train. 2023;58(11–12):941–951. Abstract only.'],
  ['de Souza TMM, de Oliveira Coutinho VG, Tessutti VD, de Oliveira NRC, Yi LC.','https://doi.org/10.1016/j.jbmt.2023.05.010','Effects of intrinsic foot muscle strengthening on the medial longitudinal arch mobility and function: a systematic review','J Bodyw Mov Ther. 2023;36:89–99. 4 trials in healthy people. Abstract only.'],
  ['Jung DY, Kim MH, Koh EK, Kwon OY, Cynn HS, Lee WH.','https://doi.org/10.1016/j.ptsp.2010.08.001','A comparison in the muscle activity of the abductor hallucis and the medial longitudinal arch angle during toe curl and short foot exercises','Phys Ther Sport. 2011;12(1):30–35. Skin electrodes. Abstract only.'],
  ['LaRoche H.','https://www.danceinforma.com/2023/06/06/before-getting-fitted-how-to-prepare-your-feet-to-start-pointe/','Before getting fitted: how to prepare your feet to start pointe','Dance Informa. 2023. Interview with pointe shoe fitter Josephine Lee. It recommends doming but gives no dose.'],
  ['Katakura M, Rezende MAG, Calder JDF, Kedgley AE.','https://doi.org/10.1016/j.gaitpost.2024.06.008','A comparison of abductor hallucis muscle activation and medial longitudinal arch angle during nine different foot exercises','Gait Posture. 2024;113:167–172. Abstract only.']],
 limits:['The arch lift and toe angles are my reading of the cues, not measured from a person. The foot is simplified: the arch bends at one place, a real one at many small joints.','The figure doesn’t show how hard muscles work.','This is not medical advice. If the foot hurts, see a physio.'],
 k:bad=>{const o=[0,0,0,0,0,0],up=[0,0,0,0,6,0];return[
  {t:0,hip:[BENCH+.085,-.03],R:[-1/8.6,0,.41],L:[.4,.002,.12],kr:[0,1,.3],kl:[.55,1,.6],pe:[0,0,0],ch:[4,0,0],hd:[18,0,0],ar:'lap',al:'lap',slack:0,flat:1,fL:[-12,0,0,0,0,0],fR:o},
  {t:1,fR:o},
  ...(bad?[{t:1.5,fR:[0,0,-16,42,1,0]},{t:2,fR:[0,0,-20,52,1.5,0]},{t:2.5,fR:[0,0,-20,52,1.5,0]},{t:2.75,fR:[0,0,-20,52,1.5,13]},{t:3,fR:[0,0,-20,52,1.5,13]}]:[{t:2,fR:up},{t:3,fR:up}]),
  {t:4,fR:o},{t:5,fR:o}]},
}];
