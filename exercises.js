/* The exercise library. Add an exercise: append to EXERCISES. Drawn and animated by trainer.js.
   Everything is written for the RIGHT leg working on a LEFT standing leg; the page mirrors it.
   Text: {w} = working side, {s} = standing side.

   t step titles, d seconds per step, from = the step each new rep starts at
   cues  {t, until, on, side, say, more}  t and until in steps (2.5 = halfway through the third). on = body point (ANCHOR in trainer.js).
         side f = label in front of the body, b = behind it. In Learn the animation stops at each cue long enough to read it.
   beats one short label per step, for Real tempo
   wrong the cues of the common mistake
   k(bad) keyframes {t, ...tracks, e}; e = easing as in moves.js:
     hip   [x, z, drop]        x in hip half-widths (1 = over the left foot), z and drop in metres
     L R   [x, z, up, heel]    a foot: ankle position, metres off the floor, heel lift in degrees
     lift  working thigh, degrees from straight down; 90 = level
     pe ch hd  pelvis, chest, head: [pitch forward+, yaw left+, tilt right+]
     ar al arm shapes          slack  band, 1 = lying open, 0 = pulled tight       wall  0 hidden to 1 */
Object.assign(ARMS,Object.fromEntries(Object.entries({
 hang:[[.2,-.95,-.24],[.06,-.97,.12],[0,-.98,.2],[-.98,0,.1],[.3,.1,-.95],[-.3,0,0]],
 wall:[[.5,-.82,.28],[.62,.2,.76],[.62,.72,.3],[.75,-.6,-.1],[.5,-.5,-.7],[.2,0,0]]
}).map(([k,a])=>[k,a.map((x,i)=>i<5?V(...x).normalize():V(...x))])));

const GROUPS=[['hipflex','Hip flexors']];
const EXERCISES=[{
 id:'banded-knee-raise',fam:'hipflex',n:'Banded standing knee raise',
 g:'The psoas exercise. Stand on one leg and lift the other knee against a band. Only the thigh moves.',
 dose:'2 sets of 8 to 12 per side',
 t:['Band on','Stand tall','Drive the knee up','Hold','Lower slowly'],d:[4.5,2,1,1,2.5],from:2,band:1,psoas:1,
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
}];
